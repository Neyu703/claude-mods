# Synthwave '84 for Claude

A Claude Code mod with a synthwave look: neon pink and cyan on a purple night, with a pastel variant for light mode.

- Colors for the whole app, brighter diff colors, stronger borders, Synthwave code highlighting
- Messages and tool calls as neon cards
- Failed tool output in a red frame
- Right-click a tool row: copy its command or path
- Notification chimes when Claude is done, needs an answer, or failed (turn on the speaker in the title bar)
- `/synthwave full | subtle | off`: full neon, subtle (no glow), or off; remembered across sessions

## Palettes

Dark mode comes in eight palettes: Synthwave Pink, Giftgrün (toxic green), Ozean, Amber, Blutrot, Violett-Eis, Cyber-Gelb and Plasma-Magenta. Light mode gets its own tinted surfaces and a darker accent per palette; Synthwave Pink keeps its slate light look.

- `/palette` opens a pane with one clickable row per palette, each with swatches (background, bubble, accent; dark and light); one click picks it. On the terminal it lists the palettes instead.
- `/synthwave palette <id>` sets one directly (`synthwave`, `gift`, `ozean`, `amber`, `blutrot`, `violett-eis`, `cyber-gelb`, `plasma`).
- The pick is stored per instance and does not change the other one. The work instance is detected by `CLAUDE_CONFIG_DIR` ending in `.claude-work`; it defaults to Giftgrün with dark green surfaces, every other setup to Synthwave Pink. An unknown stored value falls back to that default.

## Glow backdrops

In dark mode four palettes have a glow of their own with a fine grain: Synthwave Pink (coral, raspberry, aubergine), Ozean (ultramarine with an aqua horizon line), Giftgrün (lime, fuchsia, forest green) and Violett-Eis (violet into midnight). The other palettes and light mode keep the plain gradient.

## Animated backdrops

`/synthwave bg daily` puts a moving GPU backdrop behind the conversation in the Desktop app's Code tab, a different one every day. `/synthwave bg <id>` keeps one, `/synthwave bg off` goes back to the still look (the default).

Ids: `horizon`, `aurora`, `starfield`, `contour`, `silk`, `shards`, `fibres`. Each takes the colors of the palette in force and follows the pointer. They run at 30 frames a second and switch the app to dark mode while on. With reduced motion, or on a GPU the app finds too slow, the still picture of the palette shows instead.

## Mobile

With a phone attached to a session, the backdrop becomes a synthwave scene: a striped sun, mountains and a neon grid. An open desktop app keeps its glow or gradient. Scene and frames follow the chosen palette. In `full` mode the phone also gets framed messages and tool cards (with running, done or failed), a neon prompt hint and a thin horizon line above the prompt. `subtle` shows the scene only, `off` nothing.

What the phone does not get, because the mobile app draws no theme styles: glow, chosen corner radius, type size and family, bubble backgrounds, and the notification chimes. The scene may stand still where the app does not animate it.

## Install

At the prompt of a terminal session:

```
/plugin install synthwave-84 --marketplace Neyu703/claude-mods
```

From a shell:

```
claude plugin install synthwave-84 --marketplace Neyu703/claude-mods
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `Neyu703/claude-mods`, then Add plugin.

The repository is private: installing needs read access on GitHub and a git credential for github.com on your machine (an SSH key, or `gh auth login` then `gh auth setup-git`).

In a running session, `/reload-plugins` loads it.
