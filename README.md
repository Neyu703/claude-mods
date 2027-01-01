# Claude Mods

My Claude Code mods in one repository, one folder per mod, each with its own `.claude-plugin/plugin.json`.

## synthwave-84

Synthwave '84 look for the Claude UI: neon message bubbles and tool cards, red frames for failed output, notification chimes, and a synthwave scene behind the conversation on the phone. Details in [its README](claude-synthwave-84/README.md).

![Synthwave '84 preview](claude-synthwave-84/docs/preview.svg)

## commit-guard

Blocks attribution in commit messages and commits that bypass hooks or signing (`--no-verify`, `--no-gpg-sign`, `-n`). Since 0.1.2, destructive git commands are no longer blocked. Since 0.1.3, searches (`grep`, `git log`) and files that are only written no longer count as a commit.

![commit-guard preview](claude-commit-guard/docs/preview.svg)

## status-line

Status line with the 5h and weekly limits, session cost (EUR), tokens and live context fill, in a row above the message box, led by `[A]` (config directory `.claude-work`) or `[P]` for the instance. The exchange rate is the `usdToEur` option (default 0.86).

![status-line preview](claude-status-line/docs/preview.svg)

## fail-sound

Plays a random meme sound (Fahhh, Vine Boom, Bruh, Windows error, sad trombone, metal pipe, Oof) and shows a toast when a Bash or PowerShell command fails. On Windows the clip plays through PowerShell, as the engine has no player there. You choose the weekdays and hours with sound (`days`, `from`, `to` in `/config`, for example `mon-fri`, `06:00`, `22:00`); at other times only the toast shows. Default: every day from 6 am to 10 pm. `/fail-sound` turns the sounds on and off for all sessions; `/fail-sound on` and `/fail-sound off` work too.

The previews are illustrations drawn from the real colors and texts of each mod.

## personal-skills

My skills for claude.ai and Claude Code:

- `ui-ux-guidelines`: UI/UX rules for building and reviewing interfaces, with recipes for theme switchers and progress views
- `coding-rules`: stack, code, dependency and commit message rules
- `principles`: audit of existing code against DRY, KISS, SOLID and readability
- `app-performance`: finding why an app, query or page is slow
- `frontend-patterns`: CSS, animation and React Native Web gotchas
- `windows-shell`: Git Bash, PowerShell and path gotchas on Windows
- `learn-from-post`: turns a video or social post into additions to my guidelines
- `smart-commit`: thematic commits with one plan and one confirmation
- `plugin-release`: releases this plugin from my config repo
- `retro-chat`: end-of-session retrospective that states durable insights so claude.ai memory picks them up

The folder is generated from my config repo by `build.py`; don't edit it here.

## Install

```
/plugin install synthwave-84 --marketplace Neyu703/claude-mods
/plugin install commit-guard --marketplace Neyu703/claude-mods
/plugin install status-line --marketplace Neyu703/claude-mods
/plugin install fail-sound --marketplace Neyu703/claude-mods
/plugin install personal-skills --marketplace Neyu703/claude-mods
```

From a shell: `claude plugin install <mod> --marketplace Neyu703/claude-mods`.

In a running session, `/reload-plugins` loads a change.

## License

MIT, see [LICENSE](LICENSE). Third-party material stays under its own terms, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
