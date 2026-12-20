# Phase 5 Sign-Off 7: other traditions and the debate

<!-- signoff:generated:start -->
Sheet 7: A Wayside Question (pool.lutherans), A Wayside Question (pool.arminians), A Wayside Question (pool.catholics-predestination), A Wayside Question (pool.trent-assurance), A Wayside Question (pool.foreknew), A Wayside Question (pool.synod-of-dort), A Wayside Question (pool.calvinists-argue), A Wayside Question (pool.common-grace), A Wayside Question (pool.angels). Printed by `node scripts/signoff.mjs p5-traditions` from `src/content/questions.js`, `src/content/copy.js` and the pinned extracts under `sources/`. Nothing has been pushed (D-01): the release comes once the whole phase is signed off and verified, and it needs your separate go-ahead.

## What you are approving

For each card below:

1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).
2. The three quiz options: the right answer, and for each wrong option its label (or the tradition that owns it) and its note. Each note is printed as players read it, beside the full text of every section it cites or quotes.
3. That each paraphrase says what the section it cites says, for the card and for every option note. Nobody else has checked the meaning, and a model reading it would not count (D-09).
4. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.
5. The reading scores. They come from a counter known to undercount syllables (review WR-04), so a score near 8.0 may be a little higher than printed.
6. Your answers to the five questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.

The sheet is regenerated from the shipped data. `node scripts/signoff.mjs p5-traditions --check` fails if this text no longer matches it, and npm test runs the same check for every committed sheet.

## How to answer

Reply in chat with one of:

- `approve`: the card ships as written and the defaults stand: no wording change on any card or option (Q1); yes, each Catholic, Lutheran and Arminian position is stated fairly in its own words (Q2); yes, the ribbing is good-natured and the self-satire is aimed at Calvinists (Q3); keep the Lutheran and Arminian rows (Q4); keep every call listed (Q5).
- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.

Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.

## Card 1: A Wayside Question (pool.lutherans)

Voice: plain. Tone: wry. Record id: pool.lutherans.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Where do Lutherans and Reformed agree and disagree?
- Quip: Same grace, same Savior, and a long list of footnotes about election.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: They agree that grace comes first and that people cannot save themselves. They speak differently about election. Reformed churches say God passes by the rest of mankind, and Lutherans speak of election as reaching only God's own children.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Lutheran and Reformed Christians agree that people cannot save themselves. The Westminster Confession says that a fallen person has lost all ability of will to any spiritual good that goes with salvation, and cannot turn himself to God (WCF 9.3).
- Paragraph 2: Reformed churches say that God chose his people in Christ "out of his mere free grace and love" (WCF 3.5). The Confession also speaks of the rest of mankind. It says that God was pleased "to pass by, and to ordain them to dishonor and wrath for their sin" (WCF 3.7). The reason it names is their sin.
- Paragraph 3: Here the two traditions speak differently about election. Lutheran churches speak of election as reaching only God's own children, and the Reformed Confession goes on to say more about those who are passed by. The Confession adds that this teaching is to be handled with special prudence and care (WCF 3.8).
- Paragraph 4: So Lutheran and Reformed Christians share the same grace and the same Savior. They part ways on how to speak about election, and that is a longer conversation than a game card.
- Bible verse, the whole verse: Who will bring any charge against God's elect? It is God who justifies.
- Reference line under the verse: Romans 8:33 (BSB)
- Talk it over: Think of two people you love who see one thing differently. What do they still agree on?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Where do Lutherans and Reformed agree and disagree?
- Prompt: Which would Reformed Christians say?
- Option A: They agree that grace comes first, and they speak differently about God's choice.
- Option B: God's choice reaches only his own children, and his knowing ahead is not why anyone is lost.
- Option C: They agree on everything, so there is nothing left to discuss.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): They agree that grace comes first, and they speak differently about God's choice.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Same grace, same Savior, and a long list of footnotes about election.
- Block B, a wrong answer: God's choice reaches only his own children, and his knowing ahead is not why anyone is lost.
  - Heading: Not the Reformed answer
  - Note: This is the Lutheran view. In Luther's Small Catechism the believer confesses that he cannot come to Christ by his own reason or strength (Luther, Small Catechism Creed, Third Article). The Epitome of the Formula of Concord says that election "extends only to the good and beloved children of God, and this is the cause of their salvation" (Formula of Concord, Epitome XI.4), and that God's foreknowledge is not the cause why anyone is lost (Formula of Concord, Epitome XI.3). Reformed churches agree that grace comes first, and say more about those whom God passes by.
- Block C, a wrong answer: They agree on everything, so there is nothing left to discuss.
  - Heading: No difference
  - Note: The two traditions share much, but they do not put election in the same words. The Confession speaks of God passing by the rest of mankind, and it gives their sin as the reason (WCF 3.7).
- Plain answer, after the blocks: They agree that grace comes first and that people cannot save themselves. They speak differently about election. Reformed churches say God passes by the rest of mankind, and Lutherans speak of election as reaching only God's own children.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 5.8. Limit 8.0. Exception: none.
- Plain answer: grade 7.7. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Lutheran and Reformed Christians agree that people cannot save themselves. The Westminster Confession says that a fallen person has lost all ability of will to any spiritual good that goes with salvation, and cannot turn himself to God (WCF 9.3). | **WCF 9.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Man, by his fall into a state of sin, hath wholly lost all ability of will to any spiritual good accompanying salvation; so as a natural man, being altogether averse from that good, and dead in sin, is not able, by his own strength, to convert himself, or to prepare himself thereunto. |
| Reformed churches say that God chose his people in Christ "out of his mere free grace and love" (WCF 3.5). The Confession also speaks of the rest of mankind. It says that God was pleased "to pass by, and to ordain them to dishonor and wrath for their sin" (WCF 3.7). The reason it names is their sin. | **WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, **out of his mere free grace and love**, without any foresight of faith or good works, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace.<br><br>**WCF 3.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The rest of mankind God was pleased, according to the unsearchable counsel of his own will, whereby he extendeth or withholdeth mercy as he pleaseth, for the glory of his sovereign power over his creatures, **to pass by, and to ordain them to dishonor and wrath for their sin**, to the praise of his glorious justice. |
| Here the two traditions speak differently about election. Lutheran churches speak of election as reaching only God's own children, and the Reformed Confession goes on to say more about those who are passed by. The Confession adds that this teaching is to be handled with special prudence and care (WCF 3.8). | **WCF 3.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The doctrine of this high mystery of predestination is to be handled with special prudence and care, that men attending the will of God revealed in his Word, and yielding obedience thereunto, may, from the certainty of their effectual vocation, be assured of their eternal election. So shall this doctrine afford matter of praise, reverence, and admiration of God; and of humility, diligence, and abundant consolation to all that sincerely obey the gospel. |
| So Lutheran and Reformed Christians share the same grace and the same Savior. They part ways on how to speak about election, and that is a longer conversation than a game card. | No source: plain wording. |
| [Bible verse block] Who will bring any charge against God's elect? It is God who justifies. [reference line: Romans 8:33 (BSB)] | **Romans 8:33 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **Who will bring any charge against God's elect? It is God who justifies.** |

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

- Text: They agree that grace comes first, and they speak differently about God's choice.
- Reading level of the text: grade 5.8. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: lutheran**

- Text: God's choice reaches only his own children, and his knowing ahead is not why anyone is lost.
- Reading level of the text: grade 7.0. Limit 8.0. Exception: none.
- Note, as players read it: This is the Lutheran view. In Luther's Small Catechism the believer confesses that he cannot come to Christ by his own reason or strength (Luther, Small Catechism Creed, Third Article). The Epitome of the Formula of Concord says that election "extends only to the good and beloved children of God, and this is the cause of their salvation" (Formula of Concord, Epitome XI.4), and that God's foreknowledge is not the cause why anyone is lost (Formula of Concord, Epitome XI.3). Reformed churches agree that grace comes first, and say more about those whom God passes by.
- Reading level of the note: grade 7.6. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Lutheran view. In Luther's Small Catechism the believer confesses that he cannot come to Christ by his own reason or strength (Luther, Small Catechism Creed, Third Article). The Epitome of the Formula of Concord says that election "extends only to the good and beloved children of God, and this is the cause of their salvation" (Formula of Concord, Epitome XI.4), and that God's foreknowledge is not the cause why anyone is lost (Formula of Concord, Epitome XI.3). Reformed churches agree that grace comes first, and say more about those whom God passes by. | **Luther, Small Catechism Creed, Third Article** (Luther's Small Catechism (1529), German text of the 1531 edition with Schaff's parallel English, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Of Sanctification. I believe in the Holy Ghost; one holy Christian Church; the Communion of Saints; the Forgiveness of Sins; the Resurrection of the Body; and the Life Everlasting. Amen. What does this mean? Answer: I believe that I can not, by my own reason or strength, believe in Jesus Christ my Lord, or come to him; but the Holy Ghost has called me through the Gospel, enlightened me by his gifts, and sanctified and preserved me in the true faith; just as he calls, gathers, enlightens, and sanctifies the whole Christian Church on earth, and preserves it in union with Jesus Christ in the one true faith; in which Christian Church he daily forgives richly all my sins, and the sins of all believers; and will raise up me and all the dead at the last day, and will grant everlasting life to me and to all who believe in Christ. This is most certainly true.<br><br>**Formula of Concord, Epitome XI.4** (The Epitome of the Formula of Concord (1576, authorized Latin text 1584), in the new English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL; the Solid Declaration is not in this edition; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: But the predestination or eternal election of God **extends only to the good and beloved children of God, and this is the cause of their salvation**. For it procures their salvation, and appoints those things which pertain to it. Upon this predestination of God our salvation is so founded that the gates of hell can not prevail against it (John x. 28; Matt. xvi. 18).<br><br>**Formula of Concord, Epitome XI.3** (The Epitome of the Formula of Concord (1576, authorized Latin text 1584), in the new English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL; the Solid Declaration is not in this edition; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This foreknowledge of God extends both to good and evil men; but nevertheless it is not the cause of evil, nor is it the cause of sin, impelling man to crime. For sin arises from the devil, and from the depraved and evil will of man. Nor is this foreknowledge of God the cause why men perish, for this they ought to impute to themselves. But the foreknowledge of God disposes evil and sets bounds to it, how far it may proceed and how long endure, and directs it in such wise that, though it be of itself evil, it nevertheless turns to the salvation of the elect of God. |

**Option 3. Wrong, error: No difference**

- Text: They agree on everything, so there is nothing left to discuss.
- Reading level of the text: grade 5.9. Limit 8.0. Exception: none.
- Note, as players read it: The two traditions share much, but they do not put election in the same words. The Confession speaks of God passing by the rest of mankind, and it gives their sin as the reason (WCF 3.7).
- Reading level of the note: grade 6.0. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The two traditions share much, but they do not put election in the same words. The Confession speaks of God passing by the rest of mankind, and it gives their sin as the reason (WCF 3.7). | **WCF 3.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The rest of mankind God was pleased, according to the unsearchable counsel of his own will, whereby he extendeth or withholdeth mercy as he pleaseth, for the glory of his sovereign power over his creatures, to pass by, and to ordain them to dishonor and wrath for their sin, to the praise of his glorious justice. |

- Section flags in the notes (information only): none.

## Card 2: A Wayside Question (pool.arminians)

Voice: plain. Tone: wry. Record id: pool.arminians.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: How do Arminians differ, and are they still Christians?
- Quip: An argument inside the family. Both sides say we are saved by grace through Christ.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Yes, they are Christians. Arminians confess that no one is saved without grace, as Reformed Christians do. They differ on election, on whether grace can be resisted, and on how to speak of perseverance.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Reformed Christians and Arminians both say that a sinner is saved by grace through faith in Christ. The Westminster Confession says that faith, receiving and resting on Christ and his righteousness, is the alone instrument of justification (WCF 11.2).
- Paragraph 2: The first difference is election. The Confession says that God chose his people in Christ out of free grace, "without any foresight of faith or good works, or perseverance in either of them" (WCF 3.5).
- Paragraph 3: The second difference is whether grace can be resisted. The Confession says that God draws those he has predestinated to life, and that "they come most freely, being made willing by his grace" (WCF 10.1).
- Paragraph 4: The third difference is perseverance. The Confession says that those whom God has accepted in his Beloved can neither totally nor finally fall away from the state of grace, but will persevere to the end (WCF 17.1).
- Paragraph 5: Are Arminians still Christians? The Confession says that the visible Church consists of all those throughout the world who profess the true religion, and their children (WCF 25.2). Arminians confess salvation by grace through faith in Christ, so this card reads that section as including them. The Confession does not name Arminians, so that reading is this card's own.
- Bible verse, the whole verse: He saved us, not by the righteous deeds we had done, but according to His mercy, through the washing of new birth and renewal by the Holy Spirit.
- Reference line under the verse: Titus 3:5 (BSB)
- Talk it over: Is there someone you disagree with and still call a brother or sister in Christ? What helps you stay kind?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: How do Arminians differ, and are they still Christians?
- Prompt: Which would Reformed Christians say?
- Option A: Yes, they are Christians. They differ on election, resistible grace and perseverance, but both confess grace through Christ.
- Option B: Election is of those who believe and hold on to the end, and grace can be resisted.
- Option C: No. Anyone who disagrees about election is outside the church.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Yes, they are Christians. They differ on election, resistible grace and perseverance, but both confess grace through Christ.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: An argument inside the family. Both sides say we are saved by grace through Christ.
- Block B, a wrong answer: Election is of those who believe and hold on to the end, and grace can be resisted.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that God decided to save in Christ "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). On the way grace works, it says "it is not irresistible" (Remonstrance Art. IV). It also says that a person must "be born again of God in Christ, through his Holy Spirit" (Remonstrance Art. III). Reformed churches agree that salvation is by grace, and say that God makes his people willing.
- Block C, a wrong answer: No. Anyone who disagrees about election is outside the church.
  - Heading: Outside the church
  - Note: The Confession says the visible Church is made up of all those in the world who profess the true religion (WCF 25.2). The Arminian note on this card gives the Remonstrance's own words on grace.
- Plain answer, after the blocks: Yes, they are Christians. Arminians confess that no one is saved without grace, as Reformed Christians do. They differ on election, on whether grace can be resisted, and on how to speak of perseverance.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.1. Limit 8.0. Exception: none.
- Plain answer: grade 6.2. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Reformed Christians and Arminians both say that a sinner is saved by grace through faith in Christ. The Westminster Confession says that faith, receiving and resting on Christ and his righteousness, is the alone instrument of justification (WCF 11.2). | **WCF 11.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Faith, thus receiving and resting on Christ and his righteousness, is the alone instrument of justification; yet is it not alone in the person justified, but is ever accompanied with all other saving graces, and is no dead faith, but worketh by love. |
| The first difference is election. The Confession says that God chose his people in Christ out of free grace, "without any foresight of faith or good works, or perseverance in either of them" (WCF 3.5). | **WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, **without any foresight of faith or good works, or perseverance in either of them**, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace. |
| The second difference is whether grace can be resisted. The Confession says that God draws those he has predestinated to life, and that "they come most freely, being made willing by his grace" (WCF 10.1). | **WCF 10.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: All those whom God hath predestinated unto life, and those only, he is pleased, in his appointed and accepted time, effectually to call, by his Word and Spirit, out of that state of sin and death, in which they are by nature, to grace and salvation by Jesus Christ; enlightening their minds, spiritually and savingly, to understand the things of God; taking away their heart of stone, and giving unto them an heart of flesh; renewing their wills, and by his almighty power determining them to that which is good, and effectually drawing them to Jesus Christ; yet so as **they come most freely, being made willing by his grace**. |
| The third difference is perseverance. The Confession says that those whom God has accepted in his Beloved can neither totally nor finally fall away from the state of grace, but will persevere to the end (WCF 17.1). | **WCF 17.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: They whom God hath accepted in his Beloved, effectually called and sanctified by his Spirit, can neither totally nor finally fall away from the state of grace; but shall certainly persevere therein to the end, and be eternally saved. |
| Are Arminians still Christians? The Confession says that the visible Church consists of all those throughout the world who profess the true religion, and their children (WCF 25.2). Arminians confess salvation by grace through faith in Christ, so this card reads that section as including them. The Confession does not name Arminians, so that reading is this card's own. | **WCF 25.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The visible Church, which is also catholic or universal under the gospel (not confined to one nation as before under the law) consists of all those, throughout the world, that profess the true religion, and of their children; and is the kingdom of the Lord Jesus Christ, the house and family of God, out of which there is no ordinary possibility of salvation. |
| [Bible verse block] He saved us, not by the righteous deeds we had done, but according to His mercy, through the washing of new birth and renewal by the Holy Spirit. [reference line: Titus 3:5 (BSB)] | **Titus 3:5 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **He saved us, not by the righteous deeds we had done, but according to His mercy, through the washing of new birth and renewal by the Holy Spirit.** |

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

- Text: Yes, they are Christians. They differ on election, resistible grace and perseverance, but both confess grace through Christ.
- Reading level of the text: grade 6.9. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: Election is of those who believe and hold on to the end, and grace can be resisted.
- Reading level of the text: grade 6.3. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that God decided to save in Christ "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). On the way grace works, it says "it is not irresistible" (Remonstrance Art. IV). It also says that a person must "be born again of God in Christ, through his Holy Spirit" (Remonstrance Art. III). Reformed churches agree that salvation is by grace, and say that God makes his people willing.
- Reading level of the note: grade 3.6. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that God decided to save in Christ "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). On the way grace works, it says "it is not irresistible" (Remonstrance Art. IV). It also says that a person must "be born again of God in Christ, through his Holy Spirit" (Remonstrance Art. III). Reformed churches agree that salvation is by grace, and say that God makes his people willing. | **Remonstrance Art. I** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, to save in Christ, for Christ's sake, and through Christ, **those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus**, and shall persevere in this faith and obedience of faith, through this grace, even to the end; and, on the other hand, to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ, according to the word of the gospel in John iii. 36: 'He that believeth on the Son hath everlasting life: and he that believeth not the Son shall not see life; but the wrath of God abideth on him,' and according to other passages of Scripture also.<br><br>**Remonstrance Art. IV** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That this grace of God is the beginning, continuance, and accomplishment of all good, even to this extent, that the regenerate man himself, without prevenient or assisting, awakening, following and cooperative grace, can neither think, will, nor do good, nor withstand any temptations to evil; so that all good deeds or movements, that can be conceived, must be ascribed to the grace of God in Christ. But as respects the mode of the operation of this grace, **it is not irresistible**, inasmuch as it is written concerning many, that they have resisted the Holy Ghost. Acts vii., and elsewhere in many places.<br><br>**Remonstrance Art. III** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That man has not saving grace of himself, nor of the energy of his free will, inasmuch as he, in the state of apostasy and sin, can of and by himself neither think, will, nor do any thing that is truly good (such as saving Faith eminently is); but that it is needful that he **be born again of God in Christ, through his Holy Spirit**, and renewed in understanding, inclination, or will, and all his powers, in order that he may rightly understand, think, will, and effect what is truly good, according to the Word of Christ, John xv. 5: 'Without me ye can do nothing.' |

**Option 3. Wrong, error: Outside the church**

- Text: No. Anyone who disagrees about election is outside the church.
- Reading level of the text: grade 6.4. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says the visible Church is made up of all those in the world who profess the true religion (WCF 25.2). The Arminian note on this card gives the Remonstrance's own words on grace.
- Reading level of the note: grade 6.9. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says the visible Church is made up of all those in the world who profess the true religion (WCF 25.2). The Arminian note on this card gives the Remonstrance's own words on grace. | **WCF 25.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The visible Church, which is also catholic or universal under the gospel (not confined to one nation as before under the law) consists of all those, throughout the world, that profess the true religion, and of their children; and is the kingdom of the Lord Jesus Christ, the house and family of God, out of which there is no ordinary possibility of salvation. |

- Section flags in the notes (information only): none.

## Card 3: A Wayside Question (pool.catholics-predestination)

Voice: plain. Tone: wry. Record id: pool.catholics-predestination.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Do Catholics believe in predestination?
- Quip: Catholics use the word too. What they mean by it is best heard from the Council of Trent, not from this card.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Yes, Catholic teaching speaks of predestination, in its own words. The Council of Trent denies that God predestines anyone to evil. The two traditions do not mean the same thing by the word in every way.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Reformed churches use the word predestination for God's choice of his people in Christ, made out of free grace (WCF 3.5). The Confession adds that all those he has predestinated to life, and those only, he effectually calls (WCF 10.1).
- Paragraph 2: Reformed churches do not say that God is the author of sin. The Confession says that God ordains whatever comes to pass, yet so that "neither is God the author of sin" (WCF 3.1).
- Paragraph 3: Reformed churches also teach that a believer can be sure of salvation. The Confession calls this "an infallible assurance of faith" (WCF 18.2), and says a believer can reach it in the right use of ordinary means (WCF 18.3).
- Paragraph 4: Catholic and Reformed Christians do not always mean the same thing by the same word. The best way to learn what Catholic Christians believe is to hear it in their own words, or to ask a Catholic friend kindly.
- Bible verse, the whole verse: He predestined us for adoption as His sons through Jesus Christ, according to the good pleasure of His will,
- Reference line under the verse: Ephesians 1:5 (BSB)
- Talk it over: What is one thing you could ask a Catholic friend about what they believe? How could you ask it kindly?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Do Catholics believe in predestination?
- Prompt: Which would Reformed Christians say?
- Option A: Yes. Catholic teaching speaks of predestination, though not in the same way as the Reformed confessions.
- Option B: The Church condemns saying that those who are called but get no grace are predestined to evil.
- Option C: No. Only Reformed Christians use the word, and they say God predestines some people to sin.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Yes. Catholic teaching speaks of predestination, though not in the same way as the Reformed confessions.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Catholics use the word too. What they mean by it is best heard from the Council of Trent, not from this card.
- Block B, a wrong answer: The Church condemns saying that those who are called but get no grace are predestined to evil.
  - Heading: Not the Reformed answer
  - Note: This is the Catholic view. A canon of the Council of Trent condemns saying that justifying grace is only for the predestined, and that all others who are called "are called indeed, but receive not grace, as being, by the divine power, predestined unto evil" (Council of Trent Session VI, canon XVII (Waterworth)). The Catechism of the Catholic Church says that God predestines no one to be lost. Being lost takes a willful turning from God that lasts to the end (Catechism of the Catholic Church 1037). Reformed churches say that God calls those he has predestinated to life, and those only, and passes by the rest.
- Block C, a wrong answer: No. Only Reformed Christians use the word, and they say God predestines some people to sin.
  - Heading: Only the Reformed
  - Note: The Westminster Confession does not say that God predestines anyone to sin. It says God ordains whatever comes to pass, yet so that he is not the author of sin (WCF 3.1). The Catholic note on this card gives the Council of Trent's own use of the word.
- Plain answer, after the blocks: Yes, Catholic teaching speaks of predestination, in its own words. The Council of Trent denies that God predestines anyone to evil. The two traditions do not mean the same thing by the word in every way.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 2.1. Limit 8.0. Exception: none.
- Plain answer: grade 6.5. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Reformed churches use the word predestination for God's choice of his people in Christ, made out of free grace (WCF 3.5). The Confession adds that all those he has predestinated to life, and those only, he effectually calls (WCF 10.1). | **WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, without any foresight of faith or good works, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace.<br><br>**WCF 10.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: All those whom God hath predestinated unto life, and those only, he is pleased, in his appointed and accepted time, effectually to call, by his Word and Spirit, out of that state of sin and death, in which they are by nature, to grace and salvation by Jesus Christ; enlightening their minds, spiritually and savingly, to understand the things of God; taking away their heart of stone, and giving unto them an heart of flesh; renewing their wills, and by his almighty power determining them to that which is good, and effectually drawing them to Jesus Christ; yet so as they come most freely, being made willing by his grace. |
| Reformed churches do not say that God is the author of sin. The Confession says that God ordains whatever comes to pass, yet so that "neither is God the author of sin" (WCF 3.1). | **WCF 3.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby **neither is God the author of sin**, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established. |
| Reformed churches also teach that a believer can be sure of salvation. The Confession calls this "an infallible assurance of faith" (WCF 18.2), and says a believer can reach it in the right use of ordinary means (WCF 18.3). | **WCF 18.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: This certainty is not a bare conjectural and probable persuasion, grounded upon a fallible hope; but **an infallible assurance of faith**, founded upon the divine truth of the promises of salvation, the inward evidence of those graces unto which these promises are made, the testimony of the Spirit of adoption witnessing with our spirits that we are the children of God: which Spirit is the earnest of our inheritance, whereby we are sealed to the day of redemption.<br><br>**WCF 18.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This infallible assurance doth not so belong to the essence of faith, but that a true believer may wait long, and conflict with many difficulties before he be partaker of it: yet, being enabled by the Spirit to know the things which are freely given him of God, he may, without extraordinary revelation, in the right use of ordinary means, attain thereunto. And therefore it is the duty of every one to give all diligence to make his calling and election sure; that thereby his heart may be enlarged in peace and joy in the Holy Ghost, in love and thankfulness to God, and in strength and cheerfulness in the duties of obedience, the proper fruits of this assurance: so far is it from inclining men to looseness. |
| Catholic and Reformed Christians do not always mean the same thing by the same word. The best way to learn what Catholic Christians believe is to hear it in their own words, or to ask a Catholic friend kindly. | No source: plain wording. |
| [Bible verse block] He predestined us for adoption as His sons through Jesus Christ, according to the good pleasure of His will, [reference line: Ephesians 1:5 (BSB)] | **Ephesians 1:5 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **He predestined us for adoption as His sons through Jesus Christ, according to the good pleasure of His will,** |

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

- Text: Yes. Catholic teaching speaks of predestination, though not in the same way as the Reformed confessions.
- Reading level of the text: grade 6.7. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: catholic**

- Text: The Church condemns saying that those who are called but get no grace are predestined to evil.
- Reading level of the text: grade 7.0. Limit 8.0. Exception: none.
- Note, as players read it: This is the Catholic view. A canon of the Council of Trent condemns saying that justifying grace is only for the predestined, and that all others who are called "are called indeed, but receive not grace, as being, by the divine power, predestined unto evil" (Council of Trent Session VI, canon XVII (Waterworth)). The Catechism of the Catholic Church says that God predestines no one to be lost. Being lost takes a willful turning from God that lasts to the end (Catechism of the Catholic Church 1037). Reformed churches say that God calls those he has predestinated to life, and those only, and passes by the rest.
- Reading level of the note: grade 7.1. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Catholic view. A canon of the Council of Trent condemns saying that justifying grace is only for the predestined, and that all others who are called "are called indeed, but receive not grace, as being, by the divine power, predestined unto evil" (Council of Trent Session VI, canon XVII (Waterworth)). The Catechism of the Catholic Church says that God predestines no one to be lost. Being lost takes a willful turning from God that lasts to the end (Catechism of the Catholic Church 1037). Reformed churches say that God calls those he has predestinated to life, and those only, and passes by the rest. | **Council of Trent Session VI, canon XVII (Waterworth)** (The Canons and Decrees of the Sacred and Oecumenical Council of Trent, translated by J. Waterworth (London: Dolman, 1848), pp. 30-53, as scanned by Hanover College students in 1995 for the Hanover Historical Texts Project; the Sixth Session only; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: If any one saith, that the grace of Justification is only attained to by those who are predestined unto life; but that all others who are called, **are called indeed, but receive not grace, as being, by the divine power, predestined unto evil**; let him be anathema.<br><br>**Catechism of the Catholic Church 1037** (English text published on vatican.va (Libreria Editrice Vaticana); the page names no edition year, so the year recorded is that of the Catechism's promulgation. Cited by paragraph number only; retrieved 2026-12-10; reference only, section checked 2026-10-18): this work is copyrighted, so none of its text is stored or printed here. Open this page and confirm the paraphrase: https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_three/article_12/iv_hell.html (paraphrase only; the user confirms meaning at sign-off). |

**Option 3. Wrong, error: Only the Reformed**

- Text: No. Only Reformed Christians use the word, and they say God predestines some people to sin.
- Reading level of the text: grade 3.8. Limit 8.0. Exception: none.
- Note, as players read it: The Westminster Confession does not say that God predestines anyone to sin. It says God ordains whatever comes to pass, yet so that he is not the author of sin (WCF 3.1). The Catholic note on this card gives the Council of Trent's own use of the word.
- Reading level of the note: grade 5.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession does not say that God predestines anyone to sin. It says God ordains whatever comes to pass, yet so that he is not the author of sin (WCF 3.1). The Catholic note on this card gives the Council of Trent's own use of the word. | **WCF 3.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established. |

- Section flags in the notes (information only): none.

## Card 4: A Wayside Question (pool.trent-assurance)

Voice: plain. Tone: wry. Record id: pool.trent-assurance.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: What does the Council of Trent say about being sure of salvation?
- Quip: Trent says do not presume. The Confession says a believer can know. Same Bible, two very different assurance policies.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: The Council of Trent says no one should claim to be sure he is among the predestinate, unless God reveals it. Reformed churches say a believer can be sure, because it rests on God's promises and the Spirit. It may take time, but ordinary means can bring it.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Reformed churches teach that a believer can be sure of salvation. The Confession says this assurance is not a fallible hope. It is founded on "the divine truth of the promises of salvation" (WCF 18.2), on the inward evidence of grace, and on the witness of the Spirit (WCF 18.2).
- Paragraph 2: The Confession adds that assurance does not belong to the essence of faith, so a true believer may wait long, and struggle with many difficulties, before he has it. But he may reach it "without extraordinary revelation" (WCF 18.3), in the right use of ordinary means (WCF 18.3).
- Paragraph 3: The Confession also says that it is the duty of every believer to give all diligence to make his calling and election sure. It says that assurance leads to peace, joy, love and obedience, and not to looseness (WCF 18.3).
- Paragraph 4: This card gives the Reformed answer. Catholic Christians can speak for themselves, and a Catholic friend is a good person to ask.
- Bible verse, the whole verse: The Spirit Himself testifies with our spirit that we are God's children.
- Reference line under the verse: Romans 8:16 (BSB)
- Talk it over: What helps you trust a promise someone has made to you? How could that help you think about God's promises?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: What does the Council of Trent say about being sure of salvation?
- Prompt: Which would Reformed Christians say?
- Option A: A believer can be sure he is saved. It rests on God's promises and the Spirit.
- Option B: No one can be sure that he is among the predestinate, unless God reveals it.
- Option C: A believer who is sure of salvation may stop caring how he lives.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): A believer can be sure he is saved. It rests on God's promises and the Spirit.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Trent says do not presume. The Confession says a believer can know. Same Bible, two very different assurance policies.
- Block B, a wrong answer: No one can be sure that he is among the predestinate, unless God reveals it.
  - Heading: Not the Reformed answer
  - Note: This is the Catholic view. The Council of Trent says that no one ought to presume to decide for certain that he is among the predestinate, because "except by special revelation, it cannot be known whom God hath chosen unto Himself" (Council of Trent Session VI, ch. XII (Waterworth)). It also says that "no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God" (Council of Trent Session VI, ch. IX (Waterworth)). But it adds that no pious person ought to doubt the mercy of God, the merit of Christ and the power of the sacraments (Council of Trent Session VI, ch. IX (Waterworth)). Reformed churches say that a believer can know, by the promises of God and the witness of the Spirit.
- Block C, a wrong answer: A believer who is sure of salvation may stop caring how he lives.
  - Heading: Careless certainty
  - Note: The Confession says of assurance, "so far is it from inclining men to looseness" (WCF 18.3). It says assurance enlarges the heart in peace, joy, love and obedience (WCF 18.3).
- Plain answer, after the blocks: The Council of Trent says no one should claim to be sure he is among the predestinate, unless God reveals it. Reformed churches say a believer can be sure, because it rests on God's promises and the Spirit. It may take time, but ordinary means can bring it.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 6.8. Limit 8.0. Exception: none.
- Plain answer: grade 6.9. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Reformed churches teach that a believer can be sure of salvation. The Confession says this assurance is not a fallible hope. It is founded on "the divine truth of the promises of salvation" (WCF 18.2), on the inward evidence of grace, and on the witness of the Spirit (WCF 18.2). | **WCF 18.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: This certainty is not a bare conjectural and probable persuasion, grounded upon a fallible hope; but an infallible assurance of faith, founded upon **the divine truth of the promises of salvation**, the inward evidence of those graces unto which these promises are made, the testimony of the Spirit of adoption witnessing with our spirits that we are the children of God: which Spirit is the earnest of our inheritance, whereby we are sealed to the day of redemption.<br><br>**WCF 18.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This certainty is not a bare conjectural and probable persuasion, grounded upon a fallible hope; but an infallible assurance of faith, founded upon the divine truth of the promises of salvation, the inward evidence of those graces unto which these promises are made, the testimony of the Spirit of adoption witnessing with our spirits that we are the children of God: which Spirit is the earnest of our inheritance, whereby we are sealed to the day of redemption. |
| The Confession adds that assurance does not belong to the essence of faith, so a true believer may wait long, and struggle with many difficulties, before he has it. But he may reach it "without extraordinary revelation" (WCF 18.3), in the right use of ordinary means (WCF 18.3). | **WCF 18.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: This infallible assurance doth not so belong to the essence of faith, but that a true believer may wait long, and conflict with many difficulties before he be partaker of it: yet, being enabled by the Spirit to know the things which are freely given him of God, he may, **without extraordinary revelation**, in the right use of ordinary means, attain thereunto. And therefore it is the duty of every one to give all diligence to make his calling and election sure; that thereby his heart may be enlarged in peace and joy in the Holy Ghost, in love and thankfulness to God, and in strength and cheerfulness in the duties of obedience, the proper fruits of this assurance: so far is it from inclining men to looseness.<br><br>**WCF 18.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This infallible assurance doth not so belong to the essence of faith, but that a true believer may wait long, and conflict with many difficulties before he be partaker of it: yet, being enabled by the Spirit to know the things which are freely given him of God, he may, without extraordinary revelation, in the right use of ordinary means, attain thereunto. And therefore it is the duty of every one to give all diligence to make his calling and election sure; that thereby his heart may be enlarged in peace and joy in the Holy Ghost, in love and thankfulness to God, and in strength and cheerfulness in the duties of obedience, the proper fruits of this assurance: so far is it from inclining men to looseness. |
| The Confession also says that it is the duty of every believer to give all diligence to make his calling and election sure. It says that assurance leads to peace, joy, love and obedience, and not to looseness (WCF 18.3). | **WCF 18.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This infallible assurance doth not so belong to the essence of faith, but that a true believer may wait long, and conflict with many difficulties before he be partaker of it: yet, being enabled by the Spirit to know the things which are freely given him of God, he may, without extraordinary revelation, in the right use of ordinary means, attain thereunto. And therefore it is the duty of every one to give all diligence to make his calling and election sure; that thereby his heart may be enlarged in peace and joy in the Holy Ghost, in love and thankfulness to God, and in strength and cheerfulness in the duties of obedience, the proper fruits of this assurance: so far is it from inclining men to looseness. |
| This card gives the Reformed answer. Catholic Christians can speak for themselves, and a Catholic friend is a good person to ask. | No source: plain wording. |
| [Bible verse block] The Spirit Himself testifies with our spirit that we are God's children. [reference line: Romans 8:16 (BSB)] | **Romans 8:16 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **The Spirit Himself testifies with our spirit that we are God's children.** |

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

- Text: A believer can be sure he is saved. It rests on God's promises and the Spirit.
- Reading level of the text: grade 3.0. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: catholic**

- Text: No one can be sure that he is among the predestinate, unless God reveals it.
- Reading level of the text: grade 6.8. Limit 8.0. Exception: none.
- Note, as players read it: This is the Catholic view. The Council of Trent says that no one ought to presume to decide for certain that he is among the predestinate, because "except by special revelation, it cannot be known whom God hath chosen unto Himself" (Council of Trent Session VI, ch. XII (Waterworth)). It also says that "no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God" (Council of Trent Session VI, ch. IX (Waterworth)). But it adds that no pious person ought to doubt the mercy of God, the merit of Christ and the power of the sacraments (Council of Trent Session VI, ch. IX (Waterworth)). Reformed churches say that a believer can know, by the promises of God and the witness of the Spirit.
- Reading level of the note: grade 6.1. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Catholic view. The Council of Trent says that no one ought to presume to decide for certain that he is among the predestinate, because "except by special revelation, it cannot be known whom God hath chosen unto Himself" (Council of Trent Session VI, ch. XII (Waterworth)). It also says that "no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God" (Council of Trent Session VI, ch. IX (Waterworth)). But it adds that no pious person ought to doubt the mercy of God, the merit of Christ and the power of the sacraments (Council of Trent Session VI, ch. IX (Waterworth)). Reformed churches say that a believer can know, by the promises of God and the witness of the Spirit. | **Council of Trent Session VI, ch. XII (Waterworth)** (The Canons and Decrees of the Sacred and Oecumenical Council of Trent, translated by J. Waterworth (London: Dolman, 1848), pp. 30-53, as scanned by Hanover College students in 1995 for the Hanover Historical Texts Project; the Sixth Session only; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: No one, moreover, so long as he is in this mortal life, ought so far to presume as regards the secret mystery of divine predestination, as to determine for certain that he is assuredly in the number of the predestinate; as if it were true, that he that is justified, either cannot sin any more, or, if he do sin, that he ought to promise himself an assured repentance; for **except by special revelation, it cannot be known whom God hath chosen unto Himself**.<br><br>**Council of Trent Session VI, ch. IX (Waterworth)** (The Canons and Decrees of the Sacred and Oecumenical Council of Trent, translated by J. Waterworth (London: Dolman, 1848), pp. 30-53, as scanned by Hanover College students in 1995 for the Hanover Historical Texts Project; the Sixth Session only; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: But, although it is necessary to believe that sins neither are remitted, nor ever were remitted save gratuitously by the mercy of God for Christ's sake; yet is it not to be said, that sins are forgiven, or have been forgiven, to any one who boasts of his confidence and certainty of the remission of his sins, and rests on that alone; seeing that it may exist, yea does in our day exist, amongst heretics and schismatics; and with great vehemence is this vain confidence, and one alien from all godliness, preached up in opposition to the Catholic Church. But neither is this to be asserted,-that they who are truly justified must needs, without any doubting whatever, settle within themselves that they are justified, and that no one is absolved from sins and justified, but he that believes for certain that he is absolved and justified; and that absolution and justification are effected by this faith alone: as though whoso has not this belief, doubts of the promises of God, and of the efficacy of the death and resurrection of Christ. For even as no pious person ought to doubt of the mercy of God, of the merit of Christ, and of the virtue and efficacy of the sacraments, even so each one, when he regards himself, and his own weakness and indisposition, may have fear and apprehension touching his own grace; seeing that **no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God**.<br><br>**Council of Trent Session VI, ch. IX (Waterworth)** (The Canons and Decrees of the Sacred and Oecumenical Council of Trent, translated by J. Waterworth (London: Dolman, 1848), pp. 30-53, as scanned by Hanover College students in 1995 for the Hanover Historical Texts Project; the Sixth Session only; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: But, although it is necessary to believe that sins neither are remitted, nor ever were remitted save gratuitously by the mercy of God for Christ's sake; yet is it not to be said, that sins are forgiven, or have been forgiven, to any one who boasts of his confidence and certainty of the remission of his sins, and rests on that alone; seeing that it may exist, yea does in our day exist, amongst heretics and schismatics; and with great vehemence is this vain confidence, and one alien from all godliness, preached up in opposition to the Catholic Church. But neither is this to be asserted,-that they who are truly justified must needs, without any doubting whatever, settle within themselves that they are justified, and that no one is absolved from sins and justified, but he that believes for certain that he is absolved and justified; and that absolution and justification are effected by this faith alone: as though whoso has not this belief, doubts of the promises of God, and of the efficacy of the death and resurrection of Christ. For even as no pious person ought to doubt of the mercy of God, of the merit of Christ, and of the virtue and efficacy of the sacraments, even so each one, when he regards himself, and his own weakness and indisposition, may have fear and apprehension touching his own grace; seeing that no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God. |

**Option 3. Wrong, error: Careless certainty**

- Text: A believer who is sure of salvation may stop caring how he lives.
- Reading level of the text: grade 5.8. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says of assurance, "so far is it from inclining men to looseness" (WCF 18.3). It says assurance enlarges the heart in peace, joy, love and obedience (WCF 18.3).
- Reading level of the note: grade 6.5. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says of assurance, "so far is it from inclining men to looseness" (WCF 18.3). It says assurance enlarges the heart in peace, joy, love and obedience (WCF 18.3). | **WCF 18.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: This infallible assurance doth not so belong to the essence of faith, but that a true believer may wait long, and conflict with many difficulties before he be partaker of it: yet, being enabled by the Spirit to know the things which are freely given him of God, he may, without extraordinary revelation, in the right use of ordinary means, attain thereunto. And therefore it is the duty of every one to give all diligence to make his calling and election sure; that thereby his heart may be enlarged in peace and joy in the Holy Ghost, in love and thankfulness to God, and in strength and cheerfulness in the duties of obedience, the proper fruits of this assurance: **so far is it from inclining men to looseness**.<br><br>**WCF 18.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This infallible assurance doth not so belong to the essence of faith, but that a true believer may wait long, and conflict with many difficulties before he be partaker of it: yet, being enabled by the Spirit to know the things which are freely given him of God, he may, without extraordinary revelation, in the right use of ordinary means, attain thereunto. And therefore it is the duty of every one to give all diligence to make his calling and election sure; that thereby his heart may be enlarged in peace and joy in the Holy Ghost, in love and thankfulness to God, and in strength and cheerfulness in the duties of obedience, the proper fruits of this assurance: so far is it from inclining men to looseness. |

- Section flags in the notes (information only): none.

## Card 5: A Wayside Question (pool.foreknew)

Voice: plain. Tone: wry. Record id: pool.foreknew.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: What does 'foreknew' mean in Romans 8?
- Quip: Foreknew has two famous readings. One says God saw faith coming. The other says God set his love on his people first.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Reformed churches do not read 'foreknew' as God watching to see who would believe, because the confessions say his choice was not based on foreseen faith. They read it as God setting his love on his people beforehand. Some Christians read it as God knowing ahead who would believe.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Paul says that God also predestined those he foreknew to be conformed to the image of his Son (Romans 8:29 (BSB)). People have read the word in two ways. One reading is that God knew ahead who would believe. The other is that God set his love on his people beforehand.
- Paragraph 2: Other verses use the word for people God had already chosen. Paul writes that God has not pushed away his own people, the ones he foreknew (Romans 11:2 (BSB)). Peter writes to the elect who were chosen (1 Peter 1:1 (BSB)) according to the foreknowledge of God the Father, as the verse shown below says. This card reads these verses beside the confessions, and that reading is its own.
- Paragraph 3: The Westminster Confession says that God "knows whatsoever may or can come to pass upon all supposed conditions" (WCF 3.2). So Reformed churches do not deny that God knows ahead who will believe. They deny that his knowing is the reason for his choice. The Confession says he chose his people in Christ "without any foresight of faith or good works" (WCF 3.5). The Canons of Dort say that election was not founded upon foreseen faith, and that people are chosen to faith (Canons of Dort I.9).
- Bible verse, the whole verse: according to the foreknowledge of God the Father and sanctified by the Spirit for obedience to Jesus Christ and sprinkling by His blood: Grace and peace be yours in abundance.
- Reference line under the verse: 1 Peter 1:2 (BSB)
- Talk it over: Think of someone who loved you before you knew them, like a grandparent. How does that help you hear the word foreknew?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: What does 'foreknew' mean in Romans 8?
- Prompt: Which would Reformed Christians say?
- Option A: God set his love on his people beforehand, and his choice did not wait to see their faith.
- Option B: God foreknew who would believe by his grace, and chose to save those people.
- Option C: It means God does not know what the people he did not choose will do.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): God set his love on his people beforehand, and his choice did not wait to see their faith.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Foreknew has two famous readings. One says God saw faith coming. The other says God set his love on his people first.
- Block B, a wrong answer: God foreknew who would believe by his grace, and chose to save those people.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that God decided "to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). That article does not use the word foreknew, so reading the two together is this card's own step. Reformed churches say that God's choice rests on his grace alone, and not on anything he saw in us.
- Block C, a wrong answer: It means God does not know what the people he did not choose will do.
  - Heading: Limited knowledge
  - Note: The Confession says that God "knows whatsoever may or can come to pass upon all supposed conditions" (WCF 3.2). So the question is not what God knows. It is whether his knowing is the reason for his choice.
- Plain answer, after the blocks: Reformed churches do not read 'foreknew' as God watching to see who would believe, because the confessions say his choice was not based on foreseen faith. They read it as God setting his love on his people beforehand. Some Christians read it as God knowing ahead who would believe.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 2.8. Limit 8.0. Exception: none.
- Plain answer: grade 7.4. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Paul says that God also predestined those he foreknew to be conformed to the image of his Son (Romans 8:29 (BSB)). People have read the word in two ways. One reading is that God knew ahead who would believe. The other is that God set his love on his people beforehand. | **Romans 8:29 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **For those God foreknew, He also predestined to be conformed to the image of His Son, so that He would be the firstborn among many brothers.** |
| Other verses use the word for people God had already chosen. Paul writes that God has not pushed away his own people, the ones he foreknew (Romans 11:2 (BSB)). Peter writes to the elect who were chosen (1 Peter 1:1 (BSB)) according to the foreknowledge of God the Father, as the verse shown below says. This card reads these verses beside the confessions, and that reading is its own. | **Romans 11:2 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: God did not reject His people, whom He foreknew. Do you not know what the Scripture says about Elijah, how he appealed to God against Israel:<br><br>**1 Peter 1:1 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: Peter, an apostle of Jesus Christ, To the elect who are exiles of the Dispersion throughout Pontus, Galatia, Cappadocia, Asia, and Bithynia, chosen |
| The Westminster Confession says that God "knows whatsoever may or can come to pass upon all supposed conditions" (WCF 3.2). So Reformed churches do not deny that God knows ahead who will believe. They deny that his knowing is the reason for his choice. The Confession says he chose his people in Christ "without any foresight of faith or good works" (WCF 3.5). The Canons of Dort say that election was not founded upon foreseen faith, and that people are chosen to faith (Canons of Dort I.9). | **WCF 3.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: Although God **knows whatsoever may or can come to pass upon all supposed conditions**, yet hath he not decreed any thing because he foresaw it as future, or as that which would come to pass upon such conditions.<br><br>**WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, **without any foresight of faith or good works**, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace.<br><br>**Canons of Dort I.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: This election was not founded upon foreseen faith, and the obedience of faith, holiness, or any other good quality or disposition in man, as the prerequisite, cause, or condition on which it depended; but men are chosen to faith and to the obedience of faith, holiness, etc. Therefore election is the fountain of every saving good; from which proceed faith, holiness, and the other gifts of salvation, and finally eternal life itself, as its fruits and effects, according to that of the Apostle. 'He hath chosen us [not because we were, but] that we should be holy and without blame before him in love' (Eph. i. 4). |
| [Bible verse block] according to the foreknowledge of God the Father and sanctified by the Spirit for obedience to Jesus Christ and sprinkling by His blood: Grace and peace be yours in abundance. [reference line: 1 Peter 1:2 (BSB)] | **1 Peter 1:2 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **according to the foreknowledge of God the Father and sanctified by the Spirit for obedience to Jesus Christ and sprinkling by His blood: Grace and peace be yours in abundance.** |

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

- Text: God set his love on his people beforehand, and his choice did not wait to see their faith.
- Reading level of the text: grade 5.9. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: God foreknew who would believe by his grace, and chose to save those people.
- Reading level of the text: grade 5.0. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that God decided "to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). That article does not use the word foreknew, so reading the two together is this card's own step. Reformed churches say that God's choice rests on his grace alone, and not on anything he saw in us.
- Reading level of the note: grade 5.3. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that God decided "to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). That article does not use the word foreknew, so reading the two together is this card's own step. Reformed churches say that God's choice rests on his grace alone, and not on anything he saw in us. | **Remonstrance Art. I** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, **to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus**, and shall persevere in this faith and obedience of faith, through this grace, even to the end; and, on the other hand, to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ, according to the word of the gospel in John iii. 36: 'He that believeth on the Son hath everlasting life: and he that believeth not the Son shall not see life; but the wrath of God abideth on him,' and according to other passages of Scripture also. |

**Option 3. Wrong, error: Limited knowledge**

- Text: It means God does not know what the people he did not choose will do.
- Reading level of the text: grade 2.8. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says that God "knows whatsoever may or can come to pass upon all supposed conditions" (WCF 3.2). So the question is not what God knows. It is whether his knowing is the reason for his choice.
- Reading level of the note: grade 2.3. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says that God "knows whatsoever may or can come to pass upon all supposed conditions" (WCF 3.2). So the question is not what God knows. It is whether his knowing is the reason for his choice. | **WCF 3.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: Although God **knows whatsoever may or can come to pass upon all supposed conditions**, yet hath he not decreed any thing because he foresaw it as future, or as that which would come to pass upon such conditions. |

- Section flags in the notes (information only): none.

## Card 6: A Wayside Question (pool.synod-of-dort)

Voice: plain. Tone: wry. Record id: pool.synod-of-dort.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: What did the Synod of Dort decide, and why?
- Quip: Many articles, one steady theme. God saves, and he gets the credit.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: The Canons of Dort set out what the Reformed churches teach about election, the death of Christ, sin and conversion, and keeping believers to the end. Their reason is that salvation is God's gift from first to last, so the praise is his. They take up the same matters as the five articles of the Remonstrance.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Canons of Dort are the written decisions of the Synod. They move through four matters in order: election, the death of Christ, human sin and conversion, and the keeping of believers to the end. This card says nothing about dates or events around them, and keeps to what the Canons say.
- Paragraph 2: The first head says that God chose people "out of mere grace, according to the sovereign good pleasure of his own will" (Canons of Dort I.7), and that his choice was not founded upon foreseen faith (Canons of Dort I.9).
- Paragraph 3: The second head says that the death of Christ is of infinite worth, and enough to cover the sins of the whole world (Canons of Dort II.3). It adds that God purposed it to save the elect (Canons of Dort II.8). The third and fourth heads, which are printed together, say that without the renewing grace of the Spirit people are neither able nor willing to return to God (Canons of Dort III/IV.3). They add that God does this work in the will itself, so that a person believes for himself (Canons of Dort III/IV.12).
- Paragraph 4: The fifth head says that those who are converted could not last in grace on their own strength. But God "mercifully confirms and powerfully preserves them therein, even to the end" (Canons of Dort V.3).
- Paragraph 5: The five articles of the Remonstrance, an Arminian statement, take up the same matters, so the two documents can be read side by side. This card reads them that way and goes no further.
- Paragraph 6: Paul asks believers to keep the unity of the Spirit, with peace as the bond that holds them together. The verse is shown below. Holding a teaching firmly and holding it in peace can go together, and that reading is this card's own.
- Bible verse, the whole verse: and with diligence to preserve the unity of the Spirit through the bond of peace.
- Reference line under the verse: Ephesians 4:3 (BSB)
- Talk it over: Think of a time your family or team disagreed but stayed together. What helped you keep the peace?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: What did the Synod of Dort decide, and why?
- Prompt: Which would Reformed Christians say?
- Option A: It set out what Reformed churches teach on election, Christ's death, sin and grace, and being kept to the end.
- Option B: It sided with the Remonstrance: God chose those who would believe, and grace can be resisted.
- Option C: It decided that God drags people to Christ against their will, so no one really believes.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): It set out what Reformed churches teach on election, Christ's death, sin and grace, and being kept to the end.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Many articles, one steady theme. God saves, and he gets the credit.
- Block B, a wrong answer: It sided with the Remonstrance: God chose those who would believe, and grace can be resisted.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view, and it is not what the Canons say. The Remonstrance says that God decided to save "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I), and it says of the way grace works that "it is not irresistible" (Remonstrance Art. IV). Reformed churches say that God's choice did not wait on foreseen faith, and that his renewing grace does not fail.
- Block C, a wrong answer: It decided that God drags people to Christ against their will, so no one really believes.
  - Heading: Forced faith
  - Note: The Canons say that once God renews the will, "man is himself rightly said to believe and repent" (Canons of Dort III/IV.12). His grace changes the heart. It does not bypass it.
- Plain answer, after the blocks: The Canons of Dort set out what the Reformed churches teach about election, the death of Christ, sin and conversion, and keeping believers to the end. Their reason is that salvation is God's gift from first to last, so the praise is his. They take up the same matters as the five articles of the Remonstrance.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 2.5. Limit 8.0. Exception: none.
- Plain answer: grade 7.3. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Canons of Dort are the written decisions of the Synod. They move through four matters in order: election, the death of Christ, human sin and conversion, and the keeping of believers to the end. This card says nothing about dates or events around them, and keeps to what the Canons say. | No source: plain wording. |
| The first head says that God chose people "out of mere grace, according to the sovereign good pleasure of his own will" (Canons of Dort I.7), and that his choice was not founded upon foreseen faith (Canons of Dort I.9). | **Canons of Dort I.7** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Election is the unchangeable purpose of God, whereby, before the foundation of the world, he hath, **out of mere grace, according to the sovereign good pleasure of his own will**, chosen, from the whole human race, which had fallen through their own fault, from their primitive state of rectitude, into sin and destruction, a certain number of persons to redemption in Christ, whom he from eternity appointed the Mediator and head of the elect, and the foundation of salvation. This elect number, though by nature neither better nor more deserving than others, but with them involved in one common misery, God hath decreed to give to Christ to be saved by him, and effectually to call and draw them to his communion by his Word and Spirit; to bestow upon them true faith, justification, and sanctification; and having powerfully preserved them in the fellowship of his Son, finally to glorify them for the demonstration of his mercy, and for the praise of the riches of his glorious grace: as it is written, 'According as he hath chosen us in him before the foundation of the world, that we should be holy and without blame before him in love; having predestinated us unto the adoption of children by Jesus Christ to himself, according to the good pleasure of his will, to the praise of the glory of his grace wherein he hath made us accepted in the Beloved' (Eph. i. 4-6). And elsewhere, 'Whom he did predestinate, them he also called; and whom he called, them he also justified; and whom he justified, them he also glorified' (Rom. viii. 30).<br><br>**Canons of Dort I.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: This election was not founded upon foreseen faith, and the obedience of faith, holiness, or any other good quality or disposition in man, as the prerequisite, cause, or condition on which it depended; but men are chosen to faith and to the obedience of faith, holiness, etc. Therefore election is the fountain of every saving good; from which proceed faith, holiness, and the other gifts of salvation, and finally eternal life itself, as its fruits and effects, according to that of the Apostle. 'He hath chosen us [not because we were, but] that we should be holy and without blame before him in love' (Eph. i. 4). |
| The second head says that the death of Christ is of infinite worth, and enough to cover the sins of the whole world (Canons of Dort II.3). It adds that God purposed it to save the elect (Canons of Dort II.8). The third and fourth heads, which are printed together, say that without the renewing grace of the Spirit people are neither able nor willing to return to God (Canons of Dort III/IV.3). They add that God does this work in the will itself, so that a person believes for himself (Canons of Dort III/IV.12). | **Canons of Dort II.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The death of the Son of God is the only and most perfect sacrifice and satisfaction for sin; is of infinite worth and value, abundantly sufficient to expiate the sins of the whole world.<br><br>**Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, all those, and those only, who were from eternity chosen to salvation, and given to him by the Father; that he should confer upon them faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever.<br><br>**Canons of Dort III/IV.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Therefore all men are conceived in sin, and are by nature children of wrath, incapable of any saving good, prone to evil, dead in sin, and in bondage thereto; and, without the regenerating grace of the Holy Spirit, they are neither able nor willing' to return to God, to reform the depravity of their nature, nor to dispose themselves to reformation.<br><br>**Canons of Dort III/IV.12** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: And this is the regeneration so highly celebrated in Scripture and denominated a new creation: a resurrection from the dead; a making alive, which God works in us without our aid. But this is nowise effected merely by the external preaching of the gospel, by moral suasion, or such a mode of operation that, after God has performed his part, it still remains in the power of man to be regenerated or not, to be converted or to continue unconverted; but it is evidently a supernatural work, most powerful, and at the same time most delightful, astonishing, mysterious, and ineffable; not inferior in efficacy to creation or the resurrection from the dead, as the Scripture inspired by the author of this work declares; so that all in whose hearts God works in this marvelous manner are certainly, infallibly, and effectually regenerated, and do actually believe. Whereupon the will thus renewed is not only actuated and influenced by God, but, in consequence of this influence, becomes itself active. Wherefore, also, man is himself rightly said to believe and repent, by virtue of that grace received. |
| The fifth head says that those who are converted could not last in grace on their own strength. But God "mercifully confirms and powerfully preserves them therein, even to the end" (Canons of Dort V.3). | **Canons of Dort V.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: By reason of these remains of indwelling sin, and the temptations of sin and of the world, those who are converted could not persevere in a state of grace if left to their own strength. But God is faithful, who having conferred grace, **mercifully confirms and powerfully preserves them therein, even to the end**. |
| The five articles of the Remonstrance, an Arminian statement, take up the same matters, so the two documents can be read side by side. This card reads them that way and goes no further. | No source: plain wording. |
| Paul asks believers to keep the unity of the Spirit, with peace as the bond that holds them together. The verse is shown below. Holding a teaching firmly and holding it in peace can go together, and that reading is this card's own. | No source: plain wording. |
| [Bible verse block] and with diligence to preserve the unity of the Spirit through the bond of peace. [reference line: Ephesians 4:3 (BSB)] | **Ephesians 4:3 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **and with diligence to preserve the unity of the Spirit through the bond of peace.** |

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

- Text: It set out what Reformed churches teach on election, Christ's death, sin and grace, and being kept to the end.
- Reading level of the text: grade 7.0. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: It sided with the Remonstrance: God chose those who would believe, and grace can be resisted.
- Reading level of the text: grade 6.9. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view, and it is not what the Canons say. The Remonstrance says that God decided to save "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I), and it says of the way grace works that "it is not irresistible" (Remonstrance Art. IV). Reformed churches say that God's choice did not wait on foreseen faith, and that his renewing grace does not fail.
- Reading level of the note: grade 5.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view, and it is not what the Canons say. The Remonstrance says that God decided to save "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I), and it says of the way grace works that "it is not irresistible" (Remonstrance Art. IV). Reformed churches say that God's choice did not wait on foreseen faith, and that his renewing grace does not fail. | **Remonstrance Art. I** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, to save in Christ, for Christ's sake, and through Christ, **those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus**, and shall persevere in this faith and obedience of faith, through this grace, even to the end; and, on the other hand, to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ, according to the word of the gospel in John iii. 36: 'He that believeth on the Son hath everlasting life: and he that believeth not the Son shall not see life; but the wrath of God abideth on him,' and according to other passages of Scripture also.<br><br>**Remonstrance Art. IV** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That this grace of God is the beginning, continuance, and accomplishment of all good, even to this extent, that the regenerate man himself, without prevenient or assisting, awakening, following and cooperative grace, can neither think, will, nor do good, nor withstand any temptations to evil; so that all good deeds or movements, that can be conceived, must be ascribed to the grace of God in Christ. But as respects the mode of the operation of this grace, **it is not irresistible**, inasmuch as it is written concerning many, that they have resisted the Holy Ghost. Acts vii., and elsewhere in many places. |

**Option 3. Wrong, error: Forced faith**

- Text: It decided that God drags people to Christ against their will, so no one really believes.
- Reading level of the text: grade 6.9. Limit 8.0. Exception: none.
- Note, as players read it: The Canons say that once God renews the will, "man is himself rightly said to believe and repent" (Canons of Dort III/IV.12). His grace changes the heart. It does not bypass it.
- Reading level of the note: grade 1.2. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons say that once God renews the will, "man is himself rightly said to believe and repent" (Canons of Dort III/IV.12). His grace changes the heart. It does not bypass it. | **Canons of Dort III/IV.12** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: And this is the regeneration so highly celebrated in Scripture and denominated a new creation: a resurrection from the dead; a making alive, which God works in us without our aid. But this is nowise effected merely by the external preaching of the gospel, by moral suasion, or such a mode of operation that, after God has performed his part, it still remains in the power of man to be regenerated or not, to be converted or to continue unconverted; but it is evidently a supernatural work, most powerful, and at the same time most delightful, astonishing, mysterious, and ineffable; not inferior in efficacy to creation or the resurrection from the dead, as the Scripture inspired by the author of this work declares; so that all in whose hearts God works in this marvelous manner are certainly, infallibly, and effectually regenerated, and do actually believe. Whereupon the will thus renewed is not only actuated and influenced by God, but, in consequence of this influence, becomes itself active. Wherefore, also, **man is himself rightly said to believe and repent**, by virtue of that grace received. |

- Section flags in the notes (information only): none.

## Card 7: A Wayside Question (pool.calvinists-argue)

Voice: plain. Tone: wry. Record id: pool.calvinists-argue.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Why do Calvinists argue about this so much?
- Quip: Calvinists can turn one verse into a three-hour debate. The confessions ask for care, then admit that even councils can be wrong.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Partly because Calvinists like to get things right, and the doctrine has many parts. The Reformed confessions ask for care and peace in handling it. They also admit that church councils can err, which leaves the door open for more debate.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Canons of Dort say that election is to be taught in the church "with reverence, in the spirit of discretion and piety" (Canons of Dort I.14). They name the aims as the glory of God's name and the comfort of his people (Canons of Dort I.14). Winning a debate is not on the list.
- Paragraph 2: The Westminster Confession calls predestination a high mystery, and it says the doctrine is to be handled with special prudence and care (WCF 3.8).
- Paragraph 3: The Confession is also modest about its own kind of document. It says that all synods or councils since the apostles' times "may err, and many have erred" (WCF 31.4). So they are not the rule of faith or practice, but a help in both (WCF 31.4). A confession that admits it can be questioned gives Calvinists plenty to talk about.
- Paragraph 4: Paul says that those who serve the Lord must never be quarrelsome. The verse is shown below. A Calvinist who wins the argument and loses the kindness has missed the point.
- Bible verse, the whole verse: And a servant of the Lord must not be quarrelsome, but must be kind to everyone, able to teach, and forbearing.
- Reference line under the verse: 2 Timothy 2:24 (BSB)
- Talk it over: Think of an argument you had with someone you love. What would have helped you disagree and stay kind?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Why do Calvinists argue about this so much?
- Prompt: Which would Reformed Christians say?
- Option A: Partly because they care about getting it right. The confessions ask for care, and admit that councils can err.
- Option B: They are told to win every argument. The confessions say so.
- Option C: They do not argue. The confessions settled every question.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Partly because they care about getting it right. The confessions ask for care, and admit that councils can err.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Calvinists can turn one verse into a three-hour debate. The confessions ask for care, then admit that even councils can be wrong.
- Block B, a wrong answer: They are told to win every argument. The confessions say so.
  - Heading: Win every debate
  - Note: The Canons ask that the doctrine be taught "with reverence, in the spirit of discretion and piety" (Canons of Dort I.14). The Confession adds that it is to be handled with special prudence and care (WCF 3.8). None of this has stopped Calvinists from arguing, but the documents ask for something better.
- Block C, a wrong answer: They do not argue. The confessions settled every question.
  - Heading: Nothing left to settle
  - Note: The Confession says that all synods or councils since the apostles' times "may err, and many have erred" (WCF 31.4). It says they are to be used as a help, and not made the rule of faith (WCF 31.4).
- Plain answer, after the blocks: Partly because Calvinists like to get things right, and the doctrine has many parts. The Reformed confessions ask for care and peace in handling it. They also admit that church councils can err, which leaves the door open for more debate.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 5.9. Limit 8.0. Exception: none.
- Plain answer: grade 5.9. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Canons of Dort say that election is to be taught in the church "with reverence, in the spirit of discretion and piety" (Canons of Dort I.14). They name the aims as the glory of God's name and the comfort of his people (Canons of Dort I.14). Winning a debate is not on the list. | **Canons of Dort I.14** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: As the doctrine of divine election by the most wise counsel of God was declared by the Prophets, by Christ himself, and by the Apostles, and is clearly revealed in the Scriptures both of the Old and New Testament, so it is still to be published in due time and place in the Church of God, for which it was peculiarly designed, provided it be done **with reverence, in the spirit of discretion and piety**, for the glory of God's most holy name, and for enlivening and comforting his people, without vainly attempting to investigate the secret ways of the Most High.<br><br>**Canons of Dort I.14** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: As the doctrine of divine election by the most wise counsel of God was declared by the Prophets, by Christ himself, and by the Apostles, and is clearly revealed in the Scriptures both of the Old and New Testament, so it is still to be published in due time and place in the Church of God, for which it was peculiarly designed, provided it be done with reverence, in the spirit of discretion and piety, for the glory of God's most holy name, and for enlivening and comforting his people, without vainly attempting to investigate the secret ways of the Most High. |
| The Westminster Confession calls predestination a high mystery, and it says the doctrine is to be handled with special prudence and care (WCF 3.8). | **WCF 3.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The doctrine of this high mystery of predestination is to be handled with special prudence and care, that men attending the will of God revealed in his Word, and yielding obedience thereunto, may, from the certainty of their effectual vocation, be assured of their eternal election. So shall this doctrine afford matter of praise, reverence, and admiration of God; and of humility, diligence, and abundant consolation to all that sincerely obey the gospel. |
| The Confession is also modest about its own kind of document. It says that all synods or councils since the apostles' times "may err, and many have erred" (WCF 31.4). So they are not the rule of faith or practice, but a help in both (WCF 31.4). A confession that admits it can be questioned gives Calvinists plenty to talk about. | **WCF 31.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: [III.] All synods or councils since the apostles' times, whether general or particular, **may err, and many have erred**; therefore they are not to be made the rule of faith or practice, but to be used as a help in both.<br><br>**WCF 31.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: [III.] All synods or councils since the apostles' times, whether general or particular, may err, and many have erred; therefore they are not to be made the rule of faith or practice, but to be used as a help in both. |
| Paul says that those who serve the Lord must never be quarrelsome. The verse is shown below. A Calvinist who wins the argument and loses the kindness has missed the point. | No source: plain wording. |
| [Bible verse block] And a servant of the Lord must not be quarrelsome, but must be kind to everyone, able to teach, and forbearing. [reference line: 2 Timothy 2:24 (BSB)] | **2 Timothy 2:24 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **And a servant of the Lord must not be quarrelsome, but must be kind to everyone, able to teach, and forbearing.** |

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

- Text: Partly because they care about getting it right. The confessions ask for care, and admit that councils can err.
- Reading level of the text: grade 4.9. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Win every debate**

- Text: They are told to win every argument. The confessions say so.
- Reading level of the text: grade 4.8. Limit 8.0. Exception: none.
- Note, as players read it: The Canons ask that the doctrine be taught "with reverence, in the spirit of discretion and piety" (Canons of Dort I.14). The Confession adds that it is to be handled with special prudence and care (WCF 3.8). None of this has stopped Calvinists from arguing, but the documents ask for something better.
- Reading level of the note: grade 5.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons ask that the doctrine be taught "with reverence, in the spirit of discretion and piety" (Canons of Dort I.14). The Confession adds that it is to be handled with special prudence and care (WCF 3.8). None of this has stopped Calvinists from arguing, but the documents ask for something better. | **Canons of Dort I.14** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: As the doctrine of divine election by the most wise counsel of God was declared by the Prophets, by Christ himself, and by the Apostles, and is clearly revealed in the Scriptures both of the Old and New Testament, so it is still to be published in due time and place in the Church of God, for which it was peculiarly designed, provided it be done **with reverence, in the spirit of discretion and piety**, for the glory of God's most holy name, and for enlivening and comforting his people, without vainly attempting to investigate the secret ways of the Most High.<br><br>**WCF 3.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The doctrine of this high mystery of predestination is to be handled with special prudence and care, that men attending the will of God revealed in his Word, and yielding obedience thereunto, may, from the certainty of their effectual vocation, be assured of their eternal election. So shall this doctrine afford matter of praise, reverence, and admiration of God; and of humility, diligence, and abundant consolation to all that sincerely obey the gospel. |

**Option 3. Wrong, error: Nothing left to settle**

- Text: They do not argue. The confessions settled every question.
- Reading level of the text: grade 5.8. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says that all synods or councils since the apostles' times "may err, and many have erred" (WCF 31.4). It says they are to be used as a help, and not made the rule of faith (WCF 31.4).
- Reading level of the note: grade 3.9. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says that all synods or councils since the apostles' times "may err, and many have erred" (WCF 31.4). It says they are to be used as a help, and not made the rule of faith (WCF 31.4). | **WCF 31.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: [III.] All synods or councils since the apostles' times, whether general or particular, **may err, and many have erred**; therefore they are not to be made the rule of faith or practice, but to be used as a help in both.<br><br>**WCF 31.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: [III.] All synods or councils since the apostles' times, whether general or particular, may err, and many have erred; therefore they are not to be made the rule of faith or practice, but to be used as a help in both. |

- Section flags in the notes (information only): none.

## Card 8: A Wayside Question (pool.common-grace)

Voice: plain. Tone: wry. Record id: pool.common-grace.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If God saves only his chosen, why is he kind to everyone?
- Quip: The rain does not check the church roll first. God sends sun and rain on everyone, saved or not.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Because his kindness is wider than his saving grace. Jesus says the Father sends sun and rain on the evil and the good, and the Canons say some regard for goodness remains in fallen people. Reformed Christians call this common grace.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: In the verse shown below, Jesus says that the Father lets his sun rise on the evil and the good, and sends rain on the righteous and the unrighteous. The kindness reaches people whether or not they love him.
- Paragraph 2: Paul tells a crowd that God has never left people without signs of his goodness, because he gives rain from heaven and fruitful seasons (Acts 14:17 (BSB)). A psalm says that the LORD is good to everyone, and his kindness reaches everything he has made (Psalm 145:9 (BSB)).
- Paragraph 3: The Canons of Dort say that since the fall people still show "some regard for virtue, good order in society" (Canons of Dort III/IV.4). They add that this light cannot bring anyone to a saving knowledge of God, and that people pollute it in various ways (Canons of Dort III/IV.4). That is why Reformed Christians keep this kindness apart from saving grace.
- Paragraph 4: The Westminster Confession says that the works of people who do not believe may be "of good use both to themselves and others" (WCF 16.7), even though they do not come from a heart made pure by faith (WCF 16.7).
- Paragraph 5: So God's kindness to everyone is real, and it is not the same as saving people. It is a reason for thanks, and for kindness in return.
- Bible verse, the whole verse: that you may be sons of your Father in heaven. He causes His sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous.
- Reference line under the verse: Matthew 5:45 (BSB)
- Talk it over: Think of a good thing you got today that you did not earn, like sun or a meal. Who gave it?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If God saves only his chosen, why is he kind to everyone?
- Prompt: Which would Reformed Christians say?
- Option A: His kindness reaches everyone, because his goodness is wider than the people he saves. That is called common grace.
- Option B: His kindness to everyone shows that he will save everyone in the end.
- Option C: It is not real kindness. God only seems kind to the people he has not chosen.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): His kindness reaches everyone, because his goodness is wider than the people he saves. That is called common grace.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: The rain does not check the church roll first. God sends sun and rain on everyone, saved or not.
- Block B, a wrong answer: His kindness to everyone shows that he will save everyone in the end.
  - Heading: Kind means saved
  - Note: Kindness to all is not the same as saving grace. The Canons say that the light which remains in people is not "sufficient to bring him to a saving knowledge of God" (Canons of Dort III/IV.4).
- Block C, a wrong answer: It is not real kindness. God only seems kind to the people he has not chosen.
  - Heading: No real kindness
  - Note: Scripture says that the sun rises on the evil and the good (Matthew 5:45 (BSB)), and that the LORD is good to all (Psalm 145:9 (BSB)). The Confession says the deeds of people who do not believe may be "of good use both to themselves and others" (WCF 16.7).
- Plain answer, after the blocks: Because his kindness is wider than his saving grace. Jesus says the Father sends sun and rain on the evil and the good, and the Canons say some regard for goodness remains in fallen people. Reformed Christians call this common grace.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 1.2. Limit 8.0. Exception: none.
- Plain answer: grade 6.1. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| In the verse shown below, Jesus says that the Father lets his sun rise on the evil and the good, and sends rain on the righteous and the unrighteous. The kindness reaches people whether or not they love him. | No source: plain wording. |
| Paul tells a crowd that God has never left people without signs of his goodness, because he gives rain from heaven and fruitful seasons (Acts 14:17 (BSB)). A psalm says that the LORD is good to everyone, and his kindness reaches everything he has made (Psalm 145:9 (BSB)). | **Acts 14:17 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: Yet He has not left Himself without testimony to His goodness: He gives you rain from heaven and fruitful seasons, filling your hearts with food and gladness."<br><br>**Psalm 145:9 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: The LORD is good to all; His compassion rests on all He has made. |
| The Canons of Dort say that since the fall people still show "some regard for virtue, good order in society" (Canons of Dort III/IV.4). They add that this light cannot bring anyone to a saving knowledge of God, and that people pollute it in various ways (Canons of Dort III/IV.4). That is why Reformed Christians keep this kindness apart from saving grace. | **Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: There remain, however, in man since the fall, the glimmerings of natural light, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers **some regard for virtue, good order in society**, and for maintaining an orderly external deportment. But so far is this light of nature from being sufficient to bring him to a saving knowledge of God, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God.<br><br>**Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: There remain, however, in man since the fall, the glimmerings of natural light, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers some regard for virtue, good order in society, and for maintaining an orderly external deportment. But so far is this light of nature from being sufficient to bring him to a saving knowledge of God, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God. |
| The Westminster Confession says that the works of people who do not believe may be "of good use both to themselves and others" (WCF 16.7), even though they do not come from a heart made pure by faith (WCF 16.7). | **WCF 16.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: Works done by unregenerate men, although for the matter of them they may be things which God commands, and **of good use both to themselves and others**; yet because they proceed not from a heart purified by faith, nor are done in a right manner, according to the Word, nor to a right end, the glory of God; they are therefore sinful, and can not please God, or make a man meet to receive grace from God. And yet their neglect of them is more sinful and displeasing unto God.<br><br>**WCF 16.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: Works done by unregenerate men, although for the matter of them they may be things which God commands, and of good use both to themselves and others; yet because they proceed not from a heart purified by faith, nor are done in a right manner, according to the Word, nor to a right end, the glory of God; they are therefore sinful, and can not please God, or make a man meet to receive grace from God. And yet their neglect of them is more sinful and displeasing unto God. |
| So God's kindness to everyone is real, and it is not the same as saving people. It is a reason for thanks, and for kindness in return. | No source: plain wording. |
| [Bible verse block] that you may be sons of your Father in heaven. He causes His sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous. [reference line: Matthew 5:45 (BSB)] | **Matthew 5:45 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **that you may be sons of your Father in heaven. He causes His sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous.** |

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

- Text: His kindness reaches everyone, because his goodness is wider than the people he saves. That is called common grace.
- Reading level of the text: grade 5.5. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Kind means saved**

- Text: His kindness to everyone shows that he will save everyone in the end.
- Reading level of the text: grade 5.8. Limit 8.0. Exception: none.
- Note, as players read it: Kindness to all is not the same as saving grace. The Canons say that the light which remains in people is not "sufficient to bring him to a saving knowledge of God" (Canons of Dort III/IV.4).
- Reading level of the note: grade 3.2. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Kindness to all is not the same as saving grace. The Canons say that the light which remains in people is not "sufficient to bring him to a saving knowledge of God" (Canons of Dort III/IV.4). | **Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: There remain, however, in man since the fall, the glimmerings of natural light, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers some regard for virtue, good order in society, and for maintaining an orderly external deportment. But so far is this light of nature from being **sufficient to bring him to a saving knowledge of God**, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God. |

**Option 3. Wrong, error: No real kindness**

- Text: It is not real kindness. God only seems kind to the people he has not chosen.
- Reading level of the text: grade 2.3. Limit 8.0. Exception: none.
- Note, as players read it: Scripture says that the sun rises on the evil and the good (Matthew 5:45 (BSB)), and that the LORD is good to all (Psalm 145:9 (BSB)). The Confession says the deeds of people who do not believe may be "of good use both to themselves and others" (WCF 16.7).
- Reading level of the note: grade 5.1. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Scripture says that the sun rises on the evil and the good (Matthew 5:45 (BSB)), and that the LORD is good to all (Psalm 145:9 (BSB)). The Confession says the deeds of people who do not believe may be "of good use both to themselves and others" (WCF 16.7). | **Matthew 5:45 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **that you may be sons of your Father in heaven. He causes His sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous.**<br><br>**Psalm 145:9 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: The LORD is good to all; His compassion rests on all He has made.<br><br>**WCF 16.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: Works done by unregenerate men, although for the matter of them they may be things which God commands, and **of good use both to themselves and others**; yet because they proceed not from a heart purified by faith, nor are done in a right manner, according to the Word, nor to a right end, the glory of God; they are therefore sinful, and can not please God, or make a man meet to receive grace from God. And yet their neglect of them is more sinful and displeasing unto God. |

- Section flags in the notes (information only): none.

## Card 9: A Wayside Question (pool.angels)

Voice: plain. Tone: wry. Record id: pool.angels.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Are angels predestined too?
- Quip: Even the angels are in the plan. Paul calls some of them elect, so the word is not only for people.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Yes, in a way. The Westminster Confession says that some angels, like some people, are predestinated to everlasting life, and Paul speaks of elect angels. This card keeps to those two texts and goes no further.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says that by the decree of God, "some men and angels are predestinated unto everlasting life" (WCF 3.3). The same section speaks of the others as foreordained to everlasting death, and this card does not go into that here.
- Paragraph 2: The next section says that these angels and men are particularly and unchangeably designed, and that their number is certain and fixed (WCF 3.4).
- Paragraph 3: In the verse shown below, Paul charges Timothy before God, Christ Jesus and the elect angels. Here the word elect is used of angels. Setting the Confession beside this verse is this card's own reading.
- Bible verse, the whole verse: I solemnly charge you before God and Christ Jesus and the elect angels to maintain these principles without bias, and to do nothing out of partiality.
- Reference line under the verse: 1 Timothy 5:21 (BSB)
- Talk it over: Angels are part of what the Bible calls unseen. What helps you trust what you cannot see?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Are angels predestined too?
- Prompt: Which would Reformed Christians say?
- Option A: Yes, in a way. The Confession says some angels are predestinated to everlasting life, and Paul speaks of elect angels.
- Option B: No. Predestination is only about people, and angels have nothing to do with it.
- Option C: Yes, and the number of chosen angels grows or shrinks as time goes on.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Yes, in a way. The Confession says some angels are predestinated to everlasting life, and Paul speaks of elect angels.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Even the angels are in the plan. Paul calls some of them elect, so the word is not only for people.
- Block B, a wrong answer: No. Predestination is only about people, and angels have nothing to do with it.
  - Heading: Only people
  - Note: The Confession says that "some men and angels are predestinated unto everlasting life" (WCF 3.3). Paul also speaks of the elect angels (1 Timothy 5:21 (BSB)).
- Block C, a wrong answer: Yes, and the number of chosen angels grows or shrinks as time goes on.
  - Heading: A changing number
  - Note: The Confession says that the number of the chosen is "so certain and definite that it can not be either increased or diminished" (WCF 3.4).
- Plain answer, after the blocks: Yes, in a way. The Westminster Confession says that some angels, like some people, are predestinated to everlasting life, and Paul speaks of elect angels. This card keeps to those two texts and goes no further.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.1. Limit 8.0. Exception: none.
- Plain answer: grade 6.1. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says that by the decree of God, "some men and angels are predestinated unto everlasting life" (WCF 3.3). The same section speaks of the others as foreordained to everlasting death, and this card does not go into that here. | **WCF 3.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: By the decree of God, for the manifestation of his glory, **some men and angels are predestinated unto everlasting life**, and others foreordained to everlasting death. |
| The next section says that these angels and men are particularly and unchangeably designed, and that their number is certain and fixed (WCF 3.4). | **WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: These angels and men, thus predestinated and foreordained, are particularly and unchangeably designed; and their number is so certain and definite that it can not be either increased or diminished. |
| In the verse shown below, Paul charges Timothy before God, Christ Jesus and the elect angels. Here the word elect is used of angels. Setting the Confession beside this verse is this card's own reading. | No source: plain wording. |
| [Bible verse block] I solemnly charge you before God and Christ Jesus and the elect angels to maintain these principles without bias, and to do nothing out of partiality. [reference line: 1 Timothy 5:21 (BSB)] | **1 Timothy 5:21 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **I solemnly charge you before God and Christ Jesus and the elect angels to maintain these principles without bias, and to do nothing out of partiality.** |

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

- Text: Yes, in a way. The Confession says some angels are predestinated to everlasting life, and Paul speaks of elect angels.
- Reading level of the text: grade 7.2. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Only people**

- Text: No. Predestination is only about people, and angels have nothing to do with it.
- Reading level of the text: grade 6.5. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says that "some men and angels are predestinated unto everlasting life" (WCF 3.3). Paul also speaks of the elect angels (1 Timothy 5:21 (BSB)).
- Reading level of the note: grade 3.7. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says that "some men and angels are predestinated unto everlasting life" (WCF 3.3). Paul also speaks of the elect angels (1 Timothy 5:21 (BSB)). | **WCF 3.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: By the decree of God, for the manifestation of his glory, **some men and angels are predestinated unto everlasting life**, and others foreordained to everlasting death.<br><br>**1 Timothy 5:21 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **I solemnly charge you before God and Christ Jesus and the elect angels to maintain these principles without bias, and to do nothing out of partiality.** |

**Option 3. Wrong, error: A changing number**

- Text: Yes, and the number of chosen angels grows or shrinks as time goes on.
- Reading level of the text: grade 4.2. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says that the number of the chosen is "so certain and definite that it can not be either increased or diminished" (WCF 3.4).
- Reading level of the note: grade 4.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says that the number of the chosen is "so certain and definite that it can not be either increased or diminished" (WCF 3.4). | **WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: These angels and men, thus predestinated and foreordained, are particularly and unchangeably designed; and their number is **so certain and definite that it can not be either increased or diminished**. |

- Section flags in the notes (information only): none.

## Questions

Q1. Any wording change on a card or its options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.

Q2. Is each Catholic, Lutheran and Arminian position stated fairly, in its own words, judged against the section printed beside it? There are 6 tradition options: catholic on catholics-predestination and trent-assurance; lutheran on lutherans; arminian on arminians and foreknew and synod-of-dort. Each other tradition appears only in its own option note, from its own source (the Formula of Concord Epitome, Trent Session VI in Waterworth's English, the Remonstrance of 1610), and the Catechism of the Catholic Church is cited by paragraph and never quoted. The last sentence of a tradition note says what Reformed churches say; it is the card's own gloss and cites no Reformed source, because a tradition note may cite only that tradition's sources and Scripture. Read each as a member of that tradition would. Keep them, or say what to change?

Q3. Is the ribbing good-natured and at the level of culture, with the self-satire aimed at Calvinists and never at another tradition? The quips are: "Same grace, same Savior, and a long list of footnotes about election." (lutherans) "An argument inside the family. Both sides say we are saved by grace through Christ." (arminians) "Catholics use the word too. What they mean by it is best heard from the Council of Trent, not from this card." (catholics-predestination) "Trent says do not presume. The Confession says a believer can know. Same Bible, two very different assurance policies." (trent-assurance) "Foreknew has two famous readings. One says God saw faith coming. The other says God set his love on his people first." (foreknew) "Many articles, one steady theme. God saves, and he gets the credit." (synod-of-dort) "Calvinists can turn one verse into a three-hour debate. The confessions ask for care, then admit that even councils can be wrong." (calvinists-argue) "The rain does not check the church roll first. God sends sun and rain on everyone, saved or not." (common-grace) "Even the angels are in the plan. Paul calls some of them elect, so the word is not only for people." (angels) The card on why Calvinists argue is the lightest, and the card on angels is short and light. Keep them, or say which to change?

Q4. Research marked the Lutheran and Arminian rows unverified (the drafts P18 and P19). They now rest only on the Formula of Concord and Remonstrance text printed on this sheet: the Lutheran option on Epitome XI.3 and XI.4, the Arminian options on Remonstrance Art. I, III and IV. Keep both rows, or drop one?

Q5. The calls listed here were made inside a card and are yours to overrule. (a) Row 34 uses Ephesians 1:5 as its verse block in place of the planned Romans 8:30, which another card already uses. (b) Row 36 asks What does 'foreknew' mean in Romans 8?, because a question line may not hold a verse reference or double quotes. (c) Row 38 cites the Westminster Confession 31.4 for "may err, and many have erred", not 31.3 as the line-up planned: in the pinned 1647 text of Schaff that sentence is section 4. (d) Row 37 makes no claim about dates, places or events; it says only that the Canons and the Remonstrance take up the same matters, which the printed texts show. (e) Row 39 uses the name common grace without a citation, because no section quoted on the card uses the phrase, and it makes no claim about who first used it. (f) Row 40 quotes the first part of WCF 3.3 and tells the reader that the same section speaks of the others; the pairing of 1 Timothy 5:21 with the Confession is the card's own reading. (g) The Catholic note on row 34 paraphrases Catechism 1037 as "God predestines no one to be lost"; compare it with the vatican.va page. (h) Several own readings are marked on the cards, for example that Arminians are Christians (row 33), that the Remonstrance article does not use the word foreknew (row 36) and that the Reformed reading of foreknew is the card's own. Keep every call, or say which to change?

Defaults if you reply `approve`: no wording change on any card or option (Q1); yes, each Catholic, Lutheran and Arminian position is stated fairly in its own words (Q2); yes, the ribbing is good-natured and the self-satire is aimed at Calvinists (Q3); keep the Lutheran and Arminian rows (Q4); keep every call listed (Q5).

## Preview locally

**Card 1 (pool.lutherans)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 2 (pool.arminians)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 3 (pool.catholics-predestination)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 4 (pool.trent-assurance)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 5 (pool.foreknew)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 6 (pool.synod-of-dort)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 7 (pool.calvinists-argue)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 8 (pool.common-grace)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 9 (pool.angels)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

To see the pick and reveal views printed above, switch "Quiz mode" On on the setup screen before you tap "Submit to Providence". The pool card then opens in the pick view.

<!-- signoff:generated:end -->

## Your reply

Date: 2026-10-22. Given at the blocking-human checkpoint of plan 05-26 (Task 1), typed directly by the user in the orchestrator session after being shown the whole traditions sheet (all nine cards), the verify output, the judgment calls flagged below, and Q1 to Q5 with their defaults.

> Approve

### Answers to Q1 to Q5

The reply is the single word "Approve", so the defaults printed on the sheet stand.

| Question | Answer |
|---|---|
| Q1. Wording changes on any card or option | None |
| Q2. Each Catholic, Lutheran and Arminian position stated fairly | Yes, each tradition is stated fairly, in its own words |
| Q3. Ribbing good-natured, self-satire aimed at Calvinists | Yes |
| Q4. Lutheran and Arminian rows | Keep both rows |
| Q5. The calls made inside a card | Keep every call listed |

### Items the orchestrator flagged before approval

The user approved all of these as written; none was changed.

- Card 3 (pool.catholics-predestination), option 2: the awkward wording of the Catholic option text. A clearer wording was suggested to the user, who did not take it.
- Card 3, option 2 note: the paraphrase of Catechism of the Catholic Church 1037 ("God predestines no one to be lost"), which rests on the vatican.va page and not on stored text.
- Card 2 (pool.arminians): the reading "Yes, they are Christians", which the card marks as its own reading of WCF 25.2.
- Cards 1 to 6 (every card with a tradition option): true tradition views are shown as wrong options ("Not the Reformed answer"), each ending in a Reformed closing gloss that cites no source.
- Card 4 (pool.trent-assurance): the pun "assurance policies" in the quip.
- Card 9 (pool.angels): the partial quotation of WCF 3.3, with the second clause of the section not quoted.
- Cards 1 and 2: the Lutheran and Arminian rows rest only on the Formula of Concord and Remonstrance text printed on the sheet.

### Applied edits

None. No source file was changed for this sign-off.

### Exceptions

None. No readability or tone exception was requested or recorded.

Status: approved
