# Commit message format

The default format; a project convention overrides it. English by default. A commit reads like patch notes: the reader must see what is new and what was broken without opening the diff.

**Subject:** lowercase Conventional Commits prefix + the outcome, not the activity — `fix: drawer stays open after ESC`, not `fix: drawer bug`. No file names, tickets or tools. Pick the type by the changelog category the change belongs to:

| Added | Changed | Deprecated | Removed | Fixed | Security |
|---|---|---|---|---|---|
| `feat` | `feat` (user-visible) / `refactor` (internal) / `perf` / `style` | `feat` + `DEPRECATED:` footer naming the replacement | `feat` (user-visible) / `refactor` (internal) | `fix` | `fix` + `SECURITY:` footer |

Breaking an existing caller adds `!` after the type plus a `BREAKING CHANGE:` footer with the migration. A commit spanning several categories takes the dominant type (`feat` > `fix` > `refactor`) and names the overall outcome.

**Body:** always `-` bullets, never prose; omit it for a single trivial change. Each bullet is one self-contained change written as *what changed + the effect*:

```
- cache key now includes the source id — additive seeding no longer duplicates points
```

Forbidden: vague filler (`various improvements`, `code cleanup`), bare file names, restatements of the subject. A bullet that cannot name an effect does not belong in the message.

**Tags trailer:** every commit ends with one trailer line `Tags: <type>, <area>[, <area>…]`, separated from the body by a blank line (git reads it as a trailer: `git log --format='%h %(trailers:key=Tags,valueonly)'`; filter with `git log --grep='^Tags:.*plan'`). Lowercase, comma + space, 2–4 values, no `#`.

- **First value = type**, from the fixed list `feature`, `bugfix`, `refactor`, `style`, `perf`, `docs`, `test`, `build`, `chore` (it matches the subject prefix: `feat` → `feature`, `fix` → `bugfix`).
- **Further values = areas** of the project. Fixed list per project: the `Commit-Tags:` line in the project `CLAUDE.md` (area names, comma separated) if there is one, otherwise the top-level area of the changed paths (folder or tab name, e.g. `plan`, `personen`, `css`, `backend`), reusing names already seen in `git log --format=%(trailers:key=Tags,valueonly) -50`. Never invent a synonym of an existing area. An area never repeats the type (`Tags: docs, docs`): a pure documentation commit names the area it documents (`Tags: docs, plan`).

```
fix: drawer stays open after ESC

- ESC closes the drawer — previously only the backdrop click did

Tags: bugfix, drawer
```

**Several categories in one commit** — allowed, and then the bullets are grouped under labelled sections in changelog order (Added / Changed / Deprecated / Removed / Fixed / Security), skipping the ones that do not apply. One category → no labels, flat bullets:

```
feat: filterable source drawer

Added:
- multi-select filter for source type — narrows the list without a reload

Fixed:
- ESC closes the drawer — previously only the backdrop click did
```
