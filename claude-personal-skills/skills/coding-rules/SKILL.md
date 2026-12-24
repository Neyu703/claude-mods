---
name: coding-rules
description: Coding rules for writing, changing or reviewing code (TypeScript, React, React Native, SCSS, Python, PHP, SQL, Docker), and for adding a dependency or writing a commit message.
---

# Coding rules

A project's own convention wins over these defaults.

## Stack

- React, React Native and TypeScript; Python and PHP; MySQL, MariaDB and Qdrant; Docker.
- Styles are written in SCSS, shared libraries included.
- Shared state lives in react-redux. Components read it from the store themselves, so props are not drilled and Context does not carry state.

## Code

- Indent with 2 spaces; keep the width a file already uses.
- Comments are English and explain only what the code cannot say.
- TypeScript: explicit types, `unknown` plus narrowing where the type is open, never `any`.
- Python: full modern annotations, clean under `mypy --strict` and pyright strict. Details: [`references/python-typing.md`](references/python-typing.md).
- Write characters literally (`ü`, `→`), not as `\u` escapes.

## Changes

- Change what the task needs and match the existing style. Offer extras as suggestions.
- Before changing shared code, find every caller.
- After a rename or removal, search the old name everywhere, registrations and docs included. Remove what your change orphaned.
- A responsibility that moves takes its behaviour along; visible behaviour stays unless the user decides otherwise.

## Dependencies

- JavaScript and TypeScript use pnpm.
- Pin exact versions.
- Verify on the registry that a package exists before recommending it. Without registry access, say it is unverified.

## Verify

- Work out every number step by step before stating it.
- Claims about defects or behaviour in existing code rest on having read or run it.
- Close a change with its verification level (compiled, tested, seen in the browser, not verified) and what is left to check by hand.

## Commits

Message format: [`references/commit-messages.md`](references/commit-messages.md).
