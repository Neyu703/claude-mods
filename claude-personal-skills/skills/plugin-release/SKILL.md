---
name: plugin-release
description: Release the personal-skills plugin to the public claude-mods marketplace. Use on "Plugin-Release", "release das Plugin", and after changing a note or skill the plugin mirrors (notes on UI/UX, theme switcher, progress view and Python typing; skills app-performance, frontend-patterns, learn-from-post, plugin-release, principles, smart-commit, windows-shell).
---

> Generated from `~/.claude/skills/plugin-release/SKILL.md` by `build.py` — edit the source, not this one.

`release.py` does the mechanical part: sync checks, version bump, build with private-data check, validation, commits, pushes, submodule pointers. Your part is reading the public diff and wording the outcome. Bundle several source changes into one release.

In a cloud session run it in a `claude-config` checkout: attach `Neyu703/claude-config`, `claude-memory`, `claude-skills` and `claude-mods` with push access, run `git submodule update --init Memory skills mods`, bring the outer repo and all three submodules to the tip of their remote default branch, and set the user's GitHub noreply identity in the outer repo and in `mods`. Without git access (claude.ai chat) a release is not possible; say so.

## 1. Sources

Commit the changed notes and skills through `smart-commit` and push them. The user asking for the release, or `learn-from-post` leading here, orders this commit and push too; otherwise ask once for sources and release together.

Done when `Memory` and `skills` are clean and pushed.

## 2. Prepare

```
python personal-skills-plugin/release.py prepare [--minor]
```

`--minor` for a new skill in the plugin. It commits nothing and can be repeated. "Nothing to release" ends the skill. If it stops, fix the named cause; unpushed commits or uncommitted files from other sessions need the user's OK first.

Read the whole diff as a stranger would: the repo is public and the build only knows fixed patterns. Private content goes into a pair of `local` markers (syntax: `personal-skills-plugin/README.md`) in the source, then back to step 1.

Done when every changed line is fit to be public.

## 3. Publish

```
python personal-skills-plugin/release.py publish [--minor] "<outcome>" -b "<what changed — effect>"
```

The subject becomes `feat: personal-skills <version> <outcome>`, so the outcome is lowercase English and says what users of the plugin get, e.g. `keeps row and card actions visible without hover`. One `-b` per bullet.

After a failed push, run the same command again; the script skips finished steps or prints the push that is missing.

Done when both `pushed` lines are printed.

## 4. Report

Version and both commits. The user updates installed plugins on their own, without a reminder.
