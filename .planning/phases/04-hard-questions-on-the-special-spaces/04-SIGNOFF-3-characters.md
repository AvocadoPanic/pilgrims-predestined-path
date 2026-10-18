# Phase 4 Sign-Off 3: the character cards (Brother Adam, John Knox, Martin Luther, Augustine, Lady Geneva, Queen Wisdom)

<!-- signoff:generated:start -->
Sheet 3: Brother Adam, John Knox, Martin Luther, Augustine, Lady Geneva, Queen Wisdom. Printed by `node scripts/signoff.mjs characters` from `src/content/questions.js`, `src/content/copy.js` and the pinned extracts under `sources/`. Nothing has been pushed (D-18): the release comes once all 18 cards are signed off and the phase is verified, and it needs your separate go-ahead.

## What you are approving

For each card below:

1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).
2. That each paraphrase says what the section it cites says. The table under each card prints the whole of every cited section next to the sentence that relies on it, so you judge the meaning yourself. Nobody else has checked the meaning, and a model reading it would not count (D-09).
3. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.
4. The answers to the nine questions at the end. The card behavior and the citation style were settled when the tracer was approved and apply here unchanged.

The sheet is regenerated from the shipped data. `node scripts/signoff.mjs characters --check` fails if this text no longer matches it, and it is run before every sign-off is offered.

## How to answer

Reply in chat with one of:

- `approve`: the card ships as written and the defaults stand: keep the Small Catechism as a reference only and quote no Luther (Q1); keep the new Martin Luther description (Q2); keep the Knox card as written (Q3); keep the Lady Geneva explanation (Q4); keep the Luther quip and the unsourced last sentence (Q5); keep the John 6:44 verse block (Q6); keep the Augustine sourcing and the thousand-year wording (Q7); keep the Queen Wisdom quip (Q8); no wording change on any of the six cards (Q9).
- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.

Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.

## Card 1: Brother Adam (space 8)

Voice: first-person. Tone: wry. Record id: fixed.free-will.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: 🍎 Brother Adam
- Frame label: What Reformed Christians say
- Question: Can't I just choose God whenever I like?
- Quip: I was free to eat from every tree in the garden but one. Guess which one I picked.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: You really do choose, and nobody drags you. But since Adam sinned, we have all been turned away from God, so left alone we are neither willing nor able to come to him. When God changes the heart, you choose him gladly.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession begins with what is true of every person. God gave the will a natural liberty that is not forced, and that is not fixed by any necessity of nature toward good or toward evil (WCF 9.1).
- Paragraph 2: Paul traces the trouble back to Adam. Sin entered the world through one man, and death through sin, and death was passed on to all, because all sinned (Romans 5:12 (BSB)).
- Paragraph 3: The Confession then says what the fall into sin did to the will. A person who has fallen into sin has "wholly lost all ability of will to any spiritual good accompanying salvation" (WCF 9.3), and being dead in sin and turned away from that good, such a person cannot convert or prepare themselves.
- Paragraph 4: The Canons of Dort say the same about turning back to God. Without the regenerating grace of the Holy Spirit, people are "neither able nor willing" (Canons of Dort III/IV.3).
- Paragraph 5: That is not the end of the story. When God converts a sinner, the Confession says, he frees that person from the bondage of sin, and by his grace alone enables them freely to will and to do what is spiritually good, though not perfectly, because some corruption remains (WCF 9.4). Dort says that when people who hear the gospel obey and are converted, this is not to be credited to a free will by which one person sets themselves above others. The credit belongs wholly to God (Canons of Dort III/IV.10).
- Bible verse, the whole verse: "No one can come to Me unless the Father who sent Me draws him, and I will raise him up at the last day.
- Reference line under the verse: John 6:44 (BSB)
- Talk it over: Think of something that is good for you that you still do not feel like doing. What could help you want it?
- Buttons: [Show less] [Continue]

**Repeat landing** (any later landing on this space in the same game, by any pilgrim)

- Space: 🍎 Brother Adam; frame label; quip only: I was free to eat from every tree in the garden but one. Guess which one I picked.
- Buttons: [Show answer again] [Continue]. The answer and Go deeper then open as above.

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 1.7. Limit 8.0. Exception: none.
- Plain answer: grade 4.8. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q9 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession begins with what is true of every person. God gave the will a natural liberty that is not forced, and that is not fixed by any necessity of nature toward good or toward evil (WCF 9.1). | **WCF 9.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: God hath endued the will of man with that natural liberty, that is neither forced nor by any absolute necessity of nature determined to good or evil. |
| Paul traces the trouble back to Adam. Sin entered the world through one man, and death through sin, and death was passed on to all, because all sinned (Romans 5:12 (BSB)). | **Romans 5:12 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Therefore, just as sin entered the world through one man, and death through sin, so also death was passed on to all men, because all sinned. |
| The Confession then says what the fall into sin did to the will. A person who has fallen into sin has "wholly lost all ability of will to any spiritual good accompanying salvation" (WCF 9.3), and being dead in sin and turned away from that good, such a person cannot convert or prepare themselves. | **WCF 9.3** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Man, by his fall into a state of sin, hath **wholly lost all ability of will to any spiritual good accompanying salvation**; so as a natural man, being altogether averse from that good, and dead in sin, is not able, by his own strength, to convert himself, or to prepare himself thereunto. |
| The Canons of Dort say the same about turning back to God. Without the regenerating grace of the Holy Spirit, people are "neither able nor willing" (Canons of Dort III/IV.3). | **Canons of Dort III/IV.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Therefore all men are conceived in sin, and are by nature children of wrath, incapable of any saving good, prone to evil, dead in sin, and in bondage thereto; and, without the regenerating grace of the Holy Spirit, they are **neither able nor willing**' to return to God, to reform the depravity of their nature, nor to dispose themselves to reformation. |
| That is not the end of the story. When God converts a sinner, the Confession says, he frees that person from the bondage of sin, and by his grace alone enables them freely to will and to do what is spiritually good, though not perfectly, because some corruption remains (WCF 9.4). Dort says that when people who hear the gospel obey and are converted, this is not to be credited to a free will by which one person sets themselves above others. The credit belongs wholly to God (Canons of Dort III/IV.10). | **WCF 9.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: When God converts a sinner, and translates him into the state of grace, he freeth him from his natural bondage under sin, and by his grace alone enables him freely to will and to do that which is spiritually good; yet so as that, by reason of his remaining corruption, he doth not perfectly, nor only, will that which is good, but doth also will that which is evil.<br><br>**Canons of Dort III/IV.10** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: But that others who are called by the gospel obey the call and are converted, is not to be ascribed to the proper exercise of freewill, whereby one distinguishes himself above others equally furnished with grace sufficient for faith and conversion (as the proud heresy of Pelagius maintains); but it must be wholly ascribed to God, who, as he hath chosen his own from eternity in Christ, so he [calls them effectually in time] confers upon them faith and repentance, rescues them from the power of darkness, and translates them into the kingdom of his own Son, that they may show forth the praises of him who hath called them out of darkness into his marvelous light; and may glory not in themselves but in the Lord, according to the testimony of the Apostles in various places. |
| [Bible verse block] "No one can come to Me unless the Father who sent Me draws him, and I will raise him up at the last day. [reference line: John 6:44 (BSB)] | **John 6:44 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **"No one can come to Me unless the Father who sent Me draws him, and I will raise him up at the last day.** |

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

## Card 2: John Knox (space 24)

Voice: narrated. Tone: wry. Record id: fixed.evangelism.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: 🔥 John Knox
- Frame label: What Reformed Christians say
- Question: If God has already chosen who is saved, why bother telling anyone?
- Quip: Knox climbs the pulpit stairs anyway. God planned the sermon too, so nobody may say it ran long.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: God chooses the way people are saved as well as who is saved. He brings people to faith through the good news, and he sends messengers to tell it. So telling someone is not wasted breath; it is one of the ways God saves.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: John Knox was a Scottish minister and reformer of the 1500s, best known as a preacher, so this question was close to his own work.
- Paragraph 2: The Westminster Confession says that God, who has appointed the elect to glory, has also "foreordained all the means thereunto" (WCF 3.6), and among those means is being called to faith in Christ by his Spirit.
- Paragraph 3: That faith is the work of the Spirit of Christ in the hearts of the elect, the Confession says, and it is "ordinarily wrought by the ministry of the Word" (WCF 14.1).
- Paragraph 4: The Canons of Dort give the same pattern. So that people may come to believe, God mercifully sends the messengers of the good news to whom he will, and when he pleases, and through their ministry people are called to repentance and faith in Christ crucified (Canons of Dort I.3). The Canons then ask Paul's questions from Romans, shown below.
- Paragraph 5: The Lord encouraged Paul in the same way. In Corinth he told him to keep on speaking and not be silent (Acts 18:9 (BSB)), because he had many people in that city (Acts 18:10 (BSB)).
- Bible verse, the whole verse: How then can they call on the One in whom they have not believed? And how can they believe in the One of whom they have not heard? And how can they hear without someone to preach?
- Reference line under the verse: Romans 10:14 (BSB)
- Talk it over: Who first told you about God, and what did they say that stayed with you?
- Buttons: [Show less] [Continue]

**Repeat landing** (any later landing on this space in the same game, by any pilgrim)

- Space: 🔥 John Knox; frame label; quip only: Knox climbs the pulpit stairs anyway. God planned the sermon too, so nobody may say it ran long.
- Buttons: [Show answer again] [Continue]. The answer and Go deeper then open as above.

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.7. Limit 8.0. Exception: none.
- Plain answer: grade 4.1. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q9 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| John Knox was a Scottish minister and reformer of the 1500s, best known as a preacher, so this question was close to his own work. | No source: plain wording. |
| The Westminster Confession says that God, who has appointed the elect to glory, has also "foreordained all the means thereunto" (WCF 3.6), and among those means is being called to faith in Christ by his Spirit. | **WCF 3.6** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, **foreordained all the means thereunto**. Wherefore they who are elected, being fallen in Adam, are redeemed by Christ, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only. |
| That faith is the work of the Spirit of Christ in the hearts of the elect, the Confession says, and it is "ordinarily wrought by the ministry of the Word" (WCF 14.1). | **WCF 14.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The grace of faith, whereby the elect are enabled to believe to the saving of their souls, is the work of the Spirit of Christ in their hearts, and is **ordinarily wrought by the ministry of the Word**; by which also, and by the administration of the sacraments and prayer, it is increased and strengthened. |
| The Canons of Dort give the same pattern. So that people may come to believe, God mercifully sends the messengers of the good news to whom he will, and when he pleases, and through their ministry people are called to repentance and faith in Christ crucified (Canons of Dort I.3). The Canons then ask Paul's questions from Romans, shown below. | **Canons of Dort I.3** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: And that men may be brought to believe, God mercifully sends the messengers of these most joyful tidings to whom he will, and at what time he pleaseth; by whose ministry men are called to repentance and faith in Christ crucified. 'How then shall they call on him in whom they have not believed? And how shall they believe in him of whom they have not heard? And how shall they hear without a preacher? And how shall they preach, except they be sent?' (Rom. x. 14, 15). |
| The Lord encouraged Paul in the same way. In Corinth he told him to keep on speaking and not be silent (Acts 18:9 (BSB)), because he had many people in that city (Acts 18:10 (BSB)). | **Acts 18:9 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: One night the Lord spoke to Paul in a vision: "Do not be afraid; keep on speaking; do not be silent.<br><br>**Acts 18:10 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: For I am with you and no one will lay a hand on you, because I have many people in this city." |
| [Bible verse block] How then can they call on the One in whom they have not believed? And how can they believe in the One of whom they have not heard? And how can they hear without someone to preach? [reference line: Romans 10:14 (BSB)] | **Romans 10:14 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **How then can they call on the One in whom they have not believed? And how can they believe in the One of whom they have not heard? And how can they hear without someone to preach?** |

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

## Card 3: Martin Luther (space 42)

Voice: narrated. Tone: wry. Record id: fixed.faith-gift.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: 📜 Martin Luther
- Frame label: What Reformed Christians say
- Question: Is faith something I do or something God gives?
- Quip: Luther pins a note to the door: faith is a gift, not a trophy. The door has no comment.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: You are the one who believes, but God is the one who gives you faith. Faith does not earn anything. It only holds out empty hands to Christ, who saves.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Martin Luther was a German monk and professor of the 1500s whose teaching helped start the Reformation. His big question was how a sinner is made right with God, and that is where faith comes in.
- Paragraph 2: The Westminster Confession says that faith is the only instrument of justification, which means being counted righteous before God. It receives and rests on Christ and his righteousness, but it is never alone in the person who has it, because it comes with the other saving graces and works by love (WCF 11.2).
- Paragraph 3: That faith does not start with us. Of the faith by which people rest on Christ, the Confession says: "which faith they have not of themselves, it is the gift of God" (WCF 11.1).
- Paragraph 4: The Spirit of Christ works this faith in the hearts of the elect, and ordinarily does it through the ministry of the Word (WCF 14.1).
- Paragraph 5: The Canons of Dort add that faith is a gift in a strong sense. It is not a gift that God merely offers for us to accept or turn down. God works in us, and in their words he "produces both the will to believe and the act of believing also" (Canons of Dort III/IV.14).
- What Lutheran Christians say:
  - Paragraph 1: Lutherans agree that faith is a gift. In Luther's Small Catechism the believer confesses that by their own reason or strength they cannot believe in Jesus Christ or come to him, and that the Holy Spirit has called them through the Gospel (Luther, Small Catechism Creed, Third Article).
  - Paragraph 2: The Formula of Concord is a Lutheran confession from the 1500s, and its Epitome is a short summary of it. The Epitome says that God's predestination or eternal election "extends only to the good and beloved children of God, and this is the cause of their salvation" (Formula of Concord, Epitome XI.4).
  - Paragraph 3: It adds that God saves us according to his own purpose, out of pure compassion, with no merit of our own (Formula of Concord, Epitome XI.14). It also draws a line between two things. God's foreknowledge reaches good and evil people alike (Formula of Concord, Epitome XI.3), but election reaches only his own children.
  - Paragraph 4: So Lutherans and Reformed Christians stand together on faith as God's gift. They part ways further on, in how they speak about election, and that is a longer conversation than a game card.
- Bible verse, the whole verse: For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God,
- Reference line under the verse: Ephesians 2:8 (BSB)
- Talk it over: Think of a gift you could never have earned. How did it feel to receive it?
- Buttons: [Show less] [Continue]

**Repeat landing** (any later landing on this space in the same game, by any pilgrim)

- Space: 📜 Martin Luther; frame label; quip only: Luther pins a note to the door: faith is a gift, not a trophy. The door has no comment.
- Buttons: [Show answer again] [Continue]. The answer and Go deeper then open as above.

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 1.8. Limit 8.0. Exception: none.
- Plain answer: grade 2.1. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q9 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Martin Luther was a German monk and professor of the 1500s whose teaching helped start the Reformation. His big question was how a sinner is made right with God, and that is where faith comes in. | No source: plain wording. |
| The Westminster Confession says that faith is the only instrument of justification, which means being counted righteous before God. It receives and rests on Christ and his righteousness, but it is never alone in the person who has it, because it comes with the other saving graces and works by love (WCF 11.2). | **WCF 11.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Faith, thus receiving and resting on Christ and his righteousness, is the alone instrument of justification; yet is it not alone in the person justified, but is ever accompanied with all other saving graces, and is no dead faith, but worketh by love. |
| That faith does not start with us. Of the faith by which people rest on Christ, the Confession says: "which faith they have not of themselves, it is the gift of God" (WCF 11.1). | **WCF 11.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Those whom God effectually calleth he also freely justifieth; not by infusing righteousness into them, but by pardoning their sins, and by accounting and accepting their persons as righteous: not for any thing wrought in them, or done by them, but for Christ's sake alone; nor by imputing faith itself, the act of believing, or any other evangelical obedience to them, as their righteousness; but by imputing the obedience and satisfaction of Christ unto them, they receiving and resting on him and his righteousness by faith; **which faith they have not of themselves, it is the gift of God**. |
| The Spirit of Christ works this faith in the hearts of the elect, and ordinarily does it through the ministry of the Word (WCF 14.1). | **WCF 14.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The grace of faith, whereby the elect are enabled to believe to the saving of their souls, is the work of the Spirit of Christ in their hearts, and is ordinarily wrought by the ministry of the Word; by which also, and by the administration of the sacraments and prayer, it is increased and strengthened. |
| The Canons of Dort add that faith is a gift in a strong sense. It is not a gift that God merely offers for us to accept or turn down. God works in us, and in their words he "produces both the will to believe and the act of believing also" (Canons of Dort III/IV.14). | **Canons of Dort III/IV.14** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Faith is therefore to be considered as the gift of God, not on account of its being offered by God to man, to be accepted or rejected at his pleasure, but because it is in reality conferred, breathed, and infused into him; nor even because God bestows the power or ability to believe, and then expects that man should, by the exercise of his own free will, consent to the terms of salvation, and actually believe in Christ; but because he who works in man both to will and to do, and indeed all things in all, **produces both the will to believe and the act of believing also**. |
| [What Lutheran Christians say] Lutherans agree that faith is a gift. In Luther's Small Catechism the believer confesses that by their own reason or strength they cannot believe in Jesus Christ or come to him, and that the Holy Spirit has called them through the Gospel (Luther, Small Catechism Creed, Third Article). | **Luther, Small Catechism Creed, Third Article** (Luther's Small Catechism (1529), German text of the 1531 edition with Schaff's parallel English, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: Of Sanctification. I believe in the Holy Ghost; one holy Christian Church; the Communion of Saints; the Forgiveness of Sins; the Resurrection of the Body; and the Life Everlasting. Amen. What does this mean? Answer: I believe that I can not, by my own reason or strength, believe in Jesus Christ my Lord, or come to him; but the Holy Ghost has called me through the Gospel, enlightened me by his gifts, and sanctified and preserved me in the true faith; just as he calls, gathers, enlightens, and sanctifies the whole Christian Church on earth, and preserves it in union with Jesus Christ in the one true faith; in which Christian Church he daily forgives richly all my sins, and the sins of all believers; and will raise up me and all the dead at the last day, and will grant everlasting life to me and to all who believe in Christ. This is most certainly true. |
| [What Lutheran Christians say] The Formula of Concord is a Lutheran confession from the 1500s, and its Epitome is a short summary of it. The Epitome says that God's predestination or eternal election "extends only to the good and beloved children of God, and this is the cause of their salvation" (Formula of Concord, Epitome XI.4). | **Formula of Concord, Epitome XI.4** (The Epitome of the Formula of Concord (1576, authorized Latin text 1584), in the new English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL; the Solid Declaration is not in this edition; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: But the predestination or eternal election of God **extends only to the good and beloved children of God, and this is the cause of their salvation**. For it procures their salvation, and appoints those things which pertain to it. Upon this predestination of God our salvation is so founded that the gates of hell can not prevail against it (John x. 28; Matt. xvi. 18). |
| [What Lutheran Christians say] It adds that God saves us according to his own purpose, out of pure compassion, with no merit of our own (Formula of Concord, Epitome XI.14). It also draws a line between two things. God's foreknowledge reaches good and evil people alike (Formula of Concord, Epitome XI.3), but election reaches only his own children. | **Formula of Concord, Epitome XI.14** (The Epitome of the Formula of Concord (1576, authorized Latin text 1584), in the new English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL; the Solid Declaration is not in this edition; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This brief explication of the eternal election of God, attributes fully and completely to God his own proper honor, showing that he saves us according to the purpose of his own will, of mere compassion, without any merit of our own. While by this doctrine no handle is given to vehement disturbances of mind and faint-heartedness, nor to Epicureanism.<br><br>**Formula of Concord, Epitome XI.3** (The Epitome of the Formula of Concord (1576, authorized Latin text 1584), in the new English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL; the Solid Declaration is not in this edition; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This foreknowledge of God extends both to good and evil men; but nevertheless it is not the cause of evil, nor is it the cause of sin, impelling man to crime. For sin arises from the devil, and from the depraved and evil will of man. Nor is this foreknowledge of God the cause why men perish, for this they ought to impute to themselves. But the foreknowledge of God disposes evil and sets bounds to it, how far it may proceed and how long endure, and directs it in such wise that, though it be of itself evil, it nevertheless turns to the salvation of the elect of God. |
| [What Lutheran Christians say] So Lutherans and Reformed Christians stand together on faith as God's gift. They part ways further on, in how they speak about election, and that is a longer conversation than a game card. | No source: plain wording. |
| [Bible verse block] For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God, [reference line: Ephesians 2:8 (BSB)] | **Ephesians 2:8 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God,** |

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

## Card 4: Augustine (space 74)

Voice: narrated. Tone: wry. Record id: fixed.augustine.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: 📖 Augustine
- Frame label: What Reformed Christians say
- Question: Didn't Calvin just invent all this?
- Quip: Augustine wrote a whole book on this more than a thousand years before Calvin. Someone should check the dates.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. Augustine taught more than a thousand years before Calvin that God's grace comes first and that God prepares it ahead of time. Calvin taught it too, but he did not start it.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: Augustine was the bishop of Hippo, in North Africa, and is often called the Doctor of Grace. In 428 or 429, according to the edition used here, he wrote a treatise called On the Predestination of the Saints.
- Paragraph 2: Pelagius was a monk and teacher who held that people can choose good by their own will, and Augustine argued against him and his followers. In this treatise he imagines a Pelagian saying that God chose people because he saw ahead that they would be holy by their own free choice. Augustine replied from Paul's letter to the Ephesians. God chose us before the foundation of the world, he said, so that we would be holy, and not because we were going to be holy (Augustine, On the Predestination of the Saints 36 (NPNF)).
- Paragraph 3: He also explained how grace and predestination fit together. He wrote that "between grace and predestination there is only this difference, that predestination is the preparation for grace, while grace is the donation itself" (Augustine, On the Predestination of the Saints 19 (NPNF)). In plain words, predestination is God getting grace ready, and grace is God giving it.
- Paragraph 4: The Westminster Confession, written more than a thousand years later, makes the same point about why God chooses. God chose his people in Christ "without any foresight of faith or good works" (WCF 3.5), or any other thing in the creature as a condition or cause moving him to it.
- Paragraph 5: That does not mean Augustine and Calvin agreed on every detail. The point of this card is smaller: the idea that grace comes first, prepared by God ahead of time, was argued for long before Calvin was born.
- Bible verse, the whole verse: For those God foreknew, He also predestined to be conformed to the image of His Son, so that He would be the firstborn among many brothers.
- Reference line under the verse: Romans 8:29 (BSB)
- Talk it over: Think of something that was waiting for you before you got there, like a made bed or a meal on the table. Who got it ready?
- Buttons: [Show less] [Continue]

**Repeat landing** (any later landing on this space in the same game, by any pilgrim)

- Space: 📖 Augustine; frame label; quip only: Augustine wrote a whole book on this more than a thousand years before Calvin. Someone should check the dates.
- Buttons: [Show answer again] [Continue]. The answer and Go deeper then open as above.

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.6. Limit 8.0. Exception: none.
- Plain answer: grade 3.4. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q9 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| Augustine was the bishop of Hippo, in North Africa, and is often called the Doctor of Grace. In 428 or 429, according to the edition used here, he wrote a treatise called On the Predestination of the Saints. | No source: plain wording. |
| Pelagius was a monk and teacher who held that people can choose good by their own will, and Augustine argued against him and his followers. In this treatise he imagines a Pelagian saying that God chose people because he saw ahead that they would be holy by their own free choice. Augustine replied from Paul's letter to the Ephesians. God chose us before the foundation of the world, he said, so that we would be holy, and not because we were going to be holy (Augustine, On the Predestination of the Saints 36 (NPNF)). | **Augustine, On the Predestination of the Saints 36 (NPNF)** (Nicene and Post-Nicene Fathers, series 1, vol. 5, St. Augustin: Anti-Pelagian Writings (Philip Schaff, ed.; New York: Christian Literature Publishing Co., 1886 print basis), CCEL plain text; the first book of the treatise, chapters 1 to 43; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: "Therefore," says the Pelagian, "He foreknew who would be holy and immaculate by the choice of free will, and on that account elected them before the foundation of the world in that same foreknowledge of His in which He foreknew that they would be such. Therefore He elected them," says he, "before they existed, predestinating them to be children whom He foreknew to be holy and immaculate. Certainly He did not make them so; nor did He foresee that He would make them so, but that they would be so." Let us, then, look into the words of the apostle and see whether He chose us before the foundation of the world because we were going to be holy and immaculate, or in order that we might be so. "Blessed," says he, "be the God and Father of our Lord Jesus Christ, who hath blessed us in all spiritual blessing in the heavens in Christ; even as He hath chosen us in Himself before the foundation of the world, that we should be holy and unspotted." Not, then, because we were to be so, but that we might be so. Assuredly it is certain,--assuredly it is manifest. Certainly we were to be such for the reason that He has chosen us, predestinating us to be such by His grace. Therefore "He blessed us with spiritual blessing in the heavens in Christ Jesus, even as He chose us in Him before the foundation of the world, that we should be holy and immaculate in His sight, in order that we might not in so great a benefit of grace glory concerning the good pleasure of our will. "In which," says he, "He hath shown us favour in His beloved Son,"--in which, certainly, His own will, He hath shown us favour. Thus, it is said, He hath shown us grace by grace, even as it is said, He has made us righteous by righteousness. "In whom," he says, "we have redemption through His blood, the forgiveness of sins, according to the riches of His grace, which has abounded to us in all wisdom and prudence; that he might show to us the mystery of His will, according to His good pleasure." In this mystery of His will, He placed the riches of His grace, according to His good pleasure, not according to ours, which could not possibly be good unless He Himself, according to His own good pleasure, should aid it to become so. But when he had said, "According to His good pleasure," he added, "which He purposed in Him," that is, in His beloved Son, "in the dispensation of the fulness of times to restore all things in Christ, which are in heaven, and which are in earth, in Him: in whom also we too have obtained a lot, being predestinated according to His purpose who worketh all things according to the counsel of His will; that we should be to the praise of His glory." |
| He also explained how grace and predestination fit together. He wrote that "between grace and predestination there is only this difference, that predestination is the preparation for grace, while grace is the donation itself" (Augustine, On the Predestination of the Saints 19 (NPNF)). In plain words, predestination is God getting grace ready, and grace is God giving it. | **Augustine, On the Predestination of the Saints 19 (NPNF)** (Nicene and Post-Nicene Fathers, series 1, vol. 5, St. Augustin: Anti-Pelagian Writings (Philip Schaff, ed.; New York: Christian Literature Publishing Co., 1886 print basis), CCEL plain text; the first book of the treatise, chapters 1 to 43; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Moreover, that which I said, "That the salvation of this religion has never been lacking to him who was worthy of it, and that he to whom it was lacking was not worthy,"--if it be discussed and it be asked whence any man can be worthy, there are not wanting those who say--by human will. But we say, by divine grace or predestination. Further, **between grace and predestination there is only this difference, that predestination is the preparation for grace, while grace is the donation itself**. When, therefore the apostle says, "Not of works, lest any man should boast. For we are His workmanship, created in Christ Jesus in good works," it is grace; but what follows--"which God hath prepared that we should walk in them"--is predestination, which cannot exist without foreknowledge, although foreknowledge may exist without predestination; because God foreknew by predestination those things which He was about to do, whence it was said, "He made those things that shall be." Moreover, He is able to foreknow even those things which He does not Himself do,--as all sins whatever. Because, although there are some which are in such wise sins as that they are also the penalties of sins, whence it is said, "God gave them over to a reprobate mind, to do those things which are not convenient," it is not in such a case the sin that is God's, but the judgment. Therefore God's predestination of good is, as I have said, the preparation of grace; which grace is the effect of that predestination. Therefore when God promised to Abraham in his seed the faith of the nations, saying, "I have established thee a father of many nations," whence the apostle says, "Therefore it is of faith, that the promise, according to grace, might be established to all the seed," He promised not from the power of our will but from His own predestination. For He promised what He Himself would do, not what men would do. Because, although men do those good things which pertain to God's worship, He Himself makes them to do what He has commanded; it is not they that cause Him to do what He has promised. Otherwise the fulfilment of God's promises would not be in the power of God, but in that of men; and thus what was promised by God to Abraham would be given to Abraham by men themselves. Abraham, however, did not believe thus, but "he believed, giving glory to God, that what He promised He is able also to do." He does not say, "to foretell"--he does not say, "to foreknow;" for He can foretell and foreknow the doings of strangers also; but he says, "He is able also to do;" and thus he is speaking not of the doings of others, but of His own. |
| The Westminster Confession, written more than a thousand years later, makes the same point about why God chooses. God chose his people in Christ "without any foresight of faith or good works" (WCF 3.5), or any other thing in the creature as a condition or cause moving him to it. | **WCF 3.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, **without any foresight of faith or good works**, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace. |
| That does not mean Augustine and Calvin agreed on every detail. The point of this card is smaller: the idea that grace comes first, prepared by God ahead of time, was argued for long before Calvin was born. | No source: plain wording. |
| [Bible verse block] For those God foreknew, He also predestined to be conformed to the image of His Son, so that He would be the firstborn among many brothers. [reference line: Romans 8:29 (BSB)] | **Romans 8:29 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **For those God foreknew, He also predestined to be conformed to the image of His Son, so that He would be the firstborn among many brothers.** |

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

## Card 5: Lady Geneva (space 90)

Voice: first-person. Tone: wry. Record id: fixed.geneva.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: ⛪ Lady Geneva
- Frame label: What Reformed Christians say
- Question: Are Calvinists the only ones going to heaven?
- Quip: I am a city, not a club. The crowd around the throne comes from every nation and tribe, and nobody there is checking membership cards.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: No. The church God gathers comes from the whole human race, and it is bigger than any one denomination, the Reformed churches included. Only God knows everyone who belongs to it.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Heidelberg Catechism asks what we believe about the holy catholic church. Its answer is that the Son of God, by his Spirit and Word, gathers and keeps for himself a chosen communion in the unity of the true faith, drawn "out of the whole human race, from the beginning to the end of the world" (Heidelberg Catechism Q54).
- Paragraph 2: The Westminster Confession first describes the catholic church that is invisible. It is the whole number of the elect, in every age, gathered into one under Christ as its head (WCF 25.1).
- Paragraph 3: Then it describes the visible church, the one people can see. This church is not confined to one nation, and the Confession says it "consists of all those, throughout the world, that profess the true religion, and of their children" (WCF 25.2). It calls this church the house and family of God, out of which there is no ordinary possibility of salvation (WCF 25.2).
- Paragraph 4: That last phrase can sound narrow, so read it with the rest of the section. The Confession does not name a denomination here. It names everyone throughout the world who professes the true religion, together with their children (WCF 25.2). Nothing in that section limits it to Reformed churches.
- Paragraph 5: The Confession adds that the particular churches that belong to this one church are more or less pure, depending on how purely the gospel is taught and embraced, the ordinances are administered and public worship is performed (WCF 25.4). It also says that even the purest churches on earth are subject to mixture and error (WCF 25.5).
- Bible verse, the whole verse: After this I looked and saw a multitude too large to count, from every nation and tribe and people and tongue, standing before the throne and before the Lamb. They were wearing white robes and holding palm branches in their hands.
- Reference line under the verse: Revelation 7:9 (BSB)
- Talk it over: Think of a crowd you were part of, like a stadium. What made you feel part of it, even when you knew only a few people?
- Buttons: [Show less] [Continue]

**Repeat landing** (any later landing on this space in the same game, by any pilgrim)

- Space: ⛪ Lady Geneva; frame label; quip only: I am a city, not a club. The crowd around the throne comes from every nation and tribe, and nobody there is checking membership cards.
- Buttons: [Show answer again] [Continue]. The answer and Go deeper then open as above.

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 5.8. Limit 8.0. Exception: none.
- Plain answer: grade 5.9. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q9 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Heidelberg Catechism asks what we believe about the holy catholic church. Its answer is that the Son of God, by his Spirit and Word, gathers and keeps for himself a chosen communion in the unity of the true faith, drawn "out of the whole human race, from the beginning to the end of the world" (Heidelberg Catechism Q54). | **Heidelberg Catechism Q54** (German text of 1563 with the parallel English text, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: Question: What dost thou believe concerning the Holy Catholic Church? Answer: That **out of the whole human race, from the beginning to the end of the world**, the Son of God, by his Spirit and Word, gathers, defends, and preserves for himself unto everlasting life, a chosen communion in the unity of the true faith; and that I am, and forever shall remain, a living member of the same. |
| The Westminster Confession first describes the catholic church that is invisible. It is the whole number of the elect, in every age, gathered into one under Christ as its head (WCF 25.1). | **WCF 25.1** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The catholic or universal Church, which is invisible, consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof; and is the spouse, the body, the fullness of him that filleth all in all. |
| Then it describes the visible church, the one people can see. This church is not confined to one nation, and the Confession says it "consists of all those, throughout the world, that profess the true religion, and of their children" (WCF 25.2). It calls this church the house and family of God, out of which there is no ordinary possibility of salvation (WCF 25.2). | **WCF 25.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The visible Church, which is also catholic or universal under the gospel (not confined to one nation as before under the law) **consists of all those, throughout the world, that profess the true religion, and of their children**; and is the kingdom of the Lord Jesus Christ, the house and family of God, out of which there is no ordinary possibility of salvation.<br><br>**WCF 25.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The visible Church, which is also catholic or universal under the gospel (not confined to one nation as before under the law) consists of all those, throughout the world, that profess the true religion, and of their children; and is the kingdom of the Lord Jesus Christ, the house and family of God, out of which there is no ordinary possibility of salvation. |
| That last phrase can sound narrow, so read it with the rest of the section. The Confession does not name a denomination here. It names everyone throughout the world who professes the true religion, together with their children (WCF 25.2). Nothing in that section limits it to Reformed churches. | **WCF 25.2** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The visible Church, which is also catholic or universal under the gospel (not confined to one nation as before under the law) consists of all those, throughout the world, that profess the true religion, and of their children; and is the kingdom of the Lord Jesus Christ, the house and family of God, out of which there is no ordinary possibility of salvation. |
| The Confession adds that the particular churches that belong to this one church are more or less pure, depending on how purely the gospel is taught and embraced, the ordinances are administered and public worship is performed (WCF 25.4). It also says that even the purest churches on earth are subject to mixture and error (WCF 25.5). | **WCF 25.4** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This catholic Church hath been sometimes more, sometimes less visible. And particular churches, which are members thereof, are more or less pure, according as the doctrine of the gospel is taught and embraced, ordinances administered, and public worship performed more or less purely in them.<br><br>**WCF 25.5** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The purest churches under heaven are subject both to mixture and error; and some have so degenerated as to become no churches of Christ, but synagogues of Satan. Nevertheless, there shall be always a Church on earth to worship God according to his will. |
| [Bible verse block] After this I looked and saw a multitude too large to count, from every nation and tribe and people and tongue, standing before the throne and before the Lamb. They were wearing white robes and holding palm branches in their hands. [reference line: Revelation 7:9 (BSB)] | **Revelation 7:9 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **After this I looked and saw a multitude too large to count, from every nation and tribe and people and tongue, standing before the throne and before the Lamb. They were wearing white robes and holding palm branches in their hands.** |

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

## Card 6: Queen Wisdom (space 108)

Voice: first-person. Tone: wry. Record id: fixed.wisdom.

### How the card reads, as players see it

**First view** (the first time any pilgrim lands here this game)

- Space: 👑 Queen Wisdom
- Frame label: What Reformed Christians say
- Question: Isn't it arrogant to claim to know God's secret plans?
- Quip: I have been around since before the hills, and even I do not ask for the secret folder. I read the part God handed us.
- Buttons: [Show the answer] [Continue]

**After "Show the answer"**

- Plain answer: It would be arrogant to claim to know God's secret plans, and the Reformed confessions say not to try. They point us to what God has told us in his Word, and ask us to teach it with care and humility. The secret things stay with him.
- Buttons: [Go deeper] [Continue]

**After "Go deeper"** (everything above stays; this opens below the buttons)

- Paragraph 1: The Westminster Confession calls predestination a high mystery, and it says the doctrine is to be "handled with special prudence and care" (WCF 3.8).
- Paragraph 2: The aim is that people who pay attention to the will of God revealed in his Word, and obey it, can be sure of their election from the certainty of their calling. Handled this way, the Confession says, the doctrine leads to praise, reverence and admiration of God, and to humility, diligence and plenty of comfort for everyone who sincerely obeys the gospel (WCF 3.8).
- Paragraph 3: The Canons of Dort say that election is to be taught in the church with reverence, discretion and piety, for the glory of God's name and to enliven and comfort his people, "without vainly attempting to investigate the secret ways of the Most High" (Canons of Dort I.14).
- Paragraph 4: Dort adds a word for those who have received this grace. They are to answer with humble and grateful hearts, and with Paul to adore God, rather than to pry curiously into his judgments on others (Canons of Dort III/IV.7).
- Paragraph 5: So the Reformed answer to the charge of arrogance is not a claim to know everything. It is to hold to what God has said and to leave the secret things to him.
- Bible verse, the whole verse: The secret things belong to the LORD our God, but the things revealed belong to us and to our children forever, so that we may follow all the words of this law.
- Reference line under the verse: Deuteronomy 29:29 (BSB)
- Talk it over: Think of a time a parent or teacher knew something you did not. What helped you trust them anyway?
- Buttons: [Show less] [Continue]

**Repeat landing** (any later landing on this space in the same game, by any pilgrim)

- Space: 👑 Queen Wisdom; frame label; quip only: I have been around since before the hills, and even I do not ask for the secret folder. I read the part God handed us.
- Buttons: [Show answer again] [Continue]. The answer and Go deeper then open as above.

### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)

- Quip: grade 3.9. Limit 8.0. Exception: none.
- Plain answer: grade 4.8. Limit 8.0. Exception: none.
- Go deeper and the discussion prompt are not scored (D-17).
- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in Q9 and it is recorded as an exception.

### Check the meaning: card text beside the section it quotes or cites

Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.

| What the card says | The section it quotes or cites, in full |
|---|---|
| The Westminster Confession calls predestination a high mystery, and it says the doctrine is to be "handled with special prudence and care" (WCF 3.8). | **WCF 3.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: The doctrine of this high mystery of predestination is to be **handled with special prudence and care**, that men attending the will of God revealed in his Word, and yielding obedience thereunto, may, from the certainty of their effectual vocation, be assured of their eternal election. So shall this doctrine afford matter of praise, reverence, and admiration of God; and of humility, diligence, and abundant consolation to all that sincerely obey the gospel. |
| The aim is that people who pay attention to the will of God revealed in his Word, and obey it, can be sure of their election from the certainty of their calling. Handled this way, the Confession says, the doctrine leads to praise, reverence and admiration of God, and to humility, diligence and plenty of comfort for everyone who sincerely obeys the gospel (WCF 3.8). | **WCF 3.8** (English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: The doctrine of this high mystery of predestination is to be handled with special prudence and care, that men attending the will of God revealed in his Word, and yielding obedience thereunto, may, from the certainty of their effectual vocation, be assured of their eternal election. So shall this doctrine afford matter of praise, reverence, and admiration of God; and of humility, diligence, and abundant consolation to all that sincerely obey the gospel. |
| The Canons of Dort say that election is to be taught in the church with reverence, discretion and piety, for the glory of God's name and to enliven and comfort his people, "without vainly attempting to investigate the secret ways of the Most High" (Canons of Dort I.14). | **Canons of Dort I.14** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: As the doctrine of divine election by the most wise counsel of God was declared by the Prophets, by Christ himself, and by the Apostles, and is clearly revealed in the Scriptures both of the Old and New Testament, so it is still to be published in due time and place in the Church of God, for which it was peculiarly designed, provided it be done with reverence, in the spirit of discretion and piety, for the glory of God's most holy name, and for enlivening and comforting his people, **without vainly attempting to investigate the secret ways of the Most High**. |
| Dort adds a word for those who have received this grace. They are to answer with humble and grateful hearts, and with Paul to adore God, rather than to pry curiously into his judgments on others (Canons of Dort III/IV.7). | **Canons of Dort III/IV.7** (English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses; retrieved 2026-10-18; section checked 2026-10-18), cited as support; full section: This mystery of his will God discovered to but a small number under the Old Testament; under the New, he reveals himself to many, without any distinction of people. The cause of this dispensation is not to be ascribed to the superior worth of one nation above another, nor to their making a better use of the light of nature, but results wholly from the sovereign good pleasure and unmerited love of God. Hence they to whom so great and so gracious a blessing is communicated, above their desert, or rather notwithstanding their demerits, are bound to acknowledge it with humble and grateful hearts, and with the Apostle to adore, not curiously to pry into the severity and justice of God's judgments displayed in others, to whom this grace is not given. |
| So the Reformed answer to the charge of arrogance is not a claim to know everything. It is to hold to what God has said and to leave the secret things to him. | No source: plain wording. |
| [Bible verse block] The secret things belong to the LORD our God, but the things revealed belong to us and to our children forever, so that we may follow all the words of this law. [reference line: Deuteronomy 29:29 (BSB)] | **Deuteronomy 29:29 (BSB)** (Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text; retrieved 2026-10-18; section checked 2026-10-18), quoted words in bold: **The secret things belong to the LORD our God, but the things revealed belong to us and to our children forever, so that we may follow all the words of this law.** |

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

## Changes outside the cards

These lines are not on any card, but they are part of what this batch changes. Each is shown as it was and as it is now. Both are printed from the shipped data, and the old text is kept here only so you can compare.

### The Martin Luther board description

- Where it shows: the message shown when a pilgrim lands on the Martin Luther space, where the description follows the space name.
- Old wording: Here I stand. Sola fide.
- New wording: Sola fide: by faith alone.

## Questions

Q1. Luther quotation source (ACC-03). The research found no clean public-domain text of Cole's translation of The Bondage of the Will (CCEL holds only Atherton's 1931 edition, and the archive.org scans are unreadable OCR). So the Martin Luther card quotes no words of Luther, and his Small Catechism is cited by reference only. Options: (a) keep that; (b) allow quoting Luther's Small Catechism in Schaff's English, which rewords ACC-03's Luther clause (give or approve the new wording); (c) something else.

Q2. The new Martin Luther board description. The section 'Changes outside the cards' above shows the old line, which put a saying in Luther's mouth that scholars doubt he spoke, beside the new line, which names the slogan and quotes nobody. Keep the new line, or give other wording?

Q3. John Knox. No quotation of Knox was located in a public-domain edition, so his card is narrated and quotes the Westminster Confession and the Canons of Dort instead. Keep that?

Q4. Lady Geneva. Go deeper paragraphs 3 and 4 explain WCF 25.2: the visible church there means all who profess the true religion throughout the world, together with their children, not one denomination, and the phrase 'out of which there is no ordinary possibility of salvation' is read with that in view. Does the explanation read right, and is the plain answer the one you want?

Q5. Two points on the Martin Luther card. (a) The quip is "Luther pins a note to the door: faith is a gift, not a trophy. The door has no comment." The note on the door is narration of an event that historians debate, not a quotation. Keep it? (b) The last paragraph of the Lutheran block ends with a sentence that is not sourced on purpose: "So Lutherans and Reformed Christians stand together on faith as God's gift. They part ways further on, in how they speak about election, and that is a longer conversation than a game card." The block may cite only Lutheran sources, and naming a Lutheran and Reformed difference would need a source from each side. Keep it as written?

Q6. The Bible verse block on the Brother Adam card (John 6:44) shows one opening quotation mark and no closing one, because the verse runs on into John 6:45 in the BSB text. Keep John 6:44, or switch to Ephesians 2:1 ("And you were dead in your trespasses and sins,")?

Q7. Augustine. The card quotes only the NPNF text on CCEL, never the edited New Advent copy: the line from chapter 19 on grace and predestination, and WCF 3.5. Its citation reads Augustine, On the Predestination of the Saints 19 (NPNF), using the chapter number printed in that text, and the table above prints the whole chapter. Two judgments are yours. The card says 'more than a thousand years before Calvin' (the NPNF edition dates the treatise 428 or 429; Calvin's own dates are not in a pinned source). It also says Augustine and Calvin did not agree on every detail. Keep both?

Q8. Queen Wisdom. The quip says she has been around 'since before the hills', a nod to her speech in Proverbs 8 ('Before the mountains were settled, before the hills, I was brought forth,' BSB). Keep the line, or give other wording?

Q9. Any wording change on the six cards? Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.

Defaults if you reply `approve`: keep the Small Catechism as a reference only and quote no Luther (Q1); keep the new Martin Luther description (Q2); keep the Knox card as written (Q3); keep the Lady Geneva explanation (Q4); keep the Luther quip and the unsourced last sentence (Q5); keep the John 6:44 verse block (Q6); keep the Augustine sourcing and the thousand-year wording (Q7); keep the Queen Wisdom quip (Q8); no wording change on any of the six cards (Q9).

## Preview locally

Of the games with seeds 1 to 5000 for 2, 3 and 4 pilgrims, this one reaches Martin Luther (space 42) in the fewest draws. It is fixed, so it is the same each time this sheet is printed.

1. In the project folder run `npm run dev`.
2. Open http://localhost:5173/pilgrims-predestined-path/?seed=22222H
3. Choose 2 pilgrims and tap "Submit to Providence". The setup screen says "Replaying deck 22222H".
4. Tap "Draw Card" 1 time, tapping "Next Pilgrim →" after each draw that does not open a card. Draw number 1 (Christian) lands on Martin Luther and opens this card. A card that opens before then closes with "Continue", which also passes the turn; until the other cards are written, those spaces open only their name and "Continue".
5. Deck code 22222H, 2 pilgrims, draw 1.
<!-- signoff:generated:end -->

## Your reply

Date: 2026-10-18. Given by the user at the blocking-human checkpoint of plan 04-10 (Task 1). Nothing else stood in for it: no agent message, auto-advance setting or earlier approval was counted.

The reply, verbatim:

> approve

### Answers to Q1 to Q9

The reply is `approve`, so the defaults printed above stand.

| Question | Decision |
|---|---|
| Q1. Luther quotation source (ACC-03) | Option (a): quote no words of Luther; the Small Catechism stays a reference only. ACC-03's wording and the sc reference-only test are untouched. |
| Q2. Martin Luther board description | Keep "Sola fide: by faith alone." |
| Q3. John Knox | Keep the card narrated. |
| Q4. Lady Geneva | Keep the WCF 25.2 explanation and the plain answer. |
| Q5. Luther quip and last Lutheran sentence | Keep the door quip and the unsourced last Lutheran sentence. |
| Q6. Brother Adam verse block | Keep John 6:44. |
| Q7. Augustine | Keep the sourcing and the thousand-year wording. |
| Q8. Queen Wisdom quip | Keep. |
| Q9. Wording changes on the six cards | None. |

### Edits and exceptions

- Applied edits: none. No file under `src/`, `scripts/` or `sources/` changed for this sign-off, and `.planning/REQUIREMENTS.md` was not reworded for it.
- Exceptions: none. All twelve scored lines pass the 8.0 limit (Brother Adam quip 1.7, plain answer 4.8; Knox 3.7, 4.1; Luther 1.8, 2.1; Augustine 3.6, 3.4; Lady Geneva 5.8, 5.9; Queen Wisdom 3.9, 4.8).

### Raised at the checkpoint, approved as printed

Nine notes were put to the user before the reply. They are notes, not changes. The user approved the cards without asking for any to change, so the text stands as printed. They are recorded here so the later batch plans see them.

1. Card 1 (Brother Adam), Go deeper paragraphs 1 and 5. Paragraph 5 (WCF 9.4) leaves out the clause "doth also will that which is evil", and paragraph 1 (WCF 9.1) leaves out "absolute" from "absolute necessity of nature". Raised, user approved as printed.
2. Card 3 (Martin Luther), Lutheran block paragraph 1. "Lutherans agree that faith is a gift" is the card's own wording; the Small Catechism passage it cites does not use the word "gift". Raised, user approved as printed.
3. Card 4 (Augustine), paragraph 4. "Makes the same point" is wider than the match between Augustine chapter 36 and WCF 3.5. Raised, user approved as printed.
4. Card 4, dating. The source registry says 428, the README and the card say 428 or 429, and Calvin's dates are in no pinned source. The translator print basis is 1886 in the registry and 1887 in the comment at `src/content/questions.js:91`. Raised, user approved as printed.
5. Card 5 (Lady Geneva), plain answer. "Only God knows everyone who belongs to it" and "bigger than any one denomination" are inferences, not words of the cited sections. Paragraph 5 also leaves out the rest of WCF 25.5 ("synagogues of Satan"). Raised, user approved as printed.
6. Card 6 (Queen Wisdom), plain answer. "The Reformed confessions say not to try" is broader than Dort I.14. Raised, user approved as printed.
7. Card 2 (John Knox), paragraph 5. "In Corinth" is not in Acts 18:9-10. Raised, user approved as printed.
8. Unsourced biographical lines on the Knox, Luther and Augustine cards (and Pelagius) are plain wording with no cited source. Raised, user approved as printed.
9. Housekeeping, not a card. Step 4 of the local-preview text above is generated by `scripts/signoff.mjs` and is stale: it still says the other spaces open only a name and "Continue". `scripts/signoff.mjs` was not changed in this plan; a later plan (04-13 or 04-15) fixes the prose.

Status: approved
