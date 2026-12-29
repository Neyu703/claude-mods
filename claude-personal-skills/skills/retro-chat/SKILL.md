---
name: retro-chat
description: End-of-session retrospective that states insights, decisions and corrections so Claude's built-in memory (claude.ai Settings → Memory) picks them up. Triggered in claude.ai chat, mobile or Cowork by "retro", "session abschließen", "was haben wir gelernt", "insights festhalten", "wrap up".
---

# Retro for claude.ai

The account memory (Settings → Memory) fills itself from conversations; no tool writes into it. So every fact has to stand in your reply as a short, plain sentence. Buried or hedged wording is not picked up.

1. **Collect** from the whole session: corrections and rejected attempts with their cause, decisions with the reason, detours and what would have prevented them, new facts about the user and their projects.
2. **Filter:** keep only what changes how Claude should treat this user in a future, unrelated conversation. Facts about one project's code belong in that project. Nothing left: say so and stop.
3. **State** one fact per sentence, with absolute dates, grouped as the memory panel does:
   - **You:** who the user is and how they want Claude to work.
   - **Topics:** facts about a named project („Zum Projekt X: …“).
4. **Close** in German with one line per fact, so the user can correct it before it is picked up.

No questions before the result, and nothing that was not said in the session.
