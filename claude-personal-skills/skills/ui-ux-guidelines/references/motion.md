**Ziel:** Bewegung zeigt, was passiert ist, und hält nie auf. Ergänzt `../SKILL.md`. Zeitwerte sind Startwerte aus Posts und Fachartikeln, keine Standards.

## Grundregeln

- Zweckgebunden, kurz, unterbrechbar, Richtung rein und raus gleich, nie einziger Informationsträger.
- **Zeiten:** Mikrofeedback ≤100 ms, Übergänge 150–300 ms, längere Wege länger, Ausblenden 20–30 % kürzer als Einblenden.
- **Easing:** ease-out rein und raus, nie ease-in. Bewegung und Größenänderung im Bild mit `cubic-bezier(0.645, 0.045, 0.355, 1)`, Hover mit `cubic-bezier(0, 0, 0.5, 1)`, linear nur für Spinner und Fortschritt. Kurven als Tokens.
- **Federn** für alles, was man zieht oder wirft: `type: "spring", bounce: 0, duration: 0.3–0.4`. `bounce` um 0,2 nur, wenn der Nutzer selbst Schwung gibt.
- **Ohne Übergang:** was die Pfeiltasten bewegen (Menü, Liste, Befehlspalette) und Hover in ständig genutzten Listen.
- **Reduced Motion:** nur Fades oder gar nichts.
- **Flüssigkeit:** `transform` und `opacity` animieren, Ziel 60 fps. `will-change: transform` nur gegen sichtbares Zittern, an diesem Element, für die Dauer. Überlappendes (Avatar-Stapel) über den Container ausblenden.

## Die 19 Prinzipien

1. **Rolling numbers:** `tabular-nums` und eine Schrift mit tnum.
2. **Staggering:** sofort beginnen, 30–80 ms je Element, höchstens 600 ms insgesamt.
3. **Exaggeration:** Bewegung erkennbar machen, im Arbeitskontext zurückhaltend.
4. **Shared element transitions:** nur für Hauptinhalte, je Ansicht ein eindeutiges `view-transition-name`, temporäre danach entfernen; in Listen je Eintrag ein eigener (ein doppelter Name überspringt den ganzen Übergang). Ein Dialog wächst aus seinem Knopf, wenn der Name beim Öffnen mitwandert. Ohne SPA: `@view-transition { navigation: auto }` auf beiden Seiten, gleiche Herkunft; ohne Unterstützung wechselt es sofort. Das DOM-Update muss auch ohne Animation klappen. In React `layoutId`.
5. **Origin awareness:** `transform-origin` am Auslöser, auch nach Kollisionskorrektur (Radix und Base UI liefern eine CSS-Variable). Popover starten bei `scale(0.95)` mit Fade und laufen beim Schließen zum Auslöser zurück. Freie Dialoge zentrieren.
6. **Morph:** Button → Spinner → Häkchen bei gleicher Breite. Plus dreht um 45° zum ×, Pfeil um 180°, dazu `aria-expanded`. Der Ladering schließt sich erst, wenn der Vorgang fertig ist.
7. **Scroll snap:** `proximity` bevorzugen, bei `mandatory` jedes Kind ausrichten, feste Header per `scroll-padding`.
8. **Squash and stretch:** höchstens dezent, etwa ein Schalterknopf, der sich unterwegs um 12 % streckt und schmaler wird.
9. **Rubber banding:** Der Widerstand wächst hinter dem Rand, dann federt es zurück. `overscroll-behavior` bewusst wählen.
10. **Labor illusion:** nur echte Verarbeitungsschritte zeigen, keine künstliche Wartezeit.
11. **Doherty threshold:** Feedback ab etwa 400 ms, ab zehn Sekunden ein Balken statt Spinner (siehe Fortschritt).
12. **Anticipation:** kurz ankündigen, ohne die Reaktion zu verzögern.
13. **Skeleton screens:** nur bei bekanntem Layout und mit identischen Maßen, dann überblenden. Fotos aus eigenem Backend: BlurHash oder ThumbHash (rund 30 Zeichen) mit den Bilddaten liefern und bis zum Laden zeigen.
14. **Fitts’s law:** große, nahe Ziele, Trefferfläche per Padding.
15. **Von Restorff effect:** eine einzige hervorgehobene Primäraktion.
16. **Change blindness:** Status und Fehler nahe am Fokus, keine gleichzeitigen Wechsel. Eine abgelehnte Eingabe darf zusätzlich zur Meldung einmal kurz schütteln.
17. **Interruptible motion:** Eingaben sind nie gesperrt. Festgehaltenes folgt dem Zeiger ohne Übergang. Ein halb offenes Menü läuft vom sichtbaren Stand zurück: CSS-Transition statt `@keyframes`, bei Gesten eine Feder. Geht eine Aktion kurz wirklich nicht (Angriff läuft noch), den Druck puffern und danach ausführen statt verschlucken; nie für doppeltes Absenden oder Folgenschweres.
18. **Peak-end rule:** Fehler, Wartezeit und Abschluss besonders gestalten.
19. **Fling:** Geschwindigkeit zählt neben Distanz. Endpunkt = Position + (v / 1000) · d / (1 − d), v in px/s, d etwa 0,998. Am nächstgelegenen Ziel des Endpunkts einrasten, die Feder startet mit v.

## Navigation und Listen

- Tab-Markierung gleitet, Position und Breite zusammen; Text darunter wechselt die Farbe an ihrer Kante. Vorwärts kommt von rechts, zurück von links, in RTL gespiegelt. Ein neues Theme breitet sich kreisförmig vom Schalter aus.
- **Seitentitel wandert in die Kopfleiste,** sobald der große aus dem Bild ist, auch in Apps mit langen Seiten. Die Leiste behält ihre Höhe, sonst springt der Inhalt. Nur ein `h1`, die Kopie bekommt `aria-hidden`.
- Lupe wird Suchfeld nur bei Platzmangel: sofort fokussiert, Escape schließt und gibt den Fokus zurück, mit Text klappt es nicht zu.
- Swipe-Aktion erscheint proportional zum Finger und rastet ein. Mehrfachauswahl sammelt sich zum Stapel mit Zähler. Beim Ziehen machen die anderen Platz. In Tabellen: Checkbox je Zeile und im Kopf (Seite, `indeterminate`), Leiste mit Anzahl und Sammelaktion, die nur Angehaktes trifft.
- Umsortierte Zeilen wandern sichtbar, die betroffene bleibt markiert; nicht bei langen oder oft sortierten Tabellen. Undo bringt Gelöschtes sichtbar an dieselbe Stelle zurück. Ist der letzte Eintrag weg, klappt erst die Zeile zu, dann steigt der Empty State auf.

## Eingaben und Gesten

- **Hold-to-confirm** (~1,2 s mit Füllung, Loslassen bricht ab) nur für Folgenschweres, mit Klick-Alternative. Undo bleibt erste Wahl.
- **Löschen in zwei Klicks** für Kleines ohne Undo: Der Button wird rot und heißt „Endgültig löschen“. Ein Doppelklick rutscht nicht durch; Escape, Fokusverlust oder ein paar Sekunden setzen zurück.
- **Kontext-Toolbar** hängt an der Textauswahl, per Tastatur erreichbar, ohne Konflikt mit dem Systemmenü auf Touch.
- **Greifen:** Das Element bleibt dort am Finger, wo man es gegriffen hat. `setPointerCapture`, Ziehen erst ab etwa 10 px. Rückmeldung beim Drücken, Aktion beim Loslassen, Wegziehen bricht ab. Doppeltippen nur, wo nötig: Es verzögert jedes einfache Tippen.
- **Stepper (+/−),** Ausnahme zum Greifen: zählt schon beim Drücken, wiederholt nach ~400 ms Halten und wird schneller. Loslassen, `pointercancel` und Wegrutschen stoppen (auf Touch dafür im `pointerdown` `releasePointerCapture`, sonst feuert `pointerleave` nicht). An Min/Max klemmen, die Summe zieht bei jedem Schritt mit, Tastatur zählt weiter.
- **Haptik und Ton** nur bei Erfolg, Fehler und Einrasten, zeitgleich mit dem Bild, nie als einziges Signal.

## Feedback und Laden

- **Optimistic Update** für Kleines und Umkehrbares: sofort zeigen, bei Fehler sichtbar zurück und den Grund nennen. Nicht für Zahlung, Versand oder Löschen ohne Undo.
- **Der Button meldet selbst,** bei gleicher Breite und erst nach echtem Erfolg: „Kopiert ✓“ mit `aria-live`, ohne zusätzlichen Toast. Wichtiges pulsiert genau einmal. Umschalter („Folgen“ → „Gefolgt“) wechseln Text und Füllung, für Screenreader entweder den Text oder `aria-pressed`, nicht beides.
- **Fortschritt** zeigt nur echte Werte. Kurz und messbar: Der Button füllt sich von links mit Prozent, der Text bleibt auf beiden Farbflächen lesbar. Ab zehn Sekunden: Balken mit laufendem Schritt („30 von 50 Fotos“), voraussichtlichem Ende und Abbrechen, das aufräumt oder sagt, was bleibt.
- **Balken steht nie kurz vor Schluss:** Schritte nach Dauer gewichten, langsame zuerst, wo die Reihenfolge frei ist. Steht der Wert länger still, zählt sichtbar die Zeit weiter.

## Hover, Menüs und Austausch

- **Hover** auf ein ruhendes Elternelement legen und das Kind bewegen, sonst flackert es. Ist ein Tooltip offen, kommt der nächste ohne Verzögerung.
- **Weg zum Untermenü:** offen halten, solange der Zeiger in der konvexen Hülle aus Zeiger und den vier Ecken der Fläche ist; steht er still, reagiert der Eintrag darunter nach ~50 ms. Keine pauschale Schließverzögerung. Erst prüfen, ob die Menü-Bibliothek das kann. Klick, Tastatur und Touch öffnen es auch.
- **Karten und Links:** Karten mit `scale(1.01)`, Schatten von `2px 4px 12px` mit 8 % auf `2px 4px 16px` mit 16 % Schwarz, 300 ms, auch bei `:focus-within`, nicht in dichten Listen. Bei Navigations-Links läuft der Unterstrich links ein und rechts hinaus. Ein laufender Pfeil nur an der Primäraktion von Marketing-Seiten.
- **Dehnbare Galerie** für 3–5 Bilder auf Marketing-Seiten: Das gewählte wird breiter, die anderen rücken zusammen. Auch per Fokus und Tippen, Titel immer sichtbar, Bilder mit `object-fit: cover`. Auf dem Phone stattdessen eine Wischreihe.
- **Austausch an Ort und Stelle:** Der neue Zustand kommt, während der alte geht, bei der Breite des längsten Texts; gemeinsame Buchstaben bleiben stehen, Screenreader bekommen immer den ganzen Text. Doppelbilder mit `filter: blur(2px)` kaschieren. In Motion `AnimatePresence mode="popLayout"`, das Elternelement `position: relative`, `ref` durchreichen.
- **Reihenfolge:** Pro Moment bewegt sich ein Element. Erst der Container, dann der Inhalt, ein Badge etwa 50 ms nach der Karte, im Stepper erst die Linie, dann der nächste Schritt. Aufklappendes per `clip-path` freilegen statt einblenden. Lange Wege leicht gekrümmt.

## Scroll-Effekte

Nur auf Produkt-, Marketing- und Erzählseiten, höchstens zwei pro Seite.

- **Nie bremsen oder übernehmen** (kein Scrolljacking). Beim Zurückscrollen läuft alles rückwärts. Reduced Motion zeigt sofort den Endzustand, der Inhalt ist auch ohne Effekt vollständig.
- **Technik:** `position: sticky` und `animation-timeline: scroll()` oder `view()` hinter `@supports`, kein Scroll-Listener. Ab Chrome 115, Safari 26, Firefox 159, sonst bleibt die Seite statisch.
- **Angeheftete Demo** für Anleitungen: Code oder Bild bleibt stehen und zeigt den aktiven Schritt. Auf kleinen oder niedrigen Bildschirmen steht sie direkt beim Schritt.
- **Kartenstapel** für kurze Funktionslisten: Die Karten haften oben, je 16 px versetzt. Nur, wenn jede ganz in die Bildschirmhöhe passt; Fokussiertes liegt nie darunter.
- **Karte wird Vollbild:** Das Bild liegt von Anfang an in voller Breite da, nur der Ausschnitt öffnet sich. `@keyframes` von `clip-path: inset(10% 16% round 36px)` zu `inset(0 round 0)`, `animation: … linear both`, erst danach `animation-timeline: view()` und `animation-range: entry 35% cover 50%`, weil die Kurzform beide zurücksetzt. Nie `width` (verschiebt den Text) oder `scale()` (verkleinert Inhalt und Ecken). Am Rand liegt nichts Wichtiges.
- **Nur in Sonderfällen:** Hineinzoomen in ein Bild höchstens einmal pro Seite, für einen echten Szenenwechsel, weil es Schwindel auslösen kann. Explosionsansicht eines Geräts nur, wenn der Aufbau das Verkaufsargument ist, mit beschrifteten Teilen.
- **Footer freilegen** (`sticky`, `bottom: 0`, `z-index: -1`) nur, wenn er niedriger als der Bildschirm ist und per Tab erreichte Links sichtbar sind.

## Lass

- **Deko ohne Zweck** (mehr im Kern, Anti-KI-Look): Maus-Spotlight, Ring am Zeiger, Neon, Glanzstreifen, 3D-Kippen, umlaufende Konturen (wirken wie ein Fokusring), leuchtender Bildschirmrand, rollende Buchstaben, rückwärts laufende Streifen im Balken (wirkt nur schneller).
- **Buttons,** die mit dem Text wachsen, schrumpfen oder zum Kreis werden (die Breite springt), magnetisch sind oder ihr Label erst bei Hover zeigen (nur mit der Maus).
- **Zu verspielt:** Bounce bei Alltagsaktionen, `scale(1.3)` im Bogen, Gelee- und Stempel-Buttons, Flaschengeist, hüpfende Punkte statt Spinner, komplette Farbumkehr bei Hover, Farbvorhang beim Seitenwechsel (verzögert die Seite), Ripple außerhalb von Material.
- **Teuer, unlesbar oder schwindelerregend:** animierter Blur auf Glas, unscharfe Ziffern, während der Nutzer den Regler zieht, gegenläufige Bildspalten, drehendes Kartenrad, Laufschrift im Scrolltempo.
