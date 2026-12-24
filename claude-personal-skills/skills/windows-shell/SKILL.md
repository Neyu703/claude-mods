---
name: windows-shell
description: Windows shell gotchas (Git Bash/MSYS, PowerShell, UNC paths, CRLF, file handles, python stub). Use on shell, PowerShell or path trouble on Windows, not for ordinary command runs.
---

> Generated from `~/.claude/skills/windows-shell/SKILL.md` by `build.py` — edit the source, not this one.
> „Bash-Tool“ meint Git Bash in Claude Code.

# Windows shell

Fallen, die auf Windows-Rechnern bereits gekostet haben.

## Python & pnpm

- **`python3` ohne Argumente öffnet den Store-Stub**, auch wenn echtes Python installiert ist (App-Execution-Alias nicht gebunden). Vor „Python fehlt" mit `py -0p`/`where python` prüfen.
- **`python -I` ignoriert `PYTHONPATH`:** `sys.path` im Skript setzen.
- **pnpm 10+ ignoriert `node-linker` in `.npmrc` bei Workspace-Projekten:** `nodeLinker: hoisted` gehört in `pnpm-workspace.yaml`. `virtual-store-dir-max-length` gibt es in pnpm 11 nicht; gegen `MAX_PATH`-Fehler hilft `nodeLinker: hoisted` (flaches `node_modules`).
- **`ERR_PNPM_IGNORED_BUILDS`** (pnpm 10+/11) bei `pnpm install`/`pnpm --filter … <script>`: Eine neue Abhängigkeit hat ein Build-Skript, das nicht unter `allowBuilds` in `pnpm-workspace.yaml` steht. Weiterarbeiten mit dem Tool direkt im Workspace (z. B. `app/node_modules/.bin/jest`); `pnpm approve-builds` bzw. `allowBuilds` entscheidet der User, nie selbst freigeben (Supply-Chain-Entscheidung).

## Quoting, Backslashes & Heredocs

- **Skript-Heredocs nur kurz und ohne doppelte Backslashes**: Große Bash-Blöcke mit mehreren Heredocs und eingebetteten Anführungszeichen enden mit `unexpected EOF` und legen **nichts** an, und Bash-Heredocs halbieren hier Backslashes (`'\\'` wird `'\'`, SyntaxError in Python-Patchskripten). Solche Skripte als Datei ausführen (bzw. `chr(92)` nutzen).
- **Backslashes gehen im Bash-Tool verloren:** `sed -i 's/…/E:\Projects\…/'` und Pfade in `"$D\$f.sql"`/`"${D}\${f}.sql"` verlieren oder verschlucken `\` (`E:ProjectsProjects_Delphi…`, „Ungültiger Dateiname"); `sqlcmd -i "E:/…"` wird ebenfalls zerlegt. Windows-Pfade mit `\` nie per `sed`/Shell-Variablen zusammensetzen: Python (Raw-String `r"E:\…"`, `subprocess.run([...])` mit Pfadliste, Datei per `Path.read_text/write_text` ändern).
- **Bulk-Edits mit wörtlichen Backslash-Escapes gehen still kaputt:** GNU `sed` deutet `\u`/`\U`/`\l`/`\L` im Ersatztext als Groß-/Kleinschreibung; PowerShell `Set-Content -Encoding UTF8` schreibt ein BOM. Nach jedem Edit die geänderte Zeile in `git diff` prüfen; Bulk-Replace per PowerShell `-replace`/`[regex]::Replace` mit Literal, danach die ersten 3 Bytes auf BOM prüfen.
- **`sed -i` mit Pfaden scheitert still** (kein Treffer, Exit 0): Python, danach per `git diff --stat` prüfen.
- **`local.properties`/Java-Properties:** Windows-Pfade mit `/` schreiben (`C:/Users/...`), `\U`, `\L` usw. verschluckt der Parser still.
- **Verschachtelte Anführungszeichen in `ssh host "docker exec ctr cmd -c \"...\""` zerlegt PowerShell:** Skript lokal schreiben und per `scp`/`docker cp` übertragen, auch für eine einzige Anfrage.

## Pfade & UNC

- **UNC-share cwd:** Pfad-Literale in `node -e`/npm lösen falsch auf, Pfade als CLI-Argument übergeben. `/c/Users/...` gilt nur für das Bash-Tool selbst, nicht für natives `node.exe`; Skripte außerhalb des Mounts als `.js` mit echten Backslash-Pfaden schreiben.
- **Native Tools mit Rust/napi-Komponenten crashen über UNC-/Netzwerk-Mounts** (z. B. der pnpm-Hardlink-Store): auf dem Host selbst ausführen (SSH/VM).
- **`WinError 59` (Netzwerk) beim Kopieren auf Freigaben** ist transient: einmal wiederholen, dann Ziel prüfen (`Test-Path`, Größe).

## PowerShell

- **PowerShell 5.1: `& npx --yes pkg @args` verschluckt die Argumente mit `--`:** `npx` löst zu `npx.ps1` auf, ein gesplattetes `@args` landet nicht beim Programm (pnpm zeigt nur seine Hilfe). `npx.cmd` (bzw. `pnpm.cmd`) aufrufen.
- **Splatting eines Strings zerlegt ihn in Zeichen** (`@'--silent'` → `-`,`-`,`s`…): `@('--silent')` als Array übergeben. Gilt auch für `& exe @args`.
- **`.ps1` per Doppelklick/Shortcut scheitert an der Execution Policy:** Shortcut-Ziel `powershell -NoProfile -ExecutionPolicy Bypass -File …`; Icon explizit per `IconLocation` setzen, sonst bleibt es leer.

## Dateien, Handles & Zeilenenden

- **`os.replace(tmp, target)` → `WinError 5`, solange irgendein Handle auf `target` offen ist**, auch ein nur lesendes `zipfile.ZipFile`. Dient eine der N bearbeiteten Dateien zugleich als Vorlage: ihre Inhalte vorab in einem `with`-Block in `bytes` lesen, den `ZipFile` danach nicht offen halten.
- **IDEs überschreiben live verwaltete Projektdateien** (Obsidian `.obsidian/*.json`, `.idea/*.xml`, `.vscode/*.json`): nie bei offener App editieren. Den Mechanismus der App nutzen (z. B. „Invalidate Caches / Restart") oder editieren und den User neu starten lassen.
- **Papierkorb-Verify:** Nach `DeleteFile/DeleteDirectory(…, 'SendToRecycleBin')` per `(New-Object -ComObject Shell.Application).Namespace(10)` prüfen, ob das Item angekommen ist. Der .NET-Aufruf wirft manchmal ein falsches „not found", obwohl das Verschieben geklappt hat.
- **Umstellen auf `* text=auto eol=lf` schreibt ausgecheckte CRLF-Dateien nicht um;** `git checkout-index -f` überspringt Dateien mit sauberem Stat (`core.autocrlf=true`). Funktioniert: (1) prüfen, dass sie sauber sind (`git diff --quiet -- <files>`), (2) `\r\n`→`\n` per Python, (3) git zeigt danach `.M`, obwohl der Hash gleich ist, und `update-index --refresh` hilft nicht, (4) `git add -- <files>` macht den Status sauber, der Cached-Diff bleibt leer. Bis dahin warnt jedes `git add` „CRLF will be replaced by LF".
- **Dauerwarnung „LF will be replaced by CRLF" (`core.autocrlf=true`)** kommt von Dateien mit LF im Arbeitsordner (`git ls-files --eol` zeigt `w/lf`). Fix: per Python auf CRLF und `.gitattributes` mit `eol=crlf` je Dateityp.
- **`$'\r'` innerhalb von `$(…)` bricht im Bash-Tool** mit `unexpected EOF`: Zeilenenden mit einem Python-Einzeiler (`bytes.count(b"\r\n")`) prüfen.

## Prozesse & Daemons

- **Ein Gradle-/Kotlin-Daemon hält Handles im Projektordner**, `git worktree remove`/Löschen bricht mittendrin ab. Erst `gradlew --stop` (oder die `java.exe`-Daemons beenden). Der Worktree-Root kann trotzdem aus derselben Session unlöschbar bleiben: das letzte `rmdir` dem User oder einer frischen Session überlassen.
- **Vor einem breiten Prozess-Stopp** (`gradlew --stop`, `pkill`, `taskkill`, Daemon/Dev-Server) prüfen, ob ein IDE-Build/-Sync/-Watch des Users daran hängt.
- **`docker exec … &` und `daemon=True`-Threads sterben mit dem startenden Prozess** (Backgrounding in einer SSH-Zeile stirbt mit der Session). Für Langläufer `docker exec -d ctr sh -c '<cmd> > /tmp/out.log 2>&1'`, Fortschritt separat abfragen.
- **Test-Exe mit `--force`/Installer-Logik** nie ohne `--per-user`/Dry-Run starten: ein Machine-wide-Install über eine Per-User-Python-Installation zerstört sie.
- **Sichtbare Konsolenfenster bei Tests**: `CREATE_NO_WINDOW`/`-WindowStyle Hidden`, und die Exe nie mehrfach starten (löst Logins/Defender aus).

## Tools & Umgebung

- **`cmd | tee file; echo $?` liefert den Exit-Code von `tee`**, ein gescheiterter Build (z. B. Gradle) sieht erfolgreich aus. `set -o pipefail` bzw. `${PIPESTATUS[0]}` prüfen oder im Log nach `BUILD FAILED` greppen.
- **`gh`** nicht im PATH ("not recognized"): Vollpfad `C:\Program Files\GitHub CLI\gh.exe` nehmen, PATH nicht reparieren.
- **`gh release create <path>#<label>` benennt das Asset nicht um:** `#label` ist nur der Anzeigetext, API und `gh release download` liefern den Originalnamen. Datei vorher auf der Platte umbenennen.

## Git Bash (MSYS) und Windows-Programme

- **Kein `zip`** in Git Bash (`unzip` gibt es): Archive mit Python `zipfile` bauen. Natives `python.exe` aus dem Bash-Tool lehnt `/c/...`-Pfade ab, Windows-Form (`C:/...`) übergeben; `cd` ins Quellverzeichnis und `os.walk('.')` umgeht das für die Eingaben.
- **MSYS-Pfadkonvertierung schreibt Argumente um:** `docker exec ctr cat /app/...` wird zu `E:/Program Files/Git/app/...`. Für Container-Pfade `MSYS_NO_PATHCONV=1 docker exec …` (gilt für `docker exec/run/cp`). Für Windows-Programme mit `/`-Schaltern `MSYS2_ARG_CONV_EXCL='*' robocopy.exe 'O:\Quelle' 'C:\Ziel' /E /XF '*'`; `cmd //c '…'` mit verschachtelten Anführungszeichen zerlegt Pfade (robocopy Exit 16).
- **Leere Ordnerstruktur:** `robocopy /E /XF *`. Mit `/LEV:1` werden nicht betretene Ordner **nicht** angelegt (trotzdem Exit 0).
- **`xargs mkdir` ist langsam** (ein Prozess je Ordner): bei Tausenden Ordnern Python `os.makedirs`.
- **`find` über große Netzfreigaben läuft Minuten:** vorher mit `ls | wc -l` die Größenordnung klären.
- **`/dev/null` als Argument eines Windows-Programms (node, npx, sass, python.exe) legt die Datei `nul` an** (z. B. `npx sass in.scss /dev/null` schreibt `nul` und `nul.map` ins Repo; Tools brechen daran mit „path is on mount '\\.\nul'" ab). Nur Umleitungen der Shell (`> /dev/null 2>&1`) sind sicher; als Ausgabeziel ein echtes Verzeichnis nehmen. Eine solche Datei lässt sich nur über den erweiterten Pfad löschen (`os.remove('\\?\' + absoluter_pfad)` per Skriptdatei); `Remove-Item`, `del` und `rm` scheitern.

## sqlcmd

- **`sqlcmd -E` im Bash-Tool meldet „-E und -U/-P schließen sich aus"**, obwohl keine Zugangsdaten gesetzt sind: in PowerShell ausführen. Treiber 18 braucht `-C` (Zertifikat vertrauen).
- **Skripte mit gefiltertem Index** laufen nur mit `SET QUOTED_IDENTIFIER ON` (sqlcmd startet mit OFF).
- **DDL gefahrlos prüfen:** Wrapper-Datei `BEGIN TRAN; :r skript.sql; ROLLBACK`; den `:r`-Pfad nie per bash-`printf` schreiben (`\0001` wird zum Oktal-Escape), sondern per PowerShell-Here-String.
