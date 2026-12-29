---
name: ui-ux-guidelines
description: 'UI/UX rules for building, optimising, styling or reviewing any interface; always load first for any task that changes or judges something visible, even one concrete instruction (a colour, a size, a position): website, web app, artifact, dashboard, form, component. Covers interaction states, forms, spacing, typography, colour, motion, responsive layout, accessibility, avoiding the AI look, theme switchers and progress views for long runs. Triggered by "UI/UX optimieren", "UI verbessern", "das muss so aussehen", "UI bauen", "Website", "Artefakt erstellen", "Design", "schön machen".'
---

> Generated from `~/.claude/Memory/reference-ui-ux-guidelines.md` by `build.py` — edit the memory file, not this one.
> Outside Claude Code (claude.ai chat, mobile, Cowork): the browser pane and local paths don't apply; check artifacts against the listed test sizes by reasoning instead.

## Wann anwenden

Bei **jeder UI-, CSS- und UX-Arbeit** — Websites, Web-Apps, Komponenten, Styling — vor dem ersten UI-Code lesen und von Anfang an umsetzen. Gilt für **alle Projekte**, auch Arbeitsprojekte, außer der User sagt ausdrücklich etwas anderes (User 2026-12-15); ein vorhandenes Designsystem liefert Tokens und Komponenten, die Prinzipien gelten trotzdem.

**How to apply:** Universelle Regeln, Interaktions-States, Anti-KI-Look und Web-Checkliste gelten immer, die Detaildateien laut **Pflichtlektüre je Aufgabe**. Plattformspezifische Maße (Apple-/Android-/Windows-Skalen) bei nativer Ziel-Plattform in der Live-Doku nachschlagen. CSS-Umsetzungsfallen stehen im `frontend-patterns`-Skill.

Stand 2026-09-30, aus Primärquellen (Apple HIG, Material 3, Fluent, WCAG 2.2, NN/g). `[M]` = aus meinem Wissen, nicht verifiziert. Zahlen bei Bedarf gegen die Live-Doku prüfen.

## Wann das gilt

Bei jeder Aufgabe, die Sichtbares ändert oder bewertet, auch bei einer einzelnen konkreten Ansage („das muss so aussehen“, „Button grün“, „Überschrift größer“). Die Ansage des Users wird genau so umgesetzt; die Regeln füllen, was sie offenlässt (Zustände, Kontrast, Bildschirmgrößen), und sind kein Anlass, mehr umzubauen. Widerspricht die Ansage einer Regel, umsetzen und den Punkt in einem Satz nennen.

## Pflichtlektüre je Aufgabe

Trifft eine Zeile zu, die Datei **vor dem ersten Code und vor der ersten Empfehlung** lesen, auch wenn nur eine Einschätzung gefragt ist; mehrere Zeilen können zutreffen.

| Aufgabe | Datei |
|---|---|
| bestehende Oberfläche optimieren, verschönern oder prüfen („UI/UX optimieren“) | alle drei: `references/motion.md`, `references/visual-design.md`, `references/form-factors.md` |
| Animation, Übergänge, Gesten, Drag-and-drop, Ladezustände, Feedback | `references/motion.md` |
| neues Layout, Styling, Farben, Typografie | `references/visual-design.md` |
| neues Layout, Responsive, Navigation, native Ziele | `references/form-factors.md` |
| Hell/Dunkel-Umschalter, Farbpaletten | `references/theme-switcher.md` |
| langer Lauf mit Fortschrittsanzeige (Import, Build, Migration) | `references/job-progress.md` |

## Universelle Regeln (Schnittmenge aller Guidelines)

- **Nielsen-Heuristiken**: Systemstatus sichtbar; Sprache der Nutzer; Undo/Exit; Konsistenz + Plattformkonventionen; Fehler verhindern; Erkennen statt Erinnern; Shortcuts für Profis; minimalistisch; Fehler verständlich + Lösung; Hilfe auffindbar.

- **Shneiderman (LF10)**. Gleiche Aktionen behalten Ort, Funktion, Farbe und Aussehen. Branchenstandards beachten. Einsteiger verständlich führen, Profis Shortcuts bieten. Feedback proportional zur Aktion, bei mehrstufigen Abläufen Position und Abschluss zeigen. Voraussetzungen am Feld erklären, ungültige Optionen deaktivieren, Formulareingaben erhalten, Undo und Abbruch ermöglichen. Keine ungefragten Neustarts. Kleine Gruppen, möglichst bis sieben Einträge pro Ebene.
- **ISO 9241-110 (Unterricht)**. Aufgabenangemessenheit, Selbstbeschreibung, Lernförderlichkeit, Steuerbarkeit, Erwartungskonformität, Individualisierbarkeit und Fehlertoleranz. Bei Normfragen aktuelle Fassung prüfen.
- **Architektur**. Was auch im Batchbetrieb nötig ist, bleibt Domänenlogik. In der Präsentation Daten aufbereiten und Status, erlaubte Aktionen, Fortschritt und Fehler zeigen.

- **Hierarchie**: wichtigstes oben/leading; Gruppierung über Whitespace, dann Container, zuletzt Linien; Progressive Disclosure; eine klare Primäraktion pro View (max 1–2 prominente Buttons), Präferenz über Stil statt Größe.
- **Raster**: alles in Vielfachen von 4 (Fluent-Pflicht, Material 4/8-dp-Grid); Radien konzentrisch (innen = max(0, außen − Abstand); shiv.remastered, DgnCFaVy5Zi).
- **Optische Ausrichtung**: Nach Auge ausrichten, nicht nur rechnerisch. Asymmetrische Icons (Play, Download, Pfeile) um 1–2 px zum optischen Zentrum schieben; bei Buttons mit Icon + Text auf der Icon-Seite weniger Padding, weil das Icon eigenen Leerraum mitbringt. Zentral in der Komponente lösen, Trefferfläche bleibt gleich; bewusste Ausnahme vom 4er-Raster.
- **Touch-Targets**: 44 pt (Apple) / 48 dp (Material) / WCAG-2.2-AA-Minimum 24×24 CSS px → Ziel ≥44–48 px bei Touch, ≥24 px bei Maus; Icon 24 + Padding oder, wenn das Layout nicht wachsen darf, ein unsichtbares `::before` als Trefferfläche (DgQVS1SR235). Trefferflächen dürfen sich nicht überlappen.
- **Typo**: 1 Schrift (max 2); Regular + Semibold/Bold, keine Light-Weights für Fließtext; 50–75 Zeichen (ch) pro Zeile, überall, auch Ultrawide; linksbündig; Mindestgröße ~11–12 px; Nutzer-Textskalierung (Dynamic Type/sp/rem) nie brechen → Layout darf umbrechen/stapeln.
- **Farbe**: semantische Tokens statt Hex im Code und erhöhter Kontrast, immer; Dark Mode nur, wenn das Projekt ihn vorsieht oder der User ihn will, dann vollständig und in beiden Themes geprüft; Kontrast 4,5:1 Text / 3:1 großer Text (ab 18 pt = 24 px oder ab 14 pt fett ≈ 18,7 px), UI-Grenzen und Fokusring; Information nie nur über Farbe (kein Rot/Grün- oder Blau/Orange-Paar allein); eine Akzentfarbe, sparsam (Primäraktion + Status).
- **Materialien/Glass**: Blur/Glass nur für schwebende Navigation oder transiente Oberflächen, nie für Content (Apple Liquid Glass = Funktionsebene; Fluent Acrylic = nur Flyouts/Kontextmenüs, Mica = Fenster-Hintergrund, Smoke = Dimmen unter Modal).
- **Motion**: nur zweckgebunden und mit Reduced-Motion-Variante, Regeln in `references/motion.md`.
- **Feedback & States**: jedes interaktive Element bekommt alle seine Zustände, siehe Abschnitt **Interaktions-States** unten.
- **Modality**: nur bei klarem Nutzen; nie stapeln (Ausnahme ein Alert); vor Datenverlust bestätigen oder Undo anbieten; Cancel immer; Dismiss offensichtlich; Alerts sparsam, nicht beim Start, nicht nur informativ, max 3 Buttons mit konkreten Verben statt „OK".
- **Navigation**: Tab-/Nav-Bar = Navigation, keine Aktionen; ≤5 Ziele; nie verstecken/deaktivieren; Ein-Wort-Labels + Icon; Badges nur für Kritisches.
- **Writing**: Verb-Buttons; Klarheit vor Witz; Fehler am Feld, lösungsorientiert, positiv, ohne Schuld/„Oops"; kein „wir"; Empty States mit nächstem Schritt; Kapitalisierung pro Elementtyp konsistent (Fluent: Sentence case überall); „tippen" auf Touch, „klicken" nur bei Maus.
- **Input**: jede Drag-/Swipe-Aktion auch per Einzelklick (WCAG 2.5.7); volle Tastaturbedienbarkeit; Eingaben nicht doppelt abfragen (3.3.7); keine Rätsel-Logins (3.3.8); Hilfe an konsistenter Stelle (3.2.6).
- **Unterbrochene Abläufe** (corecodevibes, 2026-12-15, Dg9vVn1oYzo): Eingaben überleben Offline, Timeout, abgelaufene Anmeldung und eine mitten im Vorgang geschlossene App; danach geht es an derselben Stelle weiter. Wird dieselbe Aktion doppelt ausgelöst (Doppeltipp, Neuladen, erneuter Versuch), wirkt sie nur einmal. Sind Daten oder Rechte inzwischen veraltet, sagt die Oberfläche das und bietet den nächsten Schritt an.
- **Formulare und Suche** (theecommguy, 2026-12-13, Dg5dwfkizu0): Suche verzeiht Tippfehler (unscharfe Treffer statt „Keine Ergebnisse“). Bekanntes vorbelegen (Land, Menge 1, heutiges Datum), aber nie kostenpflichtige Optionen, Abos oder Einwilligungen. Adress- und Kontaktfelder mit passendem `autocomplete`-Attribut (`street-address`, `postal-code`); externe Adressdienste nur nach Freigabe, weil Eingaben das Haus verlassen. Eingaben tolerant annehmen (z. B. „15 jan 2026“) und normalisiert zurückzeigen, bei Mehrdeutigkeit (01/02) nachfragen statt raten (Postel’s law, DfphRvFBx54). Anforderungen wie Passwortregeln haken sich beim Tippen ab; Erfülltes sofort zeigen, Fehler erst nach Verlassen des Felds (Dgz3A-WSu2P).
- **Komplexität übernimmt das System** (Tesler’s law; chrismakesdesign, 2026-12-26, DhaTWulh8wc): Ein Rest an Komplexität lässt sich nicht wegkürzen, nur verschieben. Was das System selbst ableiten, umrechnen oder nachschlagen kann, fragt es nicht ab. Bei Abgeleitetem bleibt sichtbar, was gewählt wurde, und es lässt sich ändern.
- **Ergebnis vor dem Absenden** (Dg5dwfkizu0): Änderungen sofort in einer Vorschau zeigen, nicht erst nach dem Speichern. Endsumme, Zusatzkosten und Folgen früh nennen, nicht erst im letzten Schritt.
- **Primäraktion erreichbar** (Dg5dwfkizu0): Auf langen Seiten und Formularen bleibt die Aktionsleiste beim Scrollen sichtbar. Sie verdeckt weder Inhalt noch fokussierte Felder; bei geringer Höhe gilt `references/form-factors.md`. Die Aktionsleiste ersetzt Wiederholungen: Auf einer langen Seite steht dieselbe Aktion nur an wenigen Entscheidungspunkten, nicht in jedem Abschnitt und jeder Karte. In einer Auswahlliste wählt die Karte aus, und ein gemeinsamer Button schließt ab (DhaTWulh8wc).
- **Icons beschriften** (Dg5dwfkizu0): sichtbares Label auch außerhalb der Navigation. Nur allgemein bekannte Icons (Schließen, Suche) dürfen ohne stehen, dann mit `aria-label` und Tooltip.
- **Nichts nur bei Hover** (shiv.remastered, 2026-12-24, DhVOL4vpuHt): Aktionen an Zeilen und Karten sind immer zu sehen. Die wichtigste steht zurückhaltend da und wird bei Hover und Fokus kräftiger, der Rest liegt in einem sichtbaren ⋯-Menü mit `aria-label`. Sollen Nebenaktionen in dichten Desktop-Tabellen doch erst bei Hover erscheinen, dann genauso bei `:focus-within`, unter `@media (hover: none)` dauerhaft und zusätzlich im ⋯-Menü. In Listen keine gefüllten Buttons in jeder Zeile, siehe Hierarchie.
- **Zuletzt verwendet** (Dg5dwfkizu0): Zuletzt geöffnete Einträge mit einem Klick wieder anbieten, wenn Nutzer oft zu denselben zurückkehren (Erkennen statt Erinnern).
- **Nichts springt unter dem Finger** (shiv.remastered, 2026-12-24, DhVNxu9NR5E; Umsetzung laut web.dev): Sichtbarer Inhalt darf sich beim Nachladen nicht verschieben, sonst trifft der Klick das Falsche. Platz für spät ladende Banner per `min-height` oder `aspect-ratio` reservieren und nicht zuklappen, wenn nichts kommt. Cookie- und ähnliche Hinweise über die Seite legen statt einzuschieben, ohne fokussierte Felder zu verdecken. Neue Einträge in Feeds und Live-Listen kündigt ein Knopf an („2 neue Einträge“), erst der Klick fügt sie ein. Ersatzschrift per `size-adjust` und `ascent-override` an die Webschrift angleichen. Skeletons siehe `references/motion.md`.
- **Media/Zeit**: kein Autoplay ohne Steuerung; blinkende Inhalte vermeiden. Auto-Dismiss nur für folgenlose Erfolgs-/Info-Toasts, Timer pausiert bei Hover/Fokus, Dauer wächst mit der Textlänge. Selbst schließende Toasts zeigen eine Ablauflinie, die mit dem Timer anhält, und haben kein X; das X gibt es nur bei Meldungen, die stehen bleiben. Fehler, Warnungen und Toasts mit Aktion bleiben bis zum Schließen; Wiederholungen als ×n.

## Interaktions-States (User-Pflicht: jedes Element, immer)

Jedes interaktive Element wird mit seinem **vollständigen** State-Set gebaut und ausgeliefert. Ein State, der fehlt, ist ein Bug, kein Detail (User-Wunsch 2026-10-02: „alle States, immer schön").

**Basis-Set für alles Klickbare**: default · hover · pressed/active · focus-visible · disabled. Dazu je nach Element:

| Element | Zusätzliche States | Hinweise |
|---|---|---|
| Button (alle Varianten, auch Icon-Buttons) | loading | Loading: Spinner im Button, Breite bleibt gleich, Label ggf. „Speichert…", `aria-busy`, gegen Doppelklick gesperrt. Label einzeilig: kurz texten, bei Platzmangel Buttons stapeln; nur bei starker Textvergrößerung darf es umbrechen, nie abschneiden (Dg2mDu4Rx75) |
| Link | visited (wo sinnvoll) | im Fließtext **immer unterstrichen** (Farbe allein reicht nicht, WCAG 1.4.1); Hover → Unterstrich dicker bzw. Farbe wechselt; Navigations-Links ohne Unterstrich nur, wenn Position/Form sie eindeutig als Link zeigt |
| Textfeld / Textarea / Select | filled · invalid/error · success/valid · read-only | Fehler am Feld: Rahmenfarbe **plus** Icon/Text, nie nur Farbe; Placeholder ersetzt kein Label |
| Checkbox / Radio / Switch | checked · unchecked · indeterminate (Checkbox) | gesamtes Label klickbar |
| Tab / Nav-Item / Segmented Control | selected/current | `aria-current` bzw. `aria-selected` |
| Karte / Listenzeile (klickbar) | selected · dragging (falls ziehbar) | ganze Fläche klickbar, nicht nur der Titel |
| Datenbereiche (Liste, Tabelle, Seite) | loading (Skeleton) · empty · error · partial/offline | Empty State mit nächstem Schritt, Error State mit Retry |

**Gestaltung der States**:
- Hover subtil (Hintergrund ±4–8 % Helligkeit bzw. Overlay), Pressed deutlicher (dunkler und/oder `scale(0.97–0.98)`), Übergänge ~100–150 ms `[M]`; Ausnahmen (Karten, ständig Genutztes) in `references/motion.md`.
- Focus: eigener `:focus-visible`-Ring (2 px, Kontrast ≥3:1, `outline-offset` 2 px), nie nur per Hover-Stil und nie `outline: none` ohne Ersatz.
- Disabled: reduzierte Deckkraft (~40–50 %) bzw. ausgegraute Farbe, `cursor: not-allowed`, kein Hover-Effekt; wenn unklar ist, warum es deaktiviert ist → Hinweis/Tooltip.
- Hover nur unter `@media (hover: hover) and (pointer: fine)` (DgQVS1SR235; Touch-Geräte bleiben sonst „hängen"); Pressed muss auch auf Touch sichtbar sein.
- States bei `prefers-contrast: more` prüfen, mit Dark Mode in Light **und** Dark.
- In React: States über Props/Pseudo-Klassen einer Komponente zentral bauen (z.B. ein `Button` mit `variant`, `isLoading`, `disabled`), nicht pro Verwendung neu stylen.

## 19 UX- & Animationsprinzipien (User-Wunsch 2026-12-09: bei jeder UI/UX-/Frontend-/CSS-Arbeit beachten)

Bei UI-Arbeit in jedem Projekt alle Prinzipien prüfen, auch im Beruf, außer der User sagt etwas anderes. Nur zweckgebunden einsetzen. Erklärung je Nummer: `references/motion.md`.

1 Rolling numbers · 2 Staggering · 3 Exaggeration · 4 Shared element transitions · 5 Origin awareness · 6 Morph · 7 Scroll snap · 8 Squash and stretch · 9 Rubber banding · 10 Labor illusion · 11 Doherty threshold · 12 Anticipation · 13 Skeleton screens · 14 Fitts’s law · 15 Von Restorff effect · 16 Change blindness · 17 Interruptible motion · 18 Peak-end rule · 19 Fling

## Anti-KI-Look (User-Pflicht: nichts darf „KI-generiert" aussehen)

**How to apply:** Vor dem ersten UI-Code eine **Designrichtung festlegen** (Referenz-Produkt/Screenshot, Stimmung in 3 Wörtern, 1 Display- + 1 Body-Schrift, Palette aus dem Produkt abgeleitet) und im Projekt festhalten. Nach dem Bauen die Tell-Liste durchgehen und jeden Treffer bewusst begründen oder ersetzen.

**Tells (Default = verboten, außer bewusst entschieden):** Ein einzelner Punkt verrät noch nichts, die Häufung auf einer Seite schon (charles.unemployed, 2026-12-29, TikTok 7724747865041554694).
- **Schrift**: Inter/Roboto/Arial/System-Stack als einzige Schrift. Websites und Produkte mit eigener Marke bekommen eine eigene Schrift; bei internen Tools ist der System-Stack erlaubt. Schrift zuerst ändern (größter Hebel): eine Display-Schrift mit Charakter + lesbare Body-Schrift. (Konfliktet nicht mit „max 2 Schriften".) Ebenso Tells: Instrument Serif als Standard-Display-Schrift, einzelne kursive oder farbige Wörter in der Headline, stark negative Laufweite, Monospace außerhalb von Code und Daten, Unterzeilen in Großbuchstaben (charles.unemployed, 2026-11-03, DfSbDWhR2bi).
- **Farbe**: Indigo→Violett/Blau-Verlauf in Hero, Buttons, Hintergründen; Tokens wie `gradient-start`. Text mit Farbverlauf. Farbe nach **Funktion** benennen und einsetzen (Primäraktion, Warnung, Erfolg). Auch die „geschmackvollen" Ersatz-Defaults (Creme + Terrakotta, mono-graue Chrome) sind inzwischen Tells. Viele Farbabstufungen und Deckkraftstufen nebeneinander (DfSbDWhR2bi).
- **Layout**: dunkler Hero + 3 gleiche Karten in einer Reihe + zentrierte Überschriften; Karten in Karten; überall gleicher Radius/Padding/Kartenhöhe (z. B. 16 px/24 px); Pill-Badge über der Headline; pillenförmige Ecken überall. Bewusst brechen: Asymmetrie, unterschiedliche Rhythmen, Primärelement größer/näher/schwerer, Sekundäres tritt zurück. Raster 4/8 bleibt, aber nicht jedes Element gleich gewichten. Tags und Pills ohne Funktion, Eyebrow-Zeilen, nummerierte Abschnitte ohne echte Reihenfolge, Breadcrumbs im Code-Stil, Trennlinien zwischen allen Zeilen, Squircles überall (DfSbDWhR2bi). Schlagwortreihen mit Punkten dazwischen („Schnell · Einfach · Sicher“) → ein konkreter Satz; Punkte nur zwischen echten Metadaten wie Datum und Autor (aimn.dev, 2026-12-24, DhWHoVBSesM). Endlose Bento-Raster aus verschieden großen Kästen → nur, wenn die Größe echte Gewichtung zeigt, sonst Liste oder Fließtext (7724747865041554694).
- **Effekte**: weiche Schlagschatten auf allem, Glow hinter Headline, glänzende 3D-Blobs, 1-px-Grau-Rahmen auf jeder Karte, ungefragter Dark Mode, Bounce-Animationen, überall identisches Einblenden. Effekt nur mit konkretem Zweck; die Regeln in `references/motion.md` gelten. Dithering- und ASCII-Grafiken, überladene Diagramme und Schein-Oberflächen mit erfundenen Details (DfSbDWhR2bi). Blinkender grüner Punkt („Alle Systeme online“) → nur bei echtem Live-Status, dann ruhig und mit Text (DhWHoVBSesM). Diagramme mit leuchtenden Verbindungslinien und per Code erzeugte Deko-Grafik (gepunktete Weltkugeln, Partikelfelder) → ein Diagramm nur, wenn es etwas erklärt, dann schlicht; echte Daten auf Karten sind kein Tell (7724747865041554694).
- **Akzentlinie**: farbiger Balken mit Rundung am linken Panel-Rand ohne Bedeutung → weglassen.
- **Icons**: generische Thin-Line-Icons, die zu jedem Produkt passen; Emoji als Icons. Eine Icon-Familie wählen, die zur Marke passt, bzw. Feature-spezifische Symbole. Pfeil auf jedem Button → nur dort, wo es wirklich weitergeht, sonst reicht das Verb. Sparkles als KI-Zeichen oder Deko → die Funktion beim Namen nennen („Zusammenfassen“) (DhWHoVBSesM).
- **Texte**: austauschbare Slogans („Build faster. Ship smarter.", „Scale without limits"), Em-Dash-Ketten, Dreierlisten, erfundene Bewertungen, Kundenstimmen oder Kennzahlen („99,9 %“, „10.000+ Nutzer“) → nur belegte Zahlen, sonst weglassen; Füllwörter wie „seamless“ oder „nahtlos“ → sagen, was konkret passiert (DhWHoVBSesM). Jede Zeile so schreiben, dass nur dieses Produkt sie sagen könnte, für eine konkrete Zielgruppe, in echter Stimme. Punkt am Ende von Titeln (DfSbDWhR2bi). Zwei-Wort-Sätze im Doppelpack („Your agent. Our plumbing.“), Verneinungs-Slogans („No clutter, no noise“, „Kein Chaos, kein Lärm“) und Stimmungswörter wie „quiet“, „leise“ oder „calm“ → sagen, was das Produkt tut. Kundenstimmen nur echt und mit Einwilligung, dann mit vollem Namen und Firma statt „Maya R.“; ohne Freigabe weglassen, nie einen Nachnamen ergänzen (7724747865041554694). Langer oder doppelter Text: Die Unterzeile sagt die Überschrift nur in anderen Worten, oder ein Absatz erklärt, was man schon sieht → streichen; jeder Satz bringt etwas Neues (DfSbDWhR2bi, auf TikTok 7703999846109318408).
- **Bilder**: verträumte KI-Fotos (Nebelberge, Pastelllicht) und Logos erfundener Firmen → eigene Fotos, echte Screenshots des Produkts, Logos nur von echten Kunden mit Freigabe; sonst kein Bild (7724747865041554694).
- **Nur Happy Path**: fehlende Empty/Loading/Error/Invalid-States → siehe Interaktions-States; sie sind der schnellste Weg zu „echtem Produkt".
- **Alles gleichzeitig sichtbar** (Tabelle + Eingabe + Export nebeneinander) → Progressive Disclosure, pro Schritt nur das Nötige.
- **Bewegung**: nichts bewegt sich oder alles gleich. Mikro-Interaktionen an Primärbutton und Eingaben; Scroll-Animation nur für Navigation/Storytelling.

**Gegenmittel im Prozess**: 2–3 unterschiedliche Richtungen skizzieren statt einer und die besten Teile daraus kombinieren; mit Screenshot iterieren, nicht nach Gefühl; nach dem Bauen innehalten: Wohin geht der Blick? Hat es eine Stimme? Würde ich es vermissen, wenn es verschwindet? Auf kleinem Screen und langsamer Verbindung durchklicken. Bei Oberflächen mit eigener Marke Schrift und Farben nicht allein festlegen: 2–3 Varianten nebeneinander zeigen, der User wählt oder mischt, und die Wahl wird zum Designsystem des Projekts (7703999846109318408).

## Web/React-Checkliste

- Tokens als CSS Custom Properties (`--bg`, `--bg-secondary`, `--surface`, `--label`, `--label-secondary`, `--separator`, `--accent`); `prefers-contrast: more`; explizites `body`-Background; Light/Dark via `prefers-color-scheme`, wenn Dark Mode vorgesehen ist (siehe Farbe).
- Spacing-Skala 4/8/12/16/24/32/48; Radien klein 4–8 (Controls), groß 12–16+ (Karten/Dialoge).
- Font: Schriftwahl laut Anti-KI-Look (eigene Schrift bei eigener Marke; System-Stack `system-ui, -apple-system, "Segoe UI Variable", "Segoe UI", Roboto, sans-serif` nur bei internen Tools); Größen in `rem`, Body 16–17 px, Headlines per `clamp()`; Fließtext `max-width` 50–75ch.
- Breakpoints = Material-WSC (600/840/1200/1600) + Container Queries für Komponenten; Höhen-Query `(max-height: 480px)`; `dvh`/`svh` statt `100vh`. Bildschirmfüllende Bereiche mit `svh`, weil `dvh` beim Ein- und Ausblenden der Browserleiste springt (Dg2mDu4Rx75).
- Interaktion: Targets ≥44 px unter `(pointer: coarse)`; alle States laut Abschnitt **Interaktions-States**.
- Motion: Zeiten, Easing und Reduced Motion laut `references/motion.md`.
- Glass: `backdrop-filter: blur()` + halbtransparent nur für Sticky-Header/Nav/Popover, mit Fallback-Hintergrund. Bei `prefers-reduced-transparency: reduce` deckend ohne Blur. Nie zwei helle Glasflächen übereinander. Text darauf kräftiger statt grau. Unter schwebenden Leisten darf eine weiche Verlaufskante die harte Trennlinie ersetzen (Emil Kowalski, Skill `apple-design`).
- Bilder: `srcset`/`<picture>`, `aspect-ratio`, `object-fit: cover`, Lazy Loading; Icons als SVG aus einer Icon-Familie.
- Öffentliche Seiten: `<title>`, Meta-Description und Vorschaubild (`og:title`, `og:description`, `og:image`) setzen (charles.unemployed, 2026-12-12, Dg2mDu4Rx75).
- Semantisches HTML/ARIA, Labels an allen Feldern, Fehler per `aria-describedby` am Feld.
- Kein seitliches Scrollen der Seite, auch bei 320 px Breite: lange URLs und Wörter mit `overflow-wrap: anywhere` umbrechen, breite Tabellen im eigenen Container scrollen. Ursache beheben statt `overflow-x: hidden` auf `body` (Dg2mDu4Rx75).
- Vor „fertig" im Browser-Pane prüfen: 375 px, Phone quer, 768/1024, 1440, ≥2560, Reduced Motion, 200 % Zoom; Light und Dark, wenn Dark Mode vorgesehen ist.
