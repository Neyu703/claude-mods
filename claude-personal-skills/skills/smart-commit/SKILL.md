---
name: smart-commit
description: Commit — the only path to `git commit`. Groups pending changes into thematic commits, shows the plan, executes after one confirmation, or at once when the commit is already ordered. Invoke before any commit, asked for or end-of-task.
---

> Generated from `~/.claude/skills/smart-commit/SKILL.md` by `build.py` — edit the source, not this one.

# Smart Commit

## 0. Convention

The project's own convention wins (its `CLAUDE.md`, its memory, a ticket prefix such as `#<ticket>: …` or `[vX.Y.Z] …`), for the whole message, and project memory beats a parent folder's `CLAUDE.md`. If it bumps versions or keeps a changelog, do that in the same commit, every paired version file included. Otherwise [`MESSAGE-FORMAT.md`](MESSAGE-FORMAT.md) applies: read it before the first message.

## 1. Collect

`git diff --cached --name-only`, `git diff --name-only`, `git ls-files --others --exclude-standard`, then read the diffs. Nothing changed → say so and stop.

## 2. Group

One commit is what you would revert on its own: a feature with its styles and tests is one, a fix and an unrelated feature are two. Changes left by other sessions get their own group, marked „nicht aus dieser Session“; recognise them by reading the changed spots. Mention untracked files and files that are both staged and unstaged.

## 3. Plan, then wait unless already ordered

Plan and questions in German:

```
Commit-Plan:

1. fix: drawer stays open after ESC
   - …
   Tags: bugfix, drawer
   → file-a.ts, file-b.css
```

One `AskUserQuestion` (Ausführen · Anpassen) covers the whole plan.

**No question** when the commit is already ordered: the user names the changes, says "ja commit das", "committe alles" or "mach einfach", or a master session orders it. Still show the plan, then commit and name excluded files in one line. "Alles" includes foreign changes; without it commit the own groups and ask only about the foreign ones. A project rule that demands asking wins.

## 4. Execute

Per group: `git add <files>` → `git diff --cached --name-only --relative` must equal the group exactly, else stop and show the difference → `git commit` via Bash (quoted heredoc) → next. Then `git status --short` and report the commits and what is left over.

## Hygiene

- No attribution lines, no `--no-verify` unless the user says so.
- Claude files stay out of project repos (`git-guards.sh` denies them; `git restore --staged <file>` unstages). Local ignores → `.git/info/exclude`, a tracked file kept local → `git update-index --skip-worktree`, never `git rm --cached`.
- One missing path makes `git add` stage nothing, hence the check in step 4.
- One file in two groups: `git diff -- <file> > <scratchpad>/all.patch`, cut it to the wanted hunks, `git apply --cached <patch>`, commit, then add the rest. Mark the split in the plan.
- Cloud session: set `user.name` and `user.email` in the repo to the user's, as in `git log`, before the first commit.
- A commit reported as failed without a reason: look at `git log -1` before you repeat it.
