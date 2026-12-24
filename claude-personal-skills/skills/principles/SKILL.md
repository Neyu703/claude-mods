---
name: principles
description: 'Audit named files or folders of existing code against DRY, KISS, SOLID and readability, then apply the fixes the user picks. Use on "principles", "räum den Code auf", "refactore diese Datei", "benenne die Variablen um". Not for runtime (`app-performance`).'
argument-hint: "<file-path> [more-paths|glob|folder] [--dry-only]"
---

> Generated from `~/.claude/skills/principles/SKILL.md` by `build.py` — edit the source, not this one.
> The targets are the files the user uploaded or pasted. Use the named tools only if they can run here.

# Principles Pass

Audits **whole named files** (not a diff), ranks findings, applies only what the user picks. Bugs: mention such finds, don't fix them here.

**Pure rename request** (only names, nothing else asked): run only the naming check of § 3 READ, show `Line | Current | Suggested | Occurrences` across each file, then apply all renames directly without asking (user decision) and verify per § 6.

## 1. Targets

Expand globs/folders to concrete files and print the list. Folder or "everything" scope with many languages/workspaces: confirm scope first. Read every target completely.

## 2. Shared context

DRY is judged against what exists. Per language/workspace find the conventional shared-helpers file (`utils.*`, `helpers.*`, `utils/index.ts`, `Extensions.kt`, …): same directory first, then parents up to the workspace boundary, never into an unrelated sibling workspace. Globally loaded helpers (browser `<script>` files) count as the one shared module. Read it in full. None exists → only extraction candidates apply, and ask where a new module should live.

## 3. Detect

Use the installed tools for candidates, then confirm each hit in the code: `radon cc -s` (Python complexity), `vulture` (dead Python code), `ast-grep` (repeated patterns, TS/Python). A tool hit alone is not a finding.

- **DRY** — inline reimplementations of a utils function (exact or variant); patterns repeated in 2+ sibling files that belong in utils; duplicated markup/selectors where a macro/component exists.
- **KISS** — unused abstraction/config, impossible error handling, dead branches, nesting ≥3 that flattens with early returns, forwarding wrappers, 200 lines that could be 50.
- **SOLID** — mainly SRP (fetch + transform + render in one function), OCP (growing type switch → table), DIP (hardcoded collaborator that blocks testing). LSP/ISP only on a real violation.
- **READ** — magic literals, comments narrating *what*, multi-condition inline booleans → named predicate. Never touch *why*-comments or docstrings.
  - **Names:** flag single-letter names (incl. callback params like `.map((x) =>` and reduce accumulators) and cryptic ones (`el`, `res`, `cb`, `tmp`, `val`, `idx`, `cfg`, `ctx`, shorthands like `wbMenu`). Exempt: `_`, a pure index `i` in a classic `for` loop, and universally understood `id`, `db`, `url`, `err` in a catch, `btn`, `img`. Name from what the value holds (`response`, `foundIndex`), never generic; unsure what it holds → say so. Rename declaration and every usage per scope (same name, different meanings → separate renames) by whole word or the language's tokenizer, never inside strings, comments, HTML attributes, CSS classes or JSON keys; re-grep afterwards.
- **Readability beats DRY:** extract a helper only when its body bundles real complexity. If the shared part is clear at a glance (a builtin, a one-line comparison) and the code after it differs per call site, leave it inline and say so.

`--dry-only`: only the DRY check against the utils modules.

## 4. Present, then stop

One table per file, most impactful first:

```
##  Lines    P     Finding                                 Effort  Risk
 1  88–171   SRP   renderCards() fetches, maps, renders    ~60     med
 2  204–229  DRY   date-diff inline → utils.relativeTime() ~6      low
```

Below it: current vs. proposed shape; for medium+ risk the concrete regression risk and how you'll verify. Pre-sort by risk and say what you recommend applying vs. backlogging. Then ask (options: empfohlene · alle · keine) — no edits before the answer. "alle" doesn't cover a finding whose harm you demonstrated (counted couplings, measured regression): ask once about that one.

## 5. Apply

Surgical, approved order, file style kept, only orphans you created removed. New utils members use the language's own export/import convention. A function with a native/external dependency doesn't go into a widely imported pure utils module if that breaks importers' tests — separate file instead. Re-grep renamed/removed names repo-wide.

## 6. Verify

Syntax-check every touched file (`node --check`, `python -m py_compile`, …), run affected tests, drive UI changes in the real app. A failed gate stops the skill and gets reported.

## 7. Report and record

Applied / declined / verification evidence. Never commit.
