---
name: ui-ux-guidelines
description: 'UI/UX rules for building, optimising, styling or reviewing any interface; always load first for any task that changes or judges something visible, even one concrete instruction (a colour, a size, a position): website, web app, artifact, dashboard, form, component. Covers interaction states, forms, spacing, typography, colour, motion, responsive layout, accessibility, avoiding the AI look, theme switchers and progress views for long runs. Triggered by "UI/UX optimieren", "UI verbessern", "das muss so aussehen", "UI bauen", "Website", "Artefakt erstellen", "Design", "schön machen".'
---

> Generated from `~/.claude/Memory/reference-ui-ux-guidelines.md` by `build.py` — edit the memory file, not this one.
> Outside Claude Code (claude.ai chat, mobile, Cowork): the browser pane and local paths don't apply; check artifacts against the listed test sizes by reasoning instead.

**Ziel:** Oberflächen, die in jedem Zustand und auf jeder Bildschirmgröße funktionieren und nicht nach KI aussehen.

Maßstab: Nielsen, Shneiderman, ISO 9241-110, WCAG 2.2 AA, Apple HIG, Material 3, Fluent. Maße nativer Plattformen in der Live-Doku nachschlagen. `[M]` = Faustregel, nicht an der Primärquelle geprüft. CSS-Fallen: Skill `frontend-patterns`.

## Wann das gilt

Bei jeder Aufgabe, die Sichtbares ändert oder bewertet, auch bei einer einzelnen Ansage („Button grün“), in jedem Projekt, außer der User sagt etwas anderes. **Die Ansage genau so umsetzen;** die Regeln füllen nur, was sie offenlässt (Zustände, Kontrast, Bildschirmgrößen). Widerspricht sie einer Regel: umsetzen und das in einem Satz nennen. Ein Designsystem liefert Tokens und Komponenten, keine Ausnahme.

## Pflichtlektüre je Aufgabe

| Aufgabe | Lesen vor dem ersten Code und vor der ersten Empfehlung, auch bei einer reinen Einschätzung |
|---|---|
| Bestehendes optimieren, verschönern, prüfen („UI/UX optimieren“) | alle drei: `references/motion.md`, `references/visual-design.md`, `references/form-factors.md` |
| Animation, Übergänge, Scroll-Effekte, Gesten, Drag-and-drop, Laden, Feedback | `references/motion.md` |
| neues Layout, Styling, Farben, Typografie, Headlines | `references/visual-design.md` |
| neues Layout, Responsive, Navigation, native Ziele | `references/form-factors.md` |
| Hell/Dunkel-Umschalter, Farbpaletten | `references/theme-switcher.md` |
| langer Lauf mit Fortschrittsanzeige | `references/job-progress.md` |

## Ablauf

1. **Richtung festlegen, vor dem ersten Code:** Referenzprodukt oder Screenshot, Stimmung in drei Wörtern, Display- und Body-Schrift, Palette aus dem Produkt. Bei eigener Marke 2–3 Varianten nebeneinander zeigen; die Wahl wird zum Designsystem des Projekts.
2. **Ein Bild vom User ist die Qualitätslatte.** Was sich nicht erzeugen lässt (3D-Modelle, Fotos, Illustrationen): frei lizenzierte Vorlage suchen, Quelle, Größe und Lizenz nennen, vor dem Download fragen.
3. **Bauen** mit allen Zuständen, zentral in der Komponente.
4. **Prüfen** im Browser: 375 px, Phone quer, 768/1024, 1440, ≥2560, 200 % Zoom, Reduced Motion, beide Themes, langsame Verbindung; Handy-Ziele auch auf einem echten Gerät, sonst sagen, dass das fehlt. Danach die Liste „Anti-KI-Look“ durchgehen und mit Screenshot nachbessern.

## Grundregeln

- **Hierarchie:** Wichtigstes oben. Gruppieren über Abstand, dann Fläche, zuletzt Linien. Eine Primäraktion pro Ansicht, pro Schritt nur das Nötige, selten Gebrauchtes erst auf Anfrage.
- **Raster:** Vielfache von 4. Radien konzentrisch: innen = max(0, außen − Abstand). Asymmetrische Icons (Play, Pfeile) um 1–2 px optisch zentrieren (nacktes Play-Dreieck: 1/6 seiner Breite nach rechts), auf der Icon-Seite eines Buttons weniger Padding.
- **Ziele:** ≥44–48 px bei Touch, ≥24 px bei Maus, ohne Überlappung. Darf das Layout nicht wachsen, vergrößert ein unsichtbares `::before` die Trefferfläche.
- **Typo:** 1–2 Schriften, 50–75 Zeichen pro Zeile auch auf Ultrawide, linksbündig, ≥12 px, Fließtext nie in Light. Vergrößerter Text darf umbrechen, nie abgeschnitten werden.
- **Farbe:** semantische Tokens statt Hex. Kontrast 4,5:1 für Text, 3:1 für großen Text (24 px, fett 18,7 px), UI-Grenzen und Fokusring. Information nie nur über Farbe. Eine Akzentfarbe. Dark Mode nur, wenn vorgesehen, dann vollständig.
- **Glass** nur für schwebende Navigation und Popover, mit Fallback-Hintergrund und kräftigem statt grauem Text, nie zwei helle Flächen übereinander, bei `prefers-reduced-transparency` deckend.
- **Modals** nur bei klarem Nutzen, nie beim Start, nie gestapelt, immer mit Abbrechen, höchstens drei Buttons mit Verben statt „OK“. Vor Datenverlust bestätigen oder Undo.
- **Navigation:** ≤5 Ziele mit Icon und kurzem Label, keine Aktionen, nie versteckt. Menüs bis etwa sieben Einträge je Ebene. Badges nur für Kritisches. Zuletzt Verwendetes mit einem Klick, wo Nutzer oft zurückkehren.
- **Texte:** Verb-Buttons, kein „wir“, Groß- und Kleinschreibung je Elementtyp gleich. Fehler stehen am Feld und nennen die Lösung, ohne Schuld und „Oops“. „tippen“ auf Touch, „klicken“ bei Maus.
- **Eingaben:** alles per Tastatur, jede Geste auch per Klick. Was das System weiß oder ableiten kann, fragt es nicht ab, zeigt es aber änderbar an. Bekanntes vorbelegen, nie Kosten, Abos oder Einwilligungen. `autocomplete` setzen. Tolerant annehmen („15 jan 2026“), normalisiert zurückzeigen, bei Mehrdeutigkeit (01/02) fragen. Suche verzeiht Tippfehler. Erfülltes sofort zeigen, Fehler erst nach Verlassen des Felds. Externe Adressdienste nur nach Freigabe.
- **Abbrüche:** Eingaben überleben Offline, Timeout, abgelaufene Anmeldung und eine geschlossene App, danach geht es an derselben Stelle weiter. Doppelt Ausgelöstes wirkt einmal. Veraltete Daten oder Rechte werden benannt, mit dem nächsten Schritt.
- **Folgen früh zeigen:** Vorschau statt Überraschung nach dem Speichern; Endsumme und Zusatzkosten nicht erst im letzten Schritt. Befürchtet man beim Klick etwas, steht klein unter dem Button, was passiert („Noch wird nichts abgebucht“), nur wenn es stimmt.
- **Primäraktion erreichbar:** Auf langen Seiten bleibt die Aktionsleiste sichtbar, ohne Inhalt oder Fokus zu verdecken; sie ersetzt Wiederholungen in jedem Abschnitt. In Auswahllisten wählt die Karte, ein gemeinsamer Button schließt ab. Auf dem Handy steht die häufige Hauptaktion unten und breit (Daumenzone), Folgenschweres nicht direkt daneben.
- **Nichts nur bei Hover:** Die wichtigste Zeilenaktion steht zurückhaltend da, der Rest im ⋯-Menü mit `aria-label`. Erst bei Hover nur in dichten Desktop-Tabellen, dann auch bei `:focus-within` und dauerhaft unter `(hover: none)`.
- **Icons beschriften.** Nur Schließen und Suche dürfen ohne Label stehen, mit `aria-label` und Tooltip.
- **Nichts springt:** Platz für spät Ladendes reservieren (`min-height`, `aspect-ratio`) und behalten, auch wenn nichts kommt. Hinweise darüberlegen, ohne fokussierte Felder zu verdecken, neue Einträge per Knopf ankündigen („2 neue Einträge“), Ersatzschrift mit `size-adjust` angleichen.
- **Toasts** schließen sich nur bei folgenlosem Erfolg selbst: mit Ablauflinie, Dauer nach Textlänge, Pause bei Hover und Fokus, ohne X. Fehler, Warnungen und Toasts mit Aktion bleiben. Wiederholungen als ×n.
- **Medien:** Autoplay nur stumm und mit Pause-Taste, nichts blinkt.
- **Logik** bleibt außerhalb der Oberfläche, wenn sie auch ohne sie gebraucht wird.

## Interaktions-States (jedes Element, immer)

Ein fehlender Zustand ist ein Bug. Alles Klickbare hat default, hover, pressed, focus-visible und disabled, dazu:

| Element | Zusätzlich |
|---|---|
| Button | loading: Spinner im Button, gleiche Breite, `aria-busy`, gegen Doppelklick gesperrt. Label einzeilig, bei Platzmangel Buttons stapeln |
| Link | visited, wo sinnvoll. Im Fließtext immer unterstrichen |
| Textfeld, Select | filled, invalid, valid, read-only. Fehler mit Rahmen und Icon oder Text. Placeholder ersetzt kein Label |
| Checkbox, Radio, Switch | checked, unchecked, indeterminate. Das ganze Label ist klickbar |
| Tab, Nav, Segmented | selected mit `aria-current` oder `aria-selected` |
| Karte, Zeile | selected, dragging. Die ganze Fläche ist klickbar |
| Liste, Tabelle, Seite | loading, empty mit nächstem Schritt, error mit Retry, partial, offline |

- Hover subtil (4–8 % Helligkeit), nur unter `@media (hover: hover) and (pointer: fine)`. Pressed deutlicher (`scale(0.97)`), auch auf Touch. Übergänge 100–150 ms `[M]`.
- Fokus: eigener Ring, 2 px mit 2 px Abstand, nie `outline: none` ohne Ersatz.
- Disabled: 40–50 % Deckkraft, kein Hover, bei Unklarheit ein Hinweis, warum. Auch bei `prefers-contrast: more` prüfen.

## 19 UX- & Animationsprinzipien

Bei jeder UI-Arbeit prüfen, nur mit Zweck einsetzen. Erklärung je Nummer: `references/motion.md`.

1 Rolling numbers · 2 Staggering · 3 Exaggeration · 4 Shared element transitions · 5 Origin awareness · 6 Morph · 7 Scroll snap · 8 Squash and stretch · 9 Rubber banding · 10 Labor illusion · 11 Doherty threshold · 12 Anticipation · 13 Skeleton screens · 14 Fitts’s law · 15 Von Restorff effect · 16 Change blindness · 17 Interruptible motion · 18 Peak-end rule · 19 Fling

## Anti-KI-Look

Verräterisch ist die Häufung. Jeden Treffer bewusst begründen oder ersetzen.

- **Schrift:** Inter, Roboto, Arial oder System-Stack als einzige Schrift (nur bei internen Tools erlaubt), Instrument Serif als Display, einzelne kursive oder farbige Wörter in der Headline, stark negative Laufweite, Monospace außerhalb von Code, Unterzeilen in Großbuchstaben. Die Schrift ist der größte Hebel, zuerst ändern.
- **Farbe:** Indigo-Violett-Verläufe, Verlaufstext, Creme mit Terrakotta, Fast-Schwarz mit einem grellen Akzent (Giftgrün, Zinnober), monograue Chrome, viele Abstufungen nebeneinander. Farbe nach Funktion einsetzen.
- **Layout:** dunkler Hero mit drei gleichen Karten, Karten in Karten, Bento-Raster ohne echte Gewichtung, überall gleicher Radius und gleiches Padding, Pills und Eyebrow-Zeilen ohne Funktion, nummerierte Abschnitte ohne Reihenfolge, Trennlinien überall, farbiger Balken am linken Rand. Stattdessen Asymmetrie und unterschiedliche Gewichte.
- **Effekte:** Schatten auf allem, Glow (außer als Schein aus einem Cover oder Video, siehe Visual Design), 3D-Blobs, Dithering, Partikel, Konfetti bei Alltagsaktionen, gepunktete Weltkugeln, leuchtende Diagrammlinien, Schein-Oberflächen mit erfundenen Details, grüner Punkt ohne echten Live-Status, ungefragter Dark Mode, alles blendet gleich ein.
- **Icons:** generische Thin-Line-Icons, Emoji als Icon, Pfeil auf jedem Button, angehängtes „→“ an Link- und Button-Texten, Sparkles als KI-Zeichen. Eine passende Familie wählen, die Funktion beim Namen nennen.
- **Texte:** austauschbare Slogans, Zwei-Wort-Sätze im Doppelpack, Verneinungs-Slogans („Kein Chaos, kein Lärm“), Stimmungswörter („nahtlos“, „leise“), Dreierlisten, Gedankenstrich-Ketten, Schlagwortreihen mit Punkten, Punkt am Ende von Titeln, eine Unterzeile, die nur die Überschrift wiederholt. Jede Zeile so schreiben, dass nur dieses Produkt sie sagen könnte.
- **Belege:** nie erfundene Bewertungen, Kennzahlen, Kundenstimmen oder Firmenlogos. Nur echte, mit Einwilligung und vollem Namen, sonst weglassen. Keine verträumten KI-Fotos, lieber echte Screenshots oder kein Bild.

## Web/React-Checkliste

- Tokens als CSS Custom Properties. Abstände 4/8/12/16/24/32/48, Radien 4–8 für Controls, 12–16 für Karten und Dialoge. Größen in `rem`, Body 16–17 px.
- Breakpoints 600/840/1200/1600, Container Queries für Komponenten, `(max-height: 480px)` für Phone quer. `svh` für bildschirmfüllende Bereiche, `dvh` springt mit der Browserleiste.
- Kein seitliches Scrollen bei 320 px: `overflow-wrap: anywhere`, breite Tabellen im eigenen Container, nie `overflow-x: hidden` auf `body`.
- Semantisches HTML, Labels an allen Feldern, Fehler per `aria-describedby`.
- Bilder mit `srcset` bis 2x und 3x (Handys haben mehr Gerätepixel), `aspect-ratio`, `object-fit: cover` und Lazy Loading, Icons als SVG.
- Öffentliche Seiten: `<title>`, Meta-Description, `og:title`, `og:description`, `og:image` (1200×630), Favicon über 48×48, 180×180 fürs iPhone, 192 und 512 für Web-Apps, eigene 404-Seite (Status 404) mit Weg zurück.
