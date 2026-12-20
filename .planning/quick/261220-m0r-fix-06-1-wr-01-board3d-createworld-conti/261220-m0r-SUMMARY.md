---
phase: quick-261220-m0r
plan: 01
subsystem: board3d
tags: [WR-01, board3d, fallback, test]
requires: []
provides:
  - "Board3D falls back to Classic when a throw follows createWorld's delivery of a world"
affects: [src/board3d/Board3D.jsx]
key-files:
  created: [src/board3d/Board3D.test.jsx]
  modified: [src/board3d/Board3D.jsx, .planning/phases/06.1-the-cinematic-road/06.1-REVIEW-DISPOSITION.md]
decisions:
  - "Handler is the review's fix verbatim: aborted returns, else data-world failed, data-shot none, tellLost(); cleanup still disposes the world"
status: complete
actuals:
  tokens: 9000
  tasks: 3
  commits: 2
plan_head_before: 63e404662c677c3f1a1ea0313d02ce8f530be617
plan_head_after: 3a9da43b9cea6d3d5a26af3387e3b21543804677
completed: 2026-12-20
---

# Quick 261220-m0r: Board3D createWorld continuation rejection (WR-01) Summary

A throw from `world.setLight`, `resize` or `setView` after `createWorld` delivers a world (or a `createWorld` rejection) now sets `data-world="failed"` and `data-shot="none"` on the wrapper and calls `onLost` once, so the session falls back to Classic; an aborted build stays silent.

## Commits

- 83f83ca `fix(quick-261220-m0r): a throw after the 3D world arrives falls back to Classic (WR-01)` (src/board3d/Board3D.jsx, src/board3d/Board3D.test.jsx)
- 3a9da43 `docs(quick-261220-m0r): mark Phase 06.1 review WR-01 fixed` (06.1-REVIEW-DISPOSITION.md)

## RED (at HEAD 63e4046, test only)

`npx vitest run src/board3d/Board3D.test.jsx`: 4 failed, 1 passed.
- `a throw from world.setLight after the world arrives is a lost world`, same for `world.resize` and `world.setView`: onLost called 0 times (expected 1).
- `a rejection that settles after the owner left calls nothing`: the unhandledRejection listener saw the late Error (no handler on the chain).
- `a healthy world is taken as before` passed, so the harness runs the real continuation.

## GREEN

- `npx vitest run src/board3d/Board3D.test.jsx`: 5 passed, no unhandled rejection.
- `npm test`: 70 files passed, 2401 tests passed, 1 skipped (2402).
- `npm run build`: passed (PWA precache 17 entries).

## e2e runs

| Run | Time | Top-5 processes before | CPU load | Result |
|-----|------|------------------------|----------|--------|
| 1 | 16:03 | wezterm-gui, claude, python, python, wezterm-mux-server (none a node, chrome, msedge or vite process) | 0 percent | `{"group":"handoff","ok":true,"checks":149,"failed":[]}`, E2E OK |

No re-run was needed.

## Deviations from Plan

None - plan executed exactly as written. The tracer gate for Task 1 was met by the Task 2 end-to-end run (E2E OK).

## Ledger

06.1-REVIEW-DISPOSITION.md: WR-01 is fixed in the frontmatter list and the table (Source cell names quick 261220-m0r, commit 83f83ca), `open: 7`. The commit 83f83ca is an ancestor of HEAD and changed src/board3d/Board3D.jsx.

## Known Stubs

None.

## Threat Flags

None.

## Notes

- `git diff --name-only 63e4046 HEAD -- src e2e` lists only src/board3d/Board3D.jsx and src/board3d/Board3D.test.jsx. Nothing was pushed; branch is fix/06.1-wr01.
- Git warned that CRLF in Board3D.jsx will be replaced by LF on next touch (pre-existing working-copy line-ending setting; the diff is 11 lines in the fix).

## Self-Check: PASSED

- src/board3d/Board3D.test.jsx: FOUND
- 83f83ca, 3a9da43: ancestors of HEAD
