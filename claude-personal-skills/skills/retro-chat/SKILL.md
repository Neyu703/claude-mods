---
name: retro-chat
description: End-of-session retrospective — harvest insights, decisions, corrections and friction from the session so Claude's built-in memory (claude.ai Settings → Memory) picks them up. Triggered in claude.ai chat/mobile/Cowork by "retro", "session abschließen", "was haben wir gelernt", "insights festhalten", "wrap up".
---

# Session Retro

Review the current session end-to-end and surface everything durable so it becomes part of the user's persistent claude.ai memory — the account-level memory under Settings → Memory, which is generated automatically from chat content ("Generate memory from chats") and syncs across web chat, the mobile app and Cowork.

There is no tool to write directly into that memory store. The only lever is the conversation itself: state each durable fact as a plain, explicit, declarative sentence in your final reply, the way a person would state it to another person. That is what the automatic memory generation reads and files away — buried, hedged or bullet-fragment phrasing gets picked up poorly.

## Steps

1. **Harvest** — walk the whole session from the start and collect candidates per category:
   - Corrections and feedback from the user, including rejected first attempts — name the root cause of the failed attempt, not just the fix.
   - Decisions made and their rationale (architecture, approach, deliberate trade-offs).
   - Friction and burned iterations (wrong assumption, wrong scope, tooling blocker) — and what would have prevented them.
   - New durable facts about the user, their projects, or their preferences that cannot be derived from code, files or docs.
   - Anything that contradicts what Settings → Memory likely already holds (check `ListSkills`/prior context for hints; when genuinely unsure, say so rather than asserting a conflict).

2. **Filter (quality gate)** — apply memory discipline to every candidate:
   - Drop anything only relevant to this one session.
   - Drop anything that is really about a local project's code/config, not the user — that belongs in project-local memory or CLAUDE.md, not account-level memory.
   - Keep only what passes: "Does this concretely change how Claude should treat this user in a future, unrelated conversation?"
   - If nothing durable survives: say so plainly and stop — never force entries.

3. **State it plainly** — write the surviving candidates into your reply as short, first/second-person declarative sentences, one fact per sentence, grouped the way the memory panel itself groups things:
   - **You** — durable facts about who the user is or how they want Claude to behave (maps to the panel's Preferences/Profile entries).
   - **Topics** — durable facts scoped to a named topic or project (maps to the panel's Topics entries; name the topic explicitly, e.g. "Zum Projekt X: …").
   - Convert relative dates to absolute ones. State each fact once, cleanly — do not bury it in analysis prose.

4. **Report** — in German, end with:
   - A short confirmation of what was stated for memory (one line per fact) so the user can correct anything before it's picked up.
   - If the session also touched a project with its own CLAUDE.md/local memory system, note that those facts were intentionally left out here and belong in that project's own retro instead.

## Rules

- Never invent or assume facts not actually present in the session.
- No clarifying questions before delivering the harvest — present findings and let the user correct.
- Don't try to call a memory-writing tool — none exists; the plain-language statement in the reply is the entire mechanism.
