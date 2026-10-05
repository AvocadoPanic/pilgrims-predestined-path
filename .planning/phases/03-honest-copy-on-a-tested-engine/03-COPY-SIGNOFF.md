# Phase 3 Copy Sign-Off Sheet (D-13)

Prepared: 2026-10-04, plan 03-07. Nothing has been pushed. Approving here does not push; the release has its own stop in plan 03-08.

## What you are approving

Every piece of player-facing wording that Phase 3 changed or added. The "New" column below was printed from `src/content/copy.js` by Node at preparation time, so it is exactly what ships. The "Old" column comes from the legacy file (`git show 04ee760:src/App.jsx`) and is quoted exactly, including its original punctuation. `npm test` was green (15 files, 340 passed, 1 skipped) on this exact copy before this sheet was written.

Wording of the doctrine anchors follows Schaff, *Creeds of Christendom*, vol. 3 (1877) for the Westminster Confession (WCF) and the Canons of Dort, and Henry Beveridge (Calvin Translation Society, 1845) for the Institutes. Anchors stay off screen (see Q2).

## How to answer

Reply in chat with one of:

- `approve` : the drafted copy ships as written, and the defaults for Q1 to Q3 stand (keep "Path of Election", anchors off screen, the current Play Again label).
- `edit:` followed by the exact new wording for each line you want changed, and your answers to Q1 to Q5.

Edits are applied word for word to `src/content/copy.js` only. A retired phrase or a status word in a player's name or message will be refused by the guard and come back to you. Requests outside Phase 3 (on-screen citations, new buttons, special-space content) are recorded here as deferred for Phase 4 and later, not built.

## Table 1: changed lines

| # | Slot | Old (verbatim) | New (verbatim, from copy.js) | Anchors (from ANCHORS) | Verified source wording |
|---|------|----------------|------------------------------|------------------------|-------------------------|
| 1 | Player names (D-08) | The Elect / The Pilgrim / The Saint / The Vessel | Christian / Faithful / Hopeful / Christiana | plain (Bunyan's pilgrims; no status word labels a player) | none needed |
| 2 | Start message | The deck is shuffled. The outcome is fixed. {name}, submit to Providence. | The deck is shuffled. {name}, submit to Providence, and then actually draw. | WCF 5.3 | WCF 5.3 (Schaff): "God, in his ordinary providence, maketh use of means, yet is free to work without, above, and against them, at his pleasure." |
| 3 | Start log line | ⸭ The decree is sealed. ⸭ | ⸭ The pilgrims set out. ⸭ | plain | none needed |
| 4 | Turn message | {name}, the decree awaits. (stuck suffix: " (stuck — need {color})", unchanged) | {name}, the road awaits. (same stuck suffix) | plain | none needed |
| 5 | Rules note (SETUP.note) | There are no decisions. The deck was shuffled before you sat down. You merely discover what was always ordained. | The deck was shuffled before you sat down, but you are not a pawn. Grace does not treat people like blocks of wood; the pawns are the little wooden ones. | WCF 3.1, WCF 9.1, Dort III/IV.16 (paraphrase, no quotation on screen) | WCF 3.1: "God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established." WCF 9.1: "God hath endued the will of man with that natural liberty, that is neither forced nor by any absolute necessity of nature determined to good or evil." Dort III/IV.16: "... this grace of regeneration does not treat men as senseless stocks and blocks, nor take away their will and its properties, neither does violence thereto; ..." |
| 6 | Rules, shortcut sentence | Land on a ● dot space and you're trapped until you draw its color. Two shortcuts exist for those Providence favors. | Land on a ● dot space and you're trapped until you draw its color. Two shortcuts, the Narrow Way and the Path of Election, skip you ahead when you land on them. Nobody earns them; you just walk in. | WCF 3.5 | WCF 3.5 (Schaff): "... hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, without any foresight of faith or good works, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace." |
| 7 | Epigraph and attribution (D-15) | "God preordained, for his own glory and the display of His attributes of mercy and justice, a part of the human race, without any merit of their own, to eternal salvation, and another part, in just punishment of their sin, to eternal damnation." / — Calvin, Institutes III.21.5 | "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." / Calvin, Institutes III.24.5, trans. Henry Beveridge (1845) | Calvin, Institutes III.24.5 (Beveridge 1845) | Beveridge, Institutes III.24.5, CCEL plain text, lines 40007-40008: identical, 1 occurrence (see the D-16 record below). The old line was not found in Beveridge at all (0 hits for five distinctive phrases). |
| 8 | TULIP T gloss (Total Depravity) | You cannot choose your path. | Sin reaches every part of us. Left alone, no pilgrim is willing or able to turn back to God. Drawing your own card does not count. | Dort III/IV.3, WCF 9.1 | Dort III/IV.3 (Schaff): "Therefore all men are conceived in sin, and are by nature children of wrath, incapable of any saving good, prone to evil, dead in sin, and in bondage thereto; and, without the regenerating grace of the Holy Spirit, they are neither able nor willing to return to God, to reform the depravity of their nature, nor to dispose themselves to reformation." (Schaff prints a stray apostrophe after "willing".) WCF 9.1 as in row 5. |
| 9 | TULIP U gloss (Unconditional Election) | The deck chose you. | Not a lottery and not earned, not even by faith God saw coming. (The deck, on the other hand, is just shuffled.) | WCF 3.5 | WCF 3.5 as in row 6. |
| 10 | TULIP L gloss (Limited Atonement) | Not every pilgrim reaches Glory. | Christ's death is enough for the whole world and effective for all who are given to him. | Dort II.3, Dort II.8 | Dort II.3 (Schaff): "The death of the Son of God is the only and most perfect sacrifice and satisfaction for sin; is of infinite worth and value, abundantly sufficient to expiate the sins of the whole world." Dort II.8: "For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation ..." |
| 11 | TULIP I gloss (Irresistible Grace) | When drawn forward, you must go. | God's call changes the heart and does not fail. You come gladly; nobody is dragged. | WCF 10.1, Dort III/IV.16 | WCF 10.1 (Schaff): "... renewing their wills, and by his almighty power determining them to that which is good, and effectually drawing them to Jesus Christ; yet so as they come most freely, being made willing by his grace." Dort III/IV.16 as in row 5. |
| 12 | TULIP P gloss (Perseverance) | The elect cannot fall away. | God keeps his people. They may stumble badly and for a while, and he still brings them home. | WCF 17.1, WCF 17.3 | WCF 17.1 (Schaff): "They whom God hath accepted in his Beloved, effectually called and sanctified by his Spirit, can neither totally nor finally fall away from the state of grace; but shall certainly persevere therein to the end, and be eternally saved." WCF 17.3: "Nevertheless they may, through the temptations of Satan and of the world, the prevalency of corruption remaining in them, and the neglect of the means of their preservation, fall into grievous sins; and for a time continue therein ..." |
| 13 | End-screen lines (D-14) | This was determined before the first card was drawn. / The others were never going to arrive. | A pilgrim's progress is not a race. (It is, however, a board game, and someone has to win.) | plain (speaks about the road, not about the other players) | none needed |
| 14 | Play Again | Play Again (as if you had a choice) | Play Again (God ordains the means; you are the means) | WCF 3.6 | WCF 3.6 (Schaff): "As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto." |
| 15 | Log title (D-10) | Book of Life | The Pilgrim's Journal | plain | none needed |

Note on the row count: the plan text said 14 rows; counting the epigraph and its attribution as one row and the five glosses as five, the changed slots come to 15. The TULIP label is an added line, so it sits in Table 2.

### TULIP check (D-17): is this gloss equally true of an Arminian or a Catholic?

Judged from the wording only. The comparisons with the Remonstrants (the Arminians Dort answers) are my summaries, not drawn from a primary source in the planning docs; check them before Phase 4 treats them as verified. I make no claim about Catholic teaching anywhere, on screen or in the unrendered notes, and I have not checked it.

| Gloss | Equally true of an Arminian or a Catholic? |
|-------|--------------------------------------------|
| T | Weakest of the five. "Unable" is shared with Arminians, who also say a person needs grace first. The distinctive part is Dort's "neither able nor willing" and regeneration coming before faith, and the gloss says "willing or able" without making the regeneration point. Catholic comparison not checked. Raised for your decision as Q6. |
| U | Not equally true of an Arminian: "not even by faith God saw coming" denies foreseen faith, which the Remonstrants held and Dort denies (WCF 3.5: "without any foresight of faith or good works"). Catholic comparison not checked. |
| L | Not equally true of an Arminian: "effective for all who are given to him" is the distinctive claim (the Remonstrants said effective for all who believe). The first half, "enough for the whole world", is Dort II.3 and is common ground. Catholic comparison not checked. |
| I | Not equally true of an Arminian: "does not fail" denies resistible grace. "Nobody is dragged" is WCF 10.1 and Dort III/IV.16 (made willing, not forced). Catholic comparison not checked. |
| P | Not equally true of an Arminian: "he still brings them home" denies that a believer may finally fall away. Catholic comparison not checked. |

## Table 2: added lines

| # | Slot | New (verbatim, from copy.js) | Anchors | Note |
|---|------|------------------------------|---------|------|
| A1 | Overshoot rule (D-02), setup rules | No space of your color ahead? Straight to Glorification. | plain | States what the engine already does, so the rules explain the game. |
| A2 | TULIP label (D-17) | TULIP: a summary of the Canons of Dort | Dort, the five heads of doctrine | Names Dort, not "Calvin's five points". |
| A3 | Replay line on the setup screen (D-06) | Replaying deck CODE (for example: Replaying deck 226K78) | plain | Shown only when a shared link carries a valid seed. |
| A4 | Deck line on the end screen (D-05) | Deck CODE (for example: Deck 226K78) | plain | Lets a group share the exact game they just played. |

## D-16 epigraph record (EPIGRAPH_SOURCE in copy.js, never rendered)

| Field | Value |
|-------|-------|
| Work | John Calvin, Institutes of the Christian Religion, Book III, chapter 24, section 5 |
| Edition | Henry Beveridge (Calvin Translation Society, 1845), CCEL; rights: public domain |
| Text URL | https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt |
| Reader URL | https://www.ccel.org/ccel/calvin/institutes.v.xxv.html (CCEL's page suffix runs one ahead: xxv is chapter 24) |
| Date checked | 2026-10-04 |
| Match | exact, 1 occurrence after collapsing whitespace, institutes.txt lines 40007-40008 |

Re-check from plan 03-06 (recorded in 03-06-SUMMARY.md): `curl -sL https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt | tr -s ' \n' ' ' | grep -c "<sentence>"` printed `1` on 2026-10-04. The epigraph sentence matches the CCEL Beveridge text. A test also asserts the shipped quote equals the verified sentence exactly.

Why this sentence: it sits in a passage about where to look for assurance ("if we are elected in him, we cannot find the certainty of our election in ourselves"), which is pastoral and the opposite of fatalism.

## Questions

**Q1. "Path of Election" (user decision 2, raised again).** The second shortcut is still named "Path of Election". Its message reads: `{name} finds "Path of Election" — shortcut to #97!` (for example: Hopeful finds "Path of Election" — shortcut to #97!). It names a space, not a player, and "election" stays legal under D-18, but "finds" can read as a pilgrim being elect. Options:
  a. Keep the name and the message in Phase 3 (the default; Phase 4 owns the special-space content pass).
  b. Rename it now. Give me the new name; the board label, the shortcut message, the log line and the rules sentence all come from the copy module and will follow, with matching exemptions in the characterization test.
  c. Leave it for Phase 4 explicitly (same effect as a, recorded as deferred).

**Q2. Anchors off screen (user decision 3).** Confirm that doctrinal anchors such as "(Dort II.8)" stay out of the rendered screen in Phase 3 and live only in the unrendered `ANCHORS` export. Showing one on screen would make it a citation that Phase 4's verification pipeline must record. Default: confirmed, anchors off screen.

**Q3. Play Again label.** Current draft: "Play Again (God ordains the means; you are the means)". Alternative: "Play Again (the means are still available)". Default: the current draft.

**Q4. Any other line to change?** Any line in Table 1 or Table 2, or any line not listed (the special-space names and descriptions and the card flavor lines were moved to the copy module unchanged and are Phase 4's content pass). Give the exact new wording.

**Q5. Em-dashes on screen.** Your global writing rule bans em-dashes. `src/content/copy.js` still contains 9 em-dash characters on 8 lines. Every one is legacy wording moved over verbatim in 03-05; none was introduced by the Phase 3 rewrites. All of them render on screen. For each, a proposed replacement (no em-dash) follows. Default if you answer `approve` with no further word: none of these change (they are not part of what I was asked to rewrite). Reply "Q5: apply all" to take every proposal, or list the numbers you want.

| # | copy.js line | Current (renders on screen) | Proposed |
|---|--------------|------------------------------|----------|
| E1 | 11 | Total Depravity — in Adam all die. (Brother Adam's description) | Total Depravity: in Adam all die. |
| E2 | 38 | Common grace — rain on just and unjust. (green card flavor) | Common grace: rain on just and unjust. |
| E3 | 63 (message) | {name} draws {card} — needs {color}. Still trapped. | {name} draws {card}. Needs {color}. Still trapped. |
| E4 | 63 (log) | {name}: {card} — stuck (need {color}) | {name}: {card}, stuck (need {color}) |
| E5 | 65 | {name}: {color} — freed! | {name}: {color}, freed! |
| E6 | 74 | {name} finds "{shortcut}" — shortcut to #{n}! | {name} finds "{shortcut}": shortcut to #{n}! |
| E7 | 77 | {name} trapped! "{space}" — need {color}. | {name} trapped! "{space}": need {color}. |
| E8 | 86 | {name}, the road awaits. (stuck — need {color}) | {name}, the road awaits. (stuck: need {color}) |
| E9 | 115 | Character cards teleport you — forward or backward. | Character cards teleport you: forward or backward. |

E6 and E8 touch lines that Q1 may also change; if you rename the shortcut in Q1, E6 applies to the new name. Applying any of these changes a line the characterization fixture compares, so each gets an `INTENTIONAL_COPY_CHANGES` entry (legacy regex plus the current value read from copy.js); the fixture itself is never re-recorded.

**Q6. Total Depravity gloss (optional).** Row 8 is the weakest against the "equally true of an Arminian or a Catholic" test (see the TULIP check). If you want it sharper, give me wording, or pick this candidate of mine (not applied; it leans on Dort III/IV.12, "man is himself rightly said to believe and repent, by virtue of that grace received"): "Sin reaches every part of us. Left alone, no pilgrim turns to God, and the turning itself is God's work. Drawing your own card does not count." Default: keep the current gloss.

**Flags carried from plan 03-06**

- Remonstrant comparisons in the unrendered `ANCHORS` notes (foreseen faith, atonement for believers, resistible grace, falling away) are unsourced summaries of their positions. They affect no screen text. Verify before Phase 4 treats them as verified.
- Jokes to judge: the pawn line (row 5), the end-screen line (row 13), Play Again (row 14), the lottery line in U (row 9) and "Drawing your own card does not count" in T (row 8).
- The grade 6 to 8 reading level (ACC-07) was judged by eye, not measured. Phase 4 bounds the tone further.
- The Bunyan "helper pulls Christian out of the Slough" joke was not used, because the detail is unverified.

## Retired phrases the guard now blocks

Any of these in the copy module, the source files or the built bundle fails `npm test` (from `src/test-utils/bannedPhrases.js`):

there are no decisions; the outcome is fixed; as if you had a choice; never going to arrive; determined before the first card; the decree is sealed; decree awaits; merely discover; always ordained; book of life; the deck chose you; you cannot choose your path; not every pilgrim reaches glory; the elect cannot fall away; when drawn forward, you must go; those providence favors; calvin's five points; iii.21.5; god preordained; a part of the human race.

Old player names also blocked: The Elect, The Pilgrim, The Saint, The Vessel. Status words (elect, elected, reprobate, saint, vessel, passed over, saved, damned, chosen and plurals) are blocked from player names and player-addressed messages; the word "election" stays legal.

## Preview locally

1. In the project folder run `npm run dev`.
2. Open http://localhost:5173/pilgrims-predestined-path/ for the setup screen (epigraph, rules, TULIP, names).
3. Open http://localhost:5173/pilgrims-predestined-path/?seed=226K78 to replay a fixed deck. It shows "Replaying deck 226K78" on setup and "Deck 226K78" on the end screen, and a test plays this deck to the end screen. How many draws that takes I have not measured, so I am not calling it short.

The dev server does not involve the service worker. The release in plan 03-08 checks the copy again on the live site.

## Your reply

Date: 2026-10-05. Given in chat at the blocking-human checkpoint of plan 03-07 (not auto-approved).

Reply, verbatim:

> Approve

Per "How to answer", `approve` means the drafted copy ships as written and every default stands. Answers recorded:

| Question | Answer (default selected by "Approve") |
|----------|----------------------------------------|
| Q1 | Option a, with the note of option c: "Path of Election" and its shortcut message stay as drafted. Phase 4 owns the special-space content pass and the name can be revisited there. Deferred, not built. |
| Q2 | Confirmed: anchors stay off screen in Phase 3 and live only in the unrendered `ANCHORS` export. |
| Q3 | Keep "Play Again (God ordains the means; you are the means)". |
| Q4 | No other line changes. |
| Q5 | Default: none of the nine em-dash lines (E1 to E9) change. They stay as legacy wording; recorded as an open item. |
| Q6 | Keep the current Total Depravity gloss. |

Applied edits: none. No file under `src/` was changed at sign-off (`src/content/copy.js`, the characterization test and `src/test-utils/bannedPhrases.js` are untouched). `npm test` was run after the reply and was green.

Deferred or open after sign-off:

- Q1: the "Path of Election" name and its "finds" message, for the Phase 4 special-space content pass.
- Q5: nine legacy em-dashes on eight lines of `src/content/copy.js` remain on screen.
- The four flags carried from plan 03-06 (see above) remain open: unsourced Remonstrant comparisons in the unrendered `ANCHORS` notes, the jokes to judge, the unmeasured reading level (ACC-07), and the unused Bunyan joke.

Status: approved
