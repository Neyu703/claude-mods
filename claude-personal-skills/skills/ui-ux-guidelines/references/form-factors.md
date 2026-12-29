**Ziel:** Das Layout folgt der verfügbaren Fenstergröße, nie Gerät oder Ausrichtung. Ergänzt `../SKILL.md`.

| Klasse | Material dp | Fluent epx | Typisch | Navigation und Panes |
|---|---|---|---|---|
| Watch | 192–240 | – | rund, klein | 1 Spalte, Ränder in % |
| Compact | <600 | <640 | Phone hochkant | Bottom-Nav, 1 Pane |
| Medium | 600–839 | 641–1007 | Tablet hochkant, Foldable innen | Rail, 1–2 Panes (50/50) |
| Expanded | 840–1199 | ≥1008 | Tablet quer, Laptop | Rail oder Drawer, List-Detail, 70/30 |
| Large | 1200–1599 | ≥1008 | Desktop | Sidebar, 2–3 Panes |
| Extra-large | ≥1600 | ≥1008 | Ultrawide | Sidebar, 3 Panes, Inhalt zentriert mit max-width |

- **Höhe:** compact <480 (Phone quer): keine gestapelten Leisten, Navigation an die Seite. Medium 480–899, expanded ≥900.
- **Grundlayouts:** List-Detail, Feed (Kacheln ab 180 dp), Supporting Pane. Ultrawide bekommt zusätzliche Panes statt gestreckter Inhalte.
- **Foldables:** Faltbereich und Kameras meiden, gerade Spaltenzahl, Zustand beim Falten behalten.
- **TV:** Rand ~5 % (Android 48/27 dp, tvOS 80/60 pt), Fokus mit Skalierung und Platz dafür, lineare D-Pad-Wege, Text ab 23 pt.
- **Safe Areas:** Der Hintergrund darf hinter Systemleisten, Interaktives nie (`env(safe-area-inset-*)`, `viewport-fit=cover`).
- **Fenster** nie fixieren, kein Letterboxing.
- **Testgrößen:** 360×800, Phone quer, 841×701 (Foldable), 1024×640, 1280×800, 1600×900, 1920×1080, 3440×1440.
