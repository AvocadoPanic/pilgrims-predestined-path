---
schema_version: 1
open_count: 4
waived_count: 2
fixed_count: 11
total_count: 17
last_updated: 2026-12-10T17:04:11.035Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 04 | stub | src/content/questions.js |  | Only space 103 has a question record; the other 17 special spaces show the missing-record fallback (name and Continue) until plans 04-06 to 04-13 land (D-15, D-18: nothing ships before all 18 are signed off) | open |  | 2026-10-18T17:17:58.934Z |  |
| 2 | 4 | unrun-verify | .planning/phases/04-hard-questions-on-the-special-spaces/04-15-PLAN.md |  | Live two-deploy leg not run: page 2 finishing on A, Play Again hint, Start loads B (scratch script defect; covered by real-device UAT item 3) | open |  | 2026-10-19T01:26:07.162Z |  |
| 3 | 5 | todo | src/QuestionCard.jsx | 262 | Stray closing double quote shows after the BSB verse text for 2 Samuel 12:23, Luke 22:22 and Matthew 22:14; fix is a display-only trim here plus a renderToString test. User chose to ship Phase 5 without it. | open |  | 2026-10-22T17:42:43.232Z |  |
| 4 | 06 | stub | src/App.jsx | 310 | ui.large is hardcoded false, so data-large-text is always off and --t equals --u, until plan 06-13 adds the large-text state and switch (plan 06-05 step 2 asks for the constant) | fixed |  | 2026-12-06T14:07:47.760Z | 2026-12-06T18:29:49.174Z |
| 5 | 06 | unmet-truth | e2e/checks/camera.mjs |  | Plan 06-06 frame-gap gate fails: the draw that makes the longest jump (space 0 to 90) shows a largest frame gap of 117 to 150ms at 4x CPU throttle on phone and projector, limit 100ms. The long frame carries the draw itself and is also on the build before the camera; the glide's own frames are 33 to 83ms. will-change made no difference. The camera e2e group prints E2E FAIL until this is decided. | fixed |  | 2026-12-06T14:43:35.396Z | 2026-12-06T15:05:42.068Z |
| 6 | 06 | unmet-truth | src/layout/BoardViewport.jsx |  | Plan 06-06 Task 3 not started (plan halted at the Task 2 gate): no drag, wheel, arrow-key or Home panning, no snapKey, no user-select none. The board viewport is already a focus stop whose accessible name tells players to drag or use the arrow keys, and neither does anything yet. | fixed |  | 2026-12-06T14:43:36.719Z | 2026-12-06T15:25:19.515Z |
| 7 | 06 | todo | src/App.jsx |  | The draw tap's own frame is slow: React's click handler for Draw runs 88 to 119ms at 4x CPU throttle, 54 to 79ms of it style and layout forced inside the handler (likely the question card's showModal and focus in src/QuestionCard.jsx openCard, and the journal scrollTop line in src/App.jsx; not profiled). Largest gap from the tap on the space 0 to 90 draw (deck 22223E): 117 to 150ms at plan 06-06 halt, 66 to 150ms after option A (phone 83, 150, 117, 117; projector 100, 100, 117, 67); the build before the camera (faf863c) has the same frame (phone 100 to 150ms, projector 83 to 133ms). Not judged by the camera gate since option A (user, 2026-12-06). Owner: plan 06-22, whose question card waits for the token, which moves showModal out of the draw tap with motion on; plan 06-18 reuses the frame-gap measurement and should keep judging from the first moving frame. | fixed |  | 2026-12-06T15:05:40.748Z | 2026-12-07T00:04:50.767Z |
| 8 | 06 | todo | src/layout/playScreen.jsx |  | Compact density (844x390) with Large text: the tallest drawn color card is 207px against the 176px ACTION_ROW_H reservation (card 175px wide), so the compact action row grows on a draw, and the panel content (about 410px with the deck) is taller than the 390px window. The board beside the panel is not resized. Measured by the large-text e2e group (LARGE_NOTES); plan 06-17's overflow backstop owns the fix. | fixed |  | 2026-12-06T18:29:50.506Z | 2026-12-06T20:08:44.253Z |
| 9 | 06 | todo | src/layout/playScreen.jsx |  | Phone 320x568 with Large text: the phone action row reserves 176px (sized for the 216px wide card of a 390 phone), but at 320px the drawn card is 174px wide and needs up to 216px (Common grace flavor), so the row grows on a draw and the board viewport shrinks under the camera glide; with four pilgrims (chips in two rows) and that card the board is 99px, under the 120px floor. The real games measured stay at 137 to 139px (row 176 to 178px). Measured by the overflow e2e group (OVERFLOW_NOTES, recorded not judged). Fixing it trades the constant row height against the 120px board floor at 320px: needs a design decision. | waived | accepted by the user (reply "A", 2026-12-06): known limit, no change. The board shrinks only while that card shows, only at 320x568 with Large text, and recovers next turn; ACTION_ROW_H and CardView text sizing stay as they are. | 2026-12-06T20:08:45.548Z | 2026-12-06T21:12:29.971Z |
| 10 | 06 | unmet-truth | e2e/checks/handoff.mjs | 182 | e2e handoff group: phone tap-guard check fails every run (3 of 3 on 2026-12-06), also on pre-06-20 source; see 06 deferred-items.md | fixed |  | 2026-12-06T21:58:53.973Z | 2026-12-06T22:49:53.641Z |
| 11 | 06 | todo | src/layout/SoundButton.jsx |  | Wide layouts: the dialog copy of the Sound button (placement dialog-wide, fixed top 8u) sits over the top edge of a tall centered question card. Measured by the overflow e2e group part (e), longest card: projector 1920x1080 button y 14.4 to 93.6 vs card top 28.8 (64.8px inside the card), laptop 1366x650 button y 8.7 to 56.3 vs card top 17.3 (39px inside). With Go deeper open and the card body scrolled (projector, normal text) a line of body text passes under it (screenshot: part of 'Session VI, ch. VII (Waterworth)' hidden); the text can be scrolled out from under it. At Large text and in the pick state no painted text was under it. Phones are clear (8px gap above the sheet at 320x568 and 390x844). Recorded by 06-27, not redesigned: moving it needs a placement decision (UI-SPEC puts it over the board's own Sound button). | fixed |  | 2026-12-07T03:22:47.015Z | 2026-12-07T06:32:18.825Z |
| 12 | 06 | todo | src/layout/Handoff.jsx |  | Compact density (844x390): the compact handoff's own Sound button (placement dialog-wide, fixed top 8u, x 402 to 446) sits over the handoff's centered text. Measured by the signoff e2e group (06-28): normal text, the 'Last turn' label (y 34 to 52, x 397 to 447) is under the button (y 8 to 52) at rest; Large text, the label (y 24 to 49) is under it at rest, and the content (407px in a 390px window) scrolls 17px, so the recap line passes under the button while scrolling. The button stays on top and works; the label is partly hidden (screenshots 27 and 28). Phones are clear (button y 103 to 147, handoff text starts at y 241 or lower). Recorded, not redesigned: needs a user decision (06-SIGNOFF.md Q19). | waived | accepted by the user at the 06-28 sign-off (reply "approve", 2026-12-07, Q19 default): known limit, no change. At 844x390 the handoff's own Sound button covers the 'Last turn' label at rest, and with Large text the recap line passes under it while scrolling; the button stays on top and works. | 2026-12-07T06:49:02.481Z | 2026-12-07T07:31:24.065Z |
| 13 | 06 | unrun-verify | e2e/checks/live-update.mjs |  | 06-29 live checks after B-LIVE (offer, Start, untouched game, seeded deck, live phone and 1080p layout) and the deploy smoke step did not run: deploy job blocked by GitHub account billing lock | fixed |  | 2026-12-07T09:52:34.187Z | 2026-12-08T01:26:41.520Z |
| 14 | 06.1 | stub | src/board3d/Board3D.jsx |  | Board3D accepts tokenMs, lift, ride, focus, pulse, effects, snapKey and glide but the world does not draw them yet; plans 06.1-10 and 06.1-14 add the camera and the motion | fixed |  | 2026-12-10T09:16:11.247Z | 2026-12-10T17:04:09.792Z |
| 15 | 06.1 | stub | src/board3d/Board3D.jsx |  | If WebGL creation fails the wrapper only sets data-world failed and shows an empty field; plan 06.1-06 switches the session to Classic | fixed |  | 2026-12-10T09:16:15.170Z | 2026-12-10T11:06:20.707Z |
| 16 | 06.1 | stub | src/board3d/Board3D.jsx |  | Board3D accepts layout, large and reduced (plan 06.1-06) and does not use them yet; plan 06.1-10 adds the camera rig that reads layout and large, plan 06.1-14 the reduced-motion world | fixed |  | 2026-12-10T11:05:55.139Z | 2026-12-10T17:04:11.035Z |
| 17 | 06.1 | deviation | src/board3d/world.js |  | Plan 06.1-13: the follow shot never shows the horizon, so data-city-visible is met by the city or its gold glow at the picture edge (data-city-in-frame says which); real city in frame only from about space 120. D-18 sign-off to confirm. | open |  | 2026-12-10T15:55:44.078Z |  |

````json
[
  {
    "id": 1,
    "kind": "stub",
    "phase": "04",
    "file": "src/content/questions.js",
    "line": null,
    "description": "Only space 103 has a question record; the other 17 special spaces show the missing-record fallback (name and Continue) until plans 04-06 to 04-13 land (D-15, D-18: nothing ships before all 18 are signed off)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-18T17:17:58.934Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 2,
    "kind": "unrun-verify",
    "phase": "4",
    "file": ".planning/phases/04-hard-questions-on-the-special-spaces/04-15-PLAN.md",
    "line": null,
    "description": "Live two-deploy leg not run: page 2 finishing on A, Play Again hint, Start loads B (scratch script defect; covered by real-device UAT item 3)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-19T01:26:07.162Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 3,
    "kind": "todo",
    "phase": "5",
    "file": "src/QuestionCard.jsx",
    "line": 262,
    "description": "Stray closing double quote shows after the BSB verse text for 2 Samuel 12:23, Luke 22:22 and Matthew 22:14; fix is a display-only trim here plus a renderToString test. User chose to ship Phase 5 without it.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-22T17:42:43.232Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 4,
    "kind": "stub",
    "phase": "06",
    "file": "src/App.jsx",
    "line": 310,
    "description": "ui.large is hardcoded false, so data-large-text is always off and --t equals --u, until plan 06-13 adds the large-text state and switch (plan 06-05 step 2 asks for the constant)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-06T14:07:47.760Z",
    "resolved_at": "2026-12-06T18:29:49.174Z",
    "milestone": null
  },
  {
    "id": 5,
    "kind": "unmet-truth",
    "phase": "06",
    "file": "e2e/checks/camera.mjs",
    "line": null,
    "description": "Plan 06-06 frame-gap gate fails: the draw that makes the longest jump (space 0 to 90) shows a largest frame gap of 117 to 150ms at 4x CPU throttle on phone and projector, limit 100ms. The long frame carries the draw itself and is also on the build before the camera; the glide's own frames are 33 to 83ms. will-change made no difference. The camera e2e group prints E2E FAIL until this is decided.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-06T14:43:35.396Z",
    "resolved_at": "2026-12-06T15:05:42.068Z",
    "milestone": null
  },
  {
    "id": 6,
    "kind": "unmet-truth",
    "phase": "06",
    "file": "src/layout/BoardViewport.jsx",
    "line": null,
    "description": "Plan 06-06 Task 3 not started (plan halted at the Task 2 gate): no drag, wheel, arrow-key or Home panning, no snapKey, no user-select none. The board viewport is already a focus stop whose accessible name tells players to drag or use the arrow keys, and neither does anything yet.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-06T14:43:36.719Z",
    "resolved_at": "2026-12-06T15:25:19.515Z",
    "milestone": null
  },
  {
    "id": 7,
    "kind": "todo",
    "phase": "06",
    "file": "src/App.jsx",
    "line": null,
    "description": "The draw tap's own frame is slow: React's click handler for Draw runs 88 to 119ms at 4x CPU throttle, 54 to 79ms of it style and layout forced inside the handler (likely the question card's showModal and focus in src/QuestionCard.jsx openCard, and the journal scrollTop line in src/App.jsx; not profiled). Largest gap from the tap on the space 0 to 90 draw (deck 22223E): 117 to 150ms at plan 06-06 halt, 66 to 150ms after option A (phone 83, 150, 117, 117; projector 100, 100, 117, 67); the build before the camera (faf863c) has the same frame (phone 100 to 150ms, projector 83 to 133ms). Not judged by the camera gate since option A (user, 2026-12-06). Owner: plan 06-22, whose question card waits for the token, which moves showModal out of the draw tap with motion on; plan 06-18 reuses the frame-gap measurement and should keep judging from the first moving frame.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-06T15:05:40.748Z",
    "resolved_at": "2026-12-07T00:04:50.767Z",
    "milestone": null
  },
  {
    "id": 8,
    "kind": "todo",
    "phase": "06",
    "file": "src/layout/playScreen.jsx",
    "line": null,
    "description": "Compact density (844x390) with Large text: the tallest drawn color card is 207px against the 176px ACTION_ROW_H reservation (card 175px wide), so the compact action row grows on a draw, and the panel content (about 410px with the deck) is taller than the 390px window. The board beside the panel is not resized. Measured by the large-text e2e group (LARGE_NOTES); plan 06-17's overflow backstop owns the fix.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-06T18:29:50.506Z",
    "resolved_at": "2026-12-06T20:08:44.253Z",
    "milestone": null
  },
  {
    "id": 9,
    "kind": "todo",
    "phase": "06",
    "file": "src/layout/playScreen.jsx",
    "line": null,
    "description": "Phone 320x568 with Large text: the phone action row reserves 176px (sized for the 216px wide card of a 390 phone), but at 320px the drawn card is 174px wide and needs up to 216px (Common grace flavor), so the row grows on a draw and the board viewport shrinks under the camera glide; with four pilgrims (chips in two rows) and that card the board is 99px, under the 120px floor. The real games measured stay at 137 to 139px (row 176 to 178px). Measured by the overflow e2e group (OVERFLOW_NOTES, recorded not judged). Fixing it trades the constant row height against the 120px board floor at 320px: needs a design decision.",
    "status": "waived",
    "reason": "accepted by the user (reply \"A\", 2026-12-06): known limit, no change. The board shrinks only while that card shows, only at 320x568 with Large text, and recovers next turn; ACTION_ROW_H and CardView text sizing stay as they are.",
    "recorded_at": "2026-12-06T20:08:45.548Z",
    "resolved_at": "2026-12-06T21:12:29.971Z",
    "milestone": null
  },
  {
    "id": 10,
    "kind": "unmet-truth",
    "phase": "06",
    "file": "e2e/checks/handoff.mjs",
    "line": 182,
    "description": "e2e handoff group: phone tap-guard check fails every run (3 of 3 on 2026-12-06), also on pre-06-20 source; see 06 deferred-items.md",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-06T21:58:53.973Z",
    "resolved_at": "2026-12-06T22:49:53.641Z",
    "milestone": null
  },
  {
    "id": 11,
    "kind": "todo",
    "phase": "06",
    "file": "src/layout/SoundButton.jsx",
    "line": null,
    "description": "Wide layouts: the dialog copy of the Sound button (placement dialog-wide, fixed top 8u) sits over the top edge of a tall centered question card. Measured by the overflow e2e group part (e), longest card: projector 1920x1080 button y 14.4 to 93.6 vs card top 28.8 (64.8px inside the card), laptop 1366x650 button y 8.7 to 56.3 vs card top 17.3 (39px inside). With Go deeper open and the card body scrolled (projector, normal text) a line of body text passes under it (screenshot: part of 'Session VI, ch. VII (Waterworth)' hidden); the text can be scrolled out from under it. At Large text and in the pick state no painted text was under it. Phones are clear (8px gap above the sheet at 320x568 and 390x844). Recorded by 06-27, not redesigned: moving it needs a placement decision (UI-SPEC puts it over the board's own Sound button).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-07T03:22:47.015Z",
    "resolved_at": "2026-12-07T06:32:18.825Z",
    "milestone": null
  },
  {
    "id": 12,
    "kind": "todo",
    "phase": "06",
    "file": "src/layout/Handoff.jsx",
    "line": null,
    "description": "Compact density (844x390): the compact handoff's own Sound button (placement dialog-wide, fixed top 8u, x 402 to 446) sits over the handoff's centered text. Measured by the signoff e2e group (06-28): normal text, the 'Last turn' label (y 34 to 52, x 397 to 447) is under the button (y 8 to 52) at rest; Large text, the label (y 24 to 49) is under it at rest, and the content (407px in a 390px window) scrolls 17px, so the recap line passes under the button while scrolling. The button stays on top and works; the label is partly hidden (screenshots 27 and 28). Phones are clear (button y 103 to 147, handoff text starts at y 241 or lower). Recorded, not redesigned: needs a user decision (06-SIGNOFF.md Q19).",
    "status": "waived",
    "reason": "accepted by the user at the 06-28 sign-off (reply \"approve\", 2026-12-07, Q19 default): known limit, no change. At 844x390 the handoff's own Sound button covers the 'Last turn' label at rest, and with Large text the recap line passes under it while scrolling; the button stays on top and works.",
    "recorded_at": "2026-12-07T06:49:02.481Z",
    "resolved_at": "2026-12-07T07:31:24.065Z",
    "milestone": null
  },
  {
    "id": 13,
    "kind": "unrun-verify",
    "phase": "06",
    "file": "e2e/checks/live-update.mjs",
    "line": null,
    "description": "06-29 live checks after B-LIVE (offer, Start, untouched game, seeded deck, live phone and 1080p layout) and the deploy smoke step did not run: deploy job blocked by GitHub account billing lock",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-07T09:52:34.187Z",
    "resolved_at": "2026-12-08T01:26:41.520Z",
    "milestone": null
  },
  {
    "id": 14,
    "kind": "stub",
    "phase": "06.1",
    "file": "src/board3d/Board3D.jsx",
    "line": null,
    "description": "Board3D accepts tokenMs, lift, ride, focus, pulse, effects, snapKey and glide but the world does not draw them yet; plans 06.1-10 and 06.1-14 add the camera and the motion",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-10T09:16:11.247Z",
    "resolved_at": "2026-12-10T17:04:09.792Z",
    "milestone": null
  },
  {
    "id": 15,
    "kind": "stub",
    "phase": "06.1",
    "file": "src/board3d/Board3D.jsx",
    "line": null,
    "description": "If WebGL creation fails the wrapper only sets data-world failed and shows an empty field; plan 06.1-06 switches the session to Classic",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-10T09:16:15.170Z",
    "resolved_at": "2026-12-10T11:06:20.707Z",
    "milestone": null
  },
  {
    "id": 16,
    "kind": "stub",
    "phase": "06.1",
    "file": "src/board3d/Board3D.jsx",
    "line": null,
    "description": "Board3D accepts layout, large and reduced (plan 06.1-06) and does not use them yet; plan 06.1-10 adds the camera rig that reads layout and large, plan 06.1-14 the reduced-motion world",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-10T11:05:55.139Z",
    "resolved_at": "2026-12-10T17:04:11.035Z",
    "milestone": null
  },
  {
    "id": 17,
    "kind": "deviation",
    "phase": "06.1",
    "file": "src/board3d/world.js",
    "line": null,
    "description": "Plan 06.1-13: the follow shot never shows the horizon, so data-city-visible is met by the city or its gold glow at the picture edge (data-city-in-frame says which); real city in frame only from about space 120. D-18 sign-off to confirm.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-12-10T15:55:44.078Z",
    "resolved_at": null,
    "milestone": null
  }
]
````
