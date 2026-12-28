---
name: smart-commit
description: Commit — the only path to `git commit`. Groups pending changes into thematic commits, shows the plan, executes after one confirmation, or at once when the commit is already ordered. Invoke before any commit, asked for or end-of-task.
---

> Generated from `~/.claude/skills/smart-commit/SKILL.md` by `build.py` — edit the source, not this one.

# Smart Commit

## 0. Project convention

Check the project `CLAUDE.md` and project memory for a commit convention. The default (user rule) is English, German in work repos, in the format of [`MESSAGE-FORMAT.md`](MESSAGE-FORMAT.md) (read it before writing the first message). It is only the default: a project rule on language, subject prefix (`#<ticket>: …`, `[vX.Y.Z] …`) or format wins for the whole message, and a project memory ("keine Ticketnummer") beats a parent-folder `CLAUDE.md`. If the convention bumps versions or keeps a changelog, do it in the same commit it describes — every paired version file, gitignored copies included, at the convention's own cadence. No convention → don't invent one.

## 1. Collect

`git diff --cached --name-only`, `git diff --name-only`, `git ls-files --others --exclude-standard`, then read the diffs. Nothing changed → say so and stop.

## 2. Group

Split by what you'd want to revert independently; a feature with its styles and tests is one commit, a fix + an unrelated feature are two. Separate this session's changes from foreign ones (left by other sessions) by reading the changed spots, not by trusting `git diff` — foreign ones get their own group, flagged „nicht aus dieser Session". Untracked files are flagged as new; a file with staged and unstaged changes is mentioned.

## 3. Plan — then wait, unless already ordered

Every message ends with the `Tags:` trailer of [`MESSAGE-FORMAT.md`](MESSAGE-FORMAT.md) (type + areas); a project convention without tags (step 0) drops it. Plan and questions in German, messages in the commit language (English, German in work repos, unless step 0 says otherwise):

```
Commit-Plan:

1. fix: drawer stays open after ESC
   - …
   Tags: bugfix, drawer
   → file-a.ts, file-b.css
```

Then one `AskUserQuestion` (Ausführen · Anpassen); it covers the whole plan. Adjustments → show the updated plan and ask again.

Skip the question when the commit is already ordered: the user's own message names the change(s) or says to commit everything ("ja commit das", "committe alles", or "mach einfach" in reply to a commit plan or question), or the master/main session orders it in its brief. Several groups are then no reason to ask. Still show the plan, execute, and name excluded files in one line. Foreign changes: "everything" includes them; without it, commit the own groups and ask only about the foreign ones. A project rule or project memory that demands asking still wins. In every other case ask the single question above.

## 4. Execute

Per group, in order: `git add <files>` → scope gate: `git diff --cached --name-only --relative` must equal the group exactly (`--relative`: in a repo whose root lies above the cwd, the names otherwise carry the path prefix and the gate fails on notation alone), else stop and show the difference → `git commit` via Bash (heredoc for multi-line, never a PowerShell here-string) → next group. Then `git status --short` and report the commits plus anything left over.

## Hygiene

- No attribution trailers (CLAUDE.md); no `--no-verify` unless the user says so.
- Claude files are never staged (git-guards.sh denies it; `git restore --staged <file>` unstages); local-only ignores → `.git/info/exclude`, tracked file kept local → `git update-index --skip-worktree`, never `git rm --cached`.
- A multi-path `git add` stages nothing if one pathspec is missing — hence the scope gate.
- Hunks of one file in two groups: `git add -p` isn't available. `git diff -- <file> > <scratchpad>/all.patch`, cut it to the wanted hunks, `git apply --cached <patch>`, commit, then `git add <file>` for the rest; mark the split in the plan.
- Cloud session: the container's default git identity is not the user's. Before the first commit set `user.name` and `user.email` in the repo to the user's, as in `git log`.
- A commit reported failed without obvious reason: check `git status`/`git log -1` before retrying.
