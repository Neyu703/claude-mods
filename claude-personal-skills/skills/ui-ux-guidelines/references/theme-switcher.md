
## Aufbau

- **14 CSS-Variablen** je Modus, feste Reihenfolge in `THEME_VARS`: bg, card, text, muted, line, accent, accent-text, accent-soft, ok, ok-soft, warn, warn-soft, bad, bad-soft. Eine Palette = `{id, name, light: [14 Hex], dark: [14 Hex]}`; `light: null` = nur Dunkel (dann gilt Standard-Hell).
- Palette-IDs nur `[a-z]` (wird serverseitig geprüft und in die Seite eingesetzt).
- `paintTheme(paletteId, mode)` setzt nur die Variablen auf `<html>` + `colorScheme`, speichert nichts → dieselbe Funktion zeichnet die **Hover-/Fokus-Vorschau**; Klick/Enter speichert, Escape oder Klick daneben verwirft (zurückzeichnen auf die gespeicherte Wahl).
- **Modus-Knopf**: ein Sonne/Mond-SVG-Button zyklisch auto → hell → dunkel; bei `auto` Sonne bzw. Mond je nach OS mit „A"-Badge. `auto` folgt `prefers-color-scheme` (Listener neu zeichnen).
- Inline-Skript im `<head>` (vor dem ersten Zeichnen), sonst blitzt das falsche Thema auf.
- CSS-Falle: ein Icon-Button in `button.btn` hat Padding → `button.btn.theme-toggle` (Spezifität) und `svg {flex:none}`, sonst Breite 0.

## Persistenz (Falle)

`localStorage` reicht **nicht**, wenn die App auf einem Zufallsport startet (`("127.0.0.1", 0)`): jeder Port ist eine eigene Origin, der Speicher ist bei jedem Start leer. Lösung: Wahl serverseitig in `theme.json` neben der `.exe`, beim Ausliefern der Seite als `JSON.parse('__THEME__')` eingesetzt (kein Flackern). Bei festem Port/Origin genügt localStorage (immer in try/catch).

## Fertige Paletten (je hell + dunkel, wenn nicht anders vermerkt)

Standard, Nord, Solarized, Gruvbox, Rosé Pine, Catppuccin (Latte/Mocha), Tokyo Night (Day/Night), GitHub, One (Light/Dark), Everforest; nur dunkel: Dracula, Monokai, Kanagawa; eigene Grautöne: Grau (neutral), Schiefer (kühl, Tailwind-Slate), Stein (warm). Status/ok/warn/bad je Palette passend zur Palette gewählt, nicht global.

**Not verified:** Kontrast der neuen Paletten (ab Catppuccin) wurde nicht rechnerisch gegen WCAG 4,5:1 geprüft und nicht im Browser gesichtet — vor Einsatz in einem Projekt mit Kontrast-Anspruch prüfen.
