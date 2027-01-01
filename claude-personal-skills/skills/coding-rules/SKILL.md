---
name: coding-rules
description: Coding rules for writing, changing or reviewing code (TypeScript, React, React Native, SCSS, Python, PHP, SQL, Docker), for adding a dependency or writing a commit message, and for writing instructions of any kind (README, how-to, SOP, "Anleitung", "Doku").
---

# Coding rules

A project's own convention wins over these defaults.

- **Stack:** React, React Native, TypeScript · Python, PHP · MySQL, MariaDB, MSSQL, Qdrant · Docker. Styles in SCSS. Shared state in react-redux: components read the store themselves, no prop drilling, no Context.
- **Style:** functional over class-based, 2 spaces unless the file differs, literal characters (`ü`, `→`) instead of `\u` escapes. Comments in British English, only for what the code cannot say.
- **Types:** TypeScript with explicit types, `unknown` plus narrowing where a type is open, never `any`. Python clean under `mypy --strict` and pyright strict: [`references/python-typing.md`](references/python-typing.md).
- **Input is data, never code:** no user input glued into SQL, templates, shell commands or HTML. SQL parameters (table and column names from a fixed list), template variables (`render(name=name)`), argument lists without a shell. Plain Jinja2 needs `autoescape=True`; Flask escapes `.html` and string templates itself.
- **Servers and APIs:** validate every input on the server too, limit request rate and upload size, let sessions expire, read secrets from environment variables, never commit them.
- **Before going live** (a service with users or data): a backup with a tested restore, searchable logs, error tracking and an uptime alert. Name what is missing.
- **Changes:** only what the task needs, in the style of the file; extras are suggestions. Find every caller before you change shared code. After a rename or removal search the old name everywhere, docs included, and remove what your change orphaned. Visible behaviour stays unless the user decides otherwise.
- **Instructions** (README, how-to, SOP): short, quick start on top. One command per sentence, at most 20 words, the condition before the command ("If X, start Y"). Always the same word for the same thing. Never shorten limits or warnings away.
- **Dependencies:** pnpm for JavaScript and TypeScript, exact versions, checked on the registry first. No registry access: say it is unverified.
- **Verify:** work out numbers step by step. Claims about existing code rest on having read or run it. End with how it was verified (compiled, tests, seen in the browser, not verified) and what is left to check by hand.
- **Commits:** [`references/commit-messages.md`](references/commit-messages.md).
