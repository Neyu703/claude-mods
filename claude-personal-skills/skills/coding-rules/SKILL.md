---
name: coding-rules
description: Coding rules for writing, changing or reviewing code (TypeScript, React, React Native, SCSS, Python, PHP, SQL, Docker), and for adding a dependency or writing a commit message.
---

# Coding rules

A project's own convention wins over these defaults.

- **Stack:** React, React Native, TypeScript · Python, PHP · MySQL, MariaDB, MSSQL, Qdrant · Docker. Styles in SCSS. Shared state in react-redux: components read the store themselves, no prop drilling, no Context.
- **Style:** functional over class-based, 2 spaces unless the file differs, literal characters (`ü`, `→`) instead of `\u` escapes. Comments in British English, only for what the code cannot say.
- **Types:** TypeScript with explicit types, `unknown` plus narrowing where a type is open, never `any`. Python clean under `mypy --strict` and pyright strict: [`references/python-typing.md`](references/python-typing.md).
- **Changes:** only what the task needs, in the style of the file; extras are suggestions. Find every caller before you change shared code. After a rename or removal search the old name everywhere, docs included, and remove what your change orphaned. Visible behaviour stays unless the user decides otherwise.
- **Dependencies:** pnpm for JavaScript and TypeScript, exact versions, checked on the registry first. No registry access: say it is unverified.
- **Verify:** work out numbers step by step. Claims about existing code rest on having read or run it. End with how it was verified (compiled, tests, seen in the browser, not verified) and what is left to check by hand.
- **Commits:** [`references/commit-messages.md`](references/commit-messages.md).
