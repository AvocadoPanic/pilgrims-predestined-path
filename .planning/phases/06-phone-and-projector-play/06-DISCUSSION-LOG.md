# Phase 6: Phone and Projector Play - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md; this log preserves the alternatives considered.

**Date:** 2026-12-05
**Phase:** 6-phone-and-projector-play
**Areas discussed:** Pending todo, Phone screen split, Projector board view, Pass-to cue and wake lock, Large text and contrast, Game-feel pass

---

## Pending todo

| Option | Description | Selected |
|--------|-------------|----------|
| Keep deferred (Recommended) | Phase 6 does readability, layout and contrast only; game-feel pass runs later on finished screens | |
| Fold in | Phase 6's UI-SPEC also covers visual polish, animation and sound | ✓ |

**User's choice:** Fold in

---

## Phone screen split

| Question | Options | Selected |
|----------|---------|----------|
| Portrait split | Board + bottom bar (Rec) / Stacked, scroll page / Board-card toggle | Board + bottom bar |
| Journal on phone | Behind a tap (Rec) / Always visible, short / Drop on phone | Behind a tap |
| Board readability | Zoomed camera (Rec) / Whole width, bigger labels / Both | Zoomed camera |
| Pan/zoom | Drag to look, snaps back (Rec) / Follow only / Drag + pinch | Drag to look, snaps back |
| Bottom sheet height | Fit content, max ~85% (Rec) / Full screen / Half, drag to expand | Fit content, max ~85% |
| Breakpoint | Orientation + width ~700px (Rec) / You decide | Orientation + width |

---

## Projector board view

| Question | Options | Selected |
|----------|---------|----------|
| Wide board | Zoomed camera, same as phone (Rec) / Whole board, labels redrawn big / Overview + zoom | Zoomed camera |
| Wide text sizing | Scale with the screen (Rec) / Fixed sizes + Large text | Scale with the screen |
| Wide question card | Centered overlay, scaled up (Rec) / Replaces the side panel | Centered overlay |
| Side panel | Standings, card, journal (Rec) / Card only, journal behind tap | Standings, card, journal |

---

## Pass-to cue and wake lock

| Question | Options | Selected |
|----------|---------|----------|
| Pass-to look | Handoff screen on phone, label on wide (Rec) / Button label everywhere / Handoff screen everywhere | Handoff on phone, label on wide |
| Recap | One-line recap (Rec) / No recap | One-line recap |
| Handoff tap | Reveals the board (Rec) / Draws the card | Reveals the board |
| Wake lock | Start to end screen, silent (Rec) / Plus a visible toggle | Start to end, silent |

---

## Large text and contrast

| Question | Options | Selected |
|----------|---------|----------|
| Switch location | Setup + in-game menu (Rec) / Setup only | Setup + in-game menu |
| Scope | Everything, board by zooming in (Rec) / Page and card text only | Everything, board by zooming |
| Contrast strictness | All readable text, ornaments exempt (Rec) / Strict everything | All readable text, ornaments exempt |

---

## Game-feel pass (folded)

| Question | Options | Selected |
|----------|---------|----------|
| Parts in Phase 6 (multi) | Look / Motion / Celebrations / Sound | All four |
| Sound | Synthesized, off by default (Rec) / Small audio files, off / Synthesized, on by default / No sound | **Synthesized, on by default** (not the recommendation) |
| Model | Fable 5.2 (Rec) / Session default | Fable 5.2 |
| Mute | Visible mute, remembered (Rec) / Visible mute, per game | Visible mute, remembered |
| Order | Layout first, then game-feel (Rec) / One combined pass | Layout first |
| Look approval | User approves screenshot sheet (Rec) / Claude judges | User approves screenshot sheet |

---

## Claude's Discretion

- Camera mechanics, safe areas, room-scale sizing method, exact breakpoint.
- Inline styles vs CSS; splitting `App.jsx` into components where layout needs it.
- Contrast test mechanics, wake lock wrapper, sound design, wording of new strings.
- Fixing the 32px page offset after Start and the 8px body margin (IN-04).

## Deferred Ideas

- Large text persistence: Phase 7 (BIB-05).
- Whole-board minimap, pinch zoom, a visible keep-screen-on toggle: considered, not chosen.
