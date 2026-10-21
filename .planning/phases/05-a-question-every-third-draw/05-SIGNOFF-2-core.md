# Phase 5 Sign-Off 2: the core set (why pray, why evangelize, how can I know I am chosen)

<!-- signoff:generated:start -->
Sheet 2: A Wayside Question (pool.pray-for-others), A Wayside Question (pool.share-the-gospel), A Wayside Question (pool.know-chosen). Printed by `node scripts/signoff.mjs p5-core` from `src/content/questions.js`, `src/content/copy.js` and the pinned extracts under `sources/`. Nothing has been pushed (D-01): the release comes once the whole phase is signed off and verified, and it needs your separate go-ahead.

## What you are approving

For each card below:

1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).
2. The three quiz options: the right answer, and for each wrong option its label (or the tradition that owns it) and its note. Each note is printed as players read it, beside the full text of every section it cites or quotes.
3. That each paraphrase says what the section it cites says, for the card and for every option note. Nobody else has checked the meaning, and a model reading it would not count (D-09).
4. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.
5. The reading scores. They come from a counter known to undercount syllables (review WR-04), so a score near 8.0 may be a little higher than printed.
6. Your answers to the four questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.

The sheet is regenerated from the shipped data. `node scripts/signoff.mjs p5-core --check` fails if this text no longer matches it, and npm test runs the same check for every committed sheet.

## How to answer

Reply in chat with one of:

- `approve`: the card ships as written and the defaults stand: no wording change on the three cards or their options (Q1); yes, each card reads as a different question from its fixed counterpart (Q2); yes, the wrong-option labels and notes are fair (Q3); keep the warm card as written (Q4).
- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.

Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.

## Card 1: A Wayside Question (pool.pray-for-others)

Voice: plain. Tone: wry. Record id: pool.pray-for-others.

Fixed counterpart: Sea of Providence (space 103): If God has already decided everything, why pray?

- Its quip: Yes, God knew you were going to ask. That is why he told you to.
- Its plain answer: God plans how things happen as well as what happens. Prayer is one of the ways he works, and he tells us to pray. Praying also teaches us to trust him.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If someone's salvation is already settled, why pray for them?
- Quip: God already knows Aunt Carol's name. He still wants you to say it.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Because God tells us to pray for all sorts of people, and he works through our prayers. Paul prayed for the salvation of his own people. So praying for someone does not argue with God's plan; it is one of the ways we take part in it.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says that prayer is part of the worship God asks of every person. It is made in the name of the Son, by the help of his Spirit, and according to his will (WCF 21.3).
- Paragraph 2: The Confession then says who prayer is for. It is to be made "for all sorts of men living, or that shall live hereafter" (WCF 21.4). It names only two exceptions: the dead, and those who are known to have sinned the sin unto death.
- Paragraph 3: Paul prayed for people in just this way. He told the Romans that his heart's desire and prayer to God for his own people, the Israelites, was for their salvation (Romans 10:1 (BSB)). The verse is shown below.
- Paragraph 4: The Heidelberg Catechism asks why prayer is necessary for Christians. It answers that prayer is "the chief part of the thankfulness which God requires of us" (Heidelberg Catechism Q116), and that God gives his grace and Holy Spirit only to those who earnestly and constantly ask him for them and thank him for them.
- Bible verse, the whole verse: Brothers, my heart's desire and prayer to God for the Israelites is for their salvation.
- Reference line under the verse: Romans 10:1 (BSB)
- Talk it over: Who is someone you could pray for this week? What would you ask God for them?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. The options below are in the order the game shows at the landing in "Preview locally" (deck 22223G, 2 pilgrims, draw 2). The game shuffles the order from the seed, so another game shows another order and the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If someone's salvation is already settled, why pray for them?
- Prompt: Which would Reformed Christians say?
- Option A: Because your prayers decide whether they are saved.
- Option B: It is pointless. If they are chosen they will be saved anyway, and if not, prayer cannot help.
- Option C: Because God tells us to pray for all sorts of people, and he works through our prayers.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, a wrong answer: Because your prayers decide whether they are saved.
  - Heading: Prayer as lever
  - Note: The Confession says prayer is made according to God's will, so we ask and he decides (WCF 21.3). Our prayers do not overrule his plan.
- Block B, a wrong answer: It is pointless. If they are chosen they will be saved anyway, and if not, prayer cannot help.
  - Heading: Why bother
  - Note: The plan is no reason to stop praying. The Confession says prayer is required of all people (WCF 21.3), and that it is to be made for all sorts of people who are living (WCF 21.4).
- Block C, the right answer (gold border, check mark): Because God tells us to pray for all sorts of people, and he works through our prayers.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: God already knows Aunt Carol's name. He still wants you to say it.
- Plain answer, after the blocks: Because God tells us to pray for all sorts of people, and he works through our prayers. Paul prayed for the salvation of his own people. So praying for someone does not argue with God's plan; it is one of the ways we take part in it.
- Footer note above Continue, for this landing: Continue, and your pilgrim moves ahead 2 spaces, to space 7.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 1.5. Limit 8.0. Exception: none.
- Plain answer: grade 4.3. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says that prayer is part of the worship God asks of every person. It is made in the name of the Son, by the help of his Spirit, and according to his will (WCF 21.3). | **WCF 21.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Prayer with thanksgiving, being one special part of religious worship, is by God required of all men; and that it may be accepted, it is to be made in the name of the Son, by the help of his Spirit, according to his will, with understanding, reverence, humility, fervency, faith, love, and perseverance; and, if vocal, in a known tongue. |
| The Confession then says who prayer is for. It is to be made "for all sorts of men living, or that shall live hereafter" (WCF 21.4). It names only two exceptions: the dead, and those who are known to have sinned the sin unto death. | **WCF 21.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: Prayer is to be made for things lawful, and **for all sorts of men living, or that shall live hereafter**; but not for the dead, nor for those of whom it may be known that they have sinned the sin unto death. |
| Paul prayed for people in just this way. He told the Romans that his heart's desire and prayer to God for his own people, the Israelites, was for their salvation (Romans 10:1 (BSB)). The verse is shown below. | **Romans 10:1 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: **Brothers, my heart's desire and prayer to God for the Israelites is for their salvation.** |
| The Heidelberg Catechism asks why prayer is necessary for Christians. It answers that prayer is "the chief part of the thankfulness which God requires of us" (Heidelberg Catechism Q116), and that God gives his grace and Holy Spirit only to those who earnestly and constantly ask him for them and thank him for them. | **Heidelberg Catechism Q116** (German text of 1563 with the parallel English text, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: Question: Why is prayer necessary for Christians? Answer: Because it is **the chief part of the thankfulness which God requires of us**, and because God will give his grace and Holy Spirit only to such as earnestly and without ceasing beg them from him and render thanks unto him for them. |
| [Bible verse block] Brothers, my heart's desire and prayer to God for the Israelites is for their salvation. [reference line: Romans 10:1 (BSB)] | **Romans 10:1 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: **Brothers, my heart's desire and prayer to God for the Israelites is for their salvation.** |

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

- Text: Because God tells us to pray for all sorts of people, and he works through our prayers.
- Reading level of the text: grade 4.2. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Why bother**

- Text: It is pointless. If they are chosen they will be saved anyway, and if not, prayer cannot help.
- Reading level of the text: grade 3.0. Limit 8.0. Exception: none.
- Note, as players read it: The plan is no reason to stop praying. The Confession says prayer is required of all people (WCF 21.3), and that it is to be made for all sorts of people who are living (WCF 21.4).
- Reading level of the note: grade 5.4. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The plan is no reason to stop praying. The Confession says prayer is required of all people (WCF 21.3), and that it is to be made for all sorts of people who are living (WCF 21.4). | **WCF 21.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Prayer with thanksgiving, being one special part of religious worship, is by God required of all men; and that it may be accepted, it is to be made in the name of the Son, by the help of his Spirit, according to his will, with understanding, reverence, humility, fervency, faith, love, and perseverance; and, if vocal, in a known tongue.<br><br>**WCF 21.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Prayer is to be made for things lawful, and for all sorts of men living, or that shall live hereafter; but not for the dead, nor for those of whom it may be known that they have sinned the sin unto death. |

**Option 3. Wrong, error: Prayer as lever**

- Text: Because your prayers decide whether they are saved.
- Reading level of the text: grade 3.8. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says prayer is made according to God's will, so we ask and he decides (WCF 21.3). Our prayers do not overrule his plan.
- Reading level of the note: grade 4.3. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says prayer is made according to God's will, so we ask and he decides (WCF 21.3). Our prayers do not overrule his plan. | **WCF 21.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Prayer with thanksgiving, being one special part of religious worship, is by God required of all men; and that it may be accepted, it is to be made in the name of the Son, by the help of his Spirit, according to his will, with understanding, reverence, humility, fervency, faith, love, and perseverance; and, if vocal, in a known tongue. |

- Section flags in the notes (information only): none.

## Card 2: A Wayside Question (pool.share-the-gospel)

Voice: plain. Tone: wry. Record id: pool.share-the-gospel.

Fixed counterpart: John Knox (space 24): If God has already chosen who is saved, why bother telling anyone?

- Its quip: Knox climbs the pulpit stairs anyway. God planned the sermon too, so nobody may say it ran long.
- Its plain answer: God chooses the way people are saved as well as who is saved. He brings people to faith through the good news, and he sends messengers to tell it. So telling someone is not wasted breath; it is one of the ways God saves.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Should I share the gospel with someone who seems hopeless?
- Quip: Nobody asked you to check the guest list. You were asked to hand out the invitations.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Yes. The promise of the gospel and the call to repent and believe go to everyone, and God is the one who makes people willing to believe. So nobody is too hopeless to be told.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says that after the fall God made a second covenant, called the covenant of grace. In it he "freely offered unto sinners life and salvation by Jesus Christ" (WCF 7.3), and he asks them to have faith in him so that they may be saved.
- Paragraph 2: The Confession also says who makes the difference. God promises to give his Holy Spirit to all those who are ordained to life, to make them willing and able to believe (WCF 7.3). The offer goes to sinners, and the willingness is his gift.
- Paragraph 3: The Canons of Dort say that the promise of the gospel is that everyone who believes in Christ crucified will have everlasting life. This promise, together with the command to repent and believe, "ought to be declared and published to all nations" (Canons of Dort II.5). It goes to all persons without distinction, wherever God in his good pleasure sends the gospel.
- Paragraph 4: Someone once asked Paul and Silas what he must do to be saved (Acts 16:30 (BSB)). Their reply is shown below. It is a call to believe in the Lord Jesus, and it comes with a promise.
- Bible verse, the whole verse: They replied, "Believe in the Lord Jesus and you will be saved, you and your household."
- Reference line under the verse: Acts 16:31 (BSB)
- Talk it over: Who is someone you think would never listen? What is one kind way you could share good news with them anyway?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. The options below are in the order the game shows at the landing in "Preview locally" (deck 22226R, 2 pilgrims, draw 2). The game shuffles the order from the seed, so another game shows another order and the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Should I share the gospel with someone who seems hopeless?
- Prompt: Which would Reformed Christians say?
- Option A: No. If they seem hopeless, God has probably not chosen them.
- Option B: Yes. The good news is for everyone, and God is the one who makes people willing to believe.
- Option C: Yes, and it is up to you to talk them into believing.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, a wrong answer: No. If they seem hopeless, God has probably not chosen them.
  - Heading: Write them off
  - Note: The Canons say the promise and the call to repent and believe go to all persons without distinction (Canons of Dort II.5). So no one is skipped for seeming unlikely.
- Block B, the right answer (gold border, check mark): Yes. The good news is for everyone, and God is the one who makes people willing to believe.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Nobody asked you to check the guest list. You were asked to hand out the invitations.
- Block C, a wrong answer: Yes, and it is up to you to talk them into believing.
  - Heading: Up to you
  - Note: The Confession says God promises to give his Holy Spirit to make his people willing and able to believe (WCF 7.3). Telling the good news is our part, and making people willing is his.
- Plain answer, after the blocks: Yes. The promise of the gospel and the call to repent and believe go to everyone, and God is the one who makes people willing to believe. So nobody is too hopeless to be told.
- Footer note above Continue, for this landing: Continue, and your pilgrim moves ahead 2 spaces, to space 13.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.0. Limit 8.0. Exception: none.
- Plain answer: grade 5.1. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says that after the fall God made a second covenant, called the covenant of grace. In it he "freely offered unto sinners life and salvation by Jesus Christ" (WCF 7.3), and he asks them to have faith in him so that they may be saved. | **WCF 7.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: Man by his fall having made himself incapable of life by that covenant, the Lord was pleased to make a second, commonly called the covenant of grace: wherein he **freely offered unto sinners life and salvation by Jesus Christ**, requiring of them faith in him that they may be saved, and promising to give unto all those that are ordained unto life his Holy Spirit, to make them willing and able to believe. |
| The Confession also says who makes the difference. God promises to give his Holy Spirit to all those who are ordained to life, to make them willing and able to believe (WCF 7.3). The offer goes to sinners, and the willingness is his gift. | **WCF 7.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Man by his fall having made himself incapable of life by that covenant, the Lord was pleased to make a second, commonly called the covenant of grace: wherein he freely offered unto sinners life and salvation by Jesus Christ, requiring of them faith in him that they may be saved, and promising to give unto all those that are ordained unto life his Holy Spirit, to make them willing and able to believe. |
| The Canons of Dort say that the promise of the gospel is that everyone who believes in Christ crucified will have everlasting life. This promise, together with the command to repent and believe, "ought to be declared and published to all nations" (Canons of Dort II.5). It goes to all persons without distinction, wherever God in his good pleasure sends the gospel. | **Canons of Dort II.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: Moreover the promise of the gospel is, that whosoever believeth in Christ crucified shall not perish, but have everlasting life. This promise, together with the command to repent and believe, **ought to be declared and published to all nations**, and to all persons promiscuously and without distinction, to whom God out of his good pleasure sends the gospel. |
| Someone once asked Paul and Silas what he must do to be saved (Acts 16:30 (BSB)). Their reply is shown below. It is a call to believe in the Lord Jesus, and it comes with a promise. | **Acts 16:30 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Then he brought them out and asked, "Sirs, what must I do to be saved?" |
| [Bible verse block] They replied, "Believe in the Lord Jesus and you will be saved, you and your household." [reference line: Acts 16:31 (BSB)] | **Acts 16:31 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: **They replied, "Believe in the Lord Jesus and you will be saved, you and your household."** |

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

- Text: Yes. The good news is for everyone, and God is the one who makes people willing to believe.
- Reading level of the text: grade 3.0. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Write them off**

- Text: No. If they seem hopeless, God has probably not chosen them.
- Reading level of the text: grade 3.7. Limit 8.0. Exception: none.
- Note, as players read it: The Canons say the promise and the call to repent and believe go to all persons without distinction (Canons of Dort II.5). So no one is skipped for seeming unlikely.
- Reading level of the note: grade 6.7. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons say the promise and the call to repent and believe go to all persons without distinction (Canons of Dort II.5). So no one is skipped for seeming unlikely. | **Canons of Dort II.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Moreover the promise of the gospel is, that whosoever believeth in Christ crucified shall not perish, but have everlasting life. This promise, together with the command to repent and believe, ought to be declared and published to all nations, and to all persons promiscuously and without distinction, to whom God out of his good pleasure sends the gospel. |

**Option 3. Wrong, error: Up to you**

- Text: Yes, and it is up to you to talk them into believing.
- Reading level of the text: grade 3.8. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says God promises to give his Holy Spirit to make his people willing and able to believe (WCF 7.3). Telling the good news is our part, and making people willing is his.
- Reading level of the note: grade 7.6. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says God promises to give his Holy Spirit to make his people willing and able to believe (WCF 7.3). Telling the good news is our part, and making people willing is his. | **WCF 7.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Man by his fall having made himself incapable of life by that covenant, the Lord was pleased to make a second, commonly called the covenant of grace: wherein he freely offered unto sinners life and salvation by Jesus Christ, requiring of them faith in him that they may be saved, and promising to give unto all those that are ordained unto life his Holy Spirit, to make them willing and able to believe. |

- Section flags in the notes (information only): none.

## Card 3: A Wayside Question (pool.know-chosen)

Voice: plain. Tone: warm. Record id: pool.know-chosen.

Fixed counterpart: Slough of Despond (space 35): How can I know I'm elect?

- Its quip: Many pilgrims have sat in this mud. The hand reaching down to them is Christ's.
- Its plain answer: You do not find out by peeking at God's hidden choice. You look to Christ and to what he has promised, and you watch for faith and love growing in you, because the Holy Spirit uses those to make us sure. If this question weighs on you, talk it over with a parent or a pastor.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: How can I tell whether I'm one of God's chosen?
- Quip: You do not need a secret message from heaven. God has already written the promises down.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: You will not find out by searching for a secret message about God's plans. Look to Christ and the promises God has given in his Word, and notice the faith and the wish to do right that God grows in you. If this worry feels heavy, talk with someone you trust, such as a parent or a pastor.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Canons of Dort say that true believers can and do gain assurance for themselves, in the measure of their faith. They come to be sure that they will always belong to the Church, that they experience forgiveness of sins, and that they will at last inherit eternal life (Canons of Dort V.9).
- Paragraph 2: The Canons then say where this assurance does not come from. It is not produced by any special revelation that goes against, or stands apart from, the Word of God. Instead it "springs from faith in God's promises, which he has most abundantly revealed in his Word for our comfort" (Canons of Dort V.10). It also comes from the testimony of the Holy Spirit, who tells our spirits that we are children and heirs of God, and from a serious and holy desire to keep a good conscience and do good works.
- Paragraph 3: The Westminster Confession says that the good works believers do in obedience to God are the "fruits and evidences of a true and lively faith" (WCF 16.2). By them believers also strengthen their assurance. Fruit comes after faith. It does not earn it.
- Paragraph 4: Peter urges Christians to strive to make their calling and election sure (2 Peter 1:10 (BSB)). The verse is shown below. His advice to strive fits what the Canons say: assurance comes in measure, and it can grow.
- Bible verse, the whole verse: Therefore, brothers, strive to make your calling and election sure. For if you practice these things you will never stumble,
- Reference line under the verse: 2 Peter 1:10 (BSB)
- Talk it over: Who is someone you trust that you could talk with when you feel unsure about something big?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. The options below are in the order the game shows at the landing in "Preview locally" (deck 22227R, 2 pilgrims, draw 2). The game shuffles the order from the seed, so another game shows another order and the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: How can I tell whether I'm one of God's chosen?
- Prompt: Which would Reformed Christians say?
- Option A: By waiting for a special sign or message from God.
- Option B: By trusting in Christ and God's promises, and by noticing the faith and good desires God grows in you.
- Option C: By never having a single doubt.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, a wrong answer: By waiting for a special sign or message from God.
  - Heading: Secret message
  - Note: The Canons say assurance does not come from a special revelation apart from the Word of God (Canons of Dort V.10). It comes from trusting the promises he has given in his Word.
- Block B, the right answer (gold border, check mark): By trusting in Christ and God's promises, and by noticing the faith and good desires God grows in you.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: You do not need a secret message from heaven. God has already written the promises down.
- Block C, a wrong answer: By never having a single doubt.
  - Heading: No doubts allowed
  - Note: The Canons say assurance comes in the measure of a person's faith (Canons of Dort V.9). A small faith can grow, so a hard day does not settle the question.
- Plain answer, after the blocks: You will not find out by searching for a secret message about God's plans. Look to Christ and the promises God has given in his Word, and notice the faith and the wish to do right that God grows in you. If this worry feels heavy, talk with someone you trust, such as a parent or a pastor.
- Footer note above Continue, for this landing: Continue, and your pilgrim moves ahead 2 spaces, to space 7.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 5.2. Limit 8.0. Exception: none.
- Plain answer: grade 6.4. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Canons of Dort say that true believers can and do gain assurance for themselves, in the measure of their faith. They come to be sure that they will always belong to the Church, that they experience forgiveness of sins, and that they will at last inherit eternal life (Canons of Dort V.9). | **Canons of Dort V.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Of this preservation of the elect to salvation, and of their perseverance in the faith, true believers for themselves may and do obtain assurance according to the measure of their faith, whereby they arrive at the certain persuasion that they ever will continue true and living members of the Church; and that they experience forgiveness of sins, and will at last inherit eternal life. |
| The Canons then say where this assurance does not come from. It is not produced by any special revelation that goes against, or stands apart from, the Word of God. Instead it "springs from faith in God's promises, which he has most abundantly revealed in his Word for our comfort" (Canons of Dort V.10). It also comes from the testimony of the Holy Spirit, who tells our spirits that we are children and heirs of God, and from a serious and holy desire to keep a good conscience and do good works. | **Canons of Dort V.10** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: This assurance, however, is not produced by any peculiar revelation contrary to, or independent of the Word of God, but **springs from faith in God's promises, which he has most abundantly revealed in his Word for our comfort**; from the testimony of the Holy Spirit, witnessing with our spirit, that we are children and heirs of God (Rom. viii. 16); and, lastly, from a serious and holy desire to preserve a good conscience, and to perform good works. And if the elect of God were deprived of this solid comfort, that they shall finally obtain the victory, and of this infallible pledge or earnest of eternal glory, they would be of all men the most miserable. |
| The Westminster Confession says that the good works believers do in obedience to God are the "fruits and evidences of a true and lively faith" (WCF 16.2). By them believers also strengthen their assurance. Fruit comes after faith. It does not earn it. | **WCF 16.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: These good works, done in obedience to God's commandments, are the **fruits and evidences of a true and lively faith**; and by them believers manifest their thankfulness, strengthen their assurance, edify their brethren, adorn the profession of the gospel, stop the mouths of the adversaries, and glorify God, whose workmanship they are, created in Christ Jesus thereunto, that, having their fruit unto holiness, they may have the end, eternal life. |
| Peter urges Christians to strive to make their calling and election sure (2 Peter 1:10 (BSB)). The verse is shown below. His advice to strive fits what the Canons say: assurance comes in measure, and it can grow. | **2 Peter 1:10 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: **Therefore, brothers, strive to make your calling and election sure. For if you practice these things you will never stumble,** |
| [Bible verse block] Therefore, brothers, strive to make your calling and election sure. For if you practice these things you will never stumble, [reference line: 2 Peter 1:10 (BSB)] | **2 Peter 1:10 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-20), quoted words in bold: **Therefore, brothers, strive to make your calling and election sure. For if you practice these things you will never stumble,** |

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

- Text: By trusting in Christ and God's promises, and by noticing the faith and good desires God grows in you.
- Reading level of the text: grade 7.3. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Secret message**

- Text: By waiting for a special sign or message from God.
- Reading level of the text: grade 3.7. Limit 8.0. Exception: none.
- Note, as players read it: The Canons say assurance does not come from a special revelation apart from the Word of God (Canons of Dort V.10). It comes from trusting the promises he has given in his Word.
- Reading level of the note: grade 6.7. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons say assurance does not come from a special revelation apart from the Word of God (Canons of Dort V.10). It comes from trusting the promises he has given in his Word. | **Canons of Dort V.10** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: This assurance, however, is not produced by any peculiar revelation contrary to, or independent of the Word of God, but springs from faith in God's promises, which he has most abundantly revealed in his Word for our comfort; from the testimony of the Holy Spirit, witnessing with our spirit, that we are children and heirs of God (Rom. viii. 16); and, lastly, from a serious and holy desire to preserve a good conscience, and to perform good works. And if the elect of God were deprived of this solid comfort, that they shall finally obtain the victory, and of this infallible pledge or earnest of eternal glory, they would be of all men the most miserable. |

**Option 3. Wrong, error: No doubts allowed**

- Text: By never having a single doubt.
- Reading level of the text: grade 4.5. Limit 8.0. Exception: none.
- Note, as players read it: The Canons say assurance comes in the measure of a person's faith (Canons of Dort V.9). A small faith can grow, so a hard day does not settle the question.
- Reading level of the note: grade 4.5. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons say assurance comes in the measure of a person's faith (Canons of Dort V.9). A small faith can grow, so a hard day does not settle the question. | **Canons of Dort V.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Of this preservation of the elect to salvation, and of their perseverance in the faith, true believers for themselves may and do obtain assurance according to the measure of their faith, whereby they arrive at the certain persuasion that they ever will continue true and living members of the Church; and that they experience forgiveness of sins, and will at last inherit eternal life. |

- Section flags in the notes (information only): none.

## Questions

Q1. Any wording change on the three cards or their options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.

Q2. Does each card read as a different question from its fixed counterpart? Each card prints the fixed card it must not repeat (Sea of Providence, John Knox, Slough of Despond) with that card's question, quip and plain answer beside it. Keep each pair as it is, or say which card should be reworded.

Q3. Are the wrong-option labels and notes fair? Each wrong option states what a person might wrongly think, and its note rests on the section it cites. None of the three cards has a tradition-kind option, so no tradition is described here; if you want one added, say which. Keep them as they are?

Q4. The warm card (How can I tell whether I'm one of God's chosen?). Read its quip, plain answer, options and notes as an anxious child or an anxious adult would hear them. It points to Christ and his promises, keeps reprobation and hell out of the quip, answer and options, and suggests talking with a parent or a pastor. Keep it as written, or say what to soften or add?

Defaults if you reply `approve`: no wording change on the three cards or their options (Q1); yes, each card reads as a different question from its fixed counterpart (Q2); yes, the wrong-option labels and notes are fair (Q3); keep the warm card as written (Q4).

## Preview locally

**Card 1 (pool.pray-for-others)**

Of the games with seeds 1 to 5000 for 2, 3 and 4 pilgrims, this one first lands on a gold ? space that deals pool.pray-for-others in the fewest draws. It is fixed, so it is the same each time this sheet is printed.

1. In the project folder run `npm run dev`.
2. Open http://localhost:5173/pilgrims-predestined-path/?seed=22223G
3. Choose 2 pilgrims and tap "Submit to Providence". The setup screen says "Replaying deck 22223G".
4. Tap "Draw Card" 2 times, tapping "Next Pilgrim →" after each draw that does not open a card. Draw number 2 (Faithful) lands on space 5, a gold ? space, and opens the card for pool.pray-for-others. Keep "Quiz mode" off (its starting position), or tap "Pass and show the answer" on every earlier card, so your path matches this one. Any card that opens before then closes with "Continue", which also passes the turn.
5. Deck code 22223G, 2 pilgrims, draw 2.

**Card 2 (pool.share-the-gospel)**

Of the games with seeds 1 to 5000 for 2, 3 and 4 pilgrims, this one first lands on a gold ? space that deals pool.share-the-gospel in the fewest draws. It is fixed, so it is the same each time this sheet is printed.

1. In the project folder run `npm run dev`.
2. Open http://localhost:5173/pilgrims-predestined-path/?seed=22226R
3. Choose 2 pilgrims and tap "Submit to Providence". The setup screen says "Replaying deck 22226R".
4. Tap "Draw Card" 2 times, tapping "Next Pilgrim →" after each draw that does not open a card. Draw number 2 (Faithful) lands on space 11, a gold ? space, and opens the card for pool.share-the-gospel. Keep "Quiz mode" off (its starting position), or tap "Pass and show the answer" on every earlier card, so your path matches this one. Any card that opens before then closes with "Continue", which also passes the turn.
5. Deck code 22226R, 2 pilgrims, draw 2.

**Card 3 (pool.know-chosen)**

Of the games with seeds 1 to 5000 for 2, 3 and 4 pilgrims, this one first lands on a gold ? space that deals pool.know-chosen in the fewest draws. It is fixed, so it is the same each time this sheet is printed.

1. In the project folder run `npm run dev`.
2. Open http://localhost:5173/pilgrims-predestined-path/?seed=22227R
3. Choose 2 pilgrims and tap "Submit to Providence". The setup screen says "Replaying deck 22227R".
4. Tap "Draw Card" 2 times, tapping "Next Pilgrim →" after each draw that does not open a card. Draw number 2 (Faithful) lands on space 5, a gold ? space, and opens the card for pool.know-chosen. Keep "Quiz mode" off (its starting position), or tap "Pass and show the answer" on every earlier card, so your path matches this one. Any card that opens before then closes with "Continue", which also passes the turn.
5. Deck code 22227R, 2 pilgrims, draw 2.

To see the pick and reveal views printed above, switch "Quiz mode" On on the setup screen before you tap "Submit to Providence". The pool card then opens in the pick view.

<!-- signoff:generated:end -->

## Your reply

Date: 2026-10-21. Given at the blocking-human checkpoint of plan 05-11 (Task 1), typed directly by the user in the orchestrator session after being shown the whole sheet (all three cards, every layer, the quiz options and notes, the counterpart cards, Q1 to Q4 with their defaults and the preview links) and the flagged framing lines from the 05-10 drafter.

> approve
>
> Defaults stand: Q1 no wording change; Q2 yes, each card reads as a different question from its fixed counterpart; Q3 yes, the wrong-option labels and notes are fair; Q4 keep the warm card as written. No readability exceptions. No source file changes.

### Answers to Q1 to Q4

| Question | Answer |
|---|---|
| Q1. Wording changes on the three cards or their options | None |
| Q2. Each card reads as a different question from its fixed counterpart (Sea of Providence, John Knox, Slough of Despond) | Yes, keep each pair as it is |
| Q3. The wrong-option labels and notes are fair | Yes, keep them as they are |
| Q4. The warm card (How can I tell whether I'm one of God's chosen?) | Keep as written |

### Applied edits

None. No source file was changed for this sign-off.

### Exceptions

None. No readability or tone exception was requested or recorded.

Status: approved
