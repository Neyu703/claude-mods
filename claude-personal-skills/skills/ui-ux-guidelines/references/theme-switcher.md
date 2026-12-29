**Ziel:** Hell, Dunkel und Palette wählen, ohne Aufblitzen und mit Vorschau beim Hovern. Allgemeines: `../SKILL.md`.

## Mach

- 14 CSS-Variablen je Modus in fester Reihenfolge (`THEME_VARS`): bg, card, text, muted, line, accent, accent-text, accent-soft, ok, ok-soft, warn, warn-soft, bad, bad-soft. Palette = `{id, name, light: [14 Hex] | null, dark: [14 Hex]}`, `id` nur `[a-z]`, der Server prüft sie.
- `paintTheme(paletteId, mode)` setzt nur Variablen auf `<html>` und `colorScheme`. Hover und Fokus zeichnen damit die Vorschau, Klick und Enter speichern, Escape und Klick daneben zeichnen die gespeicherte Wahl zurück.
- Ein Knopf wechselt auto → hell → dunkel, bei `auto` Sonne oder Mond je nach OS mit „A“-Badge. `auto` hört auf `prefers-color-scheme`.
- Inline-Skript im `<head>` vor dem ersten Zeichnen.

## Fallen

- `localStorage` ist leer, wenn die App bei jedem Start einen Zufallsport nimmt (neue Origin). Dann die Wahl serverseitig speichern (`theme.json` neben der `.exe`) und beim Ausliefern als `JSON.parse('__THEME__')` einsetzen. Bei fester Origin genügt `localStorage` in try/catch.
- Icon-Button in `button.btn` schrumpft durch das Padding auf Breite 0: `button.btn.theme-toggle` und `svg { flex: none }`.

## Paletten

Hell und dunkel: Standard, Nord, Solarized, Gruvbox, Rosé Pine, Catppuccin, Tokyo Night, GitHub, One, Everforest, Grau (neutral), Schiefer (kühl), Stein (warm). Nur dunkel: Dracula, Monokai, Kanagawa. Statusfarben je Palette wählen. Ab Catppuccin ist der Kontrast nicht gegen WCAG 4,5:1 geprüft.
