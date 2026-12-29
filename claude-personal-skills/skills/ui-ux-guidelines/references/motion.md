Lesen bei Animation, Übergängen, Gesten, Drag-and-drop, Ladezuständen und Feedback. Ergänzt den Kern `../SKILL.md`. `[M]` = aus meinem Wissen, nicht verifiziert.

## Allgemeine Motion-Regeln

- Zweckgebunden, kurz, unterbrechbar, Richtung rein/raus konsistent, nicht bei hochfrequenten Interaktionen, nie einziger Informationsträger.
- **Zeiten** (Orientierung): Mikrofeedback ≤100 ms; übliche Übergänge 150–300 ms `[M]`; längere Wege dauern länger. Dropdowns 150–250 ms, Ausblenden etwa 20–30 % kürzer als Einblenden (20 % aus DfXKRDQRBS_, übrige Werte aus DgJO_e6tVkF).
- **Easing**: ease-out rein und raus, raus kürzer; nie ease-in, weil es träge startet (DgQVS1SR235); ease-in-out für Bewegung/Größenänderung im Bild, linear nur für Spinner/Fortschritt. Kein Bounce bei Alltagselementen wie Dialogen und Menüs, höchstens bei seltenen Erfolgsmomenten (DgJO_e6tVkF).
- **Eigene Kurven**: Wirkt eine eingebaute Kurve lasch, eine `cubic-bezier()` als Token nehmen: für Bewegung im Bild z. B. `(0.645, 0.045, 0.355, 1)` (DgQVS1SR235), für Hover z. B. `(0, 0, 0.5, 1)` (DhU7oQGgXsM).
- **Federn**: Was man ziehen oder werfen kann, bewegt sich mit einer Feder statt mit fester Dauer. Standard ohne Überschwingen, in Motion `type: "spring", bounce: 0, duration: 0.3–0.4`; leichtes Überschwingen (`bounce` um 0,2) nur, wenn der Nutzer selbst Schwung gegeben hat. (apple-design)
- **Sofort statt animiert** (DgQVS1SR235): Was die Pfeiltasten bewegen (Auswahl in Menü, Liste, Befehlspalette), springt ohne Übergang. In ständig genutzten Listen bleibt der Hover-Zustand sichtbar, wechselt aber ohne Übergang.
- **Reduced Motion** (`prefers-reduced-motion: reduce`): nur Fades statt Slide/Zoom/Blur, oder aus.
- **Flüssigkeit**: Ziel 60 fps, dafür bevorzugt `transform` und `opacity` animieren. Die im Post genannten 24 fps sind höchstens die Untergrenze. (Dg2mDu4Rx75) Zittert eine Animation sichtbar, `will-change: transform` nur an diesem Element und nur für ihre Dauer setzen (DgQVS1SR235); laut MDN letztes Mittel, weil es dauerhaft Speicher belegt.
- **Überlappendes gemeinsam ausblenden**: `opacity` auf den Container setzen statt auf jedes Element, sonst scheinen die Überlappungen durch (z. B. Avatar-Stapel). (Dg2mDu4Rx75)

## 19 UX- & Animationsprinzipien

Prüfpflicht siehe Kern. Grundlage sind „19 Principles of UX & Animation“, NN/g, Apple WWDC, MDN, Chrome Docs, IxDF und Laws of UX. Zeitwerte sind Orientierung.

1. **Rolling numbers** brauchen tabular-nums und eine Schrift mit tnum für stabile Ziffernbreiten.
2. **Staggering** beginnt sofort. Verzögerung je Element begrenzen, etwa 30–80 ms und maximal 600 ms insgesamt. Bei reduzierter Bewegung alles sofort zeigen.
3. **Exaggeration** macht Bewegung erkennbar. Im Arbeitskontext präzise und zurückhaltend bleiben.
4. **Shared element transitions** nur für Hauptinhalte. Pro Ansicht eindeutiges view-transition-name vor und nach dem Wechsel beibehalten, temporäre Namen anschließend entfernen. DOM-Update auch ohne Animation sicherstellen. React-Alternative ist layoutId.
5. **Origin awareness** richtet transform-origin von Popovers am Auslöser aus, inklusive Kollisionskorrektur. Freie Dialoge zentrieren. Popovers starten bei `scale(0.95)` plus Fade, nie bei 0 (DgJO_e6tVkF). Beim Schließen laufen sie zum Auslöser zurück statt in der eigenen Mitte zu verblassen (DfXKRDQRBS_). Radix und Base UI liefern den Ursprung als CSS-Variable (DgQVS1SR235).
6. **Morph** verbindet Zustände wie Button, Spinner und Häkchen bei stabiler Breite. Auf/Zu-Symbole drehen sich, statt gegen ein zweites Icon zu tauschen: Plus um 45° zum ×, Pfeil um 180°; dazu `aria-expanded` am Auslöser (Plus zu × aus DhLe7ZJpwJT). Vom Laden zum Erfolg: Erst wenn der Vorgang wirklich fertig ist, schließt sich der Ladering, füllt sich, und das Häkchen zeichnet sich; bei einem Fehler wechselt er in den Fehlerzustand (7724463910245502260).
7. **Scroll snap** bevorzugt proximity. Bei mandatory jedes Kind ausrichten. Feste Header über scroll-padding oder scroll-margin berücksichtigen.
8. **Squash and stretch** vermittelt Gewicht. In Geschäftsanwendungen höchstens dezent einsetzen, z. B. den Knopf eines Schalters unterwegs um 12 % strecken und dabei schmaler machen, sodass die Fläche gleich bleibt (DfXKRDQRBS_).
9. **Rubber banding** dämpft Gesten am Rand und federt zurück. overscroll-behavior bewusst wählen. Der Widerstand wächst, je weiter man über den Rand zieht (apple-design).
10. **Labor illusion** bedeutet hier ausschließlich echte Verarbeitungsschritte sichtbar zu machen. Keine künstliche Wartezeit.
11. **Doherty threshold** legt schnelle Antworten nahe. Bei mehr als etwa 400 ms sofort Feedback geben, ab zehn Sekunden ein voraussichtliches Ende anzeigen.
12. **Anticipation** kündigt eine Aktion kurz an, ohne die Reaktion zu verzögern.
13. **Skeleton screens** stabilisieren bekannte Seitenlayouts. Geschwindigkeitsvorteil unklar. Für Uploads, Downloads und Konvertierung echten Fortschritt zeigen.
14. **Fitts’s law** begünstigt große, nahe Ziele. Kleine Kanten und Bedienabstände prüfen, Trefferfläche durch Padding vergrößern.
15. **Von Restorff effect** hebt eine einzige Primäraktion in konsistenter Umgebung hervor.
16. **Change blindness** vermeiden. Status und Fehler nahe am Fokus zeigen, konkurrierende Wechsel verhindern.
17. **Interruptible motion** übernimmt aktuellen Wert und Gestengeschwindigkeit. Bei Federanimationen können Eigenschaften zeitversetzt enden. Solange der Nutzer etwas festhält, folgt es dem Zeiger direkt ohne Übergang; animiert wird erst nach dem Loslassen (DfXKRDQRBS_). Eingaben sind während eines Übergangs nie gesperrt: Wer ein Menü schließt, während es noch aufgeht, sieht es sofort vom sichtbaren Stand aus zurücklaufen (DgTFLQespZg). Für einfache Menüs reicht dafür eine CSS-Transition, `@keyframes` springen; Gesten brauchen eine Feder, die die Geschwindigkeit mitnimmt `[M]`.
18. **Peak-end rule** bei abgeschlossenen Abläufen beachten. Besonders Fehler, Wartezeiten und Abschluss gestalten.
19. **Fling** überträgt Gestengeschwindigkeit und bremst aus. Beim Wegwischen neben Distanz auch Geschwindigkeit berücksichtigen. Ein schneller kurzer Wisch kommt weiter als ein langsamer langer (DgTFLQespZg): Einrasten am Ziel, das dem hochgerechneten Endpunkt am nächsten liegt, nicht dem Loslasspunkt. Endpunkt = Position + (v / 1000) · d / (1 − d), v in px/s, d etwa 0,998, straffer 0,99; die Feder startet mit derselben Geschwindigkeit (apple-design).

## Micro-Interactions aus Posts (vom User zum Lernen geschickt)

Die Post-ID steht beim Punkt, Autor und Datum unter Quellen. Zeitwerte sind die Werte aus dem jeweiligen Post, keine Standards. Bei Reduced Motion nur Fade oder sofort. Ziehen und Wischen brauchen immer die Klick-Alternative (Kern, Regel „Input“).

### Navigation

- **Theme-Wechsel**: Das neue Theme breitet sich kreisförmig vom Schalter aus (Origin awareness, Prinzip 5); Reduced Motion → Fade. (Dgz3A-WSu2P)
- **Tab-Indikator**: Die Markierung gleitet zum neuen Tab, Position und Breite animieren gemeinsam. (DgsEoveSQFd)
- **Slide-Richtung**: Vorwärts von rechts, zurück von links (präzisiert „Richtung rein/raus konsistent“); in RTL gespiegelt. (DgsEoveSQFd)
- **Lupe wird Suchfeld**: Nur bei Platzmangel oder seltener Suche, sonst bleibt das Feld offen, weil jede Suche einen Klick mehr kostet. Das Feld wächst aus der Lupe, die an ihrer Stelle bleibt, und hat sofort den Fokus. Escape schließt es und gibt den Fokus an die Lupe zurück; mit Text darin klappt es nicht von selbst zu. (7724463910245502260, Tastatur und Zuklappen ergänzt)

### Listen

- **Swipe-Aktion**: Erscheint proportional zum Finger und rastet ein (drag → reveal → snap). Fling siehe Prinzip 19. (Dgz3A-WSu2P)
- **Mehrfachauswahl ziehen**: Die Elemente sammeln sich zu einem Stapel mit Zähler. (Dgz3A-WSu2P)
- **Letzter Eintrag weg**: Die Zeile klappt zu (~200 ms), danach steigt der Empty State auf (~220 ms), nicht gleichzeitig. (Dgz3A-WSu2P)
- **Animiertes Sortieren**: Zeilen wandern sichtbar an ihre neue Position, die betroffene Zeile bleibt markiert. Bei langen oder häufig sortierten Tabellen weglassen. (DgsEoveSQFd)
- **Drag-and-drop**: Die übrigen Elemente machen schon während des Ziehens Platz. (DgsEoveSQFd)
- **Animiertes Undo**: Gelöschtes geht sichtbar und kehrt an dieselbe Stelle zurück. (DgsEoveSQFd)

### Scroll-Effekte

Nur auf Produkt-, Marketing- und Erzählseiten, nicht in Arbeitsoberflächen.

- **Grundregel**: Die Seite reagiert auf das Scrollen, bremst es nie und übernimmt es nie (kein Scrolljacking). Höchstens ein bis zwei Effekte pro Seite. Beim Zurückscrollen läuft alles rückwärts. Bei Reduced Motion steht der Endzustand sofort da, und der Inhalt ist auch ganz ohne Effekt vollständig. (Dhijnw6q9AS)
- **Umsetzung**: `position: sticky` und CSS `animation-timeline: scroll()` bzw. `view()` statt Scroll-Listener, hinter `@supports`, ohne Unterstützung bleibt die Seite statisch. Chrome/Edge ab 115, Safari ab 26, Firefox ab 159 (MDN-Daten, 2026-12-29). Im Post läuft es über JavaScript. (Dhijnw6q9AS)
- **Angeheftete Demo**: Für Anleitungen bleibt Code oder Bild stehen, während die Schritte vorbeiscrollen, und zeigt immer den aktiven Schritt. Auf kleinen oder niedrigen Bildschirmen steht die Demo stattdessen direkt beim jeweiligen Schritt. (Dhijnw6q9AS, kleine Bildschirme ergänzt)
- **Kartenstapel**: Für kurze Funktionslisten bleibt jede Karte oben haften, die nächste schiebt sich darüber, je 16 px versetzt. Nur wenn jede Karte ganz in die Bildschirmhöhe passt, sonst wird Text verdeckt; Fokussiertes nie unter einer Karte verstecken. (Dhijnw6q9AS, Einschränkungen ergänzt)
- **Explosionsansicht**: Im Produkt-Hero zerlegt sich ein Gerät beim Scrollen in seine Teile. Nur, wenn der Aufbau das Verkaufsargument ist; die Teile sind beschriftet. (Dhijnw6q9AS)
- **Hineinzoomen**: Ein Bild wächst, bis es den nächsten Abschnitt füllt. Höchstens einmal pro Seite für einen echten Szenenwechsel, weil großflächiger Zoom Schwindel auslösen kann; Reduced Motion → Fade. (Dhijnw6q9AS, Schwindel ergänzt)
- **Karte wird Vollbild**: Ein Video oder Bild im Hero wirkt erst wie eine abgerundete Karte und füllt beim Scrollen die ganze Breite. Es liegt von Anfang an in voller Breite da, nur der Ausschnitt öffnet sich: `@keyframes` von `clip-path: inset(10% 16% round 36px)` zu `inset(0 round 0)`, dazu `animation: … linear both`, danach (die Kurzform setzt sie sonst zurück) `animation-timeline: view()` und `animation-range: entry 35% cover 50%`. Nie `width` animieren, das verschiebt den Text darunter; `transform: scale()` verschiebt nichts, verkleinert aber Bildinhalt und Ecken mit. Am Rand liegt nichts Wichtiges, weil es anfangs abgeschnitten ist. Ein Video mit Autoplay ist stumm und hat eine Pause-Taste (Kern, Media/Zeit). (DgrOJ2IIolB, in Chromium geprüft 2026-12-29; Pause-Taste und Rand ergänzt)
- **Footer freilegen**: Der Inhalt hebt sich und gibt den Footer darunter frei (`sticky`, `bottom: 0`, `z-index: -1`). Nur, wenn der Footer niedriger als der Bildschirm ist, sonst ist sein oberer Teil nicht erreichbar; per Tab erreichte Links müssen sichtbar sein. (Dhijnw6q9AS, Einschränkungen ergänzt)

### Eingaben

- **Hold-to-confirm**: Nur für folgenschwere Aktionen; eine Füllung zeigt den Fortschritt (~1,2 s), Loslassen bricht ab. Tastatur-/Einzelklick-Alternative nötig; Undo bleibt erste Wahl. (Dgz3A-WSu2P)
- **Löschen in zwei Klicks**: Für einzelne, kleine Einträge ohne Undo darf statt eines Dialogs der Button selbst nachfragen: Der erste Klick färbt ihn rot und ändert den Text zu „Endgültig löschen“, erst der zweite löscht. Der Text nennt die Aktion, nicht nur „Sicher?“. Ein Doppelklick darf nicht durchrutschen; Escape, Fokusverlust oder ein paar Sekunden Warten setzen zurück. Bei größeren Folgen bleibt der Dialog, bei Umkehrbarem Undo. (DhfbdOPpnqE, Absicherung ergänzt)
- **Kontext-Toolbar**: An den Grenzen der Textauswahl verankert, per Tastatur erreichbar. Auf Touch den Konflikt mit dem Auswahlmenü des Systems beachten. (Dgz3A-WSu2P)

### Gesten

- **Greifen**: Das Element bleibt genau dort am Finger, wo man es gegriffen hat, und springt nicht mit der Mitte dorthin. `setPointerCapture` hält die Geste, auch wenn der Zeiger das Element verlässt. Ziehen beginnt erst nach etwa 10 px, damit ein Tippen ein Tippen bleibt. (apple-design)
- **Drücken und Loslassen**: Die Rückmeldung kommt beim Drücken, die Aktion erst beim Loslassen; wer vorher wegzieht, bricht ab. Doppeltippen nur dort, wo es gebraucht wird, weil es jedes einfache Tippen verzögert. (apple-design)
- **Haptik und Ton**: Nur bei bedeutsamen Momenten (Erfolg, Fehler, Einrasten) und im selben Moment wie die sichtbare Änderung, nie als einziges Signal. (apple-design)

### Feedback und Laden

- **Stepper**: Erst füllt sich die Verbindungslinie, dann wird der nächste Schritt aktiv (~220 ms). (Dgz3A-WSu2P)
- **Skeleton → Inhalt**: Bei identischen Maßen überblenden, kein Layout-Shift (ergänzt Prinzip 13). (Dgz3A-WSu2P)
- **Optimistic Update**: Kleine, umkehrbare Aktionen (Like, Abhaken, Umsortieren) zeigen das Ergebnis sofort, bevor der Server bestätigt; schlägt es fehl, springt der Zustand sichtbar zurück und nennt den Fehler. Nicht für Zahlungen, Löschen ohne Undo oder Versand. (7706223781462674740)
- **Erfolg bestätigen**: Zum Erfolgstext pulsiert das Element genau einmal; der Text trägt die Information. Nur bei wichtigen Aktionen, nicht bei jedem automatischen Speichern. (DfXKRDQRBS_)
- **Kopieren bestätigen**: Der Button selbst wechselt kurz zu „Kopiert ✓“ und dann zurück, bei gleicher Breite; eine zusätzliche Blase oder ein Toast ist doppelt. Erst nach tatsächlichem Erfolg wechseln und den Text für Screenreader per `aria-live` melden. (DhfbdOPpnqE, Fehlerfall und Screenreader ergänzt)
- **Fortschritt im Button**: Ist der Fortschritt messbar (Upload), füllt sich der Button von links und zeigt Prozent, danach den Erfolgstext. Nur mit echten Werten, sonst Spinner; der Text bleibt auf beiden Farbflächen lesbar. (DhfbdOPpnqE)
- **Schütteln bei Ablehnung**: Eine abgelehnte Eingabe (falsches Passwort) darf Feld oder Button einmal kurz seitlich schütteln. Es ergänzt die Fehlermeldung am Feld und ersetzt sie nie; bei Reduced Motion entfällt es. (DhfbdOPpnqE)
- **Umschalt-Button**: „Folgen“ → „Gefolgt“ wechselt Text und Füllung zusammen, nie nur die Farbe, bei gleicher Breite. Für Screenreader entweder den Text wechseln oder `aria-pressed` mit festem Text, nicht beides. (DhfbdOPpnqE, ARIA ergänzt)

### Hover, Tooltips und Austausch

- **Tooltip-Folge**: Ist ein Tooltip offen, erscheint der nächste ohne Verzögerung und ohne Animation. (DgQVS1SR235)
- **Hover ohne Flackern**: Rutscht das Element beim Hover unter dem Zeiger weg, flackert es. Der Hover liegt deshalb auf einem ruhenden Elternelement, bewegt wird das Kind. (DgQVS1SR235)
- **Weg zum Untermenü**: Solange der Zeiger auf ein per Hover geöffnetes Untermenü, Navigationsmenü oder eine Hover-Card zusteuert, bleibt es offen und nichts anderes reagiert. Geschützt ist die konvexe Hülle aus Zeigerposition und allen vier Ecken der Fläche, bei jeder Bewegung neu berechnet; so ist jeder gerade Weg sicher, egal wohin die Fläche aufgeht. Verlässt der Zeiger die Hülle, wechselt das Menü sofort; bleibt er darin stehen, reagiert der Eintrag darunter nach etwa 50 ms. Keine pauschale Schließverzögerung (~500 ms, wirkt träge) und kein Dreieck nur zu den zwei nächsten Ecken (Eintrag darunter bleibt tot, manche Wege liegen außerhalb). Zuerst prüfen, ob die Menü-Bibliothek das schon kann. Klick, Tastatur und Touch öffnen dasselbe Menü ohne Hover. (DgdtYwuCZlV)
- **Karten-Hover**: Klickbare Produkt- oder Übersichtskarten heben sich kaum merklich: `scale(1.01)`, Schatten von `2px 4px 12px` mit 8 % auf `2px 4px 16px` mit 16 % Schwarz, 300 ms mit der Hover-Kurve oben (Werte im CSS von apple.com/store geprüft, 2026-12-24). `:focus-within` bekommt denselben Effekt. Nicht für dichte Arbeitslisten. (DhU7oQGgXsM)
- **Unterstrich mit Richtung**: Bei Navigations-Links ohne festen Unterstrich läuft er bei Hover und Fokus von links ein und nach rechts hinaus. Links im Fließtext bleiben immer unterstrichen (Kern). (DhLe7ZJpwJT)
- **Pfeil im Haupt-Button**: Nur auf Marketing-Seiten und nur an der Primäraktion darf der Pfeil beim Hover nach rechts hinauslaufen, während von links ein neuer nachkommt, oder leicht nach oben kippen. (DhLe7ZJpwJT)
- **Crossfade kaschieren**: Sind beim Überblenden (z. B. Icon-Wechsel) kurz beide Elemente zu erkennen, während des Wechsels `filter: blur(2px)` ergänzen (DgQVS1SR235). Icons wechseln mit Skalierung, Deckkraft und Blur zusammen statt hart. (DfXKRDQRBS_)
- **Keine leere Pause**: Der neue Zustand kommt schon, während der alte geht, z. B. beim Buttontext „Speichern“ → „Gespeichert“. Ausnahme: Der letzte Listeneintrag, siehe Listen. (DfXKRDQRBS_)
- **Nur der geänderte Textteil**: Ändert sich eine Beschriftung nur teilweise („Anmelden“ → „Angemeldet“), bleiben gemeinsame Buchstaben scharf stehen oder gleiten an ihren Platz, nur der Rest blendet über. Die Breite richtet sich von Anfang an nach dem längsten Text (Prinzip 6). Screenreader bekommen den ganzen Text, nie einzelne Buchstaben. Haben die Texte kaum etwas gemeinsam, einfach überblenden. (7724463910245502260)
- **Maske statt Fade**: Aufklappende Inhalte per `clip-path` freilegen. Gleitet eine Tab-Markierung über Text, wechselt dessen Farbe genau an ihrer Kante. (DfXKRDQRBS_)
- **Austausch an Ort und Stelle**: Das neue Element nimmt sofort den Platz des alten ein, nichts springt. In Motion `AnimatePresence mode="popLayout"`; das Elternelement braucht dann `position: relative`, eigene Komponenten müssen den `ref` durchreichen. (DgQVS1SR235)

### Bewegungsgestaltung

- **Staging**: Pro Moment nur ein Element in Bewegung bzw. hervorgehoben, der Rest tritt zurück (ergänzt Prinzipien 15 und 16). (DfphRvFBx54)
- **Follow through**: Teile schwingen nach dem Hauptelement kurz nach; im Arbeitskontext höchstens dezent. Bei Panels kommt zuerst der Container, der Inhalt setzt sich kurz danach (DgJO_e6tVkF); ein Badge folgt seiner Karte mit etwa 50 ms Abstand (DfXKRDQRBS_). (DfphRvFBx54)
- **Arcs**: Längere Wege leicht gekrümmt statt schnurgerade; kurze UI-Wege bleiben gerade. (DfphRvFBx54)
- **Secondary action**: Eine kleine Begleitbewegung stützt die Hauptaktion und konkurriert nie mit ihr. (DfphRvFBx54)

## Quellen

- Dgz3A-WSu2P: Instagram-Reel shiv.remastered, 2026-12-11
- DgsEoveSQFd: Instagram-Reel shiv.remastered, 2026-12-08
- DfphRvFBx54: Instagram-Reel charles.unemployed, 2026-11-12 (Disney-Prinzipien und Laws of UX)
- Dg2mDu4Rx75: Instagram-Reel charles.unemployed, 2026-12-12 (17 Polish-Tipps)
- DgJO_e6tVkF: Instagram-Reel theecommguy, 2026-11-25 (10 Motion-Tipps)
- DgdtYwuCZlV: Instagram-Reel ariakitjs, 2026-12-02 (Hover-Menüs; die 50 ms sind der Wert des Posts, die genannten Studien sind dort nicht belegt)
- DgTFLQespZg: Instagram-Reel anthonyalxnder, 2026-11-28 (Apple-Regeln für KI-gebaute Apps, zeigt drei von acht)
- apple-design: Skill von Emil Kowalski (GitHub `emilkowalski/skills`, MIT), gelesen 2026-12-26; nicht von Apple, fasst WWDC-Vorträge zusammen, Werte nicht gegen Apple geprüft
- DgQVS1SR235: Instagram-Reel charles.unemployed, 2026-11-27 (20 Animationstipps)
- DfXKRDQRBS_: Instagram-Reel charles.unemployed, 2026-11-05 (20 Animationstipps, nur im Video genannt)
- DhLe7ZJpwJT: Instagram-Reel thedzianis, 2026-12-20 (11 Micro-Interactions, ohne Zeitwerte)
- DhU7oQGgXsM: Instagram-Reel metic.studio_official, 2026-12-24 (Karten-Hover im Apple Store)
- DhfbdOPpnqE: Instagram-Reel fahimfaysal09, 2026-12-28 (36 Button-Effekte, nur Bild, ohne Zeitwerte)
- Dhijnw6q9AS: Instagram-Reel shiv.remastered, 2026-12-29 (8 Scroll-Effekte mit Codeausschnitten)
- DgrOJ2IIolB: Instagram-Reel aniakubow, 2026-12-08 (Apples aufgehendes Video mit `clip-path`; die Aussage, Skalieren verschiebe die Seite, stimmt nur für `width`)
- 7706223781462674740: TikTok charles.unemployed, 2026-11-09 (Design-Begriffe)
- 7724463910245502260: TikTok charles.unemployed, 2026-12-28 (10 Übergänge, ohne Zeitwerte)

## Bewusst nicht übernommen

- Partikel beim Abhaken: Effekt ohne Zweck, siehe Anti-KI-Look im Kern; höchstens bei seltenen Meilensteinen. (Dgz3A-WSu2P)
- Magnetische Buttons: Ziel bewegt sich, nur Maus. (DgsEoveSQFd)
- Maus-Spotlight: Deko-Glow. (DgsEoveSQFd)
- Buttons, die ihr Label erst bei Hover zeigen: auf Touch unsichtbar, Erkennen statt Erinnern. (DgsEoveSQFd)
- 3D-Perspektive auf flachen Elementen: Deko. (DfphRvFBx54)
- Am Scheitel eines Bogens bis `scale(1.3)` vergrößern und den Schatten wachsen lassen: zu verspielt für Arbeitsoberflächen, siehe Prinzip 8. (DgQVS1SR235)
- `will-change: transform` pauschal gegen Zittern: kostet Speicher, nur gezielt (siehe Flüssigkeit). (DgQVS1SR235)
- Button schrumpft auf die Breite von „Gesendet“: widerspricht der stabilen Breite (Prinzip 6); Text und Häkchen wechseln, die Breite bleibt. (DhLe7ZJpwJT)
- Hüpfendes Icon beim Auswählen: Bounce bei einer Alltagsaktion; Rahmen und Text zeigen die Auswahl. (DhLe7ZJpwJT)
- Umlaufende Kontur und Eckklammern um Buttons: Deko und leicht mit dem Fokusring zu verwechseln. (DhLe7ZJpwJT)
- Einzeln rollende Buchstaben und einlaufende Farbfläche im Button: Deko, der Text ist währenddessen kaum lesbar. (DhLe7ZJpwJT)
- Ring, der dem Mauszeiger folgt: Deko, nur Maus. (DhLe7ZJpwJT)
- Pose to pose und Overall appeal: keine umsetzbare Regel. (DfphRvFBx54)
- Systemschrift als Standard: widerspricht der Schriftregel im Anti-KI-Look; nur bei internen Tools. (apple-design)
- Unschärfe beim Ein- und Ausblenden von Glasflächen animieren: teuer beim Rendern, Fade und Skalierung reichen. (apple-design)
- Leuchtender Bildschirmrand beim Laden: Deko-Glow, zeigt keinen Fortschritt. (7724463910245502260)
- Flaschengeist-Verzerrung beim Schließen: Zum Auslöser zurücklaufen reicht (Prinzip 5). (7724463910245502260)
- Button, der mit dem Text breiter wird: widerspricht der stabilen Breite (Prinzip 6). (7724463910245502260)
- Unscharfe Ziffern, während der Nutzer den Regler zieht: Der Wert ist gerade dann nicht lesbar, wenn man ihn einstellt. (7724463910245502260)
- Glow, Neon, Glanzstreifen und Verlauf auf Buttons: Deko und typische KI-Tells. (DhfbdOPpnqE)
- Button, der sich teilt, schräg stellt, wie Gelee wackelt oder zum Stempel wird: Spielerei, teils ist der Text kaum lesbar. (DhfbdOPpnqE)
- Button, der beim Hover die Farbe komplett umkehrt: zu stark, Hover bleibt subtil (Kern, Interaktions-States). (DhfbdOPpnqE)
- Ripple in Web-Oberflächen: Der Pressed-Zustand reicht; nur bei Material Design bzw. Android über die Plattform. (DhfbdOPpnqE)
- Hüpfende Punkte statt Spinner im Button: eine zweite Ladeform ohne Mehrwert, und der Text verschwindet. (DhfbdOPpnqE)
- Button, der bei Erfolg zum Kreis schrumpft: widerspricht der stabilen Breite (Prinzip 6). (DhfbdOPpnqE)
- Gegenläufige Bildspalten beim Scrollen: Bilder lassen sich schlecht ansehen, und die Gegenbewegung kann Schwindel auslösen. (Dhijnw6q9AS)
- Kartenrad, das sich beim Scrollen dreht: verzerrte Karten sind schlecht lesbar und vergleichbar, siehe 3D-Perspektive. (Dhijnw6q9AS)
- Laufschrift, deren Tempo dem Scrollen folgt: bewegter Text ist kaum lesbar und bräuchte eine Pause-Taste (WCAG 2.2.2). (Dhijnw6q9AS)
