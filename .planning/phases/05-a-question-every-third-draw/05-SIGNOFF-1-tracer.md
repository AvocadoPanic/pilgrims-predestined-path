# Phase 5 Sign-Off 1: the tracer card (Isn't Calvinism just fatalism?)

<!-- signoff:generated:start -->
Sheet 1: A Wayside Question (pool.fatalism). Printed by `node scripts/signoff.mjs p5-tracer` from `src/content/questions.js`, `src/content/copy.js` and the pinned extracts under `sources/`. Nothing has been pushed (D-01): the release comes once the whole phase is signed off and verified, and it needs your separate go-ahead.

## What you are approving

For each card below:

1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).
2. The three quiz options: the right answer, and for each wrong option its label (or the tradition that owns it) and its note. Each note is printed as players read it, beside the full text of every section it cites or quotes.
3. That each paraphrase says what the section it cites says, for the card and for every option note. Nobody else has checked the meaning, and a model reading it would not count (D-09).
4. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.
5. The reading scores. They come from a counter known to undercount syllables (review WR-04), so a score near 8.0 may be a little higher than printed.
6. The pick and reveal views and the Phase 5 UI defaults, in the questions at the end (Q1 to Q9), and your answer on the wording (Q10). This one card gates the rest of the pool and every quiz option: nothing else is written in this voice until you answer (D-03).

The sheet is regenerated from the shipped data. `node scripts/signoff.mjs p5-tracer --check` fails if this text no longer matches it, and npm test runs the same check for every committed sheet.

## How to answer

Reply in chat with one of:

- `approve`: the card ships as written and the defaults stand: keep every UI default (Q1 to Q9) and make no wording change (Q10).
- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.

Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.

## Card 1: A Wayside Question (pool.fatalism)

Voice: plain. Tone: wry. Record id: pool.fatalism.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Isn't Calvinism just fatalism?
- Quip: A fatalist says why bother. The Confession says God planned the bother, too.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. Fatalism says what will be will be, whatever anyone does. The Reformed confessions say God's plan includes our real choices and the means he uses, and he never forces the will, so our choices matter because God uses them.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says that God ordained whatever comes to pass. Then it rules out the fatalist reading. God is not the author of sin, "nor is violence offered to the will of the creatures" (WCF 3.1). The Confession adds that the liberty or contingency of second causes is not taken away, but established. Second causes are the real people and things that make events happen.
- Paragraph 2: God plans the means as well as the end. The Confession says he appointed the elect to glory and also ordained everything that leads there (WCF 3.6). By the same providence he arranges each event to happen according to the kind of cause involved, whether necessarily, freely, or contingently (WCF 5.2).
- Paragraph 3: On the will itself, the Confession says God gave it a natural liberty that is not forced (WCF 9.1). The Canons of Dort say the same about the grace that makes a sinner new. The grace of regeneration, which means new birth, "does not treat men as senseless stocks and blocks" (Canons of Dort III/IV.16), and it does not take away the will. It heals and bends it, sweetly and powerfully.
- Paragraph 4: Scripture holds both together. Paul tells the Philippians to continue working out their salvation with fear and trembling (Philippians 2:12 (BSB)). In the very next verse, shown below, he gives the reason: God is the one at work in them, shaping both what they want and what they do.
- Bible verse, the whole verse: For it is God who works in you to will and to act on behalf of His good purpose.
- Reference line under the verse: Philippians 2:13 (BSB)
- Talk it over: A farmer plants seed and trusts God for the harvest. Why does planting still matter?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. The options below are in the order the game shows at the landing in "Preview locally" (deck 222224, 2 pilgrims, draw 1). The game shuffles the order from the seed, so another game shows another order and the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Isn't Calvinism just fatalism?
- Prompt: Which would Reformed Christians say?
- Option A: Yes. If God has planned everything, nothing you do changes anything.
- Option B: No. God's plan includes our real choices and the means he uses.
- Option C: No. God plans everything, so he makes people sin against their will.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, a wrong answer: Yes. If God has planned everything, nothing you do changes anything.
  - Heading: Fatalism
  - Note: Fatalism leaves out the means and the will. God ordains the road as well as the end (WCF 3.6), and the will he gave us is neither forced nor fixed by necessity (WCF 9.1).
- Block B, the right answer (gold border, check mark): No. God's plan includes our real choices and the means he uses.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: A fatalist says why bother. The Confession says God planned the bother, too.
- Block C, a wrong answer: No. God plans everything, so he makes people sin against their will.
  - Heading: Author of sin
  - Note: The Confession rules this out. God ordained whatever comes to pass, yet he is not the author of sin, and no violence is done to the will (WCF 3.1).
- Plain answer, after the blocks: No. Fatalism says what will be will be, whatever anyone does. The Reformed confessions say God's plan includes our real choices and the means he uses, and he never forces the will, so our choices matter because God uses them.
- Footer note above Continue, for this landing: Continue, and your pilgrim moves ahead 2 spaces, to space 16.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 4.2. Limit 8.0. Exception: none.
- Plain answer: grade 6.4. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q10 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says that God ordained whatever comes to pass. Then it rules out the fatalist reading. God is not the author of sin, "nor is violence offered to the will of the creatures" (WCF 3.1). The Confession adds that the liberty or contingency of second causes is not taken away, but established. Second causes are the real people and things that make events happen. | **WCF 3.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, **nor is violence offered to the will of the creatures**, nor is the liberty or contingency of second causes taken away, but rather established. |
| God plans the means as well as the end. The Confession says he appointed the elect to glory and also ordained everything that leads there (WCF 3.6). By the same providence he arranges each event to happen according to the kind of cause involved, whether necessarily, freely, or contingently (WCF 5.2). | **WCF 3.6** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto. Wherefore they who are elected, being fallen in Adam, are redeemed by Christ, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only.<br><br>**WCF 5.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Although in relation to the foreknowledge and decree of God, the first cause, all things come to pass immutably and infallibly, yet by the same providence he ordereth them to fall out, according to the nature of second causes, either necessarily, freely, or contingently. |
| On the will itself, the Confession says God gave it a natural liberty that is not forced (WCF 9.1). The Canons of Dort say the same about the grace that makes a sinner new. The grace of regeneration, which means new birth, "does not treat men as senseless stocks and blocks" (Canons of Dort III/IV.16), and it does not take away the will. It heals and bends it, sweetly and powerfully. | **WCF 9.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God hath endued the will of man with that natural liberty, that is neither forced nor by any absolute necessity of nature determined to good or evil.<br><br>**Canons of Dort III/IV.16** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: But as man by the fall did not cease to be a creature endowed with understanding and will, nor did sin, which pervaded the whole race of mankind, deprive him of the human nature, but brought upon him depravity and spiritual death; so also this grace of regeneration **does not treat men as senseless stocks and blocks**, nor take away their will and its properties, neither does violence thereto; but spiritually quickens, heals, corrects, and at the same time sweetly and powerfully bends it, that where carnal rebellion and resistance formerly prevailed a ready and sincere spiritual obedience begins to reign; in which the true and spiritual restoration and freedom of our will consist. Wherefore, unless the admirable Author of every good work wrought in us, man could have no hope of recovering from his fall by his own free will, by the abuse of which, in a state of innocence, he plunged himself into ruin. |
| Scripture holds both together. Paul tells the Philippians to continue working out their salvation with fear and trembling (Philippians 2:12 (BSB)). In the very next verse, shown below, he gives the reason: God is the one at work in them, shaping both what they want and what they do. | **Philippians 2:12 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Therefore, my beloved, just as you have always obeyed, not only in my presence, but now even more in my absence, continue to work out your salvation with fear and trembling. |
| [Bible verse block] For it is God who works in you to will and to act on behalf of His good purpose. [reference line: Philippians 2:13 (BSB)] | **Philippians 2:13 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: **For it is God who works in you to will and to act on behalf of His good purpose.** |

### Flags and automatic checks

- American alteration flags: none.
- Other section flags (information only): none.
- Tone-lexicon hits (heavy-topic words, satire words, Catholic denylist): none.
- Tone allowances you have approved on this card: none.
- Record shape: pass.
- Reading level: pass.
- Tone, heavy-topic words and warm traps: pass.
- Fairness (Catholic denylist): pass.
- Voice: pass.
- Comparison block: pass.
- Quotations in Go deeper: pass.
- Retired phrases: pass.
- Quiz options: pass.

### Quiz options (authored order; the game shuffles the order shown)

**Option 1. Right answer**

- Text: No. God's plan includes our real choices and the means he uses.
- Reading level of the text: grade 1.5. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Fatalism**

- Text: Yes. If God has planned everything, nothing you do changes anything.
- Reading level of the text: grade 4.8. Limit 8.0. Exception: none.
- Note, as players read it: Fatalism leaves out the means and the will. God ordains the road as well as the end (WCF 3.6), and the will he gave us is neither forced nor fixed by necessity (WCF 9.1).
- Reading level of the note: grade 4.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Fatalism leaves out the means and the will. God ordains the road as well as the end (WCF 3.6), and the will he gave us is neither forced nor fixed by necessity (WCF 9.1). | **WCF 3.6** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto. Wherefore they who are elected, being fallen in Adam, are redeemed by Christ, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only.<br><br>**WCF 9.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God hath endued the will of man with that natural liberty, that is neither forced nor by any absolute necessity of nature determined to good or evil. |

**Option 3. Wrong, error: Author of sin**

- Text: No. God plans everything, so he makes people sin against their will.
- Reading level of the text: grade 2.5. Limit 8.0. Exception: none.
- Note, as players read it: The Confession rules this out. God ordained whatever comes to pass, yet he is not the author of sin, and no violence is done to the will (WCF 3.1).
- Reading level of the note: grade 4.5. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession rules this out. God ordained whatever comes to pass, yet he is not the author of sin, and no violence is done to the will (WCF 3.1). | **WCF 3.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established. |

- Section flags in the notes (information only): none.

## Questions

Q1. The board marker. A gold ? sits inside the space's own colored circle (radius 9 instead of 8, with a dark outline so it reads on yellow), with no label on the board, and its accessible name is "Space {n}, {color}, question space". Keep? (A screenshot of the board is shown with this question so you can judge the ? on all six colors.)

Q2. The shared name on every pool card, journal line and landing message is "A Wayside Question". Keep it, or give new words?

Q3. The landing and rest lines. When a card opens the message reads "{name} → space #{n}: a wayside question." and the journal line reads "{name}: A Wayside Question". When the pool is used up the message reads "{name} stops at a wayside space. A quiet stretch of road. Rest a moment." and the journal line reads "A quiet stretch of road. Rest a moment." Keep, change, or drop the landing message?

Q4. The Quiz mode switch. It sits below the Pilgrims row, labeled "Quiz mode" with the word "On" or "Off" beside it (Off at the start), and the helper text under it reads: "Pick one of three answers before the answer is shown. Talk it over if you like; the pilgrim whose turn it is makes the call. A right answer moves your pilgrim 2 plain spaces ahead. A wrong answer or Pass has no penalty." Keep?

Q5. The pick view. The prompt reads "Which would Reformed Christians say?", the options carry the letters A, B, C, a tap commits at once, and Pass sits in the footer labeled "Pass and show the answer". Keep?

Q6. The reveal. The result lines are "Correct.", "Not this time. No penalty." and "Passed. No penalty.". The right option shows "Correct answer" with a check mark and a gold border, with no red and no green anywhere; the tapped option carries "Your pick"; the quip sits beside the right answer; the plain answer follows the options. Keep?

Q7. The trap lines. On a trap space the pick view adds "No bonus from the Slough, but give it a try.", "No bonus from the Dark Night, but give it a try." or "No bonus from the Valley, but give it a try.", and a right answer there shows "No bonus from here, but well answered." above Continue. Keep?

Q8. The bonus feedback. Before Continue, a right answer shows "Continue, and your pilgrim moves ahead 2 spaces, to space {to}.", "Continue, and your pilgrim moves ahead 1 space, to space {to}." or "The road ahead is too short for a bonus.", and on a shortcut card "Continue, and your pilgrim takes the shortcut to space {hop}, then moves ahead 2 spaces, to space {to}.". After Continue the journal reads "{name}: right answer, +2 to #{to}" and the turn message is overwritten by the next pilgrim's line. Keep?

Q9. The Quiz mode switch carries through an update and Play Again, and is not part of a ?seed= link or a deck code (a deck code gives the same cards and the same question order with Quiz mode on or off). Keep? Putting it in the link or code would change a frozen contract and needs its own plan.

Q10. Any wording change on the fatalism card, its three options or their notes? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.

Defaults if you reply `approve`: keep every UI default (Q1 to Q9) and make no wording change (Q10).

## Preview locally

Of the games with seeds 1 to 5000 for 2, 3 and 4 pilgrims, this one first lands on a gold ? space that deals pool.fatalism in the fewest draws. It is fixed, so it is the same each time this sheet is printed.

1. In the project folder run `npm run dev`.
2. Open http://localhost:5173/pilgrims-predestined-path/?seed=222224
3. Choose 2 pilgrims and tap "Submit to Providence". The setup screen says "Replaying deck 222224".
4. Tap "Draw Card" 1 time, tapping "Next Pilgrim →" after each draw that does not open a card. Draw number 1 (Christian) lands on space 14, a gold ? space, and opens the card for pool.fatalism. Keep "Quiz mode" off (its starting position), or tap "Pass and show the answer" on every earlier card, so your path matches this one. Any card that opens before then closes with "Continue", which also passes the turn.
5. Deck code 222224, 2 pilgrims, draw 1.

To see the pick and reveal views printed above, switch "Quiz mode" On on the setup screen before you tap "Submit to Providence". The pool card then opens in the pick view.

<!-- signoff:generated:end -->

## Your reply

Date: 2026-10-21. Given at the blocking-human checkpoint of plan 05-09 (Task 2), typed directly by the user in the orchestrator session after being shown the card digest, this sheet's path, the browser JSON summary, both screenshot paths, the preview steps and Q1 to Q10 with their defaults.

> approve

### Answers to Q1 to Q10

| Question | Answer |
|---|---|
| Q1. The board marker (gold ?, radius 9, dark outline, accessible name "Space {n}, {color}, question space") | Default kept |
| Q2. The shared name "A Wayside Question" | Default kept |
| Q3. The landing and rest lines | Default kept |
| Q4. The Quiz mode switch and its helper text | Default kept |
| Q5. The pick view (prompt, letters, tap commits, Pass in the footer) | Default kept |
| Q6. The reveal (result lines, Correct answer mark, no red or green, quip placement) | Default kept |
| Q7. The trap lines | Default kept |
| Q8. The bonus feedback lines | Default kept |
| Q9. Quiz mode carried through an update and Play Again, not in the seed link or deck code | Default kept |
| Q10. Wording changes on the fatalism card, its options and notes | None |

### Applied edits

None. No source file was changed for this sign-off.

### Exceptions

None. No readability or tone exception was requested or recorded.

### Browser check (Task 1, Edge 155 headless, local production preview)

```json
{"ok":true,"code":"22223G","numP":2,"poolDraw":1,"restDraw":2,"checks":{"total":43,"failed":[]},"bodyOverflowed":true,"screenshot":"C:\\Users\\James\\AppData\\Local\\Temp\\claude\\C--Users-James-github-pilgrims-predestined-path\\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\\scratchpad\\ppp-pwacheck\\markers.png","zoomScreenshot":"C:\\Users\\James\\AppData\\Local\\Temp\\claude\\C--Users-James-github-pilgrims-predestined-path\\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\\scratchpad\\ppp-pwacheck\\markers-zoom.png","errors":[]}
```

Screenshots (scratch, not committed):

- C:\Users\James\AppData\Local\Temp\claude\C--Users-James-github-pilgrims-predestined-path\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\scratchpad\ppp-pwacheck\markers.png
- C:\Users\James\AppData\Local\Temp\claude\C--Users-James-github-pilgrims-predestined-path\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\scratchpad\ppp-pwacheck\markers-zoom.png

Marker contrast verdict: approved as built (no separate contrast comment given).

Status: approved
