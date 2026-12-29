---
name: principles
description: 'Audit named files or folders of existing code against DRY, KISS, SOLID and readability, then apply the fixes the user picks. Use on "principles", "räum den Code auf", "refactore diese Datei", "benenne die Variablen um". Not for runtime (`app-performance`).'
argument-hint: "<file-path> [more-paths|glob|folder] [--dry-only]"
---

> Generated from `~/.claude/skills/principles/SKILL.md` by `build.py` — edit the source, not this one.
> The targets are the files the user uploaded or pasted. Use the named tools only if they can run here.

# Principles pass

Audits whole files, ranks the findings, changes only what the user picks. Bugs found on the way are mentioned, not fixed.

**Only renaming asked:** run just the naming check of step 3, show `Line | Current | Suggested | Occurrences`, then rename without asking and verify as in step 6.

## 1. Targets

Expand globs and folders to files and print the list. A folder with many languages or workspaces: confirm the scope. Read every target completely.

## 2. What already exists

DRY is judged against the shared helpers (`utils.*`, `helpers.*`, `Extensions.kt`, …): same folder first, then parents up to the workspace boundary, never a sibling workspace. Read them in full. None exists → name only candidates and ask where a new module should live.

## 3. Detect

Get candidates from the installed tools (`radon cc -s`, `vulture`, `ast-grep`) and confirm each one in the code.

- **DRY:** a helper reimplemented inline; the same pattern in two or more sibling files; markup or selectors copied although a macro or component exists.
- **KISS:** unused abstraction or config, impossible error handling, dead branches, nesting of three or more that early returns flatten, wrappers that only forward.
- **SOLID:** mainly one function doing several jobs, a growing type switch that should be a table, a hard-wired collaborator that blocks tests. LSP and ISP only when really violated.
- **Reading:** magic values, comments that narrate *what*, long inline conditions → named predicate. Leave *why* comments and docstrings alone.
- **Names:** single letters (callback parameters too) and cryptic ones (`el`, `res`, `cb`, `tmp`, `cfg`). Fine are `_`, `i` in a classic loop, `id`, `db`, `url`, `err` in a catch, `btn`, `img`. Name what the value holds; unsure → say so.
- **Readability beats DRY:** extract only what bundles real complexity. A shared one-liner stays inline.

`--dry-only`: only the DRY check.

## 4. Present, then stop

One table per file, most effective first:

```
##  Lines    P     Finding                                 Effort  Risk
 1  88–171   SRP   renderCards() fetches, maps, renders    ~60     med
 2  204–229  DRY   date-diff inline → utils.relativeTime() ~6      low
```

Below it the current and the proposed shape, from medium risk on also what could break and how you will check it. Recommend for each: apply or backlog. Advise against one only with proven harm, not because of effort or taste. Then ask: empfohlene · alle · keine. No edit before the answer. "alle" does not cover a finding whose harm you demonstrated: ask once about it.

## 5. Apply

In the approved order, in the style of the file, removing only orphans you created. Rename per scope with the language's tokenizer or by whole word, never inside strings, comments, HTML attributes, CSS classes or JSON keys. A helper with a native or external dependency does not go into a widely imported utils module. Afterwards grep every renamed or removed name repo-wide.

## 6. Verify

Syntax check of every touched file, affected tests, UI changes in the real app. A failed check stops the skill and is reported.

## 7. Report

Applied, declined, evidence. Never commit.
