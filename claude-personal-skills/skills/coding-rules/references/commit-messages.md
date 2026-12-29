# Commit message format

A commit reads like patch notes: what is new, what was broken, without opening the diff. English; German in work repos. A project convention overrides all of this.

```
fix: drawer stays open after ESC

- ESC closes the drawer — previously only the backdrop click did

Tags: bugfix, drawer
```

**Subject:** lowercase type and the outcome, not the activity (`fix: drawer bug`). No file names, tickets or tools.

| Added | Changed | Deprecated | Removed | Fixed | Security |
|---|---|---|---|---|---|
| `feat` | `feat` (visible), `refactor` (internal), `perf`, `style` | `feat` + footer `DEPRECATED: <replacement>` | `feat` (visible), `refactor` (internal) | `fix` | `fix` + footer `SECURITY:` |

Also `docs`, `test`, `build`, `ci`, `chore`. Breaking an existing caller: `!` after the type and a footer `BREAKING CHANGE:` with the migration. Several categories: the dominant type (`feat` > `fix` > `refactor`) and the overall outcome.

**Body:** `-` bullets, each *what changed — the effect*. Left out for a single trivial change. No filler (`various improvements`), no bare file names, no repetition of the subject. A bullet without an effect goes. Several categories: group the bullets under `Added:`, `Changed:`, `Fixed:` and so on.

**Tags:** last line after a blank one, `Tags: <type>, <area>[, <area>…]`, lowercase, 2–4 values.

- Type: `feature`, `bugfix`, `refactor`, `style`, `perf`, `docs`, `test`, `build`, `chore`, matching the subject.
- Area: from the `Commit-Tags:` line in the project's `CLAUDE.md`, otherwise the top-level folder or tab name, as already used in `git log --format='%(trailers:key=Tags,valueonly)' -50`. No synonyms, never the type again.
