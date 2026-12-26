---
name: frontend-patterns
description: Frontend gotchas for CSS, animation and React Native Web. Load before CSS, animation or RN-Web UI work.
---

> Generated from `~/.claude/skills/frontend-patterns/SKILL.md` by `build.py` — edit the source, not this one.
> UI quality rules for every UI, CSS or UX task: the `ui-ux-guidelines` skill.

# Frontend gotchas

Symptom → cause → fix.

## CSS / animation

- **Animation snaps or jumps:** animate `padding`/`transform`, not `justify-content`, grid `fr` units or margin hacks. Wire chevron/drawer rotations on both onOpen and onClose.
- **Double scrollbar:** before giving a container `overflow: auto`, check that no descendant already scrolls.
- **Page jumps sideways when a dialog opens:** `overflow: hidden` on `html` locks the page but removes the scrollbar (about 15 px on Windows). Set `scrollbar-gutter: stable` on `html`; without it, pad the page and every `position: fixed` bar by `innerWidth - documentElement.clientWidth` while the dialog is open. `showModal()` alone does not lock the page. (ctrlv.code, 2026-12-09, DgtsoFSh_rj)
- **Page scrolls behind a sheet on phones:** `overscroll-behavior: contain` on the scrolling part of the sheet stops the chain at its end. If iOS still slides, pin `body` with `position: fixed; top: -<scrollY>px; width: 100%` and restore the position on close without smooth scrolling. (DgtsoFSh_rj)
- **Asymmetric space beside a collapsed child** (`grid-template-rows: 0fr`, `max-height: 0`): the flex container's `gap` to that child stays. Zero the `gap` in the collapsed state and add `gap` to the `transition`.
- **Ring that must stay apart from an existing border:** `box-shadow` always paints flush from the box edge. Use an absolutely positioned `::after` with only a `border` and `inset: -Npx`.
- **Restored scroll position is wrong:** `element.scrollTop = X` animates under `scroll-behavior: smooth`, and a scroll listener saves the intermediate values. Set `element.style.scrollBehavior = "auto"` around the assignment, then restore the previous inline value.
- **Collapse animation clips a focus ring:** the `overflow: hidden` it needs cuts `outline`/`box-shadow` of children flush with the edge. Pad the `overflow: hidden` element itself.
- **Before a large CSS split or move:** grep class usage repo-wide, Jinja macros included, and confirm every per-page CSS file still loads wherever its markup renders.
- **`display: contents` loses `gap`:** hoisted children get the parent's `gap` only in some browsers. Give the wrapper its own `display: grid`/`flex` + `gap`.
- **Horizontal scrollbar from the hover-bleed trick** (`padding: Npx; margin: -Npx`): an ancestor with `overflow-y: auto` computes `overflow-x` to `auto` as well. Bleed only vertically, or set `overflow-x: hidden` on the scrolling ancestor.
- **`[hidden]` element stays visible:** a class that sets `display` beats the browser's `[hidden]` rule. Pair every such class with `&[hidden] { display: none; }`.

## React Native / React Native Web

- **Crossed-out rectangle in the tab bar:** a `Tab.Screen` without `tabBarIcon` renders react-navigation's `MissingIcon`. Give every tab an icon from the start.
- **`onDrop`/`onDragOver` never fire on web:** react-native-web forwards only an allowlist of DOM events on `View`/`Text` (click, mouse, pointer, key, touch) and drops the rest silently. Find the real DOM node (testID + `document.querySelector`, or a verified ref) in a `useEffect` and use `addEventListener`. A target behind a conditionally rendered parent: the effect depends on that visibility flag, not `[]`.
