"""Download a social media post (or take a local video) and make it readable.

Usage (venv with yt-dlp, faster-whisper, av; no ffmpeg needed):
  python.exe -I transcribe_post.py <URL-or-file> <output-dir> [--model small] [--interval 4]

Writes per video into <output-dir>: <id>.json (caption and metadata), <id>.txt
(transcript with timestamps), <id>_sheet.png (contact sheet). Never uses cookies
or credentials. Exit codes: 1 download failed, 2 login required, 3 no video.
"""

import argparse
import json
import sys
import time
from collections.abc import Iterator
from dataclasses import dataclass
from fractions import Fraction
from pathlib import Path
from typing import cast

import av
import numpy as np
import numpy.typing as npt
from faster_whisper import WhisperModel  # type: ignore[import-untyped]
from yt_dlp import YoutubeDL  # type: ignore[import-untyped]
from yt_dlp.utils import DownloadError  # type: ignore[import-untyped]

Image = npt.NDArray[np.uint8]

META_KEYS: tuple[str, ...] = (
  "id",
  "title",
  "description",
  "uploader",
  "channel",
  "timestamp",
  "duration",
  "like_count",
  "comment_count",
  "webpage_url",
)
LOGIN_HINTS: tuple[str, ...] = ("login", "log in", "cookies", "rate-limit", "private")
SAMPLE_RATE = 16000
TILE_WIDTH = 270
COLUMNS = 7
GLYPHS: dict[str, str] = {
  "0": "111101101101111",
  "1": "010110010010111",
  "2": "111001111100111",
  "3": "111001111001111",
  "4": "101101111001001",
  "5": "111100111001111",
  "6": "111100111101111",
  "7": "111001001001001",
  "8": "111101111101111",
  "9": "111101111001111",
  ":": "000010000010000",
}


class PostError(Exception):
  def __init__(self, message: str, code: int) -> None:
    super().__init__(message)
    self.code = code


@dataclass
class Post:
  name: str
  meta: dict[str, object]
  files: list[Path]


def is_url(source: str) -> bool:
  return source.startswith(("http://", "https://"))


def extract(url: str, out: Path, format_spec: str) -> dict[str, object]:
  with YoutubeDL(
    {
      "format": format_spec,
      "outtmpl": str(out / "%(id)s.f%(format_id)s.%(ext)s"),
      "quiet": True,
      "noprogress": True,
    }
  ) as ydl:
    return cast("dict[str, object]", ydl.extract_info(url, download=True))


def download(url: str, out: Path) -> list[Post]:
  try:
    try:
      # Without ffmpeg only pre-merged formats can be taken as one file.
      info = extract(url, out, "b")
    except DownloadError as error:
      if "Requested format is not available" not in str(error):
        raise
      info = extract(url, out, "ba,bv")
  except DownloadError as error:
    text = str(error)
    lowered = text.lower()
    if "no video" in lowered:
      raise PostError(f"Post has no video (image post?): {text}", 3) from error
    if any(hint in lowered for hint in LOGIN_HINTS):
      raise PostError(f"Login required or access blocked, not bypassing: {text}", 2) from error
    raise PostError(f"Download failed: {text}", 1) from error

  entries = cast("list[dict[str, object]]", info.get("entries") or [info])
  posts: list[Post] = []
  for entry in entries:
    downloads = cast("list[dict[str, str]]", entry.get("requested_downloads") or [])
    files = [Path(item["filepath"]) for item in downloads]
    if not files:
      # "ba,bv" reports the files on disk only.
      files = sorted(out.glob(f"{entry['id']}.f*"))
    meta = {key: entry.get(key) for key in META_KEYS}
    posts.append(Post(str(entry["id"]), meta, files))
  if not posts:
    raise PostError("No video found in this post.", 3)
  return posts


def has_stream(path: Path, kind: str) -> bool:
  with av.open(str(path)) as container:
    return any(stream.type == kind for stream in container.streams)


def clock(seconds: float) -> str:
  return f"{int(seconds) // 60:02d}:{int(seconds) % 60:02d}"


def load_audio(media: Path) -> npt.NDArray[np.float32]:
  # faster-whisper 1.2.1 cannot open files with av >= 17 (metadata_errors), so decode here.
  resampler = av.AudioResampler(format="flt", layout="mono", rate=SAMPLE_RATE)
  with av.open(str(media)) as container:
    frames = [out for frame in container.decode(audio=0) for out in resampler.resample(frame)]
  frames += resampler.resample(None)
  return np.concatenate([frame.to_ndarray()[0] for frame in frames]).astype(np.float32)


def transcribe(media: Path, model_name: str) -> str:
  started = time.perf_counter()
  model = WhisperModel(model_name, device="cpu", compute_type="int8")
  loaded = time.perf_counter()
  segments, info = model.transcribe(load_audio(media))
  lines = [f"[{clock(s.start)}-{clock(s.end)}] {s.text.strip()}" for s in segments]
  done = time.perf_counter()
  print(
    f"model load {loaded - started:.1f}s, transcription {done - loaded:.1f}s, "
    f"audio {info.duration:.1f}s, language {info.language} ({info.language_probability:.2f})"
  )
  return "\n".join(lines) + "\n"


def stamp(tile: Image, text: str, scale: int = 5) -> None:
  tile[: 7 * scale, : (len(text) * 4 + 1) * scale] = 0
  for index, char in enumerate(text):
    bits = np.array([bit == "1" for bit in GLYPHS[char]]).reshape(5, 3)
    mask = np.kron(bits, np.ones((scale, scale), dtype=bool))
    left = (index * 4 + 1) * scale
    tile[scale : 6 * scale, left : left + 3 * scale][mask] = 255


def tiles(video: Path, interval: float) -> Iterator[Image]:
  with av.open(str(video)) as container:
    target = 0.0
    for frame in container.decode(video=0):
      if frame.time is None or frame.time < target:
        continue
      height = round(frame.height * TILE_WIDTH / frame.width / 2) * 2
      tile = frame.reformat(width=TILE_WIDTH, height=height, format="rgb24").to_ndarray()
      image = cast("Image", tile.copy())
      stamp(image, clock(frame.time))
      yield image
      target += interval


def write_png(image: Image, path: Path) -> None:
  encoder = av.CodecContext.create("png", "w")
  encoder.width = image.shape[1]
  encoder.height = image.shape[0]
  encoder.pix_fmt = "rgb24"
  encoder.time_base = Fraction(1, 1)
  frame = av.VideoFrame.from_ndarray(image, format="rgb24")
  packets = [*encoder.encode(frame), *encoder.encode(None)]
  path.write_bytes(b"".join(bytes(packet) for packet in packets))


def contact_sheet(video: Path, path: Path, interval: float) -> None:
  images = list(tiles(video, interval))
  if not images:
    raise PostError(f"No frames decoded from {video.name}", 3)
  height, width = images[0].shape[:2]
  columns = min(COLUMNS, len(images))
  rows = (len(images) + columns - 1) // columns
  gap = 4
  sheet: Image = np.full(
    (rows * (height + gap) - gap, columns * (width + gap) - gap, 3), 128, dtype=np.uint8
  )
  for index, image in enumerate(images):
    top, left = index // columns * (height + gap), index % columns * (width + gap)
    sheet[top : top + height, left : left + width] = image[:height, :width]
  write_png(sheet, path)


def process(post: Post, out: Path, model_name: str, interval: float) -> None:
  meta_path = out / f"{post.name}.json"
  meta_path.write_text(json.dumps(post.meta, ensure_ascii=False, indent=2), encoding="utf-8")
  print(f"metadata: {meta_path}")

  video = next((f for f in post.files if has_stream(f, "video")), None)
  if video is not None:
    sheet_path = out / f"{post.name}_sheet.png"
    contact_sheet(video, sheet_path, interval)
    print(f"contact sheet: {sheet_path}")

  audio = next((f for f in post.files if has_stream(f, "audio")), None)
  if audio is None:
    print(f"warning: {post.name} has no audio track, no transcript written", file=sys.stderr)
    return
  transcript_path = out / f"{post.name}.txt"
  transcript_path.write_text(transcribe(audio, model_name), encoding="utf-8")
  print(f"transcript: {transcript_path}")


def main() -> int:
  parser = argparse.ArgumentParser(description="Download and transcribe a social media post.")
  parser.add_argument("source", help="post URL or local media file")
  parser.add_argument("out", type=Path, help="output directory")
  parser.add_argument("--model", default="small")
  parser.add_argument("--interval", type=float, default=4.0, help="seconds between stills")
  args = parser.parse_args()
  source = cast("str", args.source)
  out = cast("Path", args.out).resolve()
  out.mkdir(parents=True, exist_ok=True)

  started = time.perf_counter()
  try:
    if is_url(source):
      posts = download(source, out)
      print(f"download {time.perf_counter() - started:.1f}s")
    else:
      local = Path(source).resolve()
      if not local.is_file():
        raise PostError(f"File not found: {local}", 1)
      posts = [Post(local.stem, {"id": local.stem, "file": str(local)}, [local])]
    for post in posts:
      process(post, out, cast("str", args.model), cast("float", args.interval))
  except PostError as error:
    print(f"error: {error}", file=sys.stderr)
    return error.code
  print(f"total {time.perf_counter() - started:.1f}s")
  return 0


if __name__ == "__main__":
  sys.exit(main())
