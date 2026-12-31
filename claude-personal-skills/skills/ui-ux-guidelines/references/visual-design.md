**Ziel:** Hierarchie entsteht über Größe, Helligkeit, Farbe, Abstand und Platz, mit wenigen bewussten Sprüngen. Ergänzt `../SKILL.md`. Zahlen sind Startwerte.

## Ablauf

Layout und Hierarchie erst in Graustufen, dann Icons, Schatten, Farbe. Großzügig starten, Weißraum zurücknehmen. Skalen für Abstand, Typo, Farbe und Schatten vorab festlegen.

## Gruppieren

- **Nähe** schlägt Farbe und Form: Zusammengehöriges eng (8 px Label–Feld), Getrenntes weit (32 px zwischen Abschnitten), dann braucht es keine Linien. Drei Abstände pro Ansicht (8/16/32) reichen meist, krumme Werte (13, 15, 19) auf die Skala ziehen. Abstand wächst mit der Schrift: unter einem 48-px-Titel rund 32 px.
- **Fläche** nur, wo Gruppierung nötig ist. **Gleiches Aussehen** heißt gleiche Funktion. Wenige gemeinsame Fluchtlinien, eine einzelne abweichende Kante wirkt wie ein Fehler. Abgeschnittene Ränder zeigen „scrollbar“.
- **Einstellungen:** ab etwa sieben Zeilen Gruppen mit Titel. Der aktuelle Wert steht in der Zeile („Sprache: Deutsch“). Ein Pfeil heißt „öffnet eine Seite“, Schalter und Aktionen wie „Abmelden“ haben keinen. „Konto löschen“ steht ganz unten, allein, in roter Schrift, mit Bestätigung.
- Interaktives bleibt über Kontrast und Form erkennbar. Hover- und Auswahlflächen ragen seitlich über den Text hinaus, der Text bleibt auf der Fluchtlinie.

## Tiefe

- Listenblöcke leicht tönen, statt jede Zeile zu umranden. Eingabefelder und Bedienelemente behalten eine Grenze mit 3:1. Licht kommt von oben, je größer die schwebende Fläche, desto tiefer der Schatten.
- Schwebendes: weicher Umgebungsschatten, enger Kontaktschatten, feine helle Kante oben. Auf Dunkel z. B. `0 24px 48px -12px #00000073` und `0 2px 4px #00000099`. Nicht auf jeder Karte.
- **Glas** (wo erlaubt, siehe Kern): `backdrop-filter` immer mit `saturate(180%)` und heller 1px-Kante (`rgb(255 255 255 / 0.5)`), sonst wirkt es grau. Unschärfe und Tönung aller Flächen aus einer Variablen rechnen, z. B. `blur(calc(2px + var(--glass) * 22px))`. Tönung mindestens 50 % Weiß unter schwarzem, 55 % Schwarz unter weißem Text, sonst entscheidet der Hintergrund über die Lesbarkeit.
- **Schein aus dem Bild:** nur hinter dem einen Cover oder Video, um das es gerade geht (Player, Detailseite), am besten auf Dunkel. Unscharfe Kopie dahinter: `blur(40px) saturate(1.8)`, `scale: 1.1`, nicht animiert. Nie in Listen, hinter Karten oder Buttons.
- Dark Mode: näher am Betrachter heißt hellere Fläche. Auf farbigem Grund den Schatten im Farbton tönen.
- Modaler Dialog dunkelt den Hintergrund ab, ein Panel zum Weiterarbeiten nicht.

## Typografie

- Skala mit einem Verhältnis (1,2 bis 1,5) und etwa fünf Größen. Headlines per `clamp()`, immer mit `rem`-Anteil: `clamp(2rem, 1rem + 5vw, 4rem)`, sonst wächst die Schrift beim Zoomen nicht mit. Zeilenhöhe: UI 1,2–1,4, Fließtext 1,4–1,8, große Überschriften 1,05–1,2.
- Laufweite nach Größe: Überschriften um −0,02em, Fließtext 0, sehr Kleines leicht weiter.
- `tabular-nums` für Spalten und Live-Werte, `slashed-zero` für Artikel- und Ticketnummern, `text-wrap: balance` für Überschriften, `pretty` für Absätze. Große Zitate mit hängendem Anführungszeichen.
- Anführungszeichen und Apostroph passend zur Sprache: deutsch „…“ und ’, englisch “…” und ’. Gerade nur in Code und kopierbaren Werten.
- `hyphens: auto` mit richtigem `lang` in schmalen Spalten, nicht für Überschriften, Namen und Codes.

### Umsetzung im CSS

- **Fetter aktiver Tab** verschiebt nichts: `.tab` als `inline-grid`, Label und `.tab::after { content: attr(data-text); font-weight: 700; visibility: hidden }` beide in `grid-area: 1 / 1`.
- **Innenabstand im Button** aus der Schrift statt in Pixeln, dann wirkt er rundum gleich. Einmal in der Komponente: `--py: 0.5em; --px: calc(var(--py) + (1lh - 1cap) / 2); padding: var(--py) var(--px); gap: var(--px)`. Icon: `height: 1lh; aspect-ratio: 1; margin-inline: calc(var(--py) - var(--px))`. `min-height` für Touch bleibt nötig (14 px Schrift ergibt 35 px). Festes `padding` davor, die Formel in `@supports (width: 1cap) and (width: 1lh)` (Chrome 118, Safari 17.2, Firefox 120). Krumme Pixel und breitere Seiten sind hier erlaubt.
- **Text genau mittig** ginge auch mit `text-box: trim-both cap alphabetic` (Chrome 133, Safari 18.2, Firefox 154), dann reichen gleiche Werte rundum: nie beides zusammen, Höhe danach prüfen.
- **Kartentitel** höchstens zwei Zeilen: `display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden`. Nur, wenn der volle Titel einen Klick weiter steht und sich Einträge nicht erst am Ende unterscheiden.
- **Dateinamen** in der Mitte kürzen, die Endung bleibt: Name `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, Endung `flex-shrink: 0`. Voll erreichbar auch per Tastatur und Touch.
- **Links** mit `text-underline-offset: 0.2em`. **Fußnoten** mit `sup { line-height: 0; position: relative; vertical-align: baseline; top: -0.5em }`, sonst wird die Zeile höher.

## Farbe

- 60 % neutral, 30 % Panels und Text, 10 % Akzent. Neutraltöne mit einem Hauch Palettenfarbe, alle warm oder alle kühl.
- **Kräftig ist nur das Wichtigste,** meist die Primäraktion. Nebenaktionen (Export, Filter) und Badges bleiben neutral oder blass, Löschen in Tabellenzeilen auch: Kräftig rot ist erst der Bestätigen-Button.
- **Detail färben, nicht die Fläche:** In Meldungen und Statuskarten trägt das Icon die Farbe, der Text nennt den Status. Vollflächig nur, was alles andere blockiert.
- **Eine Bedeutung pro Farbe:** Ist Rot Löschen und Fehler, wird „Neu“ nicht rot. Der Akzent kehrt an wenigen verwandten Stellen wieder (Primäraktion, aktiver Navigationspunkt, wichtigste Datenlinie), nie als Deko.
- **Kombinieren:** Nachbarn auf dem Farbkreis oder ein Gegenpol als einzelner Akzent. Diagramm: eine Farbe je Datenreihe, der Gegenpol nur für den hervorgehobenen Wert. Müssen Kategorien unterscheidbar sein, Helligkeit staffeln und direkt beschriften.
- Abstufungen in OKLCH: Hue konstant, Helligkeit gleichmäßig, Chroma an den Enden zurück. Kontrast danach prüfen.
- **Zustandsfarben ableiten** statt eigene Hexwerte: Hover `color-mix(in oklab, var(--accent) 90%, black)`, Pressed 80 %, getönte Fläche 12 % mit `var(--surface)`. Unter heller Schrift dunkler mischen, nie heller, sonst sinkt der Kontrast.
- Begründete Verläufe (Scrim) mit mehreren Stufen und Ease-Kurve, sonst sieht man die Kante.
- **Liquid Glass mit Lichtbrechung** (`backdrop-filter: url()` mit `feDisplacementMap`) rendert verlässlich nur in Chromium. Nur als Zusatz über dem normalen Glas, nie nötig zum Lesen; `@supports` erkennt den Ausfall in Safari nicht.
- **Farbstufen** einer Farbe behalten den Farbton. **Verläufe** (auch Abdunklungen über Bildern) laufen mit Zwischenstufen aus, sonst bleibt eine sichtbare Kante.
- **Deko-Verlauf:** drei Farben, die dunkelste verankert, die hellste läuft weich aus; feines Korn (SVG `feTurbulence`) gegen Streifen. Nur, wenn Text darüber überall den Kontrast hält: helle Töne werden dunkel abgemischt schnell matschig.
- **Deko-Textur** passend zur Marke statt überall Korn: ASCII-Verlauf für Dev-Tools, 1-Bit-Dither für Indie-Games, Duotone-Dither wie gedruckt, Dot-Matrix für Hardware. Weitere zur Auswahl: Filz, Riffelglas, Thermo-Verlauf, Wasserringe, Blaupause-Raster, Halftone, Papier, Höhenlinien, Pixel-Mosaik, Linsenverzerrung, Punktraster. Text bleibt auf ruhiger Fläche.

## Text auf einen Blick

Für Hero-Headline, Titelfolie, Vorschaubild, Social-Cover, Toast, Push-Nachricht und Wandanzeige, nicht für Fließtext.

- Eine Aussage, höchstens drei Zeilen. Der Rest steht in der Unterzeile oder auf der nächsten Seite.
- Wirkt sie schwach: erst Wörter streichen, dann vergrößern.
- Normale Groß- und Kleinschreibung, Großbuchstaben nur für einzelne kurze Wörter (Status, Label).
- Wo Leute neu einsteigen, dieselbe Aussage: Cover, erste Sekunde und Bildtext, Anzeige und Zielseite, Push-Nachricht und geöffneter Bildschirm. Innerhalb einer Seite nie wiederholen.
- **Push und Toast:** das entscheidende Wort zuerst („Geliefert: Ramen an der Tür“ statt „Gute Neuigkeiten …“), das Ende wird abgeschnitten.
- **Ein-Sekunden-Test:** in echter Größe kurz ansehen, wegschauen. Bleibt die Aussage nicht hängen, kürzen.

## Wahrnehmung

- Nutzer scannen in F-Form: aussagekräftige Überschriften, Schlüsselwörter an den Absatzanfang.
- Bekannte Muster nutzen (Jakob’s law). Auswahl verkleinern, gruppieren, vorwählen (Hick’s law).
- **Blickrichtung lenkt:** Eine Person im Foto, die zu Headline oder Produkt schaut, zieht den Blick dorthin; in die Kamera geschaut, aufs Gesicht.
- Wichtigstes an Anfang oder Ende einer Reihe, außer bei fester Ordnung (Serial position).
- Restliche Schritte zeigen („noch 2 von 5“), Erledigtes abhaken, keinen Fortschritt schenken (Goal gradient).

## Lass

- Abkürzungen als Kapitälchen (`all-small-caps`): Den meisten UI-Schriften fehlen echte, CSV oder PDF werden schlechter lesbar.
