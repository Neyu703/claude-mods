Lesen bei neuem Layout, Styling, Farben und Typografie.

## UI-/Visual-Design-Prinzipien (User-Wunsch 2026-12-09, Ergänzung zu den UX-Prinzipien)

Recherchiert am 2026-12-09 (NN/g, Laws of UX, IxDF, Toptal, Figma). `[M]` = nur Sekundärquelle oder Faustregel. Ergänzt die Regeln zu Hierarchie, Raster, Typo und Farbe im Kern `../SKILL.md`, wiederholt sie nicht.

**Fundament (NN/g):** Visuelles Design ruht auf fünf Prinzipien: **Scale, Visual Hierarchy, Balance, Contrast, Gestalt**. Hierarchie entsteht über Größe, Helligkeitswert, Farbe, Abstand und Platzierung; das Ergebnis mit Nutzern testen, nicht nur nach Gefühl beurteilen. Überall Farbe/Kontrast hochdrehen macht nichts wichtig (G2): wenige, bewusste Kontrastsprünge.

**Gestalt (Gruppierung)**
- **Proximity**: Nähe überstimmt andere Gruppierungshinweise wie gleiche Farbe oder Form (NN/g). Abstände sind das stärkste Gruppierungsmittel: Zusammengehöriges eng, Getrenntes deutlich weiter, nie gleichmäßig überall. Richtwert: 8 px zwischen Label und Feld, 32 px zwischen Abschnitten, dann braucht es keine Trennlinien (DgVo33kB_Tt).
- **Common region**: Elemente in derselben geschlossenen Fläche (Karte, Panel, Hintergrund) wirken als Gruppe. Fläche nur setzen, wo Gruppierung nötig ist, sonst Karten in Karten (siehe Anti-KI-Look im Kern).
- **Similarity**: gleiches Aussehen = gleiche Funktion; alle Buttons gleich, alle Links gleich. Zu viel Gleichförmigkeit schwächt die Hierarchie und versteckt Interaktives (Toptal).
- **Continuity**: Elemente auf einer Linie oder Kurve gelten als verbunden; Ausrichtung an gemeinsamen Kanten, Stepper/Timelines nutzen das. Wenige gemeinsame Fluchtlinien pro Ansicht; eine einzelne abweichende Kante wirkt wie ein Fehler (Dg2mDu4Rx75).
- **Closure**: unvollständige Formen werden ergänzt; Icons und Skeletons dürfen reduziert sein, abgeschnittene Listenränder signalisieren „scrollbar".
- **Figure-ground**: Vordergrund muss sich klar vom Hintergrund trennen (Dialog über Scrim, aktive Nav-Zeile); Voraussetzung für Modals und Overlays.

**Interaktives erkennbar machen**
- **Signifiers**: Norman rät, sichtbare Hinweise (Signifier) zu betonen statt nur von Affordances zu reden. Flat Design ist nicht das Problem, aber Aktionen müssen wahrnehmbar bleiben: Kontrast, Form, Hover/Pressed (NN/g). Passt zu den Interaktions-States im Kern.
- **Hervorhebung ragt über den Text hinaus**: Hover- und Auswahlflächen bekommen seitlich Luft, der Text bleibt auf der Fluchtlinie der Umgebung (Dg2mDu4Rx75). Scrollbar-Falle dabei: `frontend-patterns`-Skill.

**Tiefe und Flächen** `[M]` (Refactoring UI, Wathan & Schoger 2018, nur aus Zusammenfassungen)
- **Elevation**: kleine Schatten für leicht angehobene, große für schwebende Elemente; zwei Ebenen (weicher Umgebungsschatten + engerer Direktschatten), konsistente Lichtrichtung von oben. Ohne Schatten-Designsprache: Hintergrundstufen oder Rahmen statt Schatten. Dritte Ebene: feine helle Kantenlinie oben; Beispielwerte aus dem Post für Schwebendes auf Dunkel: Umgebung `0 24px 48px -12px #00000073`, Kontakt `0 2px 4px #00000099`, nicht auf jede Karte (Anti-KI-Look). Im Dark Mode gilt: je näher am Betrachter, desto hellere Fläche, statt stärkerer Schatten (shiv.remastered, 2026-12-06, DgnCFaVy5Zi). Auf farbigem Grund den Schatten im Farbton des Untergrunds tönen, Grau wirkt dort schmutzig (Dg2mDu4Rx75). Je größer die schwebende Fläche, desto tiefer der Schatten; bei einem modalen Dialog wird der Hintergrund abgedunkelt und darf leicht zurücktreten (DgTFLQespZg, anthonyalxnder, 2026-11-28). Ein Panel, neben dem man weiterarbeitet, bekommt keine Abdunklung (Emil Kowalski, Skill `apple-design`).
- **Rahmen sparsam**: erst Hintergrundkontrast, Schatten oder Abstand zur Trennung, Rahmen nur subtil. Listenblöcke und Abschnitte leicht tönen, statt jede Zeile zu umranden. Eingabefelder und Bedienelemente behalten eine erkennbare Grenze mit 3:1 (Kern, Farbe) (DhFhyPdJP4n, Einschränkung ergänzt).
- **Constrained scales**: Skalen für Abstand, Typo, Farbe und Schatten vorab festlegen statt Werte ad hoc zu wählen (deckt sich mit 4er-Raster und Tokens im Kern).
- **Farbabstufungen (OKLCH)**: Hue konstant halten, Helligkeit in gleichmäßigen Schritten ändern, Chroma an den sehr hellen und sehr dunklen Enden zurücknehmen (sRGB-Grenze). Kontrast danach separat prüfen, die Skala garantiert ihn nicht.
- **Weiche Verläufe**: Wo ein Verlauf begründet ist (z. B. Scrim über einem Bild), mehrere Zwischenstufen mit Ease-Kurve statt linear, sonst ist die Kante sichtbar (Dg2mDu4Rx75).
- **Hierarchie-Workflow**: erst Layout und Hierarchie in Graustufen/ohne Details, dann Icons/Schatten/Farbe; großzügig starten und Weißraum zurücknehmen.

**Abstände** `[M]` (designmotionhq, 2026-11-29, DgVo33kB_Tt; Werte aus dem Post, Startwerte)
- **Drei Rollen pro Ansicht**: eng, normal, Abschnitt (8/16/32) reichen meist. Ein weiterer Wert braucht einen Grund und kommt aus der Spacing-Skala im Kern.
- **Abstand folgt der Schriftgröße**: 16-px-Label mit 8–12 px Innenabstand, 48-px-Titel mit etwa 32 px Luft darunter.
- **Prüfen**: Raster-Overlay über den Screenshot legen und krumme Werte (13, 15, 19 px) auf die Skala ziehen. Maßgeblich bleibt das 4er-Raster samt optischer Ausrichtung, nicht jede Kante auf 8 px.

**Typografie-Zahlen** `[M]` (Community-Quellen, Startwerte, testen)
- **Modulare Skala**: ein Verhältnis (1,2 / 1,25 / 1,333 / 1,5; Bringhurst-Tradition), etwa 5 Größen, durchhalten; Fluid-Größen per `clamp()`. Der `clamp()`-Mittelwert enthält immer einen `rem`-Anteil, z. B. `clamp(2rem, 1rem + 5vw, 4rem)`, damit die Schrift beim Zoomen mitwächst (Dfzq7tSSEER, Begründung ergänzt).
- **Zeilenhöhe**: UI-Elemente ~1,2–1,4, Fließtext ~1,4–1,8; längere Zeilen brauchen mehr Zeilenhöhe.
- **Laufweite nach Größe**: Große Überschriften enger setzen (`letter-spacing` um -0,02em, Zeilenhöhe um 1,05–1,2), Fließtext bei 0, sehr kleiner Text leicht weiter; nie ein Wert für alle Größen (Emil Kowalski, Skill `apple-design`).
- **Vertikaler Rhythmus**: Zeilenhöhe als Abstandseinheit (16 px × 1,5 = 24 px → Abstände in Vielfachen), kompatibel mit dem 4er-Raster, wenn die Basis ein Vielfaches von 4 ist.
- **Codes und Nummern**: Artikel-, Serien- und Ticketnummern sowie Code mit `font-variant-numeric: slashed-zero`, damit 0 und O unterscheidbar sind; die Schrift muss es unterstützen (Dg2mDu4Rx75).
- **Zahlen mit festen Ziffernbreiten**: Beträge in Spalten und Werte, die sich live ändern (Summen, Zähler, Timer), mit `font-variant-numeric: tabular-nums`, sonst wackeln Stellen und Komma (charles.unemployed, 2026-11-09, TikTok 7706223781462674740).
- **Kein Einzelwort in der letzten Zeile**: Überschriften und kurze Texte mit `text-wrap: balance`, Absätze mit `text-wrap: pretty`; Browser ohne Unterstützung ignorieren das und umbrechen wie bisher (charles.unemployed, 2026-11-09, TikTok 7706223781462674740).
- **Hängende Anführungszeichen**: Bei großen Zitaten steht das öffnende Zeichen links außerhalb der Textkante, z. B. per negativem `text-indent`, damit alle Zeilen bündig beginnen (Dg2mDu4Rx75).

**Typografie-Details im CSS** (charles.unemployed, 2026-11-16, Dfzq7tSSEER; Tabs, Hochgestelltes und Dateinamen in Chromium nachgemessen)
- **Fette Breite reservieren**: Wird der aktive Tab fett, rücken sonst alle Nachbarn. `.tab` als `inline-grid`, Label und `.tab::after { content: attr(data-text); font-weight: 700; visibility: hidden }` beide in `grid-area: 1 / 1`.
- **Text wirklich mittig**: In Buttons und Labels sitzt Text wegen des Platzes für Unterlängen leicht zu hoch. `text-box: trim-both cap alphabetic` schneidet den Leerraum weg; danach das Padding prüfen, weil der Button niedriger wird. Chrome ab 133, Safari ab 18.2, Firefox ab 154 (MDN-Daten, 2026-12-29), ältere Browser zeigen es wie bisher.
- **Button-Innenabstand aus der Schrift berechnen** (ariakitjs, 2026-12-02, DgbZ9n4ResX; in Chromium bei 14–32 px nachgemessen): Über den Buchstaben liegt Leerraum aus der Zeilenhöhe, deshalb wirken 8 px oben und 16 px seitlich ungleich, und feste Werte passen nur zu einer Schriftgröße. `--py: 0.5em; --px: calc(var(--py) + (1lh - 1cap) / 2); padding: var(--py) var(--px); gap: var(--px)` macht den sichtbaren Abstand rundum gleich und wächst mit.
  - Icon im Button: `height: 1lh; aspect-ratio: 1; margin-inline: calc(var(--py) - var(--px))`, dann hat es zu allen Seiten denselben Abstand.
  - Krumme Pixelwerte sind hier als optische Ausrichtung erlaubt. Die Mindesthöhe für Touch (Kern) bleibt per `min-height`, denn bei 14 px Schrift wird der Button nur etwa 35 px hoch.
  - Nicht mit `text-box: trim-both` kombinieren: Dort ist der Leerraum schon weg, gleiche Werte für oben und seitlich reichen.
  - Einmal in der Button-Komponente lösen; breitere Seiten sind als bewusste Gestaltung weiter in Ordnung. `lh` und `cap` können Chrome ab 118, Safari ab 17.2, Firefox ab 120 (MDN-Daten); für ältere vorher ein festes `padding` angeben und die Formel in `@supports (width: 1cap) and (width: 1lh)` setzen.
- **Unterstrich mit Abstand**: Links mit `text-underline-offset: 0.2em`, damit der Strich g und y weniger zerschneidet.
- **Hochgestelltes**: `sup { line-height: 0; position: relative; vertical-align: baseline; top: -0.5em }`, sonst wird die Zeile mit der Fußnote höher als die anderen.
- **Typografische Zeichen**: Anführungszeichen und Apostroph passend zur Sprache, deutsch „…“ und ’, englisch “…” und ’. Gerade Zeichen nur in Code und in Werten, die jemand kopiert.
- **Dateinamen in der Mitte kürzen**: Die Endung bleibt sichtbar. In einer Flex-Zeile bekommt der Name `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, die Endung `flex-shrink: 0`. Der volle Name ist per Tastatur und Touch erreichbar, nicht nur als Tooltip.
- **Silbentrennung in schmalen Spalten**: `hyphens: auto` mit richtigem `lang` am `<html>`; bei deutschen Texten wegen der langen Wörter besonders nützlich. Nicht für Überschriften, Namen und Codes.
- **Kartentitel höchstens zwei Zeilen**: `display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden`, damit Karten gleich hoch bleiben. Nur, wenn der volle Titel einen Klick weiter steht, und nie dort, wo sich Einträge erst am Ende unterscheiden.
- Nicht übernommen: Abkürzungen als Kapitälchen (`all-small-caps`). Den meisten UI-Schriften fehlen echte Kapitälchen, der Browser verkleinert dann nur Großbuchstaben, und CSV oder PDF werden schlechter lesbar.

**Farbverteilung** `[M]`
- **Getönte Neutralfarben**: Grautöne bekommen einen Hauch Farbe aus der Palette (in OKLCH sehr niedriges Chroma, gleicher Hue), damit sie gewählt statt voreingestellt wirken; Kontrast danach prüfen (charles.unemployed, 2026-11-09, TikTok 7706223781462674740).
- **60-30-10**: dominante neutrale Fläche ~60 %, sekundär (Panels, Nav, Text) ~30 %, Akzent (Primäraktion, Links) ~10 %; Töne/Schatten der gleichen Farbe erweitern die Palette ohne vierte Farbe. Faustregel, keine Norm. NN/g-Warnung: Lesbarkeit prüfen (UberEats: grünes Logo auf Orange flimmert).
- **Eine Farbtemperatur**: Alle Grautöne einer Oberfläche sind entweder warm oder kühl. Warme Karten auf kühlem Grund wirken schmutzig (shiv.remastered, 2026-12-18, DhFhyPdJP4n; gilt auch für die folgenden vier Punkte).
- **Sättigung ist ein Budget**: Kräftige Farbe bekommt nur das Wichtigste, meist die Primäraktion. Nebenaktionen (Export, Filter, Teilen) und Badges bleiben neutral oder blass.
- **Detail färben, nicht die Fläche**: Bei einer Meldung oder Statuskarte trägt das Icon die Statusfarbe, die Karte bleibt neutral; der Text nennt den Status. Vollflächig nur, wenn die Meldung alles andere blockiert. Löschen in jeder Tabellenzeile ebenso blass statt kräftig rot, erst der Bestätigen-Button ist kräftig.
- **Akzent wiederholen**: Die Akzentfarbe taucht an wenigen Stellen mit verwandter Bedeutung auf (Primäraktion, aktiver Navigationspunkt, wichtigste Datenlinie), dann wirkt sie wie ein System statt wie Zufall. Nie als Deko, sonst widerspricht es „sparsam“ im Kern.
- **Eine Bedeutung pro Farbe**: Steht Rot für Löschen und Fehler, darf „Neu“ nicht rot sein. Vor einer neuen Farbe prüfen, was sie in der App schon bedeutet.
- **Farben, die zusammenpassen**: Nachbarn auf dem Farbkreis oder ein Gegenpol als einzelner Akzent, keine zufällige Mischung. In Diagrammen bekommt eine Datenreihe eine Farbe, nur der hervorgehobene Wert den Gegenpol. Müssen Kategorien unterscheidbar sein, reichen Nachbarfarben nicht: Helligkeit deutlich staffeln und direkt beschriften (DhFhyPdJP4n, Diagrammregeln ergänzt).

**Text, der im Vorbeigehen gelesen wird** (growithalex, 2026-12-29, Dhix_JdqfDg; Vorbild: US-Regelwerk für Straßenschilder MUTCD, 11. Ausgabe, 2D.04 und 2D.06, am Original geprüft). Gilt für Hero-Headline, Titelfolie, Vorschaubild, Social-Cover, Toast, Push-Nachricht und Wandanzeige, nicht für Fließtext:
- **Eine Aussage, höchstens drei Zeilen**: Was nicht hineinpasst, kommt in die Unterzeile oder auf die nächste Seite.
- **Kürzen vor Vergrößern**: Längerer Text braucht länger, egal wie groß er ist. Wirkt eine Headline schwach, zuerst Wörter streichen.
- **Normale Groß- und Kleinschreibung** für Headlines, Namen und ganze Sätze. Einzelne kurze Wörter (Status, Label) dürfen in Großbuchstaben stehen, in einer Studie zu Schrift auf einen Blick waren sie sogar schneller lesbar (NN/g, Glanceable Fonts; verglichen mit reiner Kleinschreibung). Im Deutschen geht in Großbuchstaben außerdem die Großschreibung der Substantive verloren.
- **Kernaussage wiederholen, wo Leute neu einsteigen**: Cover, erste Sekunde und Bildtext sagen dasselbe, ebenso Anzeige und Zielseite oder Push-Nachricht und geöffneter Bildschirm. Innerhalb einer Seite nicht wiederholen.
- **Ein-Sekunden-Test**: In echter Größe kurz ansehen und wegschauen. Bleibt die Aussage nicht hängen, kürzen (eigene Ausformulierung, im Post nur erwähnt).
- Nicht übernommen: die Begründung, man erkenne Wörter an ihrer Umrissform. Sie ist umstritten, die Regel gilt trotzdem.

**Leserichtung und Wahrnehmung**
- **F-Pattern** (NN/g, seit 2006, mobil wie Desktop): ohne starke Hinweise scannen Nutzer in F-Form; NN/g sieht das als Problem. Gegenmittel: aussagekräftige Überschriften, Absatzanfänge mit Schlüsselwörtern, klare Struktur (Layer-Cake-Scannen entsteht über Überschriften). Das Z-Pattern stammt nur aus Sekundärquellen `[M]`.
- **Aesthetic-usability effect** (Kurosu/Kashimura 1995): schöne Oberflächen wirken benutzbarer und machen Nutzer bei kleinen Mängeln nachsichtiger, bei großen nicht; Ästhetik ersetzt keine Usability.
- **Jakob's law**: Nutzer bringen Erwartungen von anderen Produkten mit; bekannte Muster nutzen, Abweichung nur mit Grund (deckt sich mit den Plattformkonventionen im Kern).
- **Hick's law** (Hick/Hyman 1952): Entscheidungszeit wächst mit Anzahl und Komplexität der Optionen; Auswahl reduzieren, gruppieren, Standard vorwählen (deckt sich mit „Menüs ≤7" und Progressive Disclosure).
- **Serial position effect** (Ebbinghaus; DhaTWulh8wc): Anfang und Ende einer Reihe bleiben besser hängen als die Mitte. Wichtigstes in Navigation, Listen und Aufzählungen an den Anfang oder ans Ende, Nebensächliches in die Mitte. Gilt nicht, wo eine feste Ordnung erwartet wird (alphabetisch, Datum, Prozessschritte).
- **Goal-gradient effect** (Kivetz/Urminsky/Zheng 2006; DhaTWulh8wc): Je näher das Ziel, desto größer der Einsatz. In mehrstufigen Abläufen den Rest zeigen („noch 2 von 5 Schritten“) und Erledigtes sichtbar abhaken. Nur echter Fortschritt: keine geschenkten Startprozente, auch wenn die Studie zeigt, dass sie wirken.
