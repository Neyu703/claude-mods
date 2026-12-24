Standard für **jeden** langen Lauf (Import, Rename, Migration, Build), in privaten und Arbeitsprojekten; Farben/Themes siehe `theme-switcher.md`, Allgemeines `../SKILL.md`.

## Prinzip

Kein echtes Terminal, sondern ein **vorab geplante Schrittliste**, die per Polling (300 ms) aktualisiert wird. Server meldet, Oberfläche zeichnet nur.

- **Server:** Lauf in Hintergrund-Thread. `JobProgress` (threadsicher, Lock) hält `steps` mit `id, label, status (pending|running|ok|error|skipped), detail, started_ms, duration_ms, current, total, group`. API: `plan`, `begin`, `advance(current,total)`, `finish`, `fail`, `skip`, `skip_pending`; Kontextmanager `with progress.step("id") as scope: scope.detail = "…"` (begin → finish, bei Ausnahme fail + weiterwerfen). Basisklasse `ProgressReporter` tut nichts (Tests, alte Pfade). Ein Fehler im Melder darf den Lauf nie beeinflussen (alles abfangen).
- **Alle Schritte vorab als `pending` anzeigen** (auch spätere und bedingte), nicht erst beim Start; nicht ausgeführte → `skipped` (durchgestrichen, mit Grund im Detail), nach Fehler `skip_pending()`.
- **Client:** `GET /api/job?id=` liefert `{state, elapsed_ms, steps, confirm, result, error}`. Zeilen **einmal** bauen (Schlüssel aus `id|group`, nur bei geänderter Liste neu), danach nur bestehende Zeilen per `textContent`/Klassen aktualisieren → kein Flackern, Scrollposition bleibt. Laufende Dauer zwischen Polls per Timer (`data-started`) weiterzählen. Aktuellen Schritt mit `scrollIntoView({block:"nearest"})` einmal je Wechsel. Polling endet bei `state != running`; mehrere fehlgeschlagene Polls hintereinander → klare Fehlermeldung, nicht endlos retry.
- **Bestätigungs-Gate:** Vor irreversiblem Schritt blockiert der Server (`gate.wait_for_decision()`, Timeout → Rollback), Client zeigt Panel Bestätigen/Verwerfen mit Restzeit, Entscheidung per POST zurück. Alles Vorherige in einer offenen Transaktion; Verwerfen/Fehler macht Datenbank **und** Dateisystem rückgängig, die Schritte dafür stehen sichtbar in der Liste.

## Optik

- Container `.term`: Flex-Spalte, `background:#0a0e15`, 1px `--line`, Radius 12, `Consolas, monospace 13.5px`, Text `#d6deeb`, `overflow:hidden`. Kopf (Titel links, Gesamtzeit rechts, `border-bottom #1f2a3d`, fett) → **6px-Gesamtbalken** (`#4cc98a`, `transition: width .25s`) → scrollbarer Körper (`flex:1; min-height:0; overflow:auto`) → Abschlusszeile.
- Zeile `.jobstep`: Grid `22px | minmax(180px,1fr) | 190px | minmax(100px,auto) | 70px` = Symbol, Label, optionaler Mini-Balken+`n/m`, Detail (rechtsbündig, Ellipsis), Dauer; `gap 10px`, `min-height:20px`. Kinder (`group`) 18px eingerückt unter grauer Gruppenüberschrift. Pending-Label `#7f8ba3`, skipped `#5d6a82` + durchgestrichen. Der Mini-Balken nutzt `visibility` (nicht `display`), damit das Raster stabil bleibt.
- Symbole: `·` pending, `✓` ok `#4cc98a`, `✕` error `#ff7a76`, `–` skipped, running = **Spinner**. Detail/Dauer in `#93a0ba`/`#7f8ba3`, Zahlen `tabular-nums`.
- **Spinner ohne Wackeln:** feste Zelle (22×20, `display:flex; center`), Ring als `::before` 14px, `2px` Rand `#2b3a57` mit `border-top-color:#5b8cff`, `animation: spin .9s linear infinite`, `will-change: transform`. Alle laufenden Spinner in **gleicher Phase** starten: beim ersten Mal `--spin-phase: -(performance.now() % 900)ms` als `animation-delay` setzen und nicht bei jedem Poll neu. `prefers-reduced-motion`: Dauer 2.4s bzw. Animation aus.
- Abschlusszeile `.jobend`: ok grün, Fehler `#3a1918`-Hintergrund + `#ff7a76`, Warnung (Gate) `#382a10` + `#f0b04a`; rechts Buttons „Schließen" und primär „Zum Verlauf". Während des Laufs Navigation sperren, danach freigeben. Gleichzeitig Statusleiste unten: „Titel – Schritt n von m: Label (aktuell/gesamt)" mit Prozent.
- Fertigkeitsregeln: Fehler- und Abbruchtexte vollständig anzeigen; Dauer jedes Schritts stehen lassen (macht Langsames sichtbar); Texte deutsch, Umlaute echt.

## Zweite Umsetzung: Marker-Variante

Läuft kein eigener Code mit Fortschrittsmelder, sondern ein fremder Prozess (Build-Skript), gibt dieser Marker aus: Zeile `STEP <Name>` auf stdout. Der Server beendet damit den vorherigen Schritt und startet den nächsten; Prozessende schließt den letzten (Exit 0 = ok, sonst error). Schritte werden **nicht vorab** geplant (kein `pending`), nur ohne Marker gilt eine Standardliste (starten, läuft, Ergebnis). Das Rohlog bleibt darunter aufklappbar, bei Fehler automatisch offen. Optik und Spinner-Phase wie oben; Zeilen nur bei geänderter Schrittliste neu bauen, Dauern per `textContent`.

## Fallen

- Spinner als `inline-block` direkt im Grid → wackelt (Bruchteil-Pixel-Mitte); immer feste Zelle.
- Zeilen bei jedem Poll per `innerHTML` neu bauen → Flackern, Scroll springt.
- UI-Timeout für Abfragen nie kleiner als das DB-Timeout, sonst bricht die Oberfläche vor der Datenbank ab.
