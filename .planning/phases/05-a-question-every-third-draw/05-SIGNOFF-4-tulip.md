# Phase 5 Sign-Off 4: the TULIP questions

<!-- signoff:generated:start -->
Sheet 4: A Wayside Question (pool.blame-me), A Wayside Question (pool.mirror-images), A Wayside Question (pool.foreseen-faith), A Wayside Question (pool.died-for-whom), A Wayside Question (pool.irresistible-grace), A Wayside Question (pool.total-depravity), A Wayside Question (pool.individual-or-church), A Wayside Question (pool.why-the-cross), A Wayside Question (pool.limited-seats). Printed by `node scripts/signoff.mjs p5-tulip` from `src/content/questions.js`, `src/content/copy.js` and the pinned extracts under `sources/`. Nothing has been pushed (D-01): the release comes once the whole phase is signed off and verified, and it needs your separate go-ahead.

## What you are approving

For each card below:

1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).
2. The three quiz options: the right answer, and for each wrong option its label (or the tradition that owns it) and its note. Each note is printed as players read it, beside the full text of every section it cites or quotes.
3. That each paraphrase says what the section it cites says, for the card and for every option note. Nobody else has checked the meaning, and a model reading it would not count (D-09).
4. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.
5. The reading scores. They come from a counter known to undercount syllables (review WR-04), so a score near 8.0 may be a little higher than printed.
6. Your answers to the four questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.

The sheet is regenerated from the shipped data. `node scripts/signoff.mjs p5-tulip --check` fails if this text no longer matches it, and npm test runs the same check for every committed sheet.

## How to answer

Reply in chat with one of:

- `approve`: the card ships as written and the defaults stand: no wording change on any card or option (Q1); yes, the error labels are fair names for real errors (Q2); yes, every "Not the Reformed answer" option is a fair statement of the Arminian view (Q3); no card contradicts a TULIP gloss on the setup screen (Q4).
- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.

Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.

## Card 1: A Wayside Question (pool.blame-me)

Voice: plain. Tone: wry. Record id: pool.blame-me.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If God ordained everything, how can he blame me?
- Quip: Blaming the decree makes a poor alibi. The Confession says the sinfulness of sin comes from the creature, never from God.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Because God's plan and my guilt are both real, and neither cancels the other. God ordains whatever happens, yet the sinfulness of sin comes only from the person who sins, never from God. So when I do wrong, I do it willingly, and the blame is mine.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says that God ordains whatsoever comes to pass. In the same sentence it says this does not make him the author of sin, and that no violence is done to the will of the creatures (WCF 3.1).
- Paragraph 2: On sin in particular, the Confession says God's providence reaches even to the first fall and all other sins. It says this is not by a bare permission, but with a wise and powerful bounding and ordering of them to his own holy ends (WCF 5.4). Yet of every such sin it says that "the sinfulness thereof proceedeth only from the creature, and not from God" (WCF 5.4).
- Paragraph 3: The Confession tells the first sin as something our first parents did. They sinned in eating the forbidden fruit, after Satan seduced them. It adds that God was pleased to permit this, having purposed to order it to his own glory (WCF 6.1).
- Paragraph 4: The Canons of Dort give the same answer about unbelief. The cause or guilt of unbelief, and of all other sins, is "nowise in God, but in man himself" (Canons of Dort I.5). Faith in Jesus Christ and salvation through him are different. They are the free gift of God (Canons of Dort I.5).
- Paragraph 5: Paul raises this very objection. Someone asks why God still finds fault, since no one can resist his will (Romans 9:19 (BSB)). His reply is in the verse shown below. He does not offer a theory. He reminds the one asking who God is.
- Bible verse, the whole verse: But who are you, O man, to talk back to God? Shall what is formed say to Him who formed it, "Why did You make me like this?"
- Reference line under the verse: Romans 9:20 (BSB)
- Talk it over: Think of a time you blamed someone else for something you did. What would it take to say, I did that, and I am sorry?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If God ordained everything, how can he blame me?
- Prompt: Which would Reformed Christians say?
- Option A: Because God's plan and my guilt are both real. The sin comes from me, not from God.
- Option B: He cannot. If God ordained it, I had no part in it and am not at fault.
- Option C: Unfairly. God makes people sin and then holds it against them.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Because God's plan and my guilt are both real. The sin comes from me, not from God.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Blaming the decree makes a poor alibi. The Confession says the sinfulness of sin comes from the creature, never from God.
- Block B, a wrong answer: He cannot. If God ordained it, I had no part in it and am not at fault.
  - Heading: Plan excuses me
  - Note: The Confession says the sinfulness of sin comes only from the creature (WCF 5.4). The Canons say the guilt of sin is "nowise in God, but in man himself" (Canons of Dort I.5).
- Block C, a wrong answer: Unfairly. God makes people sin and then holds it against them.
  - Heading: God makes me sin
  - Note: God makes no one sin. The Confession says no violence is done to the will of the creatures (WCF 3.1), and James says God tempts no one (James 1:13 (BSB)).
- Plain answer, after the blocks: Because God's plan and my guilt are both real, and neither cancels the other. God ordains whatever happens, yet the sinfulness of sin comes only from the person who sins, never from God. So when I do wrong, I do it willingly, and the blame is mine.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 5.9. Limit 8.0. Exception: none.
- Plain answer: grade 6.1. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says that God ordains whatsoever comes to pass. In the same sentence it says this does not make him the author of sin, and that no violence is done to the will of the creatures (WCF 3.1). | **WCF 3.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established. |
| On sin in particular, the Confession says God's providence reaches even to the first fall and all other sins. It says this is not by a bare permission, but with a wise and powerful bounding and ordering of them to his own holy ends (WCF 5.4). Yet of every such sin it says that "the sinfulness thereof proceedeth only from the creature, and not from God" (WCF 5.4). | **WCF 5.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The almighty power, unsearchable wisdom, and infinite goodness of God so far manifest themselves in his providence that it extendeth itself even to the first fall, and all other sins of angels and men, and that not by a bare permission, but such as hath joined with it a most wise and powerful bounding, and otherwise ordering and governing of them, in a manifold dispensation, to his own holy ends; yet so as the sinfulness thereof proceedeth only from the creature, and not from God; who, being most holy and righteous, neither is nor can be the author or approver of sin.<br><br>**WCF 5.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The almighty power, unsearchable wisdom, and infinite goodness of God so far manifest themselves in his providence that it extendeth itself even to the first fall, and all other sins of angels and men, and that not by a bare permission, but such as hath joined with it a most wise and powerful bounding, and otherwise ordering and governing of them, in a manifold dispensation, to his own holy ends; yet so as **the sinfulness thereof proceedeth only from the creature, and not from God**; who, being most holy and righteous, neither is nor can be the author or approver of sin. |
| The Confession tells the first sin as something our first parents did. They sinned in eating the forbidden fruit, after Satan seduced them. It adds that God was pleased to permit this, having purposed to order it to his own glory (WCF 6.1). | **WCF 6.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Our first parents, being seduced by the subtilty and temptation of Satan, sinned in eating the forbidden fruit. This their sin God was pleased, according to his wise and holy counsel, to permit, having purposed to order it to his own glory. |
| The Canons of Dort give the same answer about unbelief. The cause or guilt of unbelief, and of all other sins, is "nowise in God, but in man himself" (Canons of Dort I.5). Faith in Jesus Christ and salvation through him are different. They are the free gift of God (Canons of Dort I.5). | **Canons of Dort I.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The cause or guilt of this unbelief, as well as of all other sins, is **nowise in God, but in man himself**: whereas faith in Jesus Christ, and salvation through him is the free gift of God, as it is written, 'By grace ye are saved through faith, and that not of yourselves: it is the gift of God' (Eph. ii. 8); and, 'Unto you it is given in the behalf of Christ, not only to believe on him,' etc. (Phil. i. 29).<br><br>**Canons of Dort I.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The cause or guilt of this unbelief, as well as of all other sins, is nowise in God, but in man himself: whereas faith in Jesus Christ, and salvation through him is the free gift of God, as it is written, 'By grace ye are saved through faith, and that not of yourselves: it is the gift of God' (Eph. ii. 8); and, 'Unto you it is given in the behalf of Christ, not only to believe on him,' etc. (Phil. i. 29). |
| Paul raises this very objection. Someone asks why God still finds fault, since no one can resist his will (Romans 9:19 (BSB)). His reply is in the verse shown below. He does not offer a theory. He reminds the one asking who God is. | **Romans 9:19 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: One of you will say to me, "Then why does God still find fault? For who can resist His will?" |
| [Bible verse block] But who are you, O man, to talk back to God? Shall what is formed say to Him who formed it, "Why did You make me like this?" [reference line: Romans 9:20 (BSB)] | **Romans 9:20 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **But who are you, O man, to talk back to God? Shall what is formed say to Him who formed it, "Why did You make me like this?"** |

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

- Text: Because God's plan and my guilt are both real. The sin comes from me, not from God.
- Reading level of the text: grade 0.2. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Plan excuses me**

- Text: He cannot. If God ordained it, I had no part in it and am not at fault.
- Reading level of the text: grade 0.9. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says the sinfulness of sin comes only from the creature (WCF 5.4). The Canons say the guilt of sin is "nowise in God, but in man himself" (Canons of Dort I.5).
- Reading level of the note: grade 4.2. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says the sinfulness of sin comes only from the creature (WCF 5.4). The Canons say the guilt of sin is "nowise in God, but in man himself" (Canons of Dort I.5). | **WCF 5.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The almighty power, unsearchable wisdom, and infinite goodness of God so far manifest themselves in his providence that it extendeth itself even to the first fall, and all other sins of angels and men, and that not by a bare permission, but such as hath joined with it a most wise and powerful bounding, and otherwise ordering and governing of them, in a manifold dispensation, to his own holy ends; yet so as the sinfulness thereof proceedeth only from the creature, and not from God; who, being most holy and righteous, neither is nor can be the author or approver of sin.<br><br>**Canons of Dort I.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The cause or guilt of this unbelief, as well as of all other sins, is **nowise in God, but in man himself**: whereas faith in Jesus Christ, and salvation through him is the free gift of God, as it is written, 'By grace ye are saved through faith, and that not of yourselves: it is the gift of God' (Eph. ii. 8); and, 'Unto you it is given in the behalf of Christ, not only to believe on him,' etc. (Phil. i. 29). |

**Option 3. Wrong, error: God makes me sin**

- Text: Unfairly. God makes people sin and then holds it against them.
- Reading level of the text: grade 2.6. Limit 8.0. Exception: none.
- Note, as players read it: God makes no one sin. The Confession says no violence is done to the will of the creatures (WCF 3.1), and James says God tempts no one (James 1:13 (BSB)).
- Reading level of the note: grade 3.0. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| God makes no one sin. The Confession says no violence is done to the will of the creatures (WCF 3.1), and James says God tempts no one (James 1:13 (BSB)). | **WCF 3.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established.<br><br>**James 1:13 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: When tempted, no one should say, "God is tempting me." For God cannot be tempted by evil, nor does He tempt anyone. |

- Section flags in the notes (information only): none.

## Card 2: A Wayside Question (pool.mirror-images)

Voice: plain. Tone: wry. Record id: pool.mirror-images.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Are election and reprobation two mirror images?
- Quip: Symmetry looks tidy on a whiteboard. The Canons will not draw it that way: one is a gift, and the other is a judgment on sin.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. God gives salvation as a free gift, but he does not cause anyone's unbelief. Those who are passed by are left in the sin they chose, and the guilt is theirs.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Canons of Dort say that some people receive the gift of faith and others do not, and that this comes from God's eternal decree (Canons of Dort I.6). They do not describe the two sides in the same words. God graciously softens the hearts of the elect and inclines them to believe, while he "leaves the non-elect in his just judgment to their own wickedness and obduracy" (Canons of Dort I.6).
- Paragraph 2: Unbelief has a different source. The Canons say its cause or guilt, like that of every other sin, is in man himself, while faith and salvation are the free gift of God (Canons of Dort I.5).
- Paragraph 3: The Westminster Confession speaks of the rest of mankind with the same care. It says God was pleased, by his own unsearchable counsel, "to pass by, and to ordain them to dishonor and wrath for their sin" (WCF 3.7), to the praise of his glorious justice. The ground it names is their sin.
- Paragraph 4: The Canons add that those who are passed by are left in the common misery into which they have willfully plunged themselves, and are condemned for all their sins, not only for unbelief. They say this decree by no means makes God the author of sin (Canons of Dort I.15).
- Paragraph 5: Paul uses two different pictures in Romans. In the verse before the one shown below, God bears with great patience the vessels of his wrath (Romans 9:22 (BSB)). In the verse shown below, God makes known the riches of his glory to the vessels of his mercy, whom he prepared in advance for glory.
- Bible verse, the whole verse: What if He did this to make the riches of His glory known to the vessels of His mercy, whom He prepared in advance for glory-
- Reference line under the verse: Romans 9:23 (BSB)
- Talk it over: Think of a gift you did not earn and a mistake you did make. Why do those two feel so different?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Are election and reprobation two mirror images?
- Prompt: Which would Reformed Christians say?
- Option A: No. Salvation is God's free gift, and the guilt of unbelief belongs to the person, not to God.
- Option B: Yes. God makes some people believe and others disbelieve, in exactly the same way.
- Option C: Yes. God saves those who believe and leaves those who do not believe in their sin.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): No. Salvation is God's free gift, and the guilt of unbelief belongs to the person, not to God.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Symmetry looks tidy on a whiteboard. The Canons will not draw it that way: one is a gift, and the other is a judgment on sin.
- Block B, a wrong answer: Yes. God makes some people believe and others disbelieve, in exactly the same way.
  - Heading: Equal causes
  - Note: The Canons do not draw it that way. They say the guilt of unbelief is in man himself (Canons of Dort I.5). God softens the hearts of the elect, but he leaves the rest in their own wickedness (Canons of Dort I.6).
- Block C, a wrong answer: Yes. God saves those who believe and leaves those who do not believe in their sin.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that God decided to save those who believe through the grace of the Holy Ghost, and "to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ" (Remonstrance Art. I). Reformed churches say that faith itself is God's gift, so the two sides are not the same.
- Plain answer, after the blocks: No. God gives salvation as a free gift, but he does not cause anyone's unbelief. Those who are passed by are left in the sin they chose, and the guilt is theirs.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 4.9. Limit 8.0. Exception: none.
- Plain answer: grade 2.2. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Canons of Dort say that some people receive the gift of faith and others do not, and that this comes from God's eternal decree (Canons of Dort I.6). They do not describe the two sides in the same words. God graciously softens the hearts of the elect and inclines them to believe, while he "leaves the non-elect in his just judgment to their own wickedness and obduracy" (Canons of Dort I.6). | **Canons of Dort I.6** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: That some receive the gift of faith from God, and others do not receive it, proceeds from God's eternal decree. 'For known unto God are all his works from the beginning of the world' (Acts xv. 18; Eph. i. 11). According to which decree he graciously softens the hearts of the elect, however obstinate, and inclines them to believe; while he leaves the non-elect in his just judgment to their own wickedness and obduracy. And herein is especially displayed the profound, the merciful, and at the same time the righteous discrimination between men, equally involved in ruin; or that decree of election and reprobation, revealed in the Word of God, which, though men of perverse, impure, and unstable minds wrest it to their own destruction, yet to holy and pious souls affords unspeakable consolation.<br><br>**Canons of Dort I.6** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That some receive the gift of faith from God, and others do not receive it, proceeds from God's eternal decree. 'For known unto God are all his works from the beginning of the world' (Acts xv. 18; Eph. i. 11). According to which decree he graciously softens the hearts of the elect, however obstinate, and inclines them to believe; while he **leaves the non-elect in his just judgment to their own wickedness and obduracy**. And herein is especially displayed the profound, the merciful, and at the same time the righteous discrimination between men, equally involved in ruin; or that decree of election and reprobation, revealed in the Word of God, which, though men of perverse, impure, and unstable minds wrest it to their own destruction, yet to holy and pious souls affords unspeakable consolation. |
| Unbelief has a different source. The Canons say its cause or guilt, like that of every other sin, is in man himself, while faith and salvation are the free gift of God (Canons of Dort I.5). | **Canons of Dort I.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The cause or guilt of this unbelief, as well as of all other sins, is nowise in God, but in man himself: whereas faith in Jesus Christ, and salvation through him is the free gift of God, as it is written, 'By grace ye are saved through faith, and that not of yourselves: it is the gift of God' (Eph. ii. 8); and, 'Unto you it is given in the behalf of Christ, not only to believe on him,' etc. (Phil. i. 29). |
| The Westminster Confession speaks of the rest of mankind with the same care. It says God was pleased, by his own unsearchable counsel, "to pass by, and to ordain them to dishonor and wrath for their sin" (WCF 3.7), to the praise of his glorious justice. The ground it names is their sin. | **WCF 3.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The rest of mankind God was pleased, according to the unsearchable counsel of his own will, whereby he extendeth or withholdeth mercy as he pleaseth, for the glory of his sovereign power over his creatures, **to pass by, and to ordain them to dishonor and wrath for their sin**, to the praise of his glorious justice. |
| The Canons add that those who are passed by are left in the common misery into which they have willfully plunged themselves, and are condemned for all their sins, not only for unbelief. They say this decree by no means makes God the author of sin (Canons of Dort I.15). | **Canons of Dort I.15** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: What peculiarly tends to illustrate and recommend to us the eternal and unmerited grace of election is the express testimony of sacred Scripture, that not all, but some only, are elected, while others are passed by in the eternal decree; whom God, out of his sovereign, most just, irreprehensible and unchangeable good pleasure, hath decreed to leave in the common misery into which they have willfully plunged themselves, and not to bestow upon them saving faith and the grace of conversion; but permitting them in his just judgment to follow their own way; at last, for the declaration of his justice, to condemn and punish them forever, not only on account of their unbelief, but also for all their other sins. And this is the decree of reprobation which by no means makes God the author of sin (the very thought of which is blasphemy), but declares him to be an awful, irreprehensible, and righteous judge and avenger. |
| Paul uses two different pictures in Romans. In the verse before the one shown below, God bears with great patience the vessels of his wrath (Romans 9:22 (BSB)). In the verse shown below, God makes known the riches of his glory to the vessels of his mercy, whom he prepared in advance for glory. | **Romans 9:22 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: What if God, intending to show His wrath and make His power known, bore with great patience the vessels of His wrath, prepared for destruction? |
| [Bible verse block] What if He did this to make the riches of His glory known to the vessels of His mercy, whom He prepared in advance for glory- [reference line: Romans 9:23 (BSB)] | **Romans 9:23 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **What if He did this to make the riches of His glory known to the vessels of His mercy, whom He prepared in advance for glory-** |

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

- Text: No. Salvation is God's free gift, and the guilt of unbelief belongs to the person, not to God.
- Reading level of the text: grade 3.7. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Equal causes**

- Text: Yes. God makes some people believe and others disbelieve, in exactly the same way.
- Reading level of the text: grade 4.8. Limit 8.0. Exception: none.
- Note, as players read it: The Canons do not draw it that way. They say the guilt of unbelief is in man himself (Canons of Dort I.5). God softens the hearts of the elect, but he leaves the rest in their own wickedness (Canons of Dort I.6).
- Reading level of the note: grade 3.4. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons do not draw it that way. They say the guilt of unbelief is in man himself (Canons of Dort I.5). God softens the hearts of the elect, but he leaves the rest in their own wickedness (Canons of Dort I.6). | **Canons of Dort I.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The cause or guilt of this unbelief, as well as of all other sins, is nowise in God, but in man himself: whereas faith in Jesus Christ, and salvation through him is the free gift of God, as it is written, 'By grace ye are saved through faith, and that not of yourselves: it is the gift of God' (Eph. ii. 8); and, 'Unto you it is given in the behalf of Christ, not only to believe on him,' etc. (Phil. i. 29).<br><br>**Canons of Dort I.6** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: That some receive the gift of faith from God, and others do not receive it, proceeds from God's eternal decree. 'For known unto God are all his works from the beginning of the world' (Acts xv. 18; Eph. i. 11). According to which decree he graciously softens the hearts of the elect, however obstinate, and inclines them to believe; while he leaves the non-elect in his just judgment to their own wickedness and obduracy. And herein is especially displayed the profound, the merciful, and at the same time the righteous discrimination between men, equally involved in ruin; or that decree of election and reprobation, revealed in the Word of God, which, though men of perverse, impure, and unstable minds wrest it to their own destruction, yet to holy and pious souls affords unspeakable consolation. |

**Option 3. Wrong, tradition: arminian**

- Text: Yes. God saves those who believe and leaves those who do not believe in their sin.
- Reading level of the text: grade 0.8. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that God decided to save those who believe through the grace of the Holy Ghost, and "to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ" (Remonstrance Art. I). Reformed churches say that faith itself is God's gift, so the two sides are not the same.
- Reading level of the note: grade 4.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that God decided to save those who believe through the grace of the Holy Ghost, and "to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ" (Remonstrance Art. I). Reformed churches say that faith itself is God's gift, so the two sides are not the same. | **Remonstrance Art. I** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end; and, on the other hand, **to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ**, according to the word of the gospel in John iii. 36: 'He that believeth on the Son hath everlasting life: and he that believeth not the Son shall not see life; but the wrath of God abideth on him,' and according to other passages of Scripture also. |

- Section flags in the notes (information only): none.

## Card 3: A Wayside Question (pool.foreseen-faith)

Voice: plain. Tone: wry. Record id: pool.foreseen-faith.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Did God choose me because he knew I would believe?
- Quip: God did not pick his team after watching tryouts. The Confession says his choice was not based on faith or good deeds he saw coming.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. The Reformed confessions say God chose his people out of free grace and love, not because he saw faith or good works coming. Faith is a fruit of his choice, not the reason for it.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession first says that God knows whatever may come to pass under any supposed condition. Then it adds that God has not "decreed any thing because he foresaw it as future" (WCF 3.2).
- Paragraph 2: On election itself, the Confession says God chose those predestined to life in Christ out of his mere free grace and love. He did it not because he foresaw faith or good works, or anything else in the creature that could move him (WCF 3.5).
- Paragraph 3: The Canons of Dort name the idea they reject. Election does not consist in God foreseeing the qualities of human actions and choosing some of them as a condition of salvation (Canons of Dort I.10). They say election was not founded on foreseen faith. Instead, "men are chosen to faith and to the obedience of faith" (Canons of Dort I.9). Election is the fountain of every saving good, and faith and holiness come from it as its fruits (Canons of Dort I.9).
- Paragraph 4: The Confession ties this to the call. The effectual call is of God's free and special grace alone, and not from anything at all foreseen in man (WCF 10.2).
- Paragraph 5: Paul writes that God chose us in Christ before the foundation of the world, to be holy and blameless. The verse is shown below. The Canons read it to mean that we were chosen to be holy, and not because we already were (Canons of Dort I.9).
- Bible verse, the whole verse: For He chose us in Him before the foundation of the world to be holy and blameless in His presence. In love
- Reference line under the verse: Ephesians 1:4 (BSB)
- Talk it over: Think of a gift you got before you did anything to deserve it. How did that change the way you said thank you?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Did God choose me because he knew I would believe?
- Prompt: Which would Reformed Christians say?
- Option A: No. God chooses out of free grace, and faith is a fruit of his choice, not the reason for it.
- Option B: Yes. God decided to save the people who would believe in his Son, through his grace.
- Option C: Yes. He looked ahead, saw who would be good enough, and chose them for it.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): No. God chooses out of free grace, and faith is a fruit of his choice, not the reason for it.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: God did not pick his team after watching tryouts. The Confession says his choice was not based on faith or good deeds he saw coming.
- Block B, a wrong answer: Yes. God decided to save the people who would believe in his Son, through his grace.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that God decided to save, in Christ, "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). Reformed churches say that God's choice comes first, and that faith follows from it.
- Block C, a wrong answer: Yes. He looked ahead, saw who would be good enough, and chose them for it.
  - Heading: Earned it
  - Note: Nobody earns the choice. The Confession says God chose out of mere free grace and love, and not for any good works he saw (WCF 3.5). The Canons say the same of holiness and every other good quality (Canons of Dort I.9).
- Plain answer, after the blocks: No. The Reformed confessions say God chose his people out of free grace and love, not because he saw faith or good works coming. Faith is a fruit of his choice, not the reason for it.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.4. Limit 8.0. Exception: none.
- Plain answer: grade 3.2. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession first says that God knows whatever may come to pass under any supposed condition. Then it adds that God has not "decreed any thing because he foresaw it as future" (WCF 3.2). | **WCF 3.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: Although God knows whatsoever may or can come to pass upon all supposed conditions, yet hath he not **decreed any thing because he foresaw it as future**, or as that which would come to pass upon such conditions. |
| On election itself, the Confession says God chose those predestined to life in Christ out of his mere free grace and love. He did it not because he foresaw faith or good works, or anything else in the creature that could move him (WCF 3.5). | **WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, without any foresight of faith or good works, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace. |
| The Canons of Dort name the idea they reject. Election does not consist in God foreseeing the qualities of human actions and choosing some of them as a condition of salvation (Canons of Dort I.10). They say election was not founded on foreseen faith. Instead, "men are chosen to faith and to the obedience of faith" (Canons of Dort I.9). Election is the fountain of every saving good, and faith and holiness come from it as its fruits (Canons of Dort I.9). | **Canons of Dort I.10** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The good pleasure of God is the sole cause of this gracious election; which doth not consist herein that God, foreseeing all possible qualities of human actions, elected certain of these as a condition of salvation, but that he was pleased out of the common mass of sinners to adopt some certain persons as a peculiar people to himself, as it is written, 'For the children being not yet born, neither having done any good or evil,' etc., 'it was said [namely, to Rebecca] the elder shall serve the younger; as it is written, Jacob have I loved, but Esau have I hated' (Rom. ix. 11-13); and, 'As many as were ordained to eternal life believed' (Acts xiii. 48).<br><br>**Canons of Dort I.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: This election was not founded upon foreseen faith, and the obedience of faith, holiness, or any other good quality or disposition in man, as the prerequisite, cause, or condition on which it depended; but **men are chosen to faith and to the obedience of faith**, holiness, etc. Therefore election is the fountain of every saving good; from which proceed faith, holiness, and the other gifts of salvation, and finally eternal life itself, as its fruits and effects, according to that of the Apostle. 'He hath chosen us [not because we were, but] that we should be holy and without blame before him in love' (Eph. i. 4).<br><br>**Canons of Dort I.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: This election was not founded upon foreseen faith, and the obedience of faith, holiness, or any other good quality or disposition in man, as the prerequisite, cause, or condition on which it depended; but men are chosen to faith and to the obedience of faith, holiness, etc. Therefore election is the fountain of every saving good; from which proceed faith, holiness, and the other gifts of salvation, and finally eternal life itself, as its fruits and effects, according to that of the Apostle. 'He hath chosen us [not because we were, but] that we should be holy and without blame before him in love' (Eph. i. 4). |
| The Confession ties this to the call. The effectual call is of God's free and special grace alone, and not from anything at all foreseen in man (WCF 10.2). | **WCF 10.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This effectual call is of God's free and special grace alone, not from any thing at all foreseen in man; who is altogether passive therein, until, being quickened and renewed by the Holy Spirit, he is thereby enabled to answer this call, and to embrace the grace offered and conveyed in it. |
| Paul writes that God chose us in Christ before the foundation of the world, to be holy and blameless. The verse is shown below. The Canons read it to mean that we were chosen to be holy, and not because we already were (Canons of Dort I.9). | **Canons of Dort I.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: This election was not founded upon foreseen faith, and the obedience of faith, holiness, or any other good quality or disposition in man, as the prerequisite, cause, or condition on which it depended; but men are chosen to faith and to the obedience of faith, holiness, etc. Therefore election is the fountain of every saving good; from which proceed faith, holiness, and the other gifts of salvation, and finally eternal life itself, as its fruits and effects, according to that of the Apostle. 'He hath chosen us [not because we were, but] that we should be holy and without blame before him in love' (Eph. i. 4). |
| [Bible verse block] For He chose us in Him before the foundation of the world to be holy and blameless in His presence. In love [reference line: Ephesians 1:4 (BSB)] | **Ephesians 1:4 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **For He chose us in Him before the foundation of the world to be holy and blameless in His presence. In love** |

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

- Text: No. God chooses out of free grace, and faith is a fruit of his choice, not the reason for it.
- Reading level of the text: grade 1.3. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: Yes. God decided to save the people who would believe in his Son, through his grace.
- Reading level of the text: grade 2.3. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that God decided to save, in Christ, "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). Reformed churches say that God's choice comes first, and that faith follows from it.
- Reading level of the note: grade 3.7. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that God decided to save, in Christ, "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" (Remonstrance Art. I). Reformed churches say that God's choice comes first, and that faith follows from it. | **Remonstrance Art. I** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, to save in Christ, for Christ's sake, and through Christ, **those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus**, and shall persevere in this faith and obedience of faith, through this grace, even to the end; and, on the other hand, to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ, according to the word of the gospel in John iii. 36: 'He that believeth on the Son hath everlasting life: and he that believeth not the Son shall not see life; but the wrath of God abideth on him,' and according to other passages of Scripture also. |

**Option 3. Wrong, error: Earned it**

- Text: Yes. He looked ahead, saw who would be good enough, and chose them for it.
- Reading level of the text: grade 0.7. Limit 8.0. Exception: none.
- Note, as players read it: Nobody earns the choice. The Confession says God chose out of mere free grace and love, and not for any good works he saw (WCF 3.5). The Canons say the same of holiness and every other good quality (Canons of Dort I.9).
- Reading level of the note: grade 4.8. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Nobody earns the choice. The Confession says God chose out of mere free grace and love, and not for any good works he saw (WCF 3.5). The Canons say the same of holiness and every other good quality (Canons of Dort I.9). | **WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, without any foresight of faith or good works, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace.<br><br>**Canons of Dort I.9** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: This election was not founded upon foreseen faith, and the obedience of faith, holiness, or any other good quality or disposition in man, as the prerequisite, cause, or condition on which it depended; but men are chosen to faith and to the obedience of faith, holiness, etc. Therefore election is the fountain of every saving good; from which proceed faith, holiness, and the other gifts of salvation, and finally eternal life itself, as its fruits and effects, according to that of the Apostle. 'He hath chosen us [not because we were, but] that we should be holy and without blame before him in love' (Eph. i. 4). |

- Section flags in the notes (information only): none.

## Card 4: A Wayside Question (pool.died-for-whom)

Voice: plain. Tone: wry. Record id: pool.died-for-whom.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Did Jesus die for everyone or only for the elect?
- Quip: 'Limited' is the TULIP word that needs the most explaining. The short version: the cross is enough for the whole world.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Both are true in different ways. His death is of infinite worth, enough to cover the sins of the whole world, and the promise of the gospel is for everyone who believes. But the confessions say God's purpose was that Christ's death save his chosen people, and for them it works without fail.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Canons of Dort say that the death of the Son of God is the only and most perfect sacrifice for sin. It is of infinite worth and value, "abundantly sufficient to expiate the sins of the whole world" (Canons of Dort II.3).
- Paragraph 2: The Canons also say that the promise of the gospel is that everyone who believes in Christ crucified will have everlasting life. That promise, with the command to repent and believe, is to be declared to all persons without distinction (Canons of Dort II.5).
- Paragraph 3: Then the Canons say what God purposed. The saving power of his Son's death was to reach the elect and bring them to salvation. They say that by his blood Christ was to redeem effectually, out of every people, tribe, nation and language, "all those, and those only, who were from eternity chosen to salvation, and given to him by the Father" (Canons of Dort II.8).
- Paragraph 4: The Westminster Confession says that Christ purchased reconciliation and an everlasting inheritance for all those whom the Father has given him (WCF 8.5). It adds that to all those for whom Christ purchased redemption, he certainly and effectually applies it (WCF 8.8).
- Paragraph 5: The verse shown below is among the best known in the Bible. It says that everyone who believes in him will have eternal life. The Canons agree with that promise, and they add that Christ's death also purchased faith for the people God gave him (Canons of Dort II.8).
- Bible verse, the whole verse: For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.
- Reference line under the verse: John 3:16 (BSB)
- Talk it over: The offer of the gospel goes to everyone without distinction. Who is someone you would like to hear it, and how could you tell them?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Did Jesus die for everyone or only for the elect?
- Prompt: Which would Reformed Christians say?
- Option A: Both. His death is enough for the whole world, and it saves everyone God gave to him.
- Option B: He died to win forgiveness for every person. Each one gets it only by believing.
- Option C: Only for the chosen, so the good news is not meant for everyone.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Both. His death is enough for the whole world, and it saves everyone God gave to him.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: 'Limited' is the TULIP word that needs the most explaining. The short version: the cross is enough for the whole world.
- Block B, a wrong answer: He died to win forgiveness for every person. Each one gets it only by believing.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that Jesus Christ "died for all men and for every man" (Remonstrance Art. II), and that no one actually enjoys this forgiveness except the believer (Remonstrance Art. II). Reformed churches agree the gospel is for everyone. They differ on what his death was meant to do.
- Block C, a wrong answer: Only for the chosen, so the good news is not meant for everyone.
  - Heading: Gospel not for all
  - Note: The Canons say the promise of the gospel is to be declared to all persons without distinction (Canons of Dort II.5). They also call his death "abundantly sufficient to expiate the sins of the whole world" (Canons of Dort II.3).
- Plain answer, after the blocks: Both are true in different ways. His death is of infinite worth, enough to cover the sins of the whole world, and the promise of the gospel is for everyone who believes. But the confessions say God's purpose was that Christ's death save his chosen people, and for them it works without fail.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 4.2. Limit 8.0. Exception: none.
- Plain answer: grade 6.9. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Canons of Dort say that the death of the Son of God is the only and most perfect sacrifice for sin. It is of infinite worth and value, "abundantly sufficient to expiate the sins of the whole world" (Canons of Dort II.3). | **Canons of Dort II.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The death of the Son of God is the only and most perfect sacrifice and satisfaction for sin; is of infinite worth and value, **abundantly sufficient to expiate the sins of the whole world**. |
| The Canons also say that the promise of the gospel is that everyone who believes in Christ crucified will have everlasting life. That promise, with the command to repent and believe, is to be declared to all persons without distinction (Canons of Dort II.5). | **Canons of Dort II.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Moreover the promise of the gospel is, that whosoever believeth in Christ crucified shall not perish, but have everlasting life. This promise, together with the command to repent and believe, ought to be declared and published to all nations, and to all persons promiscuously and without distinction, to whom God out of his good pleasure sends the gospel. |
| Then the Canons say what God purposed. The saving power of his Son's death was to reach the elect and bring them to salvation. They say that by his blood Christ was to redeem effectually, out of every people, tribe, nation and language, "all those, and those only, who were from eternity chosen to salvation, and given to him by the Father" (Canons of Dort II.8). | **Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, **all those, and those only, who were from eternity chosen to salvation, and given to him by the Father**; that he should confer upon them faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever. |
| The Westminster Confession says that Christ purchased reconciliation and an everlasting inheritance for all those whom the Father has given him (WCF 8.5). It adds that to all those for whom Christ purchased redemption, he certainly and effectually applies it (WCF 8.8). | **WCF 8.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: The Lord Jesus, by his perfect obedience and sacrifice of himself, which he through the eternal Spirit once offered up unto God, hath fully satisfied the justice of his Father, and purchased not only reconciliation, but an everlasting inheritance in the kingdom of heaven, for all those whom the Father hath given unto him.<br><br>**WCF 8.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: To all those for whom Christ hath purchased redemption he doth certainly and effectually apply and communicate the same; making intercession for them, and revealing unto them, in and by the Word, the mysteries of salvation; effectually persuading them by his Spirit to believe and obey; and governing their hearts by his Word and Spirit; overcoming all their enemies by his almighty power and wisdom, in such manner and ways as are most consonant to his wonderful and unsearchable dispensation. |
| The verse shown below is among the best known in the Bible. It says that everyone who believes in him will have eternal life. The Canons agree with that promise, and they add that Christ's death also purchased faith for the people God gave him (Canons of Dort II.8). | **Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, all those, and those only, who were from eternity chosen to salvation, and given to him by the Father; that he should confer upon them faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever. |
| [Bible verse block] For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life. [reference line: John 3:16 (BSB)] | **John 3:16 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.** |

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

- Text: Both. His death is enough for the whole world, and it saves everyone God gave to him.
- Reading level of the text: grade 1.6. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: He died to win forgiveness for every person. Each one gets it only by believing.
- Reading level of the text: grade 6.2. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that Jesus Christ "died for all men and for every man" (Remonstrance Art. II), and that no one actually enjoys this forgiveness except the believer (Remonstrance Art. II). Reformed churches agree the gospel is for everyone. They differ on what his death was meant to do.
- Reading level of the note: grade 6.3. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that Jesus Christ "died for all men and for every man" (Remonstrance Art. II), and that no one actually enjoys this forgiveness except the believer (Remonstrance Art. II). Reformed churches agree the gospel is for everyone. They differ on what his death was meant to do. | **Remonstrance Art. II** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That, agreeably thereto, Jesus Christ, the Saviour of the world, **died for all men and for every man**, so that he has obtained for them all, by his death on the cross, redemption and the forgiveness of sins; yet that no one actually enjoys this forgiveness of sins except the believer, according to the word of the Gospel of John iii. 16: 'God so loved the world that he gave his only-begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' And in the First Epistle of John ii. 2: 'And he is the propitiation for our sins; and not for ours only, but also for the sins of the whole world.'<br><br>**Remonstrance Art. II** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: That, agreeably thereto, Jesus Christ, the Saviour of the world, died for all men and for every man, so that he has obtained for them all, by his death on the cross, redemption and the forgiveness of sins; yet that no one actually enjoys this forgiveness of sins except the believer, according to the word of the Gospel of John iii. 16: 'God so loved the world that he gave his only-begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' And in the First Epistle of John ii. 2: 'And he is the propitiation for our sins; and not for ours only, but also for the sins of the whole world.' |

**Option 3. Wrong, error: Gospel not for all**

- Text: Only for the chosen, so the good news is not meant for everyone.
- Reading level of the text: grade 4.9. Limit 8.0. Exception: none.
- Note, as players read it: The Canons say the promise of the gospel is to be declared to all persons without distinction (Canons of Dort II.5). They also call his death "abundantly sufficient to expiate the sins of the whole world" (Canons of Dort II.3).
- Reading level of the note: grade 5.3. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons say the promise of the gospel is to be declared to all persons without distinction (Canons of Dort II.5). They also call his death "abundantly sufficient to expiate the sins of the whole world" (Canons of Dort II.3). | **Canons of Dort II.5** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-20), cited as support; full section: Moreover the promise of the gospel is, that whosoever believeth in Christ crucified shall not perish, but have everlasting life. This promise, together with the command to repent and believe, ought to be declared and published to all nations, and to all persons promiscuously and without distinction, to whom God out of his good pleasure sends the gospel.<br><br>**Canons of Dort II.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The death of the Son of God is the only and most perfect sacrifice and satisfaction for sin; is of infinite worth and value, **abundantly sufficient to expiate the sins of the whole world**. |

- Section flags in the notes (information only): none.

## Card 5: A Wayside Question (pool.irresistible-grace)

Voice: plain. Tone: wry. Record id: pool.irresistible-grace.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If grace is irresistible, does God drag people in against their will?
- Quip: Irresistible sounds like a kidnapping. The Confession describes a change of heart instead, and then the person walks in gladly.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. God changes the heart, so a person who once said no now comes freely, because God has made them willing. His grace works so surely that it does not fail, yet no one is dragged.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says God calls all those he has predestined to life, by his Word and Spirit, out of sin and death. He takes away their heart of stone and gives them a heart of flesh, and he renews their wills. It adds that "they come most freely, being made willing by his grace" (WCF 10.1).
- Paragraph 2: The Canons of Dort call this new birth a supernatural work, "most powerful, and at the same time most delightful" (Canons of Dort III/IV.12). They say it is not done merely by outside preaching or moral persuasion, and that all in whose hearts God works in this way do believe. The will thus renewed becomes itself active, so the person is rightly said to believe and repent (Canons of Dort III/IV.12).
- Paragraph 3: The Canons say the same in another place. The grace of regeneration does not treat people like blocks of wood, and it does not take away the will or do violence to it. It heals the will and bends it, sweetly and powerfully (Canons of Dort III/IV.16).
- Paragraph 4: So the word irresistible does not mean the will is skipped. It means that when God works in this way, his grace does not fail. The verse shown below pictures God's people as willing on his day of battle. The Confession and the Canons say where that willingness comes from.
- Bible verse, the whole verse: Your people shall be willing on Your day of battle. Arrayed in holy splendor, from the womb of the dawn, to You belongs the dew of Your youth.
- Reference line under the verse: Psalm 110:3 (BSB)
- Talk it over: Think of a time you changed your mind without anyone forcing you. What changed in you first?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If grace is irresistible, does God drag people in against their will?
- Prompt: Which would Reformed Christians say?
- Option A: No. God changes the heart, so people come freely because he has made them willing.
- Option B: Grace is not irresistible. People can resist the Holy Spirit, and many do.
- Option C: Yes. God overpowers the will of each person, whether they want it or not.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): No. God changes the heart, so people come freely because he has made them willing.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Irresistible sounds like a kidnapping. The Confession describes a change of heart instead, and then the person walks in gladly.
- Block B, a wrong answer: Grace is not irresistible. People can resist the Holy Spirit, and many do.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that every good deed must be credited to the grace of God in Christ (Remonstrance Art. IV), but that in the way it works, "it is not irresistible" (Remonstrance Art. IV), since it is written of many that they have resisted the Holy Ghost. Reformed churches say that God's call changes the will, so it does not fail.
- Block C, a wrong answer: Yes. God overpowers the will of each person, whether they want it or not.
  - Heading: Dragged in
  - Note: Nobody comes unwillingly. The Confession says of those God calls that "they come most freely, being made willing by his grace" (WCF 10.1). The Canons say this grace does not take away the will (Canons of Dort III/IV.16).
- Plain answer, after the blocks: No. God changes the heart, so a person who once said no now comes freely, because God has made them willing. His grace works so surely that it does not fail, yet no one is dragged.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 7.2. Limit 8.0. Exception: none.
- Plain answer: grade 3.2. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says God calls all those he has predestined to life, by his Word and Spirit, out of sin and death. He takes away their heart of stone and gives them a heart of flesh, and he renews their wills. It adds that "they come most freely, being made willing by his grace" (WCF 10.1). | **WCF 10.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: All those whom God hath predestinated unto life, and those only, he is pleased, in his appointed and accepted time, effectually to call, by his Word and Spirit, out of that state of sin and death, in which they are by nature, to grace and salvation by Jesus Christ; enlightening their minds, spiritually and savingly, to understand the things of God; taking away their heart of stone, and giving unto them an heart of flesh; renewing their wills, and by his almighty power determining them to that which is good, and effectually drawing them to Jesus Christ; yet so as **they come most freely, being made willing by his grace**. |
| The Canons of Dort call this new birth a supernatural work, "most powerful, and at the same time most delightful" (Canons of Dort III/IV.12). They say it is not done merely by outside preaching or moral persuasion, and that all in whose hearts God works in this way do believe. The will thus renewed becomes itself active, so the person is rightly said to believe and repent (Canons of Dort III/IV.12). | **Canons of Dort III/IV.12** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: And this is the regeneration so highly celebrated in Scripture and denominated a new creation: a resurrection from the dead; a making alive, which God works in us without our aid. But this is nowise effected merely by the external preaching of the gospel, by moral suasion, or such a mode of operation that, after God has performed his part, it still remains in the power of man to be regenerated or not, to be converted or to continue unconverted; but it is evidently a supernatural work, **most powerful, and at the same time most delightful**, astonishing, mysterious, and ineffable; not inferior in efficacy to creation or the resurrection from the dead, as the Scripture inspired by the author of this work declares; so that all in whose hearts God works in this marvelous manner are certainly, infallibly, and effectually regenerated, and do actually believe. Whereupon the will thus renewed is not only actuated and influenced by God, but, in consequence of this influence, becomes itself active. Wherefore, also, man is himself rightly said to believe and repent, by virtue of that grace received.<br><br>**Canons of Dort III/IV.12** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: And this is the regeneration so highly celebrated in Scripture and denominated a new creation: a resurrection from the dead; a making alive, which God works in us without our aid. But this is nowise effected merely by the external preaching of the gospel, by moral suasion, or such a mode of operation that, after God has performed his part, it still remains in the power of man to be regenerated or not, to be converted or to continue unconverted; but it is evidently a supernatural work, most powerful, and at the same time most delightful, astonishing, mysterious, and ineffable; not inferior in efficacy to creation or the resurrection from the dead, as the Scripture inspired by the author of this work declares; so that all in whose hearts God works in this marvelous manner are certainly, infallibly, and effectually regenerated, and do actually believe. Whereupon the will thus renewed is not only actuated and influenced by God, but, in consequence of this influence, becomes itself active. Wherefore, also, man is himself rightly said to believe and repent, by virtue of that grace received. |
| The Canons say the same in another place. The grace of regeneration does not treat people like blocks of wood, and it does not take away the will or do violence to it. It heals the will and bends it, sweetly and powerfully (Canons of Dort III/IV.16). | **Canons of Dort III/IV.16** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: But as man by the fall did not cease to be a creature endowed with understanding and will, nor did sin, which pervaded the whole race of mankind, deprive him of the human nature, but brought upon him depravity and spiritual death; so also this grace of regeneration does not treat men as senseless stocks and blocks, nor take away their will and its properties, neither does violence thereto; but spiritually quickens, heals, corrects, and at the same time sweetly and powerfully bends it, that where carnal rebellion and resistance formerly prevailed a ready and sincere spiritual obedience begins to reign; in which the true and spiritual restoration and freedom of our will consist. Wherefore, unless the admirable Author of every good work wrought in us, man could have no hope of recovering from his fall by his own free will, by the abuse of which, in a state of innocence, he plunged himself into ruin. |
| So the word irresistible does not mean the will is skipped. It means that when God works in this way, his grace does not fail. The verse shown below pictures God's people as willing on his day of battle. The Confession and the Canons say where that willingness comes from. | No source: plain wording. |
| [Bible verse block] Your people shall be willing on Your day of battle. Arrayed in holy splendor, from the womb of the dawn, to You belongs the dew of Your youth. [reference line: Psalm 110:3 (BSB)] | **Psalm 110:3 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **Your people shall be willing on Your day of battle. Arrayed in holy splendor, from the womb of the dawn, to You belongs the dew of Your youth.** |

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

- Text: No. God changes the heart, so people come freely because he has made them willing.
- Reading level of the text: grade 3.1. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: Grace is not irresistible. People can resist the Holy Spirit, and many do.
- Reading level of the text: grade 6.9. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that every good deed must be credited to the grace of God in Christ (Remonstrance Art. IV), but that in the way it works, "it is not irresistible" (Remonstrance Art. IV), since it is written of many that they have resisted the Holy Ghost. Reformed churches say that God's call changes the will, so it does not fail.
- Reading level of the note: grade 6.9. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that every good deed must be credited to the grace of God in Christ (Remonstrance Art. IV), but that in the way it works, "it is not irresistible" (Remonstrance Art. IV), since it is written of many that they have resisted the Holy Ghost. Reformed churches say that God's call changes the will, so it does not fail. | **Remonstrance Art. IV** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: That this grace of God is the beginning, continuance, and accomplishment of all good, even to this extent, that the regenerate man himself, without prevenient or assisting, awakening, following and cooperative grace, can neither think, will, nor do good, nor withstand any temptations to evil; so that all good deeds or movements, that can be conceived, must be ascribed to the grace of God in Christ. But as respects the mode of the operation of this grace, it is not irresistible, inasmuch as it is written concerning many, that they have resisted the Holy Ghost. Acts vii., and elsewhere in many places.<br><br>**Remonstrance Art. IV** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That this grace of God is the beginning, continuance, and accomplishment of all good, even to this extent, that the regenerate man himself, without prevenient or assisting, awakening, following and cooperative grace, can neither think, will, nor do good, nor withstand any temptations to evil; so that all good deeds or movements, that can be conceived, must be ascribed to the grace of God in Christ. But as respects the mode of the operation of this grace, **it is not irresistible**, inasmuch as it is written concerning many, that they have resisted the Holy Ghost. Acts vii., and elsewhere in many places. |

**Option 3. Wrong, error: Dragged in**

- Text: Yes. God overpowers the will of each person, whether they want it or not.
- Reading level of the text: grade 3.2. Limit 8.0. Exception: none.
- Note, as players read it: Nobody comes unwillingly. The Confession says of those God calls that "they come most freely, being made willing by his grace" (WCF 10.1). The Canons say this grace does not take away the will (Canons of Dort III/IV.16).
- Reading level of the note: grade 3.9. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Nobody comes unwillingly. The Confession says of those God calls that "they come most freely, being made willing by his grace" (WCF 10.1). The Canons say this grace does not take away the will (Canons of Dort III/IV.16). | **WCF 10.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: All those whom God hath predestinated unto life, and those only, he is pleased, in his appointed and accepted time, effectually to call, by his Word and Spirit, out of that state of sin and death, in which they are by nature, to grace and salvation by Jesus Christ; enlightening their minds, spiritually and savingly, to understand the things of God; taking away their heart of stone, and giving unto them an heart of flesh; renewing their wills, and by his almighty power determining them to that which is good, and effectually drawing them to Jesus Christ; yet so as **they come most freely, being made willing by his grace**.<br><br>**Canons of Dort III/IV.16** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: But as man by the fall did not cease to be a creature endowed with understanding and will, nor did sin, which pervaded the whole race of mankind, deprive him of the human nature, but brought upon him depravity and spiritual death; so also this grace of regeneration does not treat men as senseless stocks and blocks, nor take away their will and its properties, neither does violence thereto; but spiritually quickens, heals, corrects, and at the same time sweetly and powerfully bends it, that where carnal rebellion and resistance formerly prevailed a ready and sincere spiritual obedience begins to reign; in which the true and spiritual restoration and freedom of our will consist. Wherefore, unless the admirable Author of every good work wrought in us, man could have no hope of recovering from his fall by his own free will, by the abuse of which, in a state of innocence, he plunged himself into ruin. |

- Section flags in the notes (information only): none.

## Card 6: A Wayside Question (pool.total-depravity)

Voice: plain. Tone: wry. Record id: pool.total-depravity.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Does 'total depravity' mean everyone is as bad as possible?
- Quip: Your kind neighbor is not a secret monster. Total depravity says sin touches every part of us, not that anyone is as bad as possible.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. It means sin has touched every part of a person, so no one can turn to God or please him by their own strength. Some light of nature remains, so people still do things that are good for others.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The word total is about how far sin reaches, not about how bad each person is. The Westminster Confession describes the damage in strong words. From our original corruption, it says, we are "utterly indisposed, disabled, and made opposite to all good, and wholly inclined to all evil" (WCF 6.4), and from it come all our actual sins.
- Paragraph 2: The Confession says what this means for the will. A natural person, being averse to spiritual good and dead in sin, cannot convert himself or prepare himself for conversion by his own strength (WCF 9.3).
- Paragraph 3: The Canons of Dort say that something remains. Since the fall, a person still has "the glimmerings of natural light" (Canons of Dort III/IV.4), by which he keeps some knowledge of God and of natural things, knows the difference between good and evil, and shows some regard for virtue and for good order in society. But the Canons say this light cannot bring anyone to a saving knowledge of God or to true conversion. A person cannot even use it aright in things natural and civil, and he pollutes it in many ways, so that he is without excuse before God (Canons of Dort III/IV.4).
- Paragraph 4: The Confession says the same about deeds. The works of people who do not believe may be things God commands, and may be of good use to themselves and to others. But they do not come from a heart made pure by faith, and they are not done in the right way or for the right end, which is the glory of God. So the Confession calls them sinful, and says they cannot please God or make a person fit to receive grace from him. It adds that leaving such works undone is more sinful still (WCF 16.7).
- Paragraph 5: Paul speaks of a conscience at work in people who do not have the law. In the verse shown below, they show that the work of the law is written on their hearts. Yet the same letter says that no one will be justified in God's sight by works of the law (Romans 3:20 (BSB)).
- Bible verse, the whole verse: So they show that the work of the law is written on their hearts, their consciences also bearing witness, and their thoughts either accusing or defending them
- Reference line under the verse: Romans 2:15 (BSB)
- Talk it over: Think of the kindest person you know. Is there still something they need help with?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Does 'total depravity' mean everyone is as bad as possible?
- Prompt: Which would Reformed Christians say?
- Option A: No. Sin reaches every part of a person, yet some light of nature remains, so people still do things that help others.
- Option B: Yes. Everyone is as wicked as they could possibly be, with no good left in anyone.
- Option C: No. People are basically good, and a little effort is all they need to turn to God.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): No. Sin reaches every part of a person, yet some light of nature remains, so people still do things that help others.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Your kind neighbor is not a secret monster. Total depravity says sin touches every part of us, not that anyone is as bad as possible.
- Block B, a wrong answer: Yes. Everyone is as wicked as they could possibly be, with no good left in anyone.
  - Heading: As bad as possible
  - Note: The Canons say that since the fall there remain in man "the glimmerings of natural light" (Canons of Dort III/IV.4), with some regard for virtue and good order in society (Canons of Dort III/IV.4). The Confession says the deeds of people who do not believe may be of good use to themselves and others (WCF 16.7).
- Block C, a wrong answer: No. People are basically good, and a little effort is all they need to turn to God.
  - Heading: Basically good
  - Note: Total does not mean as bad as possible, but it does mean no part of us is left untouched. The Confession says a natural person is "not able, by his own strength, to convert himself, or to prepare himself thereunto" (WCF 9.3), and Paul says no one will be justified by works of the law (Romans 3:20 (BSB)).
- Plain answer, after the blocks: No. It means sin has touched every part of a person, so no one can turn to God or please him by their own strength. Some light of nature remains, so people still do things that are good for others.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 7.2. Limit 8.0. Exception: none.
- Plain answer: grade 3.5. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The word total is about how far sin reaches, not about how bad each person is. The Westminster Confession describes the damage in strong words. From our original corruption, it says, we are "utterly indisposed, disabled, and made opposite to all good, and wholly inclined to all evil" (WCF 6.4), and from it come all our actual sins. | **WCF 6.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: From this original corruption, whereby we are **utterly indisposed, disabled, and made opposite to all good, and wholly inclined to all evil**, do proceed all actual transgressions. |
| The Confession says what this means for the will. A natural person, being averse to spiritual good and dead in sin, cannot convert himself or prepare himself for conversion by his own strength (WCF 9.3). | **WCF 9.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Man, by his fall into a state of sin, hath wholly lost all ability of will to any spiritual good accompanying salvation; so as a natural man, being altogether averse from that good, and dead in sin, is not able, by his own strength, to convert himself, or to prepare himself thereunto. |
| The Canons of Dort say that something remains. Since the fall, a person still has "the glimmerings of natural light" (Canons of Dort III/IV.4), by which he keeps some knowledge of God and of natural things, knows the difference between good and evil, and shows some regard for virtue and for good order in society. But the Canons say this light cannot bring anyone to a saving knowledge of God or to true conversion. A person cannot even use it aright in things natural and civil, and he pollutes it in many ways, so that he is without excuse before God (Canons of Dort III/IV.4). | **Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: There remain, however, in man since the fall, **the glimmerings of natural light**, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers some regard for virtue, good order in society, and for maintaining an orderly external deportment. But so far is this light of nature from being sufficient to bring him to a saving knowledge of God, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God.<br><br>**Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: There remain, however, in man since the fall, the glimmerings of natural light, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers some regard for virtue, good order in society, and for maintaining an orderly external deportment. But so far is this light of nature from being sufficient to bring him to a saving knowledge of God, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God. |
| The Confession says the same about deeds. The works of people who do not believe may be things God commands, and may be of good use to themselves and to others. But they do not come from a heart made pure by faith, and they are not done in the right way or for the right end, which is the glory of God. So the Confession calls them sinful, and says they cannot please God or make a person fit to receive grace from him. It adds that leaving such works undone is more sinful still (WCF 16.7). | **WCF 16.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: Works done by unregenerate men, although for the matter of them they may be things which God commands, and of good use both to themselves and others; yet because they proceed not from a heart purified by faith, nor are done in a right manner, according to the Word, nor to a right end, the glory of God; they are therefore sinful, and can not please God, or make a man meet to receive grace from God. And yet their neglect of them is more sinful and displeasing unto God. |
| Paul speaks of a conscience at work in people who do not have the law. In the verse shown below, they show that the work of the law is written on their hearts. Yet the same letter says that no one will be justified in God's sight by works of the law (Romans 3:20 (BSB)). | **Romans 3:20 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Therefore no one will be justified in His sight by works of the law. For the law merely brings awareness of sin. |
| [Bible verse block] So they show that the work of the law is written on their hearts, their consciences also bearing witness, and their thoughts either accusing or defending them [reference line: Romans 2:15 (BSB)] | **Romans 2:15 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **So they show that the work of the law is written on their hearts, their consciences also bearing witness, and their thoughts either accusing or defending them** |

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

- Text: No. Sin reaches every part of a person, yet some light of nature remains, so people still do things that help others.
- Reading level of the text: grade 4.8. Limit 8.0. Exception: none.

**Option 2. Wrong, error: As bad as possible**

- Text: Yes. Everyone is as wicked as they could possibly be, with no good left in anyone.
- Reading level of the text: grade 3.0. Limit 8.0. Exception: none.
- Note, as players read it: The Canons say that since the fall there remain in man "the glimmerings of natural light" (Canons of Dort III/IV.4), with some regard for virtue and good order in society (Canons of Dort III/IV.4). The Confession says the deeds of people who do not believe may be of good use to themselves and others (WCF 16.7).
- Reading level of the note: grade 7.9. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Canons say that since the fall there remain in man "the glimmerings of natural light" (Canons of Dort III/IV.4), with some regard for virtue and good order in society (Canons of Dort III/IV.4). The Confession says the deeds of people who do not believe may be of good use to themselves and others (WCF 16.7). | **Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: There remain, however, in man since the fall, **the glimmerings of natural light**, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers some regard for virtue, good order in society, and for maintaining an orderly external deportment. But so far is this light of nature from being sufficient to bring him to a saving knowledge of God, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God.<br><br>**Canons of Dort III/IV.4** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: There remain, however, in man since the fall, the glimmerings of natural light, whereby he retains some knowledge of God, of natural things, and of the difference between good and evil, and discovers some regard for virtue, good order in society, and for maintaining an orderly external deportment. But so far is this light of nature from being sufficient to bring him to a saving knowledge of God, and to true conversion, that he is incapable of using it aright even in things natural and civil. Nay farther, this light, such as it is, man in various ways renders wholly polluted, and holds it [back] in unrighteousness; by doing which he becomes inexcusable before God.<br><br>**WCF 16.7** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: Works done by unregenerate men, although for the matter of them they may be things which God commands, and of good use both to themselves and others; yet because they proceed not from a heart purified by faith, nor are done in a right manner, according to the Word, nor to a right end, the glory of God; they are therefore sinful, and can not please God, or make a man meet to receive grace from God. And yet their neglect of them is more sinful and displeasing unto God. |

**Option 3. Wrong, error: Basically good**

- Text: No. People are basically good, and a little effort is all they need to turn to God.
- Reading level of the text: grade 3.7. Limit 8.0. Exception: none.
- Note, as players read it: Total does not mean as bad as possible, but it does mean no part of us is left untouched. The Confession says a natural person is "not able, by his own strength, to convert himself, or to prepare himself thereunto" (WCF 9.3), and Paul says no one will be justified by works of the law (Romans 3:20 (BSB)).
- Reading level of the note: grade 7.1. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Total does not mean as bad as possible, but it does mean no part of us is left untouched. The Confession says a natural person is "not able, by his own strength, to convert himself, or to prepare himself thereunto" (WCF 9.3), and Paul says no one will be justified by works of the law (Romans 3:20 (BSB)). | **WCF 9.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Man, by his fall into a state of sin, hath wholly lost all ability of will to any spiritual good accompanying salvation; so as a natural man, being altogether averse from that good, and dead in sin, is **not able, by his own strength, to convert himself, or to prepare himself thereunto**.<br><br>**Romans 3:20 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Therefore no one will be justified in His sight by works of the law. For the law merely brings awareness of sin. |

- Section flags in the notes (information only): none.

## Card 7: A Wayside Question (pool.individual-or-church)

Voice: plain. Tone: wry. Record id: pool.individual-or-church.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Is election about individuals or about the church as a group?
- Quip: Election is not a list of loners. The Canons speak of a certain number of persons, and the Confession gathers them all into one church.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: It is about individuals who become one church. God chose a certain number of persons in Christ, and he gathers them into one under Christ as their head. So election is personal, and it is never private.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Canons of Dort say that God, out of mere grace, chose from the whole human race, which had fallen into sin through its own fault, "a certain number of persons to redemption in Christ" (Canons of Dort I.7). They add that God appointed Christ from eternity as the Mediator and head of the elect, and as the foundation of salvation (Canons of Dort I.7).
- Paragraph 2: The Westminster Confession speaks the same way. It says that the angels and men who are predestined are "particularly and unchangeably designed" (WCF 3.4), and that their number is so certain and definite that it cannot be increased or diminished (WCF 3.4).
- Paragraph 3: The Confession then speaks of the church. The universal church, which is invisible, consists of the whole number of the elect, who have been, are, or shall be gathered into one under Christ, the head of it. It is his spouse and his body (WCF 25.1). The persons chosen are not left apart from one another.
- Paragraph 4: Some readers prefer to speak of election mainly as God's choice of a people in Christ, with each person sharing in it by being joined to him. Paul writes in the plural when he says that God chose us in Christ before the foundation of the world (Ephesians 1:4 (BSB)). The Confession and the Canons keep both sides: they speak of particular persons, and they say those persons are gathered into one body.
- Paragraph 5: The Canons end their account of election with the verse shown below (Canons of Dort I.7). It follows those whom God predestined through every step to glory: called, justified, glorified. A group is named, and every one in it arrives.
- Bible verse, the whole verse: And those He predestined, He also called; those He called, He also justified; those He justified, He also glorified.
- Reference line under the verse: Romans 8:30 (BSB)
- Talk it over: Think of a family or team you belong to. How are you your own person and part of the group at the same time?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Is election about individuals or about the church as a group?
- Prompt: Which would Reformed Christians say?
- Option A: Particular people. God chose a certain number of persons in Christ, and together they make up his church.
- Option B: A group. God chose those who believe in Christ and keep believing, and each person joins them by faith.
- Option C: Individuals only. Each chosen person stands alone, and the church has nothing to do with it.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Particular people. God chose a certain number of persons in Christ, and together they make up his church.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Election is not a list of loners. The Canons speak of a certain number of persons, and the Confession gathers them all into one church.
- Block B, a wrong answer: A group. God chose those who believe in Christ and keep believing, and each person joins them by faith.
  - Heading: Not the Reformed answer
  - Note: This is the Arminian view. The Remonstrance of 1610 says that God decided, before the foundation of the world, to save in Christ "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end" (Remonstrance Art. I). Reformed churches say that God chose particular persons, and that the church is the whole number of them.
- Block C, a wrong answer: Individuals only. Each chosen person stands alone, and the church has nothing to do with it.
  - Heading: Chosen alone
  - Note: No one is chosen to stand alone. The Confession says the universal church "consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof" (WCF 25.1), and the Canons call Christ the head of the elect (Canons of Dort I.7).
- Plain answer, after the blocks: It is about individuals who become one church. God chose a certain number of persons in Christ, and he gathers them into one under Christ as their head. So election is personal, and it is never private.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 6.3. Limit 8.0. Exception: none.
- Plain answer: grade 6.4. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Canons of Dort say that God, out of mere grace, chose from the whole human race, which had fallen into sin through its own fault, "a certain number of persons to redemption in Christ" (Canons of Dort I.7). They add that God appointed Christ from eternity as the Mediator and head of the elect, and as the foundation of salvation (Canons of Dort I.7). | **Canons of Dort I.7** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Election is the unchangeable purpose of God, whereby, before the foundation of the world, he hath, out of mere grace, according to the sovereign good pleasure of his own will, chosen, from the whole human race, which had fallen through their own fault, from their primitive state of rectitude, into sin and destruction, **a certain number of persons to redemption in Christ**, whom he from eternity appointed the Mediator and head of the elect, and the foundation of salvation. This elect number, though by nature neither better nor more deserving than others, but with them involved in one common misery, God hath decreed to give to Christ to be saved by him, and effectually to call and draw them to his communion by his Word and Spirit; to bestow upon them true faith, justification, and sanctification; and having powerfully preserved them in the fellowship of his Son, finally to glorify them for the demonstration of his mercy, and for the praise of the riches of his glorious grace: as it is written, 'According as he hath chosen us in him before the foundation of the world, that we should be holy and without blame before him in love; having predestinated us unto the adoption of children by Jesus Christ to himself, according to the good pleasure of his will, to the praise of the glory of his grace wherein he hath made us accepted in the Beloved' (Eph. i. 4-6). And elsewhere, 'Whom he did predestinate, them he also called; and whom he called, them he also justified; and whom he justified, them he also glorified' (Rom. viii. 30).<br><br>**Canons of Dort I.7** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Election is the unchangeable purpose of God, whereby, before the foundation of the world, he hath, out of mere grace, according to the sovereign good pleasure of his own will, chosen, from the whole human race, which had fallen through their own fault, from their primitive state of rectitude, into sin and destruction, a certain number of persons to redemption in Christ, whom he from eternity appointed the Mediator and head of the elect, and the foundation of salvation. This elect number, though by nature neither better nor more deserving than others, but with them involved in one common misery, God hath decreed to give to Christ to be saved by him, and effectually to call and draw them to his communion by his Word and Spirit; to bestow upon them true faith, justification, and sanctification; and having powerfully preserved them in the fellowship of his Son, finally to glorify them for the demonstration of his mercy, and for the praise of the riches of his glorious grace: as it is written, 'According as he hath chosen us in him before the foundation of the world, that we should be holy and without blame before him in love; having predestinated us unto the adoption of children by Jesus Christ to himself, according to the good pleasure of his will, to the praise of the glory of his grace wherein he hath made us accepted in the Beloved' (Eph. i. 4-6). And elsewhere, 'Whom he did predestinate, them he also called; and whom he called, them he also justified; and whom he justified, them he also glorified' (Rom. viii. 30). |
| The Westminster Confession speaks the same way. It says that the angels and men who are predestined are "particularly and unchangeably designed" (WCF 3.4), and that their number is so certain and definite that it cannot be increased or diminished (WCF 3.4). | **WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: These angels and men, thus predestinated and foreordained, are **particularly and unchangeably designed**; and their number is so certain and definite that it can not be either increased or diminished.<br><br>**WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: These angels and men, thus predestinated and foreordained, are particularly and unchangeably designed; and their number is so certain and definite that it can not be either increased or diminished. |
| The Confession then speaks of the church. The universal church, which is invisible, consists of the whole number of the elect, who have been, are, or shall be gathered into one under Christ, the head of it. It is his spouse and his body (WCF 25.1). The persons chosen are not left apart from one another. | **WCF 25.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The catholic or universal Church, which is invisible, consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof; and is the spouse, the body, the fullness of him that filleth all in all. |
| Some readers prefer to speak of election mainly as God's choice of a people in Christ, with each person sharing in it by being joined to him. Paul writes in the plural when he says that God chose us in Christ before the foundation of the world (Ephesians 1:4 (BSB)). The Confession and the Canons keep both sides: they speak of particular persons, and they say those persons are gathered into one body. | **Ephesians 1:4 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For He chose us in Him before the foundation of the world to be holy and blameless in His presence. In love |
| The Canons end their account of election with the verse shown below (Canons of Dort I.7). It follows those whom God predestined through every step to glory: called, justified, glorified. A group is named, and every one in it arrives. | **Canons of Dort I.7** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Election is the unchangeable purpose of God, whereby, before the foundation of the world, he hath, out of mere grace, according to the sovereign good pleasure of his own will, chosen, from the whole human race, which had fallen through their own fault, from their primitive state of rectitude, into sin and destruction, a certain number of persons to redemption in Christ, whom he from eternity appointed the Mediator and head of the elect, and the foundation of salvation. This elect number, though by nature neither better nor more deserving than others, but with them involved in one common misery, God hath decreed to give to Christ to be saved by him, and effectually to call and draw them to his communion by his Word and Spirit; to bestow upon them true faith, justification, and sanctification; and having powerfully preserved them in the fellowship of his Son, finally to glorify them for the demonstration of his mercy, and for the praise of the riches of his glorious grace: as it is written, 'According as he hath chosen us in him before the foundation of the world, that we should be holy and without blame before him in love; having predestinated us unto the adoption of children by Jesus Christ to himself, according to the good pleasure of his will, to the praise of the glory of his grace wherein he hath made us accepted in the Beloved' (Eph. i. 4-6). And elsewhere, 'Whom he did predestinate, them he also called; and whom he called, them he also justified; and whom he justified, them he also glorified' (Rom. viii. 30). |
| [Bible verse block] And those He predestined, He also called; those He called, He also justified; those He justified, He also glorified. [reference line: Romans 8:30 (BSB)] | **Romans 8:30 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **And those He predestined, He also called; those He called, He also justified; those He justified, He also glorified.** |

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

- Text: Particular people. God chose a certain number of persons in Christ, and together they make up his church.
- Reading level of the text: grade 5.6. Limit 8.0. Exception: none.

**Option 2. Wrong, tradition: arminian**

- Text: A group. God chose those who believe in Christ and keep believing, and each person joins them by faith.
- Reading level of the text: grade 2.4. Limit 8.0. Exception: none.
- Note, as players read it: This is the Arminian view. The Remonstrance of 1610 says that God decided, before the foundation of the world, to save in Christ "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end" (Remonstrance Art. I). Reformed churches say that God chose particular persons, and that the church is the whole number of them.
- Reading level of the note: grade 6.1. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| This is the Arminian view. The Remonstrance of 1610 says that God decided, before the foundation of the world, to save in Christ "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end" (Remonstrance Art. I). Reformed churches say that God chose particular persons, and that the church is the whole number of them. | **Remonstrance Art. I** (The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion); retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, to save in Christ, for Christ's sake, and through Christ, **those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end**; and, on the other hand, to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ, according to the word of the gospel in John iii. 36: 'He that believeth on the Son hath everlasting life: and he that believeth not the Son shall not see life; but the wrath of God abideth on him,' and according to other passages of Scripture also. |

**Option 3. Wrong, error: Chosen alone**

- Text: Individuals only. Each chosen person stands alone, and the church has nothing to do with it.
- Reading level of the text: grade 5.2. Limit 8.0. Exception: none.
- Note, as players read it: No one is chosen to stand alone. The Confession says the universal church "consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof" (WCF 25.1), and the Canons call Christ the head of the elect (Canons of Dort I.7).
- Reading level of the note: grade 5.3. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| No one is chosen to stand alone. The Confession says the universal church "consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof" (WCF 25.1), and the Canons call Christ the head of the elect (Canons of Dort I.7). | **WCF 25.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The catholic or universal Church, which is invisible, **consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof**; and is the spouse, the body, the fullness of him that filleth all in all.<br><br>**Canons of Dort I.7** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Election is the unchangeable purpose of God, whereby, before the foundation of the world, he hath, out of mere grace, according to the sovereign good pleasure of his own will, chosen, from the whole human race, which had fallen through their own fault, from their primitive state of rectitude, into sin and destruction, a certain number of persons to redemption in Christ, whom he from eternity appointed the Mediator and head of the elect, and the foundation of salvation. This elect number, though by nature neither better nor more deserving than others, but with them involved in one common misery, God hath decreed to give to Christ to be saved by him, and effectually to call and draw them to his communion by his Word and Spirit; to bestow upon them true faith, justification, and sanctification; and having powerfully preserved them in the fellowship of his Son, finally to glorify them for the demonstration of his mercy, and for the praise of the riches of his glorious grace: as it is written, 'According as he hath chosen us in him before the foundation of the world, that we should be holy and without blame before him in love; having predestinated us unto the adoption of children by Jesus Christ to himself, according to the good pleasure of his will, to the praise of the glory of his grace wherein he hath made us accepted in the Beloved' (Eph. i. 4-6). And elsewhere, 'Whom he did predestinate, them he also called; and whom he called, them he also justified; and whom he justified, them he also glorified' (Rom. viii. 30). |

- Section flags in the notes (information only): none.

## Card 8: A Wayside Question (pool.why-the-cross)

Voice: plain. Tone: wry. Record id: pool.why-the-cross.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If God chose us, why did Jesus need to die?
- Quip: A plan with no road goes nowhere. The Confession says God chose his people for glory and chose the way there too: the cross.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: Because the cross is part of the plan, not a rival to it. God chose his people for glory and also planned the way there: Christ redeems them by his death. In it he fully satisfied God's justice, so those he chose are forgiven and brought home.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession says that as God appointed the elect to glory, he also foreordained all the means to it (WCF 3.6). Christ is among those means. Those who are elected, "being fallen in Adam, are redeemed by Christ" (WCF 3.6). They are then called to faith by his Spirit, and are justified, adopted, sanctified, and kept by his power through faith unto salvation.
- Paragraph 2: The Confession says what the cross did. By his perfect obedience and the sacrifice of himself, Christ fully satisfied the justice of his Father. He purchased not only reconciliation but an everlasting inheritance in the kingdom of heaven, for all those whom the Father has given him (WCF 8.5).
- Paragraph 3: It adds that Christ certainly and effectually applies this redemption to all those for whom he purchased it. He makes intercession for them, and persuades them by his Spirit to believe and obey (WCF 8.8).
- Paragraph 4: The Canons of Dort say it was the will of God the Father that the saving power of his Son's death should reach the elect, and that Christ should give them "faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death" (Canons of Dort II.8). Even faith, on this view, is a gift that the cross bought (Canons of Dort II.8).
- Paragraph 5: The Heidelberg Catechism puts the same truth in the first person. It says my only comfort is that I belong to my faithful Saviour, who with his precious blood has fully satisfied for all my sins (Heidelberg Catechism Q1). Paul wrote the verse shown below in the same passage in which he says that God chose us in Christ (Ephesians 1:4 (BSB)). There he says we have redemption through his blood, so in this letter choosing and redeeming belong together.
- Bible verse, the whole verse: In Him we have redemption through His blood, the forgiveness of our trespasses, according to the riches of His grace
- Reference line under the verse: Ephesians 1:7 (BSB)
- Talk it over: Think of a gift someone gave you that cost them a lot. How did knowing the cost change the way you said thank you?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: If God chose us, why did Jesus need to die?
- Prompt: Which would Reformed Christians say?
- Option A: Because the cross is part of God's plan. He chose his people for glory and chose Christ's death as the way there.
- Option B: It was not needed. God chose us, so forgiveness was already settled without the cross.
- Option C: The cross changed God's mind. Jesus died to win over a God who did not want to save us.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): Because the cross is part of God's plan. He chose his people for glory and chose Christ's death as the way there.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: A plan with no road goes nowhere. The Confession says God chose his people for glory and chose the way there too: the cross.
- Block B, a wrong answer: It was not needed. God chose us, so forgiveness was already settled without the cross.
  - Heading: Cross not needed
  - Note: God chose the way as well as the goal. The Confession says those who are elected, "being fallen in Adam, are redeemed by Christ" (WCF 3.6), and that Christ fully satisfied the justice of his Father (WCF 8.5).
- Block C, a wrong answer: The cross changed God's mind. Jesus died to win over a God who did not want to save us.
  - Heading: Cross wins God over
  - Note: The cross did not change God's mind. The Canons call it the "sovereign counsel and most gracious will and purpose of God the Father" (Canons of Dort II.8), that the death of his Son should bring the elect to salvation (Canons of Dort II.8).
- Plain answer, after the blocks: Because the cross is part of the plan, not a rival to it. God chose his people for glory and also planned the way there: Christ redeems them by his death. In it he fully satisfied God's justice, so those he chose are forgiven and brought home.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.3. Limit 8.0. Exception: none.
- Plain answer: grade 5.3. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession says that as God appointed the elect to glory, he also foreordained all the means to it (WCF 3.6). Christ is among those means. Those who are elected, "being fallen in Adam, are redeemed by Christ" (WCF 3.6). They are then called to faith by his Spirit, and are justified, adopted, sanctified, and kept by his power through faith unto salvation. | **WCF 3.6** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto. Wherefore they who are elected, being fallen in Adam, are redeemed by Christ, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only.<br><br>**WCF 3.6** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto. Wherefore they who are elected, **being fallen in Adam, are redeemed by Christ**, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only. |
| The Confession says what the cross did. By his perfect obedience and the sacrifice of himself, Christ fully satisfied the justice of his Father. He purchased not only reconciliation but an everlasting inheritance in the kingdom of heaven, for all those whom the Father has given him (WCF 8.5). | **WCF 8.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: The Lord Jesus, by his perfect obedience and sacrifice of himself, which he through the eternal Spirit once offered up unto God, hath fully satisfied the justice of his Father, and purchased not only reconciliation, but an everlasting inheritance in the kingdom of heaven, for all those whom the Father hath given unto him. |
| It adds that Christ certainly and effectually applies this redemption to all those for whom he purchased it. He makes intercession for them, and persuades them by his Spirit to believe and obey (WCF 8.8). | **WCF 8.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: To all those for whom Christ hath purchased redemption he doth certainly and effectually apply and communicate the same; making intercession for them, and revealing unto them, in and by the Word, the mysteries of salvation; effectually persuading them by his Spirit to believe and obey; and governing their hearts by his Word and Spirit; overcoming all their enemies by his almighty power and wisdom, in such manner and ways as are most consonant to his wonderful and unsearchable dispensation. |
| The Canons of Dort say it was the will of God the Father that the saving power of his Son's death should reach the elect, and that Christ should give them "faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death" (Canons of Dort II.8). Even faith, on this view, is a gift that the cross bought (Canons of Dort II.8). | **Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, all those, and those only, who were from eternity chosen to salvation, and given to him by the Father; that he should confer upon them **faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death**; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever.<br><br>**Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, all those, and those only, who were from eternity chosen to salvation, and given to him by the Father; that he should confer upon them faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever. |
| The Heidelberg Catechism puts the same truth in the first person. It says my only comfort is that I belong to my faithful Saviour, who with his precious blood has fully satisfied for all my sins (Heidelberg Catechism Q1). Paul wrote the verse shown below in the same passage in which he says that God chose us in Christ (Ephesians 1:4 (BSB)). There he says we have redemption through his blood, so in this letter choosing and redeeming belong together. | **Heidelberg Catechism Q1** (German text of 1563 with the parallel English text, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Question: What is thy only comfort in life and in death? Answer: That I, with body and soul, both in life and in death, am not my own, but belong to my faithful Saviour Jesus Christ, who with his precious blood has fully satisfied for all my sins, and redeemed me from all the power of the devil; and so preserves me that without the will of my Father in heaven not a hair can fall from my head; yea, that all things must work together for my salvation. Wherefore, by his Holy Spirit, he also assures me of eternal life, and makes me heartily willing and ready henceforth to live unto him.<br><br>**Ephesians 1:4 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For He chose us in Him before the foundation of the world to be holy and blameless in His presence. In love |
| [Bible verse block] In Him we have redemption through His blood, the forgiveness of our trespasses, according to the riches of His grace [reference line: Ephesians 1:7 (BSB)] | **Ephesians 1:7 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **In Him we have redemption through His blood, the forgiveness of our trespasses, according to the riches of His grace** |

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

- Text: Because the cross is part of God's plan. He chose his people for glory and chose Christ's death as the way there.
- Reading level of the text: grade 2.1. Limit 8.0. Exception: none.

**Option 2. Wrong, error: Cross not needed**

- Text: It was not needed. God chose us, so forgiveness was already settled without the cross.
- Reading level of the text: grade 4.6. Limit 8.0. Exception: none.
- Note, as players read it: God chose the way as well as the goal. The Confession says those who are elected, "being fallen in Adam, are redeemed by Christ" (WCF 3.6), and that Christ fully satisfied the justice of his Father (WCF 8.5).
- Reading level of the note: grade 5.4. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| God chose the way as well as the goal. The Confession says those who are elected, "being fallen in Adam, are redeemed by Christ" (WCF 3.6), and that Christ fully satisfied the justice of his Father (WCF 8.5). | **WCF 3.6** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto. Wherefore they who are elected, **being fallen in Adam, are redeemed by Christ**, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only.<br><br>**WCF 8.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: The Lord Jesus, by his perfect obedience and sacrifice of himself, which he through the eternal Spirit once offered up unto God, hath fully satisfied the justice of his Father, and purchased not only reconciliation, but an everlasting inheritance in the kingdom of heaven, for all those whom the Father hath given unto him. |

**Option 3. Wrong, error: Cross wins God over**

- Text: The cross changed God's mind. Jesus died to win over a God who did not want to save us.
- Reading level of the text: grade 1.2. Limit 8.0. Exception: none.
- Note, as players read it: The cross did not change God's mind. The Canons call it the "sovereign counsel and most gracious will and purpose of God the Father" (Canons of Dort II.8), that the death of his Son should bring the elect to salvation (Canons of Dort II.8).
- Reading level of the note: grade 2.9. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The cross did not change God's mind. The Canons call it the "sovereign counsel and most gracious will and purpose of God the Father" (Canons of Dort II.8), that the death of his Son should bring the elect to salvation (Canons of Dort II.8). | **Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: For this was the **sovereign counsel and most gracious will and purpose of God the Father**, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, all those, and those only, who were from eternity chosen to salvation, and given to him by the Father; that he should confer upon them faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever.<br><br>**Canons of Dort II.8** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation: that is, it was the will of God, that Christ by the blood of the cross, whereby he confirmed the new covenant, should effectually redeem out of every people, tribe, nation, and language, all those, and those only, who were from eternity chosen to salvation, and given to him by the Father; that he should confer upon them faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death; should purge them from all sin, both original and actual, whether committed before or after believing; and having faithfully preserved them even to the end, should at last bring them free from every spot and blemish to the enjoyment of glory in his own presence forever. |

- Section flags in the notes (information only): none.

## Card 9: A Wayside Question (pool.limited-seats)

Voice: plain. Tone: wry. Record id: pool.limited-seats.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Are there only so many seats in heaven?
- Quip: Heaven has no sold-out sign. The number is certain, as the Confession says, yet Jesus says he will never drive away anyone who comes.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. The Confession says the number of those God chose is so certain and definite that it cannot grow or shrink. But that is not a limit that locks anyone out, because Jesus says he will never drive away the one who comes to him.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession speaks of a number when it speaks of those God chose. It says their number is "so certain and definite that it can not be either increased or diminished" (WCF 3.4).
- Paragraph 2: The Canons of Dort give the reason. God is most wise, unchangeable, omniscient, and omnipotent, so the election made by him cannot be interrupted or changed, recalled or annulled (Canons of Dort I.11). They add that "neither can the elect be cast away, nor their number diminished" (Canons of Dort I.11).
- Paragraph 3: The word number can sound like a quota, as if heaven were a theater with a fixed count of seats, and the first people in get them. Neither text says that. They speak of a purpose of God that does not change, and not of a ceiling that turns people away.
- Paragraph 4: Jesus speaks of the people the Father gives him. They will all come to him, and the one who comes to him he will never drive away (John 6:37 (BSB)). The number is God's, and the welcome is real.
- Paragraph 5: The verse shown below comes from the parable of the great banquet. A servant tells his master that what he ordered has been done, and that there is still room. In the next verse the master sends the servant out again, to bring more guests in so that his house will be full (Luke 14:23 (BSB)). The picture is of a host who wants a full house.
- Bible verse, the whole verse: 'Sir,' the servant replied, 'what you ordered has been done, and there is still room.'
- Reference line under the verse: Luke 14:22 (BSB)
- Talk it over: Think of a party where the host was glad you came. What made you feel welcome?
- Buttons: [Show less] [Continue]

### Pick view (Quiz mode on)

What players see when Quiz mode is On and this card opens, before anything is chosen. This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.

- Space: ? A Wayside Question
- Frame label: What Reformed Christians say
- Question: Are there only so many seats in heaven?
- Prompt: Which would Reformed Christians say?
- Option A: No. God's number is certain, but it is not a limit that shuts anyone out, because Jesus never drives away anyone who comes.
- Option B: Yes. Heaven fills up first come, first served, and latecomers are turned away.
- Option C: No. God has no one in particular in mind, so the number is left open and can change.
- Footer button: [Pass and show the answer]. There is no quip, no plain answer and no Continue button yet.
- A tap on an option commits at once, with no confirm step. A second tap does nothing.

### Reveal after a right answer (Quiz mode on)

What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.

- Result line: Correct.
- Block A, the right answer (gold border, check mark): No. God's number is certain, but it is not a limit that shuts anyone out, because Jesus never drives away anyone who comes.
  - Status row: [check mark] Correct answer [Your pick]
  - Quip, beside the right answer: Heaven has no sold-out sign. The number is certain, as the Confession says, yet Jesus says he will never drive away anyone who comes.
- Block B, a wrong answer: Yes. Heaven fills up first come, first served, and latecomers are turned away.
  - Heading: First come, first served
  - Note: Nothing in the texts says seats go to whoever arrives first. The Confession says the number is "so certain and definite that it can not be either increased or diminished" (WCF 3.4), and Jesus says he will never drive away the one who comes (John 6:37 (BSB)).
- Block C, a wrong answer: No. God has no one in particular in mind, so the number is left open and can change.
  - Heading: Number left open
  - Note: The Confession says those God chose are "particularly and unchangeably designed" (WCF 3.4). The Canons say the election made by him "can neither be interrupted nor changed, recalled nor annulled" (Canons of Dort I.11).
- Plain answer, after the blocks: No. The Confession says the number of those God chose is so certain and definite that it cannot grow or shrink. But that is not a limit that locks anyone out, because Jesus says he will never drive away the one who comes to him.
- Footer note above Continue: none for this card in the preview game.
- Buttons: [Go deeper] [Continue]
- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "Your pick" on the tapped block and the result line "Not this time. No penalty."; Pass shows no "Your pick" tag and the result line "Passed. No penalty.".

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 5.8. Limit 8.0. Exception: none.
- Plain answer: grade 5.5. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q1 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession speaks of a number when it speaks of those God chose. It says their number is "so certain and definite that it can not be either increased or diminished" (WCF 3.4). | **WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: These angels and men, thus predestinated and foreordained, are particularly and unchangeably designed; and their number is **so certain and definite that it can not be either increased or diminished**. |
| The Canons of Dort give the reason. God is most wise, unchangeable, omniscient, and omnipotent, so the election made by him cannot be interrupted or changed, recalled or annulled (Canons of Dort I.11). They add that "neither can the elect be cast away, nor their number diminished" (Canons of Dort I.11). | **Canons of Dort I.11** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: And as God himself is most wise, unchangeable, omniscient, and omnipotent, so the election made by him can neither be interrupted nor changed, recalled nor annulled; neither can the elect be cast away, nor their number diminished.<br><br>**Canons of Dort I.11** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: And as God himself is most wise, unchangeable, omniscient, and omnipotent, so the election made by him can neither be interrupted nor changed, recalled nor annulled; **neither can the elect be cast away, nor their number diminished**. |
| The word number can sound like a quota, as if heaven were a theater with a fixed count of seats, and the first people in get them. Neither text says that. They speak of a purpose of God that does not change, and not of a ceiling that turns people away. | No source: plain wording. |
| Jesus speaks of the people the Father gives him. They will all come to him, and the one who comes to him he will never drive away (John 6:37 (BSB)). The number is God's, and the welcome is real. | **John 6:37 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Everyone the Father gives Me will come to Me, and the one who comes to Me I will never drive away. |
| The verse shown below comes from the parable of the great banquet. A servant tells his master that what he ordered has been done, and that there is still room. In the next verse the master sends the servant out again, to bring more guests in so that his house will be full (Luke 14:23 (BSB)). The picture is of a host who wants a full house. | **Luke 14:23 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), cited as support; full section: So the master told his servant, 'Go out to the highways and hedges and compel them to come in, so that my house will be full. |
| [Bible verse block] 'Sir,' the servant replied, 'what you ordered has been done, and there is still room.' [reference line: Luke 14:22 (BSB)] | **Luke 14:22 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: **'Sir,' the servant replied, 'what you ordered has been done, and there is still room.'** |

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

- Text: No. God's number is certain, but it is not a limit that shuts anyone out, because Jesus never drives away anyone who comes.
- Reading level of the text: grade 5.3. Limit 8.0. Exception: none.

**Option 2. Wrong, error: First come, first served**

- Text: Yes. Heaven fills up first come, first served, and latecomers are turned away.
- Reading level of the text: grade 3.3. Limit 8.0. Exception: none.
- Note, as players read it: Nothing in the texts says seats go to whoever arrives first. The Confession says the number is "so certain and definite that it can not be either increased or diminished" (WCF 3.4), and Jesus says he will never drive away the one who comes (John 6:37 (BSB)).
- Reading level of the note: grade 5.5. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| Nothing in the texts says seats go to whoever arrives first. The Confession says the number is "so certain and definite that it can not be either increased or diminished" (WCF 3.4), and Jesus says he will never drive away the one who comes (John 6:37 (BSB)). | **WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: These angels and men, thus predestinated and foreordained, are particularly and unchangeably designed; and their number is **so certain and definite that it can not be either increased or diminished**.<br><br>**John 6:37 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Everyone the Father gives Me will come to Me, and the one who comes to Me I will never drive away. |

**Option 3. Wrong, error: Number left open**

- Text: No. God has no one in particular in mind, so the number is left open and can change.
- Reading level of the text: grade 3.0. Limit 8.0. Exception: none.
- Note, as players read it: The Confession says those God chose are "particularly and unchangeably designed" (WCF 3.4). The Canons say the election made by him "can neither be interrupted nor changed, recalled nor annulled" (Canons of Dort I.11).
- Reading level of the note: grade 3.1. Limit 8.0. Exception: none.

| What the note says | The section it quotes or cites, in full |
|---|---|
| The Confession says those God chose are "particularly and unchangeably designed" (WCF 3.4). The Canons say the election made by him "can neither be interrupted nor changed, recalled nor annulled" (Canons of Dort I.11). | **WCF 3.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: These angels and men, thus predestinated and foreordained, are **particularly and unchangeably designed**; and their number is so certain and definite that it can not be either increased or diminished.<br><br>**Canons of Dort I.11** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-21), quoted words in bold: And as God himself is most wise, unchangeable, omniscient, and omnipotent, so the election made by him **can neither be interrupted nor changed, recalled nor annulled**; neither can the elect be cast away, nor their number diminished. |

- Section flags in the notes (information only): none.

## Questions

Q1. Any wording change on a card or its options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.

Q2. Are the error labels fair names for real errors that no living church teaches? Each wrong option marked as an error is something a person might wrongly think, and its note answers it from the Confession, the Canons of Dort, the Heidelberg Catechism or Scripture. The labels are: "Plan excuses me" (blame-me); "God makes me sin" (blame-me); "Equal causes" (mirror-images); "Earned it" (foreseen-faith); "Gospel not for all" (died-for-whom); "Dragged in" (irresistible-grace); "As bad as possible" (total-depravity); "Basically good" (total-depravity); "Chosen alone" (individual-or-church); "Cross not needed" (why-the-cross); "Cross wins God over" (why-the-cross); "First come, first served" (limited-seats); "Number left open" (limited-seats). Keep the labels, or say which one to change or which option to replace?

Q3. Is every "Not the Reformed answer" option a fair statement of the Arminian view, from the Remonstrance text printed beside it? There are 5, on mirror-images, foreseen-faith, died-for-whom, irresistible-grace, individual-or-church. Each is stated from the Remonstrance of 1610 in Schaff's English, and the last sentence of each note says what Reformed churches say; it is the card's own gloss and cites no Reformed source, because a tradition note may cite only that tradition's sources and Scripture. Read each as an Arminian would. Keep them, or say what to change?

Q4. Does any card contradict a TULIP gloss on the setup screen, which you approved in Phase 3? The glosses read: T, "Sin reaches every part of us. Left alone, no pilgrim is willing or able to turn back to God. Drawing your own card does not count." U, "Not a lottery and not earned, not even by faith God saw coming. (The deck, on the other hand, is just shuffled.)" L, "Christ's death is enough for the whole world and effective for all who are given to him." I, "God's call changes the heart and does not fail. You come gladly; nobody is dragged." P, "God keeps his people. They may stumble badly and for a while, and he still brings them home." Keep every card as it is, or say which card to change?

Defaults if you reply `approve`: no wording change on any card or option (Q1); yes, the error labels are fair names for real errors (Q2); yes, every "Not the Reformed answer" option is a fair statement of the Arminian view (Q3); no card contradicts a TULIP gloss on the setup screen (Q4).

## Preview locally

**Card 1 (pool.blame-me)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 2 (pool.mirror-images)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 3 (pool.foreseen-faith)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 4 (pool.died-for-whom)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 5 (pool.irresistible-grace)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 6 (pool.total-depravity)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 7 (pool.individual-or-church)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 8 (pool.why-the-cross)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

**Card 9 (pool.limited-seats)**

Only the core cards (the first 4 in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run `npm run dev` and play until a pilgrim lands on a gold ? space to see one in the game.

To see the pick and reveal views printed above, switch "Quiz mode" On on the setup screen before you tap "Submit to Providence". The pool card then opens in the pick view.

<!-- signoff:generated:end -->

## Your reply

Date: 2026-10-21. Given at the blocking-human checkpoint of plan 05-17 (Task 1), typed directly by the user in the orchestrator session after being shown all nine tulip cards (question, quip, right answer, both wrong options with their labels), the five Arminian notes, every judgment call from the 05-15 and 05-16 summaries, and Q1 to Q4 with their defaults. The orchestrator also showed the user that the foreseen-faith Arminian note quotes Remonstrance Art. I only through "this his Son Jesus", while the individual-or-church note quotes it through "even to the end", and offered an edit to make them match. The user did not take the edit.

> Approve
>
> Defaults stand: Q1 no wording change on any card or option (the offered foreseen-faith quotation edit was not taken); Q2 yes, the error labels are fair names for real errors; Q3 yes, every "Not the Reformed answer" option is a fair statement of the Arminian view; Q4 no card contradicts a TULIP gloss on the setup screen. No readability exceptions. No source file changes. Record in the sheet and SUMMARY that the foreseen-faith partial quotation of Art. I was shown to the user and kept as written.

### Answers to Q1 to Q4

| Question | Answer |
|---|---|
| Q1. Wording changes on any card or option | None. The offered foreseen-faith quotation edit was not taken |
| Q2. The error labels are fair names for real errors | Yes, keep them as they are |
| Q3. Every "Not the Reformed answer" option is a fair statement of the Arminian view (five: mirror-images, foreseen-faith, died-for-whom, irresistible-grace, individual-or-church) | Yes, keep them as they are |
| Q4. Any card contradicts a TULIP gloss on the setup screen | No, keep every card as it is |

### Foreseen-faith partial quotation of Art. I

Shown to the user and kept as written. The foreseen-faith Arminian note (Card 3, pool.foreseen-faith) quotes Remonstrance Art. I as "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus" and stops there. The individual-or-church note (Card 7) quotes the same sentence on to "and shall persevere in this faith and obedience of faith, through this grace, even to the end". The user was offered an edit to make the two quotations end alike and declined it. The quotation matches the pinned Schaff text word for word, as the build already proves.

### Applied edits

None. No source file was changed for this sign-off.

### Exceptions

None. No readability or tone exception was requested or recorded.

Status: approved
