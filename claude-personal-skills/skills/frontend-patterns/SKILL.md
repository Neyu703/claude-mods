---
name: frontend-patterns
description: Frontend gotchas for CSS, animation, React Native Web and state shared between browser tabs. Load before CSS, animation or RN-Web UI work and before syncing tabs (logout, theme, cart).
---

> Generated from `~/.claude/skills/frontend-patterns/SKILL.md` by `build.py` — edit the source, not this one.
> UI quality rules for every UI, CSS or UX task: the `ui-ux-guidelines` skill.

# Frontend gotchas

Symptom → cause → fix.

## CSS and animation

- **Animation snaps or jumps:** animate `padding` or `transform`, not `justify-content`, grid `fr` units or margin hacks. Wire chevron and drawer rotations on both open and close.
- **Double scrollbar:** before a container gets `overflow: auto`, check that no descendant already scrolls.
- **Page jumps sideways** when a dialog opens or a short view or tab changes to a long one: the scrollbar goes or comes (about 15 px on Windows). Set `scrollbar-gutter: stable` on `html`, on `body` it does nothing. For dialogs before Safari 18.2, pad the page and every fixed bar by `innerWidth - documentElement.clientWidth` while the dialog is open. `showModal()` alone does not lock the page.
- **Page scrolls behind a sheet on phones:** `overscroll-behavior: contain` on the scrolling part. If iOS still slides, pin `body` with `position: fixed; top: -<scrollY>px; width: 100%` and restore the position on close without smooth scrolling.
- **Two quick taps zoom the page** (plus/minus, next, keypad; mostly Safari on iPhone): `touch-action: manipulation` on these controls. Pinch zoom keeps working. Never `user-scalable=no` or `maximum-scale=1`, they take zoom away from people who need it.
- **Gap beside a collapsed child** (`grid-template-rows: 0fr`, `max-height: 0`): the flex `gap` to it stays. Zero the `gap` in the collapsed state and add it to the `transition`.
- **Tab needs corners curved outward** into its panel (`border-radius` only rounds inward): `::before` and `::after` of size `--r` beside it, `bottom: 0`, with `radial-gradient(circle at var(--x) 0, transparent calc(var(--r) - 1.2px), var(--edge) calc(var(--r) - 0.8px) calc(var(--r) - 0.2px), var(--surface) calc(var(--r) + 0.2px))`, `--x: 0%` on the left, `100%` on the right. While the first tab is selected, drop its `::before` and the panel's top left radius (`:has()`).
- **Ring apart from a border:** `box-shadow` always paints flush. Use an absolutely positioned `::after` with only a `border` and `inset: -Npx`.
- **`::before` with `z-index: -1` is invisible:** it slides behind the background of an ancestor. Set `isolation: isolate` on the parent whose background should stay behind it, not on the element itself: there the layer covers the element's own background.
- **Restored scroll position is wrong:** `scrollTop = X` animates under `scroll-behavior: smooth`, and a scroll listener saves the values in between. Set `element.style.scrollBehavior = "auto"` around the assignment, then restore the old inline value.
- **Collapse animation clips a focus ring:** pad the `overflow: hidden` element itself.
- **Horizontal scrollbar from the hover bleed** (`padding: Npx; margin: -Npx`): `overflow-y: auto` on an ancestor also turns `overflow-x` to `auto`. Bleed only vertically, or set `overflow-x: hidden` on that ancestor.
- **`display: contents` loses `gap`** in some browsers: give the wrapper its own grid or flex with `gap`.
- **`[hidden]` element stays visible:** a class that sets `display` wins. Add `&[hidden] { display: none; }` to every such class.
- **Before a large CSS split or move:** grep the class usage repo-wide, template macros included, and check that every page still loads the file its markup needs.

## Browser tabs

- **Other tabs show an old value** (theme, cart) that lives in `localStorage`: listen to `storage` on `window` and apply `event.newValue`. It fires only in the other tabs and only when the value changes; `key` is `null` after `clear()`. New tabs read the current value on load.
- **Other tabs miss an event** (logout, reload data): `const channel = new BroadcastChannel("auth")` in every tab, `channel.postMessage({ type: "LOGOUT" })` in one, `channel.onmessage` in the others, `channel.close()` on cleanup. The sending object gets nothing, so act there directly. It reaches only open tabs of the same origin and browser profile: the server still ends the session, and a new tab asks it on load. Other devices need server push.

## React Native and React Native Web

- **Crossed-out rectangle in the tab bar:** a `Tab.Screen` without `tabBarIcon`.
- **`onDrop` and `onDragOver` never fire on web:** react-native-web forwards only click, mouse, pointer, key and touch events. Find the DOM node (testID and `document.querySelector`, or a verified ref) in a `useEffect` and use `addEventListener`. If a parent renders the target conditionally, the effect depends on that flag, not on `[]`.
