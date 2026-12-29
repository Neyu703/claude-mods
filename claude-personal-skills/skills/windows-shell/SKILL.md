---
name: windows-shell
description: Windows shell gotchas (Git Bash/MSYS, PowerShell, UNC paths, CRLF, file handles, python stub). Use on shell, PowerShell or path trouble on Windows, not for ordinary command runs.
---

> Generated from `~/.claude/skills/windows-shell/SKILL.md` by `build.py` — edit the source, not this one.
> „Bash-Tool“ meint Git Bash in Claude Code.

# Windows shell

Fallen, die schon Zeit gekostet haben: erst Symptom oder Ursache, dann der Weg, der geht.

## Quoting und Backslashes

- **Heredocs immer zitiert** (`<<'EOF'`), sonst macht Bash aus `\\` ein `\` und ersetzt `$…`.
- **Windows-Pfade nie per `sed` oder Shell-Variablen bauen:** `sed -i`, `"$D\$f.sql"` und `sqlcmd -i "E:/…"` verlieren `\` still, Exit 0. Python mit `r"E:\…"` und `subprocess.run([...])`, danach `git diff` ansehen.
- **Wörtliche Escapes im Ersatztext:** GNU `sed` deutet `\u`, `\U`, `\l`, `\L`, `Set-Content -Encoding UTF8` schreibt ein BOM. Ersetzen mit `[regex]::Replace` und Literal, danach die ersten drei Bytes prüfen.
- **`ssh host "docker exec … \"…\""`** zerlegt PowerShell: Skript schreiben, per `scp` oder `docker cp` übertragen, dort starten.
- **Java-Properties** (`local.properties`) schlucken `\U`, `\L`: Pfade mit `/` schreiben.
- **`$'\r'` in `$(…)`** endet mit `unexpected EOF`: Zeilenenden per Python zählen (`bytes.count(b"\r\n")`).

## Git Bash (MSYS) und Windows-Programme

- **Argumente mit `/` werden zu Pfaden:** `MSYS_NO_PATHCONV=1 docker exec …` für Container-Pfade, `MSYS2_ARG_CONV_EXCL='*' robocopy.exe 'O:\Quelle' 'C:\Ziel' /E` für Schalter.
- **`python.exe` und `node.exe` verstehen `/c/…` nicht:** `C:/…` übergeben.
- **`/dev/null` als Argument** legt eine Datei `nul` an, an der Tools abbrechen. Nur Umleitungen (`> /dev/null`) sind sicher. Löschen geht nur mit `os.remove('\\\\?\\' + absoluter_pfad)`.
- **Kein `zip`:** Python `zipfile`. Tausende Ordner: `os.makedirs` statt `xargs mkdir`. Leere Ordnerstruktur: `robocopy /E /XF *`, ohne `/LEV:1`.
- **`cmd | tee file`** liefert den Exit-Code von `tee`: `set -o pipefail`.
- **`find` über große Freigaben** läuft Minuten: vorher mit `ls | wc -l` die Größe klären.

## PowerShell 5.1

- **`.ps1`-Shims verschlucken Argumente mit `--`:** `pnpm.cmd` aufrufen.
- **Ein gesplatteter String zerfällt in Zeichen:** `@('--silent')` als Array übergeben.
- **`.ps1` per Verknüpfung:** Ziel `powershell -NoProfile -ExecutionPolicy Bypass -File …`, Icon über `IconLocation`.

## Python und pnpm

- **`python3` öffnet den Store-Stub**, auch wenn Python installiert ist: `py -0p` oder `where python`. `python -I` ignoriert `PYTHONPATH`: `sys.path` im Skript setzen.
- **`MAX_PATH`-Fehler im Workspace:** `nodeLinker: hoisted` in `pnpm-workspace.yaml`, in `.npmrc` wirkt es nicht.
- **`ERR_PNPM_IGNORED_BUILDS`:** Eine Abhängigkeit will ein Build-Skript ausführen. Das Tool direkt starten (`node_modules/.bin/jest`); `allowBuilds` gibt nur der User frei.

## Netzpfade

- **UNC als Arbeitsordner:** Pfade als Argument übergeben, nicht als Literal in `node -e`. Tools mit Rust- oder napi-Teilen (pnpm-Store) crashen dort: auf dem Host selbst ausführen.
- **`WinError 59`** beim Kopieren: einmal wiederholen, dann Ziel und Größe prüfen.

## Dateien und Zeilenenden

- **`os.replace` → `WinError 5`:** Irgendein Handle auf das Ziel ist offen, auch ein lesendes `ZipFile`. Inhalte vorher in `bytes` lesen und schließen.
- **IDEs überschreiben ihre Projektdateien** (`.obsidian`, `.idea`, `.vscode`): nie bei offener App ändern.
- **Papierkorb:** `SendToRecycleBin` meldet manchmal ein falsches „not found“. Mit `(New-Object -ComObject Shell.Application).Namespace(10)` nachsehen.
- **Umstellung auf `eol=lf`** ändert ausgecheckte Dateien nicht: `git diff --quiet` prüfen, `\r\n` per Python ersetzen, `git add`. Der Diff bleibt leer.
- **Dauerwarnung „LF will be replaced by CRLF“:** Dateien mit `w/lf` in `git ls-files --eol` auf CRLF bringen und `eol=crlf` in `.gitattributes` setzen.

## Prozesse

- **Vor `gradlew --stop`, `taskkill` oder einem Daemon-Stopp** prüfen, ob ein Build, Sync oder Watch des Users daran hängt.
- **Ordner lässt sich nicht löschen:** Ein Gradle- oder Kotlin-Daemon hält ihn. Bleibt der Worktree-Root gesperrt, löscht ihn eine frische Session.
- **`docker exec … &` und Daemon-Threads** sterben mit dem Starter: `docker exec -d ctr sh -c '<cmd> > /tmp/out.log 2>&1'`.
- **Test-Exe mit Installer-Logik** nur mit `--per-user` oder als Dry-Run: Ein maschinenweites Setup zerstört eine Python-Installation im Benutzerprofil. Exen nie mehrfach und nur ohne Fenster starten (`CREATE_NO_WINDOW`).

## gh und sqlcmd

- **`gh` nicht gefunden:** `C:\Program Files\GitHub CLI\gh.exe`. `gh release create <pfad>#<label>` benennt die Datei nicht um, das muss vorher auf der Platte passieren.
- **`sqlcmd -E` im Bash-Tool** meldet „-E und -U/-P schließen sich aus“: in PowerShell starten. Treiber 18 braucht `-C`.
- **Gefilterter Index:** `SET QUOTED_IDENTIFIER ON`, sqlcmd startet mit OFF.
- **DDL gefahrlos prüfen:** Datei mit `BEGIN TRAN; :r skript.sql; ROLLBACK`, nicht per `printf` erzeugen.
