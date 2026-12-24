Lesen bei Animation, Übergängen, Gesten, Drag-and-drop, Ladezuständen und Feedback. Ergänzt den Kern `../SKILL.md`. `[M]` = aus meinem Wissen, nicht verifiziert.

## Allgemeine Motion-Regeln

- Zweckgebunden, kurz, unterbrechbar, Richtung rein/raus konsistent, nicht bei hochfrequenten Interaktionen, nie einziger Informationsträger.
- **Zeiten** (Orientierung): Mikrofeedback ≤100 ms; übliche Übergänge 150–300 ms `[M]`; längere Wege dauern länger. Dropdowns 150–250 ms, Ausblenden etwa 30 % kürzer als Einblenden (Werte aus DgJO_e6tVkF).
- **Easing**: ease-out rein, ease-in raus und kürzer, ease-in-out für Bewegung/Größenänderung im Bild, linear nur für Spinner/Fortschritt. Kein Bounce bei Alltagselementen wie Dialogen und Menüs, höchstens bei seltenen Erfolgsmomenten (DgJO_e6tVkF).
- **Reduced Motion** (`prefers-reduced-motion: reduce`): nur Fades statt Slide/Zoom/Blur, oder aus.
- **Flüssigkeit**: Ziel 60 fps, dafür bevorzugt `transform` und `opacity` animieren. Die im Post genannten 24 fps sind höchstens die Untergrenze. (Dg2mDu4Rx75)
- **Überlappendes gemeinsam ausblenden**: `opacity` auf den Container setzen statt auf jedes Element, sonst scheinen die Überlappungen durch (z. B. Avatar-Stapel). (Dg2mDu4Rx75)

## 19 UX- & Animationsprinzipien

Prüfpflicht siehe Kern. Grundlage sind „19 Principles of UX & Animation“, NN/g, Apple WWDC, MDN, Chrome Docs, IxDF und Laws of UX. Zeitwerte sind Orientierung.

1. **Rolling numbers** brauchen tabular-nums und eine Schrift mit tnum für stabile Ziffernbreiten.
2. **Staggering** beginnt sofort. Verzögerung je Element begrenzen, etwa 30–80 ms und maximal 600 ms insgesamt. Bei reduzierter Bewegung alles sofort zeigen.
3. **Exaggeration** macht Bewegung erkennbar. Im Arbeitskontext präzise und zurückhaltend bleiben.
4. **Shared element transitions** nur für Hauptinhalte. Pro Ansicht eindeutiges view-transition-name vor und nach dem Wechsel beibehalten, temporäre Namen anschließend entfernen. DOM-Update auch ohne Animation sicherstellen. React-Alternative ist layoutId.
5. **Origin awareness** richtet transform-origin von Popovers am Auslöser aus, inklusive Kollisionskorrektur. Freie Dialoge zentrieren. Popovers starten bei `scale(0.95)` plus Fade, nie bei 0 (DgJO_e6tVkF).
6. **Morph** verbindet Zustände wie Button, Spinner und Häkchen bei stabiler Breite.
7. **Scroll snap** bevorzugt proximity. Bei mandatory jedes Kind ausrichten. Feste Header über scroll-padding oder scroll-margin berücksichtigen.
8. **Squash and stretch** vermittelt Gewicht. In Geschäftsanwendungen höchstens dezent einsetzen.
9. **Rubber banding** dämpft Gesten am Rand und federt zurück. overscroll-behavior bewusst wählen.
10. **Labor illusion** bedeutet hier ausschließlich echte Verarbeitungsschritte sichtbar zu machen. Keine künstliche Wartezeit.
11. **Doherty threshold** legt schnelle Antworten nahe. Bei mehr als etwa 400 ms sofort Feedback geben, ab zehn Sekunden ein voraussichtliches Ende anzeigen.
12. **Anticipation** kündigt eine Aktion kurz an, ohne die Reaktion zu verzögern.
13. **Skeleton screens** stabilisieren bekannte Seitenlayouts. Geschwindigkeitsvorteil unklar. Für Uploads, Downloads und Konvertierung echten Fortschritt zeigen.
14. **Fitts’s law** begünstigt große, nahe Ziele. Kleine Kanten und Bedienabstände prüfen, Trefferfläche durch Padding vergrößern.
15. **Von Restorff effect** hebt eine einzige Primäraktion in konsistenter Umgebung hervor.
16. **Change blindness** vermeiden. Status und Fehler nahe am Fokus zeigen, konkurrierende Wechsel verhindern.
17. **Interruptible motion** übernimmt aktuellen Wert und Gestengeschwindigkeit. Bei Federanimationen können Eigenschaften zeitversetzt enden.
18. **Peak-end rule** bei abgeschlossenen Abläufen beachten. Besonders Fehler, Wartezeiten und Abschluss gestalten.
19. **Fling** überträgt Gestengeschwindigkeit und bremst aus. Beim Wegwischen neben Distanz auch Geschwindigkeit berücksichtigen.

## Micro-Interactions aus Posts (vom User zum Lernen geschickt)

Die Post-ID steht beim Punkt, Autor und Datum unter Quellen. Zeitwerte sind die Werte aus dem jeweiligen Post, keine Standards. Bei Reduced Motion nur Fade oder sofort. Ziehen und Wischen brauchen immer die Klick-Alternative (Kern, Regel „Input“).

### Navigation

- **Theme-Wechsel**: Das neue Theme breitet sich kreisförmig vom Schalter aus (Origin awareness, Prinzip 5); Reduced Motion → Fade. (Dgz3A-WSu2P)
- **Tab-Indikator**: Die Markierung gleitet zum neuen Tab, Position und Breite animieren gemeinsam. (DgsEoveSQFd)
- **Slide-Richtung**: Vorwärts von rechts, zurück von links (präzisiert „Richtung rein/raus konsistent“); in RTL gespiegelt. (DgsEoveSQFd)

### Listen

- **Swipe-Aktion**: Erscheint proportional zum Finger und rastet ein (drag → reveal → snap). Fling siehe Prinzip 19. (Dgz3A-WSu2P)
- **Mehrfachauswahl ziehen**: Die Elemente sammeln sich zu einem Stapel mit Zähler. (Dgz3A-WSu2P)
- **Letzter Eintrag weg**: Die Zeile klappt zu (~200 ms), danach steigt der Empty State auf (~220 ms), nicht gleichzeitig. (Dgz3A-WSu2P)
- **Animiertes Sortieren**: Zeilen wandern sichtbar an ihre neue Position, die betroffene Zeile bleibt markiert. Bei langen oder häufig sortierten Tabellen weglassen. (DgsEoveSQFd)
- **Drag-and-drop**: Die übrigen Elemente machen schon während des Ziehens Platz. (DgsEoveSQFd)
- **Animiertes Undo**: Gelöschtes geht sichtbar und kehrt an dieselbe Stelle zurück. (DgsEoveSQFd)

### Eingaben

- **Hold-to-confirm**: Nur für folgenschwere Aktionen; eine Füllung zeigt den Fortschritt (~1,2 s), Loslassen bricht ab. Tastatur-/Einzelklick-Alternative nötig; Undo bleibt erste Wahl. (Dgz3A-WSu2P)
- **Kontext-Toolbar**: An den Grenzen der Textauswahl verankert, per Tastatur erreichbar. Auf Touch den Konflikt mit dem Auswahlmenü des Systems beachten. (Dgz3A-WSu2P)

### Feedback und Laden

- **Stepper**: Erst füllt sich die Verbindungslinie, dann wird der nächste Schritt aktiv (~220 ms). (Dgz3A-WSu2P)
- **Skeleton → Inhalt**: Bei identischen Maßen überblenden, kein Layout-Shift (ergänzt Prinzip 13). (Dgz3A-WSu2P)

### Bewegungsgestaltung

- **Staging**: Pro Moment nur ein Element in Bewegung bzw. hervorgehoben, der Rest tritt zurück (ergänzt Prinzipien 15 und 16). (DfphRvFBx54)
- **Follow through**: Teile schwingen nach dem Hauptelement kurz nach; im Arbeitskontext höchstens dezent. Bei Panels kommt zuerst der Container, der Inhalt setzt sich kurz danach (DgJO_e6tVkF). (DfphRvFBx54)
- **Arcs**: Längere Wege leicht gekrümmt statt schnurgerade; kurze UI-Wege bleiben gerade. (DfphRvFBx54)
- **Secondary action**: Eine kleine Begleitbewegung stützt die Hauptaktion und konkurriert nie mit ihr. (DfphRvFBx54)

## Quellen

- Dgz3A-WSu2P: Instagram-Reel shiv.remastered, 2026-12-11
- DgsEoveSQFd: Instagram-Reel shiv.remastered, 2026-12-08
- DfphRvFBx54: Instagram-Reel charles.unemployed, 2026-11-12 (Disney-Prinzipien und Laws of UX)
- Dg2mDu4Rx75: Instagram-Reel charles.unemployed, 2026-12-12 (17 Polish-Tipps)
- DgJO_e6tVkF: Instagram-Reel theecommguy, 2026-11-25 (10 Motion-Tipps)

## Bewusst nicht übernommen

- Partikel beim Abhaken: Effekt ohne Zweck, siehe Anti-KI-Look im Kern; höchstens bei seltenen Meilensteinen. (Dgz3A-WSu2P)
- Magnetische Buttons: Ziel bewegt sich, nur Maus. (DgsEoveSQFd)
- Maus-Spotlight: Deko-Glow. (DgsEoveSQFd)
- Buttons, die ihr Label erst bei Hover zeigen: auf Touch unsichtbar, Erkennen statt Erinnern. (DgsEoveSQFd)
- 3D-Perspektive auf flachen Elementen: Deko. (DfphRvFBx54)
- Pose to pose und Overall appeal: keine umsetzbare Regel. (DfphRvFBx54)
