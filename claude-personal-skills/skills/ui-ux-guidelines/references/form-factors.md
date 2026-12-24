Lesen bei neuem Layout, Responsive, Navigation und nativen Zielen. Ergänzt den Kern `../SKILL.md`.

## Formfaktor-Matrix (alle Aspect Ratios)

| Klasse (Breite) | Material dp | Fluent epx | Typisch | Navigation / Panes |
|---|---|---|---|---|
| Watch | 192–240 (Breakpoint 225) | – | rund/klein | 1 Spalte, Ränder in %, Small-first |
| Compact | <600 | <640 | Phone hochkant; TV (Fluent, wegen Distanz) | Bottom-Nav, 1 Pane |
| Medium | 600–839 | 641–1007 | Tablet hochkant, Foldable innen hochkant | Nav-Rail, 1–2 Panes (50/50) |
| Expanded | 840–1199 | ≥1008 | Tablet quer, Foldable quer, Laptop | Rail/Drawer, List-Detail, Supporting Pane 70/30 |
| Large | 1200–1599 | ≥1008 | große Tablets, Desktop | Drawer/Sidebar, 2–3 Panes |
| Extra-large | ≥1600 | ≥1008 | Desktop, Ultrawide | Sidebar, 3 Panes, Content max-width + zentriert |

- **Höhe** (Material): compact <480 (Phone quer!) · medium 480–899 · expanded ≥900 → bei compact height keine gestapelten Header/Bottom-Bars, Nav an die Seite.
- **Layout nach verfügbarer Fenstergröße, nie nach Gerät/Orientierung** (Apple Size Classes, Material Window Size Classes, Fluent „app window, not screen").
- **Canonical Layouts**: List-Detail, Feed (adaptives Grid, z.B. min 180 dp Kachel), Supporting Pane.
- **Ultrawide (21:9/32:9)**: Lesebreite begrenzen (50–75ch), Zusatz-Panes statt gestreckter Inhalte. **Hochkant-Monitor**: Breite medium/expanded mit expanded height.
- **Foldables** (iPhone Duo, Android): Faltbereich + Kameras meiden, gerade Spaltenzahl, Zustand bei Fold/Unfold erhalten, Controls behalten ihre Position.
- **TV / 10-Foot**: 16:9, Overscan-Rand ~5 % (Android 48/27 dp, tvOS 80/60 pt); Fokus-Zustand mit Skalierung + Abstand für vergrößerten Fokus; lineare D-Pad-Pfade; großer Text (tvOS min 23 pt).
- **Safe Areas / Edge-to-Edge**: Hintergrund darf hinter Systemleisten, interaktive Elemente nie (Android 15+ erzwingt Edge-to-Edge; Web `env(safe-area-inset-*)` + `viewport-fit=cover`).
- **Resizable**: Fenster nie fixieren; Min/Max nur gegen Unbenutzbarkeit; kein Letterboxing.
- **Testgrößen**: 360×800 Phone, Phone quer, 841×701 Foldable, 1024×640 / 1280×800 Tablet, 1600×900 Chromebook, 1920×1080 Desktop, 3440×1440 Ultrawide.
