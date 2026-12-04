"""Synthesizes the short failure sounds (original, royalty-free) into ../sounds/*.wav."""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 44100
OUT = Path(__file__).resolve().parent.parent / "sounds"


def write(name: str, samples: list[float]) -> None:
    peak = max(1e-9, max(abs(sample) for sample in samples))
    frames = b"".join(struct.pack("<h", int(sample / peak * 0.9 * 32767)) for sample in samples)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(frames)


def boom(seed: int) -> list[float]:
    """Deep sine drop with a noise burst: the 'vine boom' idea."""
    rng = random.Random(seed)
    count = int(RATE * 0.9)
    phase = 0.0
    out = []
    for index in range(count):
        time = index / RATE
        frequency = 38 + 90 * math.exp(-time * 9)
        phase += 2 * math.pi * frequency / RATE
        body = math.sin(phase) * math.exp(-time * 4.2)
        click = (rng.random() * 2 - 1) * math.exp(-time * 60) * 0.7
        out.append(body + click)
    return out


def clang(seed: int) -> list[float]:
    """Inharmonic metal partials with a fast decay: a pipe hitting the floor."""
    rng = random.Random(seed)
    base = rng.uniform(380, 520)
    partials = [(1.0, 1.0, 5.0), (2.76, 0.7, 6.5), (5.4, 0.5, 8.0), (8.93, 0.35, 11.0), (13.3, 0.2, 14.0)]
    count = int(RATE * 1.1)
    out = []
    for index in range(count):
        time = index / RATE
        value = sum(
            amp * math.sin(2 * math.pi * base * ratio * time) * math.exp(-time * decay)
            for ratio, amp, decay in partials
        )
        value += (rng.random() * 2 - 1) * math.exp(-time * 90) * 1.2
        out.append(value)
    return out


def thud(seed: int) -> list[float]:
    """Short low bonk."""
    rng = random.Random(seed)
    count = int(RATE * 0.35)
    out = []
    for index in range(count):
        time = index / RATE
        frequency = 70 + 140 * math.exp(-time * 25)
        out.append(math.sin(2 * math.pi * frequency * time) * math.exp(-time * 11) + (rng.random() * 2 - 1) * math.exp(-time * 80) * 0.5)
    return out


OUT.mkdir(exist_ok=True)
write("boom", boom(1))
write("clang1", clang(1))
write("clang2", clang(2))
write("clang3", clang(3))
write("thud", thud(1))
