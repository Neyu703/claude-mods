**Ziel:** Bei jedem langen Lauf (Import, Rename, Migration, Build) ist sichtbar, was läuft, was noch kommt und was wie lange gedauert hat.

## Mach

- **Schritte vorab planen:** alle sofort als `pending` zeigen, auch bedingte. Nicht Ausgeführtes wird `skipped` mit Grund, nach einem Fehler der ganze Rest.
- **Server:** Lauf im Hintergrund-Thread, threadsicheres `JobProgress` mit `steps`: `id, label, status (pending|running|ok|error|skipped), detail, started_ms, duration_ms, current, total, group`. Methoden `plan`, `begin`, `advance`, `finish`, `fail`, `skip`, dazu `with progress.step("id") as scope`. Ein Fehler im Melder stoppt nie den Lauf; eine Basisklasse, die nichts tut, reicht für Tests.
- **Client:** alle 300 ms `GET /api/job?id=` → `{state, elapsed_ms, steps, confirm, result, error}`. Zeilen einmal bauen (Schlüssel `id|group`), danach nur `textContent` und Klassen ändern. Die Dauer zählt zwischen den Polls per Timer weiter, der laufende Schritt kommt einmal per `scrollIntoView({block: "nearest"})` ins Bild. Schluss bei `state != running` oder nach mehreren Fehlschlägen mit klarer Meldung.
- **Vor Unumkehrbarem bestätigen:** Der Server wartet (Timeout = Rollback), der Client zeigt Bestätigen und Verwerfen mit Restzeit. Verwerfen macht Datenbank und Dateisystem rückgängig, sichtbar als eigene Schritte.
- Navigation während des Laufs sperren. Statusleiste: „Titel – Schritt n von m: Label (aktuell/gesamt)“. Fehlertexte vollständig zeigen, Dauern stehen lassen.
- **Fremder Prozess ohne Melder** (Build-Skript): Er schreibt `STEP <Name>` auf stdout. Jede Zeile beendet den vorigen Schritt, das Prozessende den letzten (Exit 0 = ok). Rohlog darunter aufklappbar, bei Fehler offen.

## Optik

- `.term`: Flex-Spalte, `#0a0e15`, 1px Linie, Radius 12, `Consolas, monospace 13.5px`, Text `#d6deeb`. Kopf mit Titel und Gesamtzeit, 6px-Gesamtbalken `#4cc98a`, scrollender Körper (`flex: 1; min-height: 0`), Abschlusszeile.
- `.jobstep`: Grid `22px | minmax(180px,1fr) | 190px | minmax(100px,auto) | 70px` für Symbol, Label, Mini-Balken mit `n/m`, Detail, Dauer. Zahlen `tabular-nums`, Gruppen 18px eingerückt.
- Symbole: `·` pending, `✓` `#4cc98a`, `✕` `#ff7a76`, `–` skipped (durchgestrichen), Spinner für running.
- Abschlusszeile: ok grün, Fehler `#ff7a76` auf `#3a1918`, Warnung `#f0b04a` auf `#382a10`; rechts „Schließen“ und primär „Zum Verlauf“.

## Fallen

- Spinner wackelt als `inline-block` im Grid: feste Zelle 22×20 mit zentriertem Flex, Ring 14px als `::before`, `.9s linear`. Alle laufen in gleicher Phase, wenn `animation-delay` einmal `-(performance.now() % 900)ms` bekommt. `prefers-reduced-motion` beachten.
- Mini-Balken mit `visibility` statt `display` ausblenden, sonst springt das Raster. `innerHTML` je Poll flackert.
- UI-Timeout nie kleiner als das DB-Timeout.

Farben und Themes: `theme-switcher.md`. Allgemeines: `../SKILL.md`.
