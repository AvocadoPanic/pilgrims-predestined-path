# Phase 3: Honest Copy on a Tested Engine - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md; this log preserves the alternatives considered.

**Date:** 2026-10-04
**Phase:** 03-honest-copy-on-a-tested-engine
**Areas discussed:** Rule quirks: pin or fix; Seed: who sees it; Names, voice and sign-off; Epigraph and TULIP

Todo fold: "Game-feel UI pass with Fable 5.1" offered; user chose "Keep deferred (Recommended)".

---

## Rule quirks: pin or fix

**General policy**

| Option | Description | Selected |
|--------|-------------|----------|
| Pin all, fix none | SC1 says "plays exactly as before"; quirks listed as later candidates | ✓ |
| Pin all, then fix chosen ones | Separate test-flip commit per chosen fix | |
| You decide case by case | Fix only clear bugs | |

**Overshoot win (no color ahead goes to 133)**

| Option | Description | Selected |
|--------|-------------|----------|
| Intended; say so in rules | Keep; add one rules line | ✓ |
| Intended; leave rules silent | Keep; say nothing | |
| A bug to fix later | Pin and log | |

**Reshuffle discards the last 2 cards**

| Option | Description | Selected |
|--------|-------------|----------|
| Keep as is | Harmless; reshuffle uses the seed | ✓ |
| Draw the deck to the end | Small rule change with its own commit | |

---

## Seed: who sees it

**Visibility**

| Option | Description | Selected |
|--------|-------------|----------|
| End-screen code + ?seed= link | Muted code on end screen; URL replays the deck; no new buttons | ✓ |
| Test-only | Players never see it | |
| Code + "Same deck again" button | Adds an end-screen button | |

**How long a ?seed= link lasts**

| Option | Description | Selected |
|--------|-------------|----------|
| One game, with a setup note | "Replaying deck 4F2A"; Play Again deals fresh and strips the param; carries through update reload | ✓ |
| Sticks until removed | Every game uses it until the URL changes | |
| You decide | Claude picks within constraints | |

---

## Names, voice and sign-off

**Player names**

| Option | Description | Selected |
|--------|-------------|----------|
| Bunyan's pilgrims | Christian, Faithful, Hopeful, Christiana | ✓ |
| Neutral wayfarer titles | The Pilgrim, The Wayfarer, The Sojourner, The Seeker | |
| Token colors | Red Pilgrim, Blue Pilgrim, ... | |

**"Submit to Providence" and the decree lines**

| Option | Description | Selected |
|--------|-------------|----------|
| Keep Providence, reword decree | Keep the button; drop "decree is sealed / awaits / outcome is fixed" | ✓ |
| Replace all of them | Fresh wording everywhere | |
| You decide | Claude rewrites under test and review | |

**"Book of Life" log title**

| Option | Description | Selected |
|--------|-------------|----------|
| Rename it | Avoid writing every pilgrim into the register of the saved | ✓ |
| Keep "Book of Life" | Entries are moves, not verdicts | |

**Copy sign-off**

| Option | Description | Selected |
|--------|-------------|----------|
| Review checkpoint before push | Old vs new side by side with anchors; nothing pushed until approved | ✓ |
| Ship, review on live site | Changes requested afterwards | |
| I'll write the jokes | Placeholders plus tests | |

**Space descriptions and flavor lines**

| Option | Description | Selected |
|--------|-------------|----------|
| Move now, fix only failures | Content pass and Castle of Rome stay in Phase 4 | ✓ |
| Move and polish all now | Rewrite all, knowing Phase 4 reworks them | |

**PWA install and update lines**

| Option | Description | Selected |
|--------|-------------|----------|
| Move, keep plain | Instructions stay clear | ✓ |
| Make them playful | Under the fatalism test | |

---

## Epigraph and TULIP

**Epigraph**

| Option | Description | Selected |
|--------|-------------|----------|
| Calvin III.24.5 "mirror" (Beveridge) | Warm, about election, kid-safe | ✓ |
| Shorter Catechism Q20 | Children's catechism; long | |
| WCF 3.1 | Anti-fatalism anchor; dense | |
| Real III.21.5, verbatim | Honest but harshest wording on screen one | |

**Epigraph verification in Phase 3**

| Option | Description | Selected |
|--------|-------------|----------|
| Re-check now, formal record in P4 | Research re-greps CCEL Beveridge and records it | ✓ |
| Mini record + test now | Early slice of the Phase 4 pipeline | |

**TULIP list**

| Option | Description | Selected |
|--------|-------------|----------|
| Keep, rewrite all five | Accurate first, joke tied to the board, labeled as Dort summary | ✓ |
| Plain glosses, no jokes | Definitions only | |
| Drop it | Phase 4 questions teach | |

---

## Claude's Discretion

- Engine module layout and how equivalence is proven
- PRNG and seed code format; invalid `?seed=` ignored
- Banned-phrase test mechanics and scan scope (within D-18)
- Draft wording (subject to the D-13 review)
- Test environment stays node + renderToString (no jsdom, per Phase 2 choice)

## Deferred Ideas

- Fixing any pinned quirk (later phase)
- "Same deck again" button (not chosen)
- Formal epigraph verification record (Phase 4)
- Castle of Rome reframing and special-space content (Phase 4)
- Playful install wording (declined)
- Game-feel UI pass todo (after Phase 6)
