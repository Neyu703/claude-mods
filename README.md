# Claude Mods

My Claude Code mods in one repository, one folder per mod, each with its own `.claude-plugin/plugin.json`.

| Mod | Folder | What it does |
| --- | --- | --- |
| synthwave-84 | `claude-synthwave-84` | Synthwave '84 look for the Claude UI, with a command band, a command log and notification chimes. |
| commit-guard | `claude-commit-guard` | Blocks attribution in commit messages and destructive git commands. |
| status-line | `claude-status-line` | Status line with the 5h limit, session cost (EUR), tokens and live context fill. |

## Install

```
/plugin install synthwave-84 --marketplace Neyu703/claude-mods
/plugin install commit-guard --marketplace Neyu703/claude-mods
/plugin install status-line --marketplace Neyu703/claude-mods
```

From a shell: `claude plugin install <mod> --marketplace Neyu703/claude-mods`.

In a running session, `/reload-plugins` loads a change.
