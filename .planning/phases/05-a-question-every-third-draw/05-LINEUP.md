# Phase 5 Line-up: the pool questions

Drafted 2026-10-20 for plan 05-02 (decision D-02). Nothing in this sheet is a finished card.

## What you are approving

You are approving the topics, not the words.

- **Topics:** 40 pool questions, one row each, with the sources and verse each card is planned around and any overlap with the 18 fixed cards.
- **Batches:** the core set (rows 1 to 4), then four themed batches of 9 rows in this authoring order: tulip, comfort, heavy, traditions (D-03). Each batch gets its own blocking sign-off sheet.
- **Core set and dealing order:** the first pool landing of every game asks row 1, the fatalism question (D-04). Rows 2 to 4 are listed in the order the plans author them; the game deals them next in an order the game's seed picks, then the rest of the pool in seeded order (D-04).
- **Pool size:** the gate in the tests (QST-04). The measured numbers below are what it rests on.
- **Wording:** each card's words, quip, options and labels come back to you at its batch sign-off (D-02, D-03). This sheet locks topics only.
- **Release:** nothing is pushed until the whole phase is signed off and verified (D-01).

Rows marked weight heavy get a warm tone and no joke at the expense of the person asking (ACC-07).

## Numbers

These are 05-RESEARCH.md's measurements on the real engine. Plan 05-03 re-measures them on the shipped board with the committed `scripts/simulate.mjs`, and the release tests the gate.

**The 22-space placement** (plan 05-01 ships exactly this set; markers sit on plain spaces and keep their color): 5, 11, 14, 20, 26, 30, 37, 44, 46, 52, 61, 63, 72, 77, 83, 87, 96, 101, 105, 110, 114, 120.

**Rate per draw** (question stops of any kind per draw: fixed first visits, fixed repeat visits and pool landings; the target band is 0.30 to 0.36):

| Question spaces added | 2 pilgrims | 3 pilgrims | 4 pilgrims |
|-----------------------|------------|------------|------------|
| 15 | 0.275 | 0.279 | 0.279 |
| 20 | 0.313 | 0.317 | 0.318 |
| **22** | **0.323** | **0.328** | **0.330** |
| 24 | 0.334 | 0.340 | 0.341 |
| 26 | 0.346 | 0.353 | 0.354 |
| 27 | 0.355 | 0.361 | 0.363 |
| 29 | 0.369 | 0.377 | 0.380 |

- With a perfect quizzer (every answer right, bonus applied) the rate with 22 spaces is 0.331, 0.334 and 0.336 for 2, 3 and 4 pilgrims, and a game gets shorter: 39.3, 48.9 and 57.7 draws against 45.4, 56.6 and 66.4 with Quiz mode off.
- Pace with Quiz mode off: about 15 question stops in a 2-pilgrim game, about 19 with 3 (56.6 draws times 0.328, my arithmetic) and about 22 with 4 (66.3 draws times 0.329).
- Pool landings per game with the 22 spaces (mean 8.06, 10.21 and 12.22 for 2, 3 and 4 pilgrims; most seen in 20,000 games 35, 37 and 38).

**The 4-pilgrim exhaustion tail** (20,000 games per player count, Quiz mode off; a pool of N questions runs out in a game exactly when pool landings exceed N):

| Pool landings per game | 2 pilgrims | 3 pilgrims | 4 pilgrims |
|------------------------|------------|------------|------------|
| more than 24 | 0.280% | 0.730% | 1.895% |
| more than 26 | 0.140% | 0.385% | 0.900% |
| more than 28 | 0.085% | 0.220% | 0.470% |
| more than 30 | 0.035% | 0.100% | 0.200% |
| more than 32 | 0.020% | 0.050% | 0.095% |
| more than 35 | 0.000% | 0.015% | 0.035% |
| more than 40 | 0.000% | 0.000% | 0.000% |

QST-04 asks for fewer than 1% of 4-pilgrim games to run out. The floor is about 27 questions (0.90% at 26 is too close). A pool of 30 gives 0.20%. A pool of 40 gave no run-outs in 20,000 games, so 40 is margin, not need: the extra 10 cards cost authoring and sign-off time (each with three quiz options) and buy a tail of zero instead of 0.20%. The tail depends on the placement: with 24 spaces instead of 22 the 4-pilgrim chance of more than 30 rises to 0.42%.

**Core-set coverage in short games:** 12.9% of 2-pilgrim games have fewer than 4 pool landings (0.6% have none); 3-pilgrim 5.1% (0.07%); 4-pilgrim 2.3% (0.02%).

## The line-up

Columns: id is the stable key later plans use; Batch is where the row is written; Weight heavy means tone warm; Overlap names the fixed space and why; Draft is the research row it comes from (P01 to P25 in `.planning/research/FEATURES.md`) or new. Planned sources name only registered sources (wcf, hc, dort, fc, sc, inst, aug-pred, aug-conf, trent, remon, ccc reference only, bsb). Section numbers marked here are plans, not checks: each batch's extractor pins and verifies the text before any card quotes it.

| # | id | Batch | Question line | Topic | Planned sources | Verse | Weight | Overlap | Draft |
|---|----|-------|---------------|-------|-----------------|-------|--------|---------|-------|
| 1 | pool.fatalism | core | Isn't Calvinism just fatalism? | Tracer card: the decree does no violence to the will, and the means are ordained | WCF 3.1, 3.6, 5.2, 9.1; Dort III/IV.16 | Philippians 2:13 | light | none (WCF 3.6 and 5.2 are also on 103, but the question and the verse differ; Acts 27 stays with 103) | P01 |
| 2 | pool.pray-for-others | core | If someone's salvation is already settled, why pray for them? | Prayer for another person as a means God uses | WCF 21.3, 21.4; HC 116 | Romans 10:1 | light | 103 (Sea of Providence asks why pray in general and cites WCF 3.6, 5.2, 5.3, Inst. III.20.3 and Acts 27; this row stays on praying for others and avoids all of those) | P16 |
| 3 | pool.share-the-gospel | core | Should I share the gospel with someone who seems hopeless? | The promise and the call go to everyone without distinction | WCF 7.3; Dort II.5 | Acts 16:31 | light | 24 (John Knox asks why tell anyone and cites WCF 3.6, 14.1, Dort I.3, Romans 10:14 and Acts 18:9-10; this row is about hopeless cases and avoids those) | P17 |
| 4 | pool.know-chosen | core | How can I tell whether I'm one of God's chosen? | New question (P13 is a different one): assurance from Christ and the fruits of faith, never from peeking at the decree; gentle tone | Dort V.9, V.10; WCF 16.2 | 2 Peter 1:10 | medium | 35 (Slough of Despond asks the same thing and cites WCF 18.1 to 18.3, Dort I.12, Inst. III.24.5, HC 1 and 1 John 5:13, all left to that card); row 26 is the fearful version | new |
| 5 | pool.blame-me | tulip | If God ordained everything, how can he blame me? | God's purpose and my guilt are both real | WCF 3.1, 5.4, 6.1; Dort I.5 | Romans 9:20 | medium | 80 (Dark Wood asks about the author of sin and shares WCF 3.1, 5.4, 6.1 and Dort I.5; keeps Acts 2:23 as its verse) | P02 |
| 6 | pool.mirror-images | tulip | Are election and reprobation two mirror images? | Salvation is God's gift; the guilt of unbelief is in the person | Dort I.5, I.6, I.15; WCF 3.7 | Romans 9:23 | medium | 85 (Path of Election shares WCF 3.7; verse there is Romans 9:16); 80 (shares Dort I.15); row 24 is the hell version | P05 |
| 7 | pool.foreseen-faith | tulip | Did God choose me because he knew I would believe? | The U in TULIP: no foreseen faith; the Arminian view stated from its own source | WCF 3.2, 3.5, 10.2; Dort I.9, I.10; Remonstrance Art. I | Ephesians 1:4 | medium | TULIP U gloss on the setup screen; row 36 covers the same ground as a word study; Inst. III.21.5 from research is left out (no extractor for it) | P06 |
| 8 | pool.died-for-whom | tulip | Did Jesus die for everyone or only for the elect? | The L in TULIP: enough for all, effective for the elect | Dort II.3, II.5, II.8; WCF 8.5, 8.8 | John 3:16 | medium | TULIP L gloss on the setup screen | P07 |
| 9 | pool.irresistible-grace | tulip | If grace is irresistible, does God drag people in against their will? | The I in TULIP: God makes the heart willing | WCF 10.1; Dort III/IV.12, III/IV.16 | Psalm 110:3 | light | TULIP I gloss on the setup screen; Dort III/IV.16 is also on row 1 | P10 |
| 10 | pool.total-depravity | tulip | Does "total depravity" mean everyone is as bad as possible? | The T in TULIP: sin touches every part, some natural light remains | WCF 6.4, 9.3, 16.7; Dort III/IV.4 | Romans 2:15 | light | TULIP T gloss on the setup screen; 8 (Brother Adam shares WCF 9.3; verse there is John 6:44) | P11 |
| 11 | pool.individual-or-church | tulip | Is election about individuals or about the church as a group? | Advanced: "a certain number of persons" and the corporate reading, each stated fairly | Dort I.7; WCF 3.4 | Romans 8:30 | medium | 85 (Path of Election cites Dort I.7) | P20 |
| 12 | pool.why-the-cross | tulip | If God chose us, why did Jesus need to die? | The decree includes the means, and the cross is the means | WCF 3.6, 8.5, 8.8; HC 1; Dort II.8 | Ephesians 1:7 | light | 35 (cites HC 1); row 8 shares Dort II.8 | P21 |
| 13 | pool.limited-seats | tulip | Are there only so many seats in heaven? | The number is certain and definite to God, not a cap that turns anyone away | WCF 3.4; Dort I.11 | Luke 14:22 | light | 90 (Lady Geneva asks who gets in; its verse is Revelation 7:9, not used here) | P22 |
| 14 | pool.hyper-calvinism | comfort | What is hyper-Calvinism, and is it the same thing? | It denies the free offer of the gospel; the confessions require the offer | WCF 7.3; Dort II.5, III/IV.8, III/IV.9 | Isaiah 55:1 | light | row 3 shares WCF 7.3 and Dort II.5 | P09 |
| 15 | pool.sin-freely | comfort | If I'm elect, can I just sin freely? | The Heidelberg Catechism asks this very objection | HC 64, 86; Dort I.13, V.12, V.13; WCF 16.2, 17.3 | Romans 6:2 | light | 70 (The Cloister cites HC 64 and 86 and WCF 16.2; verse there is Ephesians 2:10); this row is about license to sin | P12 |
| 16 | pool.who-else-is-elect | comfort | Can I tell who else is elect? | No, and we are told not to pry into God's judgments on others; the joke is the habit of labeling people | Dort III/IV.7; WCF 3.8 | Matthew 7:21 | light | 108 (Queen Wisdom cites WCF 3.8, Dort I.14 and III/IV.7; verse there is Deuteronomy 29:29); 48 (also cites Dort III/IV.7) | P14 |
| 17 | pool.arrogant-calvinists | comfort | Doesn't believing this make Calvinists arrogant? | It should do the opposite: election is a matter for humility; self-satire | Dort I.13; WCF 3.8 | 1 Corinthians 4:7 | light | 108 (Queen Wisdom: arrogance about God's secret plans; this row is about a believer's attitude, not about claiming knowledge of the secrets) | P23 |
| 18 | pool.depressing | comfort | Isn't all this depressing? Where is the comfort? | Election is taught for consolation | HC 1; WCF 3.8; Dort I.6 | Romans 8:38 | light | 35 (cites HC 1); 108 (cites WCF 3.8) | P24 |
| 19 | pool.which-card-i-draw | comfort | Does God decide which card I draw? | The lot in Proverbs 16:33; a joke about the deck, an answer about providence | WCF 5.1, 5.2 | Proverbs 16:33 | light | 103 (shares WCF 5.2); row 1 | new |
| 20 | pool.why-make-plans | comfort | If God has planned my life, why make plans? | Plans are among the means God uses | WCF 3.1, 5.2 | Proverbs 16:9 | light | row 1 and 103 (same family: means and ends; shared WCF 5.2) | new |
| 21 | pool.god-changes-mind | comfort | Does God change his mind when we pray? | Scripture's language of God relenting beside God's constancy | WCF 2.1, 5.2 | Numbers 23:19 | medium | 103 (prayer; this row is about God's mind, not the duty to pray); row 2 | new |
| 22 | pool.christians-still-sin | comfort | Why do Christians still sin if grace changes the heart? | Sanctification is real and not yet finished | WCF 13.1, 13.2; Dort V.1, V.2 | 1 John 1:8 | light | 70 (shares WCF 13.1); 127 (falling into sin); row 15 is the neighboring question | new |
| 23 | pool.adam-fall | heavy | Why did God let Adam fall at all? | God permitted the fall for his own glory; the confession stops where Scripture stops; warm tone | WCF 6.1; Dort I.1 | Romans 11:33 | heavy | 80 (Dark Wood shares WCF 6.1); 8 (Brother Adam: the Fall); 108 (the secret things); Inst. III.23.7 only if that batch adds an extractor | P03 |
| 24 | pool.hell-for-no-reason | heavy | Does God send people to hell for no reason? | Passing by, then condemning for sin, never the innocent; "eternal death" wording, no graphic images | WCF 3.3, 3.7; Dort I.6, I.15 | Romans 9:22 | heavy | 85 (shares WCF 3.7); 80 (shares Dort I.15); 118 (CCC 1037 stays there, reference only); row 6 | P04 |
| 25 | pool.want-all-saved | heavy | Doesn't God want everyone to be saved? | A sincere call to all, and the decree is a separate matter; translation wording note belongs to Phase 7 | Dort III/IV.8, II.5; WCF 7.3 | 1 Timothy 2:4 | medium | 48 (people who never hear); rows 14 and 30 share Dort III/IV.8 | P08 |
| 26 | pool.not-elect | heavy | What if I'm not elect? | The confessions tell the anxious not to rank themselves among the reprobate; look to Christ; warm tone | Dort I.16; WCF 3.8; Inst. III.24.5 | John 6:37 | heavy | 35 (same worry; shares Inst. III.24.5); 65 (Dark Night of the Soul: doubt); row 4 asks how to tell, this row is the fear | P13 |
| 27 | pool.babies-who-die | heavy | What happens to babies who die? | Say what the texts say and stop; warm tone | WCF 10.3; Dort I.17 | 2 Samuel 12:23 | heavy | 48 (also cites WCF 10.3); 98 (Valley of the Shadow: grief) | P15 |
| 28 | pool.pharaoh | heavy | Did God harden Pharaoh, or did Pharaoh harden himself? | Both, in that order; God hardens as judge, never as author of sin | WCF 5.6; Dort I.6 | Exodus 9:12 | medium | 80 (same theme: God and sin; Pharaoh is not on that card) | P25 |
| 29 | pool.judas | heavy | Was Judas predestined to betray Jesus? | God's plan and Judas's guilt together; warm tone | WCF 3.1, 5.4 | Luke 22:22 | heavy | 80 (shares WCF 3.1 and 5.4; Acts 2:23 stays there) | new |
| 30 | pool.love-for-the-not-chosen | heavy | Does God love people who are not chosen? | Kindness to all and a sincere call to all, without naming any group as unloved; warm tone | Dort III/IV.8, III/IV.9 | Ezekiel 33:11 | heavy | rows 25 and 14 share Dort III/IV.8; row 39 | new |
| 31 | pool.many-called | heavy | What does "many are called, but few are chosen" mean? | The outward call and the effectual call; WCF 10.4 is left out, as on 48 | WCF 10.1; Dort III/IV.8, III/IV.9 | Matthew 22:14 | medium | 48 (Narrow Way: WCF 10.3 is cited there, 10.4 is not); rows 25 and 30 | new |
| 32 | pool.lutherans | traditions | Where do Lutherans and Reformed agree and disagree? | Bondage of the will and grace shared; double predestination not shared; Lutheran view from its own source only | Formula of Concord XI; WCF 3.5 | Romans 8:33 | medium | 42 (Martin Luther: comparison block uses Formula of Concord XI.3, XI.4, XI.14 and the Small Catechism; this row asks about election, that card about justification); no Luther quotation anywhere | P18 |
| 33 | pool.arminians | traditions | How do Arminians differ, and are they still Christians? | Election, resistible grace and perseverance, from the Five Articles; shared ground on grace through faith | Remonstrance Art. I to V; Dort I; WCF 3.2, 3.5 | Titus 3:5 | medium | 85 (comparison block already carries the Remonstrance notes); rows 7 and 36 | P19 |
| 34 | pool.catholics-predestination | traditions | Do Catholics believe in predestination? | The Church's own words: no predestination to evil, and a different view of assurance | Trent Session VI ch. V, canon XVII; CCC 1037 (reference only) | Romans 8:30 | medium | 118 (Castle of Rome carries Trent ch. V and canon XVII and CCC 1037); 74 (Augustine on predestination); first candidate to drop at Q1 | new |
| 35 | pool.trent-assurance | traditions | What does the Council of Trent say about being sure of salvation? | Trent warns against presuming one's election; the Reformed answer says assurance is normally attainable | Trent Session VI ch. IX, ch. XII, canon XVI; WCF 18.2 | Romans 8:16 | medium | 118 (cites Trent ch. XII); 35 (assurance); row 4 | new |
| 36 | pool.foreknew | traditions | What does "foreknew" mean in Romans 8:29? | A word study: the Reformed and the Arminian readings, each from its own source | WCF 3.5; Dort I.9; Remonstrance Art. I | 1 Peter 1:2 | medium | row 7 (same ground; shares WCF 3.5, Dort I.9, Remonstrance Art. I); 74 and 17 (their verse block is Romans 8:29, so this row uses 1 Peter 1:2) | new |
| 37 | pool.synod-of-dort | traditions | What did the Synod of Dort decide, and why? | A reply to the five Remonstrant articles; dates and history need a sourced line or stay out | Dort I to V; Remonstrance Art. I to V | Ephesians 4:3 | medium | row 33; 85 (Remonstrance notes) | new |
| 38 | pool.calvinists-argue | traditions | Why do Calvinists argue about this so much? | Affectionate self-satire; the confessions ask for prudence and say councils may err | Dort I.14; WCF 31.3 | 2 Timothy 2:24 | light | 108 (cites Dort I.14); row 17 (self-satire) | new |
| 39 | pool.common-grace | traditions | If God saves only his chosen, why is he kind to everyone? | The Reformed idea of common grace; the Dutch Reformed tradition names it | Dort III/IV.4; WCF 16.7 | Matthew 5:45 | medium | row 10 shares Dort III/IV.4 and WCF 16.7 (that row is about human nature, this one about God's kindness); row 30 | new |
| 40 | pool.angels | traditions | Are angels predestined too? | The confession says some angels were chosen; a short, light card | WCF 3.3 | 1 Timothy 5:21 | light | none | new |

Row counts: core 4, tulip 9, comfort 9, heavy 9, traditions 9; 40 rows. All 25 research drafts (P01 to P25) are covered: P01, P16 and P17 as core rows 1 to 3, and the other 22 spread through the four batches (see the Draft column). The remaining 15 rows are new: the core row 4 and 14 more. None of the rows asks a fixed card's question again: the 18 fixed cards ask about free will (8), Scripture (17), evangelism (24), assurance (35), faith as a gift (42), people who never hear (48), the law (55), a dead-feeling faith (65), good works (70), whether Calvin invented it (74), God as the author of sin (80), fairness (85), whether only Calvinists are saved (90), suffering (98), prayer (103), arrogance about God's secrets (108), Reformed and Catholic differences (118) and losing salvation (127).

## Questions

Each has a default; "approve" means every default stands.

**Q1. Pool size.** Keep the gate at 40 (default), or lower it? If you lower it, name the number and the rows to drop. For 30, my suggested drops in order (never the core rows): pool.catholics-predestination, pool.foreknew, pool.limited-seats, pool.which-card-i-draw, pool.why-make-plans, pool.god-changes-mind, pool.individual-or-church, pool.calvinists-argue, pool.angels, pool.hyper-calvinism. A lower number saves authoring and sign-off, and the 4-pilgrim run-out chance is 0.20% at 30 and about 0.9% at 26 (too close to the 1% limit).

**Q2. What the rate counts.** The rate per draw counts every card opened, including repeat visits to a fixed space (RESEARCH A1); with 22 spaces that is about 22 question stops in a 4-pilgrim game. Keep that reading? Default keep. (Counting new questions only would put the 4-pilgrim rate near 0.31.)

**Q3. Comparison blocks.** Pool cards carry no comparison block. On the traditions rows, other traditions appear only in "Not the Reformed answer" option notes quoted from their own sources, and Go deeper states the Reformed view. Keep, or allow comparison blocks on named traditions rows? Default keep.

**Q4. Short games and the core set.** About 13% of 2-pilgrim games have fewer than four pool landings, so a short game may not reach all four core questions (the order still starts with them, and no test will expect all four in every game). Accept? Default accept.

**Q5. Any change.** Any topic, order, batch or weight change, or any row you want dropped or added? Default none.

For information: each pool landing writes a journal line "{name}: A Wayside Question" (UI-SPEC), allowed through a named test exemption in the characterization suite. Say so in Q5 if you would rather drop that line.

## How to answer

Reply "approve" to accept the sheet as drafted (all five defaults stand). Otherwise reply "edit:" and name each row to drop, add, move or reword, give the number for Q1 and say what you want for Q2 to Q5. Nothing is written for any pool card until this sheet reads approved.

## Your reply

Date: 2026-10-20. The reply was given at the blocking-human checkpoint of plan 05-02, typed by the user in the orchestrator session after reading the full sheet.

> approve

| Question | Answer | Result |
|----------|--------|--------|
| Q1. Pool size | Keep the gate at 40 | Gate size 40; plan 05-03 reads it as POOL_SIZE_GATE = 40 |
| Q2. What the rate counts | Keep the reading | Every card opened counts, including repeat visits to fixed spaces |
| Q3. Comparison blocks | Keep | No comparison blocks on pool cards, including the traditions rows |
| Q4. Short games and the core set | Accept | A short 2-pilgrim game may not reach all four core questions |
| Q5. Any change | No changes | The journal line "{name}: A Wayside Question" stays |

Applied changes: none. The table is exactly as drafted (40 rows).

Status: approved
