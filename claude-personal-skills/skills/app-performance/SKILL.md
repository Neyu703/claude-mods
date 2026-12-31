---
name: app-performance
description: 'Find and fix the cause of slow apps, APIs, database queries and pages. Use when something is slow, hangs or loads too long ("langsam", "lädt ewig", "hängt", "Performance", "optimieren" meaning runtime), and when writing or reviewing list endpoints, queries in loops, large responses or long-running requests. Not for "UI/UX optimieren" or UI animation questions (UI/UX guidelines) or code cleanup.'
---

> Generated from `~/.claude/skills/app-performance/SKILL.md` by `build.py` — edit the source, not this one.

# App performance

## 1. Measure

Narrow the slow step down to database, server, network or client, and note the baseline.

- Client: browser network view, React Profiler.
- Code: `py-spy`, `pyinstrument`, `hyperfine`.
- SQL: MSSQL `SET STATISTICS IO, TIME ON` plus execution plan; MariaDB `EXPLAIN` / `ANALYZE`; SQLite `EXPLAIN QUERY PLAN`.

Never load-test production. Start apps and APIs only on explicit request; otherwise read the code and say that nothing was measured.

Done when the slow step is named with its baseline, or marked as not measured.

## 2. Find the cause

| Symptom | Fixes | Caution |
|---|---|---|
| Too many queries (N+1, query in a loop) | batch, join, cache | Cache only with a clear invalidation rule and never across users; a client cache is the last resort, not the first idea. Joins can multiply rows. |
| One slow query | index, fewer columns, paginate | Indexes cost write time. A function on the column or an implicit conversion (NVARCHAR parameter against VARCHAR column, typical with pyodbc) can prevent the index seek. Deep OFFSET pages stay slow: use keyset. Paging needs a stable sort. |
| Huge responses | compress, trim fields, stream | |
| Fine with test data, slow with thousands of rows: list search in a loop (`includes`, `find`, `x in list`, `in_array`) | build a `Set` or `Map` once before the loop (Python `set`/`dict`, PHP array keys) | Sets of objects compare by reference in JavaScript: use the ID as the key. Pointless for a few dozen items. |
| Slow work in the request | scheduled job, queue, background worker | Status and errors stay visible to the user; jobs are idempotent. FastAPI `BackgroundTasks` run in the same process and are lost on restart. Blocking calls in `async def` stall the event loop. |
| Requests hang or pile up behind another service or process | a timeout on every external call and subprocess, a bounded queue or a rejection once it is full | A retry after a timeout runs the work twice unless the operation is idempotent. |
| Users far from the server | edge cache, CDN, second region | Public apps only, skip for company network apps. Never cache personal responses publicly. |
| Slow page | lazy load, less JavaScript (code splitting, replace heavy dependencies), smaller images | Do not lazy-load images visible at once. Virtualise long lists. |

If no row matches, report what the measurement shows.

Done when the measured step is tied to a cause.

## 3. Fix

Smallest effective change first, one cause at a time. On "optimize", show findings ranked by impact before changing anything. Visible behaviour stays the same.

Done when each change addresses a named cause.

## 4. Verify

Repeat the same measurement and report before and after. Without a measurement, say "not measured".
