# Synthwave '84 for Claude

A Claude Code mod with a synthwave look: neon pink and cyan on a purple night, with a pastel variant for light mode.

- Colors for the whole app, brighter diff colors, stronger borders, Synthwave code highlighting
- Messages and tool calls as neon cards
- Failed tool output in a red frame
- A band above the message box counting this session's commands and failures, with a **Log** button
- `/synthwave-log`: a side pane listing the session's commands
- Right-click a tool row: copy its command or path
- Notification chimes when Claude is done, needs an answer, or failed (turn on the speaker in the title bar)
- `/synthwave full | subtle | off`: full neon, subtle (no glow), or off; remembered across sessions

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
