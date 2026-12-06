// Prints and checks the sign-off sheets for the question cards (Phase 4, D-15 and D-16; Phase 5 pool cards and
// quiz options, D-02, D-03 and D-11).
//
//   node scripts/signoff.mjs <batch> [--check]
//
// A batch is a named set of spaces the user reviews together (see BATCHES). The sheet is printed from the
// modules the app ships, src/content/questions.js and src/content/copy.js, and from the pinned extracts under
// sources/, so what the user approves is what ships. With --check nothing is written: the sheet is rebuilt in
// memory and the script exits 1 with "out of date" when the committed sheet no longer matches the data.
//
// The generated body sits between the two markers below. The title above them and the reply and Status lines
// below them are written once, when the file is created, and are never rewritten.
//
// A Phase 5 batch adds dir (its phase folder), phase (5), pool (pool ids printed as pool cards) and quizFor (fixed
// spaces whose quiz is printed), and optionally counterparts (pool id to the fixed space it must not repeat, printed
// under that pool card). checkBatch(name) is what npm test runs for every committed sheet (review WR-03).
//
// Built-ins and the repo's own modules only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

import { QUESTIONS, CITES, POOL, POOL_CORE, citeLabel } from '../src/content/questions.js';
import { SPACE_TEXT, QUESTION_UI, QUIZ_UI, WAYSIDE, SETUP, CARD, PLAYER_NAMES, ANCHORS } from '../src/content/copy.js';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../src/game/board.js';
import { reducer, initialState } from '../src/game/engine.js';
import { encodeSeed } from '../src/game/seedCode.js';
import { fold, loadSources, sectionOf } from '../src/test-utils/sources.js';
import { gradeRounded, READABILITY_MAX } from '../src/test-utils/readability.js';
import {
  shapeOffenders,
  readabilityOffenders,
  toneOffenders,
  fairnessOffenders,
  voiceOffenders,
  compareOffenders,
  quoteCountOffenders,
  retiredPhraseOffenders,
  quizOffenders,
  gatedText,
} from '../src/test-utils/contentRules.js';

// The turn button label of the builds the Phase 4 and Phase 5 sheets were signed against. Plan 06-07 retired it from
// the copy module (the button now names the pilgrim who plays next); the signed sheets keep the label their readers saw.
const SIGNED_NEXT_LABEL = 'Next Pilgrim \u2192';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PHASE_DIR = join(ROOT, '.planning', 'phases', '04-hard-questions-on-the-special-spaces');
export const P5_DIR = join(ROOT, '.planning', 'phases', '05-a-question-every-third-draw');
export const MARK_START = '<!-- signoff:generated:start -->';
export const MARK_END = '<!-- signoff:generated:end -->';

const PREVIEW_URL = 'http://localhost:5173/pilgrims-predestined-path/';
const PREVIEW_SEEDS = 5000;
// Every special space now opens its own card, so any other one landed on first opens a card too.
const CURRENT_PREVIEW_TAIL = `Any other special space landed on before then opens its own card; close it with "${QUESTION_UI.continue}", which also passes the turn.`;

// The questions every sheet asks about the card behavior. Later batches add their own after these.
const CARD_QUESTIONS = [
  'Q1. Continue is one tap. One tap on Continue closes the card, makes the shortcut hop if the space has one, and passes the turn to the next pilgrim (UI-SPEC decision 1). Keep that, or change it to two taps (Continue, then Next Pilgrim)?',
  'Q2. Go deeper appears only after the answer is shown (UI-SPEC decision 2). Keep that?',
  'Q3. Comparison blocks sit inside Go deeper, under their own tradition label, after the Reformed explanation and before the Bible verse, on three cards: Martin Luther (42), Path of Election (85) and Castle of Rome (118) (UI-SPEC decision 3). This card has none. Keep that placement for those three?',
  'Q4. Citation style as printed on the card: WCF 5.3; Calvin, Institutes III.20.3 (Beveridge); Acts 27:31 (BSB). Keep that style, or change it?',
  'Q5. Any wording change on the card? Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.',
];

// The questions on the trap sheet. The card-behavior decisions (Q1 to Q4 of the tracer sheet) were settled when
// the tracer was approved, so this sheet asks only about what is new in this batch.
const TRAP_QUESTIONS = [
  "Q1. The Heidelberg Catechism is quoted from the English column of Schaff's parallel text (Creeds of Christendom, vol. III, 1877), and Schaff does not name its translator. The Canons of Dort are quoted from the English of the Reformed (Dutch) Church in America that Schaff appends, which holds only the positive articles. Keep both as they are, or name another public-domain translation to open first?",
  'Q2. The Dark Night of the Soul card credits John of the Cross by name, as a Spanish Carmelite friar of the 1500s who is not a Reformed writer (Go deeper, paragraph 4). Keep that credit line as worded?',
  'Q3. Any wording change on the three cards? These carry the heaviest questions in the game, so read each quip and plain answer as an anxious child or adult would hear it. Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.',
];

// The questions on the character sheet. Cards 8, 24 and 42 were written in plan 04-08 and cards 74, 90 and 108 in
// plan 04-09, because D-15 groups the six character cards into one batch. The card-behavior decisions were settled
// when the tracer was approved, so this sheet asks only about what is new in this batch.
const CHARACTER_QUESTIONS = [
  "Q1. Luther quotation source (ACC-03). The research found no clean public-domain text of Cole's translation of The Bondage of the Will (CCEL holds only Atherton's 1931 edition, and the archive.org scans are unreadable OCR). So the Martin Luther card quotes no words of Luther, and his Small Catechism is cited by reference only. Options: (a) keep that; (b) allow quoting Luther's Small Catechism in Schaff's English, which rewords ACC-03's Luther clause (give or approve the new wording); (c) something else.",
  "Q2. The new Martin Luther board description. The section 'Changes outside the cards' above shows the old line, which put a saying in Luther's mouth that scholars doubt he spoke, beside the new line, which names the slogan and quotes nobody. Keep the new line, or give other wording?",
  'Q3. John Knox. No quotation of Knox was located in a public-domain edition, so his card is narrated and quotes the Westminster Confession and the Canons of Dort instead. Keep that?',
  "Q4. Lady Geneva. Go deeper paragraphs 3 and 4 explain WCF 25.2: the visible church there means all who profess the true religion throughout the world, together with their children, not one denomination, and the phrase 'out of which there is no ordinary possibility of salvation' is read with that in view. Does the explanation read right, and is the plain answer the one you want?",
  `Q5. Two points on the Martin Luther card. (a) The quip is "${QUESTIONS[42].quip}" The note on the door is narration of an event that historians debate, not a quotation. Keep it? (b) The last paragraph of the Lutheran block ends with a sentence that is not sourced on purpose: "${QUESTIONS[42].compare.body.at(-1).join('')}" The block may cite only Lutheran sources, and naming a Lutheran and Reformed difference would need a source from each side. Keep it as written?`,
  "Q6. The Bible verse block on the Brother Adam card (John 6:44) shows one opening quotation mark and no closing one, because the verse runs on into John 6:45 in the BSB text. Keep John 6:44, or switch to Ephesians 2:1 (\"And you were dead in your trespasses and sins,\")?",
  "Q7. Augustine. The card quotes only the NPNF text on CCEL, never the edited New Advent copy: the line from chapter 19 on grace and predestination, and WCF 3.5. Its citation reads Augustine, On the Predestination of the Saints 19 (NPNF), using the chapter number printed in that text, and the table above prints the whole chapter. Two judgments are yours. The card says 'more than a thousand years before Calvin' (the NPNF edition dates the treatise 428 or 429; Calvin's own dates are not in a pinned source). It also says Augustine and Calvin did not agree on every detail. Keep both?",
  "Q8. Queen Wisdom. The quip says she has been around 'since before the hills', a nod to her speech in Proverbs 8 ('Before the mountains were settled, before the hills, I was brought forth,' BSB). Keep the line, or give other wording?",
  'Q9. Any wording change on the six cards? Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.',
];

// The questions on the places sheet: the two shortcuts and six landmarks. Cards 118, 85 and 48 were written in plan
// 04-11, cards 55, 17 and 70 in plan 04-12 and cards 80 and 127 in plan 04-13, because D-15 groups the 2 shortcuts
// and the remaining landmarks into one batch. The card-behavior decisions were settled when the tracer was
// approved, so this sheet asks only about what is new in this batch.
const cccParagraph = () => {
  const para = QUESTIONS[118]?.compare?.body.find((p) => p.some((s) => typeof s === 'object' && s.cite === 'ccc-1037'));
  return para ? renderSegs(para) : '[MISSING the ccc-1037 paragraph]';
};
const PLACES_QUESTIONS = [
  `Q1. Catechism of the Catholic Church 1037. The Catechism is copyrighted, so none of its wording is kept in the repository or on the card. The Castle of Rome comparison states what paragraph 1037 teaches in its own words, in this paragraph: "${cccParagraph()}" Open the vatican.va page linked in the table under the Castle of Rome card, read paragraph 1037, and say whether the card's sentence about it states it fairly. Nobody else has compared them. (The registry dates this source 1992, the year the Catechism was promulgated, only because the page names no edition year.)`,
  "Q2. The Castle of Rome card, joke and comparison. Does it read as fair to a practicing Catholic? Three points are yours to judge. (a) Some framing is not taken from a cited section: that Trent was a general council of the Catholic Church in the 1500s whose sixth session set out teaching on justification, and that the Catechism is the Church's catechism today. Each is uncontroversial; say if you want any cut. (b) The card says both traditions refuse to say that God predestines anyone to evil. The Catholic side rests on Trent canon XVII and on CCC 1037 (which speaks of hell, not of sin); the Reformed side rests on WCF 3.1 and 5.4 (which speak of the author of sin). The two traditions word this differently, and the Reformed confessions also teach reprobation (WCF 3.7, Dort I.15), which this card does not repeat. Keep the sentence? (c) Is the quip kind enough?",
  'Q3. The name Path of Election. The Phase 3 sign-off deferred this question to Phase 4: the space is named "Path of Election", the rules sentence says "the Narrow Way and the Path of Election", and the game log says the pilgrim finds "Path of Election" and takes a shortcut. "Election" is allowed, and the name is the space\'s, not a player\'s, but "finds" can read as a pilgrim being elect. Keep the name and the shortcut message, or rename the space? (A rename changes the board label, the rules sentence and the shortcut message.)',
  'Q4. Path of Election, two silences. (a) The plain answer does not mention those who are not chosen. Go deeper cites WCF 3.7 ("pass by ... ordain them to dishonor and wrath for their sin") and says the reason it names is their sin; Dort I.15 is not cited at all. Keep the plain answer as it is? (b) The Remonstrance block opens with two sentences of history that no cited section states: that the Remonstrance was written by Dutch ministers who became known as the Remonstrants, and that the Canons of Dort were written in answer to it. Keep them?',
  'Q5. The corrected notes in the section "Changes outside the cards". Phase 3 flagged the notes behind the five TULIP lines as unsourced where they speak of the Remonstrants. Each now cites the Remonstrance article it describes and says only what that article says; the article text is printed beside it. In particular, the note on Perseverance says that Art. V leaves a fall from grace open and does not affirm one. Do the five notes say what the Remonstrance says?',
  'Q6. The Narrow Way. (a) The plain answer says the Bible "does not tell us how God deals with each person who has never heard". WCF 10.4\'s last clause is the Confession\'s most direct statement on the subject and is deliberately not cited; a gentler paraphrase of it can be added on request. Keep it uncited? (b) The quip is wry and gentle. Keep it, or make the card warm?',
  "Q7. The Council of Trent text. Trent is quoted and cited from J. Waterworth's 1848 translation as scanned on the Hanover College page, which is a student transcription and the registry's pinned edition. The scan carries artifacts: the table prints chapter VII ending in the middle of a line (\"This faith, Catechumen's beg of the Church-\"), and the card cites only that chapter's opening. Chapters VIII and XII carry the two quotations. Do the quoted words and the cited sections match Trent as you know it, or should another public-domain text be named?",
  "Q8. Mount Sinai and Augustine. The quotation is cited as Augustine, Confessions X.29 (NPNF), using the book and chapter numbers printed in NPNF volume 1 (other editions number books I and XII differently). The table prints chapter XXIX in full: find \"Give what Thou commandest, and command what Thou wilt.\" in it and confirm it sits in Book X, chapter XXIX. The introduction to the quotation says Augustine, a bishop in the early church, prayed about God's command of continency, which the card glosses as self-control; the first clause is unsourced and the gloss is the card's own. Keep both?",
  'Q9. Three small judgments on the landmark cards. (a) Romans 8:29 is the verse block on both the Forest of Scripture (17) and Augustine (74). Keep it on both, or replace the Forest\'s with John 15:16 or Jeremiah 1:5? (Ephesians 1:4 cannot be used in full, because the BSB section ends "In love", the start of the next verse.) (b) The Forest quip says "Paul and John planted several" although the card also cites Acts and the confessions. It is a joke, not a count; keep it, or name Luke too? (c) Acts 13:48 appears as "all who were appointed for eternal life believed", close to the BSB wording and unquoted. Which English translation the game shows for such verses is left to Phase 7. Keep it for now?',
  'Q10. The Cloister. (a) The Confession\'s word for doing more than God requires is "supererogate". In the quip it scores grade 11.3, over the 8.0 limit, so the quip does not use it; the word sits in Go deeper beside the quotation that uses it. Keep that, or approve an exception that puts it in the quip? (b) The Heidelberg Q64 paragraph says "this doctrine" because the Catechism\'s question does, without naming which doctrine; the paragraphs before it supply the context. Keep it?',
  'Q11. The Dark Wood. (a) The Dort I.15 paragraph says plainly that God has decreed to leave some in the common misery and at last to condemn and punish them, for their unbelief and all their other sins, and then that this does not make God the author of sin. Keeping it keeps the card faithful to the Canons. Cutting it would make the card lighter for children, and the card would then say less than Dort does. Keep it? (b) The quip rests on a semicolon in WCF 3.1 (God ordains whatsoever comes to pass; yet so as neither is God the author of sin). Does the joke land, and is it kind enough for a question this heavy?',
  'Q12. Celestial City. (a) Hebrews 6 and 1 John 2:19 appear as references with no stated Reformed reading, because the sources this card may use (WCF 17 and Dort V) do not name those passages. The card sets the passages beside what the Confession and the Canons teach and lets the reader weigh them. Keep that, or name a source for a reading? (b) The card introduces Hebrews 6 with "Then there is Hebrews 6.", which is the card\'s own framing. Keep it? (c) The tone is wry on a question that troubles some people. Keep wry, or make the card warm? (d) No Trent: the contrast with Trent canon 16 that the planning notes first listed was moved out of this card.',
  'Q13. Any wording change on the eight cards? Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.',
];

// The questions on the Phase 5 tracer sheet (D-03 step 1). The fatalism card is the gate for the rest of the pool and
// for every quiz option, and the UI defaults of 05-UI-SPEC "Defaults to review" are settled here too. Each question names
// its default, and the strings are printed from copy.js so the sheet quotes the shipped words.
const P5_TRACER_QUESTIONS = [
  `Q1. The board marker. A gold ? sits inside the space's own colored circle (radius 9 instead of 8, with a dark outline so it reads on yellow), with no label on the board, and its accessible name is "${WAYSIDE.markerLabel('{n}', '{color}')}". Keep? (A screenshot of the board is shown with this question so you can judge the ? on all six colors.)`,
  `Q2. The shared name on every pool card, journal line and landing message is "${WAYSIDE.name}". Keep it, or give new words?`,
  `Q3. The landing and rest lines. When a card opens the message reads "${WAYSIDE.landMsg('{name}', '{n}')}" and the journal line reads "${WAYSIDE.landLog('{name}')}". When the pool is used up the message reads "${WAYSIDE.restMsg('{name}')}" and the journal line reads "${WAYSIDE.restLog}" Keep, change, or drop the landing message?`,
  `Q4. The Quiz mode switch. It sits below the Pilgrims row, labeled "${QUIZ_UI.switchLabel}" with the word "${QUIZ_UI.on}" or "${QUIZ_UI.off}" beside it (Off at the start), and the helper text under it reads: "${QUIZ_UI.helper}" Keep?`,
  `Q5. The pick view. The prompt reads "${QUIZ_UI.prompt}", the options carry the letters ${QUIZ_UI.letters.join(', ')}, a tap commits at once, and Pass sits in the footer labeled "${QUIZ_UI.pass}". Keep?`,
  `Q6. The reveal. The result lines are "${QUIZ_UI.result.correct}", "${QUIZ_UI.result.wrong}" and "${QUIZ_UI.result.pass}". The right option shows "${QUIZ_UI.correct}" with a check mark and a gold border, with no red and no green anywhere; the tapped option carries "${QUIZ_UI.yourPick}"; the quip sits beside the right answer; the plain answer follows the options. Keep?`,
  `Q7. The trap lines. On a trap space the pick view adds "${QUIZ_UI.trapped[35]}", "${QUIZ_UI.trapped[65]}" or "${QUIZ_UI.trapped[98]}", and a right answer there shows "${QUIZ_UI.trappedCorrect}" above Continue. Keep?`,
  `Q8. The bonus feedback. Before Continue, a right answer shows "${QUIZ_UI.bonusNote(2, '{to}')}", "${QUIZ_UI.bonusNote(1, '{to}')}" or "${QUIZ_UI.noRoom}", and on a shortcut card "${QUIZ_UI.shortcutBonus('{hop}', 2, '{to}')}". After Continue the journal reads "${QUIZ_UI.bonusLog('{name}', 2, '{to}')}" and the turn message is overwritten by the next pilgrim's line. Keep?`,
  'Q9. The Quiz mode switch carries through an update and Play Again, and is not part of a ?seed= link or a deck code (a deck code gives the same cards and the same question order with Quiz mode on or off). Keep? Putting it in the link or code would change a frozen contract and needs its own plan.',
  'Q10. Any wording change on the fatalism card, its three options or their notes? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
];

// The questions on the Phase 5 core sheet (D-03 step 2): the three core cards after the fatalism tracer. The UI defaults
// were settled at the tracer sign-off, so this sheet asks only about the new cards. Each question names its default.
const P5_CORE_QUESTIONS = [
  'Q1. Any wording change on the three cards or their options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
  'Q2. Does each card read as a different question from its fixed counterpart? Each card prints the fixed card it must not repeat (Sea of Providence, John Knox, Slough of Despond) with that card\'s question, quip and plain answer beside it. Keep each pair as it is, or say which card should be reworded.',
  "Q3. Are the wrong-option labels and notes fair? Each wrong option states what a person might wrongly think, and its note rests on the section it cites. None of the three cards has a tradition-kind option, so no tradition is described here; if you want one added, say which. Keep them as they are?",
  'Q4. The warm card (How can I tell whether I\'m one of God\'s chosen?). Read its quip, plain answer, options and notes as an anxious child or an anxious adult would hear them. It points to Christ and his promises, keeps reprobation and hell out of the quip, answer and options, and suggests talking with a parent or a pastor. Keep it as written, or say what to soften or add?',
];

// The questions on the fixed-card quiz sheet (D-03 step 3): the options for all 18 fixed cards, printed together so the
// user reviews every fixed-card option at once. The cards themselves were approved in Phase 4, so the questions ask only
// about the options. The option texts quoted in the questions are printed from the shipped data.
const FIXED_BOARD_ORDER = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX].sort((a, b) => a - b);
const slough = () => QUESTIONS[35]?.quiz?.options;
const P5_FIXED_QUIZ_QUESTIONS = [
  'Q1. Any wording change on an option, a label or a note? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
  'Q2. Are the error labels fair names for real errors that no living church teaches? Each wrong option marked as an error is something a person might wrongly think, and its note answers it from the Confession, the Heidelberg Catechism, the Canons of Dort, Augustine, Calvin or Scripture. Keep the labels, or say which one to change or which option to replace?',
  'Q3. Is every "Not the Reformed answer" option a fair statement of that tradition, from its own words? There are seven. Four are Catholic, on the Slough of Despond, The Cloister, Castle of Rome and Celestial City, each stated from the Council of Trent, Sixth Session, in Waterworth\'s English (no option cites the Catechism). Three are Arminian, on Brother Adam, Martin Luther and Path of Election, each stated from the Remonstrance of 1610 in Schaff\'s English. The last sentence of a Catholic or Arminian note says what Reformed churches say; it is the card\'s own gloss and cites no Reformed source, because a tradition note may cite only that tradition\'s sources and Scripture. Read each as a member of that tradition would. Keep them, or say what to change?',
  `Q4. Do the options on the three trap cards (Slough of Despond, Dark Night of the Soul, Valley of the Shadow) read gently? Read each option and note as an anxious child or an anxious adult would hear it. Two are the hardest to read: the Catholic option on the Slough of Despond, "${slough()?.[2]?.text}", and the error on the Dark Night of the Soul, "${QUESTIONS[65]?.quiz?.options?.[1]?.text}" Keep them, or soften or replace?`,
  'Q5. The Narrow Way has no Catholic option, only two named errors. The Catholic Church\'s own words on people who do not know the gospel through no fault of their own are in the Catechism of the Catholic Church, paragraph 847. The Catechism is copyrighted, so it could be cited by paragraph and never quoted, but the source check can confirm only paragraph 1037 today. Stating paragraph 847 without a check against the page would break the rule that no citation ships unchecked, so none was written. Keep The Narrow Way as it is, or add a Catholic option that cites paragraph 847, which needs the source check extended first as a separate change?',
];

// The fixed space each core pool card must not repeat (QST-03, RESEARCH Pitfall 13). The content tests hold the same pairs
// in CORE_COUNTERPARTS (src/content/pool.test.js), which this script cannot import.
const P5_CORE_COUNTERPARTS = { 'pool.pray-for-others': 103, 'pool.share-the-gospel': 24, 'pool.know-chosen': 35 };

// The nine tulip rows of the approved line-up (05-LINEUP.md rows 5 to 13), in table order: the whole batch is printed on one
// sheet (D-03 step 4). The content tests hold the same ids in POOL_IDS (src/content/pool.test.js), which this script cannot import.
const P5_TULIP_IDS = [
  'pool.blame-me',
  'pool.mirror-images',
  'pool.foreseen-faith',
  'pool.died-for-whom',
  'pool.irresistible-grace',
  'pool.total-depravity',
  'pool.individual-or-church',
  'pool.why-the-cross',
  'pool.limited-seats',
];
// The wrong options of the tulip cards of one kind, as { id, o }, read from the shipped data so the questions below name what ships.
const tulipWrong = (kind) =>
  P5_TULIP_IDS.flatMap((id) => (POOL.find((c) => c.id === id)?.quiz?.options ?? []).slice(1).filter((o) => o.kind === kind).map((o) => ({ id, o })));
const shortId = (id) => id.replace(/^pool./, '');
// The questions on the tulip sheet (D-03 step 4): all nine tulip cards. The UI defaults were settled at the tracer sign-off.
const P5_TULIP_QUESTIONS = [
  'Q1. Any wording change on a card or its options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
  `Q2. Are the error labels fair names for real errors that no living church teaches? Each wrong option marked as an error is something a person might wrongly think, and its note answers it from the Confession, the Canons of Dort, the Heidelberg Catechism or Scripture. The labels are: ${tulipWrong('error').map(({ id, o }) => `"${o.label}" (${shortId(id)})`).join('; ')}. Keep the labels, or say which one to change or which option to replace?`,
  `Q3. Is every "Not the Reformed answer" option a fair statement of the Arminian view, from the Remonstrance text printed beside it? There are ${tulipWrong('tradition').length}, on ${tulipWrong('tradition').map(({ id }) => shortId(id)).join(', ')}. Each is stated from the Remonstrance of 1610 in Schaff's English, and the last sentence of each note says what Reformed churches say; it is the card's own gloss and cites no Reformed source, because a tradition note may cite only that tradition's sources and Scripture. Read each as an Arminian would. Keep them, or say what to change?`,
  `Q4. Does any card contradict a TULIP gloss on the setup screen, which you approved in Phase 3? The glosses read: ${SETUP.tulip.map((t) => `${t.letter}, "${t.gloss}"`).join(' ')} Keep every card as it is, or say which card to change?`,
];

// The nine comfort rows of the approved line-up (05-LINEUP.md rows 14 to 22), in table order: the whole batch is printed on one
// sheet (D-03 step 4). The content tests hold the same ids in POOL_IDS (src/content/pool.test.js), which this script cannot import.
const P5_COMFORT_IDS = [
  'pool.hyper-calvinism',
  'pool.sin-freely',
  'pool.who-else-is-elect',
  'pool.arrogant-calvinists',
  'pool.depressing',
  'pool.which-card-i-draw',
  'pool.why-make-plans',
  'pool.god-changes-mind',
  'pool.christians-still-sin',
];
// The wrong options of the comfort cards, as { id, o }, read from the shipped data so the questions below name what ships.
const comfortWrong = () => P5_COMFORT_IDS.flatMap((id) => (POOL.find((c) => c.id === id)?.quiz?.options ?? []).slice(1).map((o) => ({ id, o })));
// The questions on the comfort sheet (D-03 step 4): all nine comfort cards. The UI defaults were settled at the tracer sign-off.
const P5_COMFORT_QUESTIONS = [
  'Q1. Any wording change on a card or its options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
  `Q2. Are the error labels fair names for real errors that no living church teaches? Each wrong option is something a person might wrongly think, and its note answers it from the Confession, the Canons of Dort, the Heidelberg Catechism or Scripture. None of the nine cards has a tradition-kind option, so no tradition is described here; if you want one added, say which. The labels are: ${comfortWrong().map(({ id, o }) => `"${o.label}" (${shortId(id)})`).join('; ')}. Keep the labels, or say which one to change or which option to replace?`,
  'Q3. Do the light cards aim their jokes at Calvinists and at the game, and never at anyone\'s doubts? Several quips are light, for example the card draw, the plans, the picnic sunshine and the Christians-still-sin cards; read each quip as a player who is struggling would hear it. Keep them, or say which to change?',
  'Q4. Would any card worry an anxious reader? Read each card, its options and its notes as an anxious child or an anxious adult would hear them; the cards on comfort, who else is elect, God changing his mind and still sinning are the likeliest. Keep them as they are, or say what to soften or add?',
];

// The nine heavy rows of the approved line-up (05-LINEUP.md rows 23 to 31), in table order: the whole batch is printed on one
// sheet (D-03 step 4). The content tests hold the same ids in POOL_IDS (src/content/pool.test.js), which this script cannot import.
const P5_HEAVY_IDS = [
  'pool.adam-fall',
  'pool.hell-for-no-reason',
  'pool.want-all-saved',
  'pool.not-elect',
  'pool.babies-who-die',
  'pool.pharaoh',
  'pool.judas',
  'pool.love-for-the-not-chosen',
  'pool.many-called',
];
// The questions on the heavy sheet (D-03 step 4): all nine heavy cards, each tone warm. The UI defaults were settled at the tracer sign-off.
const P5_HEAVY_QUESTIONS = [
  'Q1. Any wording change on a card or its options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
  'Q2. Read each card as an anxious child or a grieving adult would hear it: its quip, plain answer, options, notes and Go deeper. Does any line wound, frighten or overstate? The cards on babies who die, what if I am not elect, Judas and the hardening of Pharaoh are the likeliest. Keep them as they are, or say which line to change.',
  'Q3. Lines left out for want of a heavy-topic word. Plans 05-21 and 05-22 left none out: every line the nine cards needed was written without hell, damnation, doom, burning, torment, perishing, killing, suicide or abuse in a quip, plain answer, option or note, and no card carries a tone allowance. Go deeper is not gated and follows the sources closely, so it can use the sources\' own hard words; each card prints its tone-lexicon hits above. If you want a heavy-topic word allowed on any gated line, name the card, the line and your reason. Default: none allowed.',
  'Q4. Does any card say more than its cited sections on what the confessions leave unsaid? The card on babies who die says only what Westminster Confession 10.3 and the Canons of Dort I.17 say, and the cards on Judas, Pharaoh, God\'s love and the many called each say where the texts they cite stop. Keep them as they are, or say what to add or remove. Default: no change.',
];

// The nine traditions rows of the approved line-up (05-LINEUP.md rows 32 to 40), in table order: the whole batch is printed on
// one sheet (D-03 step 4). The content tests hold the same ids in POOL_IDS (src/content/pool.test.js), which this script cannot import.
const P5_TRADITIONS_IDS = [
  'pool.lutherans',
  'pool.arminians',
  'pool.catholics-predestination',
  'pool.trent-assurance',
  'pool.foreknew',
  'pool.synod-of-dort',
  'pool.calvinists-argue',
  'pool.common-grace',
  'pool.angels',
];
// The tradition-kind wrong options of the traditions cards, as { id, o }, read from the shipped data so the questions name what ships.
const traditionsWrong = () =>
  P5_TRADITIONS_IDS.flatMap((id) => (POOL.find((c) => c.id === id)?.quiz?.options ?? []).slice(1).filter((o) => o.kind === 'tradition').map((o) => ({ id, o })));
const traditionsQuip = () => P5_TRADITIONS_IDS.map((id) => `"${POOL.find((c) => c.id === id)?.quip}" (${shortId(id)})`);
// The questions on the traditions sheet (D-03 step 4): all nine traditions cards. The UI defaults were settled at the tracer sign-off.
// Q5 lists the calls the two sub-batch summaries (05-24, 05-25) flagged for this sheet, so the answer needs no other file.
const P5_TRADITIONS_QUESTIONS = [
  'Q1. Any wording change on a card or its options? Give the exact new wording for each line, or say none. A line that scores above grade 8.0 needs your approval of an exception, which is recorded with the date you approve it.',
  `Q2. Is each Catholic, Lutheran and Arminian position stated fairly, in its own words, judged against the section printed beside it? There are ${traditionsWrong().length} tradition options: ${['catholic', 'lutheran', 'arminian']
    .map((t) => {
      const ids = traditionsWrong().filter(({ o }) => o.tradition === t).map(({ id }) => shortId(id));
      return `${t} on ${ids.join(' and ')}`;
    })
    .join('; ')}. Each other tradition appears only in its own option note, from its own source (the Formula of Concord Epitome, Trent Session VI in Waterworth's English, the Remonstrance of 1610), and the Catechism of the Catholic Church is cited by paragraph and never quoted. The last sentence of a tradition note says what Reformed churches say; it is the card's own gloss and cites no Reformed source, because a tradition note may cite only that tradition's sources and Scripture. Read each as a member of that tradition would. Keep them, or say what to change?`,
  `Q3. Is the ribbing good-natured and at the level of culture, with the self-satire aimed at Calvinists and never at another tradition? The quips are: ${traditionsQuip().join(' ')} The card on why Calvinists argue is the lightest, and the card on angels is short and light. Keep them, or say which to change?`,
  'Q4. Research marked the Lutheran and Arminian rows unverified (the drafts P18 and P19). They now rest only on the Formula of Concord and Remonstrance text printed on this sheet: the Lutheran option on Epitome XI.3 and XI.4, the Arminian options on Remonstrance Art. I, III and IV. Keep both rows, or drop one?',
  'Q5. The calls listed here were made inside a card and are yours to overrule. (a) Row 34 uses Ephesians 1:5 as its verse block in place of the planned Romans 8:30, which another card already uses. (b) Row 36 asks What does \'foreknew\' mean in Romans 8?, because a question line may not hold a verse reference or double quotes. (c) Row 38 cites the Westminster Confession 31.4 for "may err, and many have erred", not 31.3 as the line-up planned: in the pinned 1647 text of Schaff that sentence is section 4. (d) Row 37 makes no claim about dates, places or events; it says only that the Canons and the Remonstrance take up the same matters, which the printed texts show. (e) Row 39 uses the name common grace without a citation, because no section quoted on the card uses the phrase, and it makes no claim about who first used it. (f) Row 40 quotes the first part of WCF 3.3 and tells the reader that the same section speaks of the others; the pairing of 1 Timothy 5:21 with the Confession is the card\'s own reading. (g) The Catholic note on row 34 paraphrases Catechism 1037 as "God predestines no one to be lost"; compare it with the vatican.va page. (h) Several own readings are marked on the cards, for example that Arminians are Christians (row 33), that the Remonstrance article does not use the word foreknew (row 36) and that the Reformed reading of foreknew is the card\'s own. Keep every call, or say which to change?',
];

// The preview step 4 sentence the first three sheets were approved with. It said the other cards were not written
// yet, which was true then and is not now. Those sheets are approved and their generated text is checked byte for
// byte, so they keep it; every later sheet uses the current sentence in buildBody.
const LEGACY_PREVIEW_TAIL = `A card that opens before then closes with "${QUESTION_UI.continue}", which also passes the turn; until the other cards are written, those spaces open only their name and "${QUESTION_UI.continue}".`;

// A batch is { n, spaces, file, title, questions, defaults }, with optional wordingQ, lastItem, extras, extrasNote,
// previewTail and (Phase 5) pathNote, the sentence that tells the reader how to keep the preview path the same. A Phase 5 batch may instead (or also) carry dir (its phase folder, default Phase 4), phase (5), pool (a
// list of pool ids, each printed as a pool card) and quizFor (a list of fixed spaces whose quiz is printed).
// extras is a list of { label, where, old, new }: a change outside the cards that the sheet prints beside the old
// text. An extra may also carry oldAnchors, newAnchors and articles ({ src, loc } sections printed in full).
export const BATCHES = {
  tracer: {
    n: 1,
    spaces: [103],
    file: '04-SIGNOFF-1-tracer.md',
    title: 'Phase 4 Sign-Off 1: the tracer card (Sea of Providence)',
    questions: CARD_QUESTIONS,
    previewTail: LEGACY_PREVIEW_TAIL,
    defaults: 'keep all three card decisions (Q1 to Q3); keep the citation style (Q4); no wording change (Q5)',
  },
  traps: {
    n: 2,
    spaces: [35, 65, 98],
    file: '04-SIGNOFF-2-traps.md',
    title: 'Phase 4 Sign-Off 2: the trap cards (Slough of Despond, Dark Night of the Soul, Valley of the Shadow)',
    questions: TRAP_QUESTIONS,
    wordingQ: 'Q3',
    previewTail: LEGACY_PREVIEW_TAIL,
    lastItem: '4. The answers to the three questions at the end. The card behavior and the citation style were settled when the tracer was approved and apply here unchanged.',
    defaults: "keep Schaff's English for the Heidelberg Catechism and the Canons of Dort (Q1); keep the John of the Cross credit line (Q2); no wording change on any of the three cards (Q3)",
  },
  characters: {
    n: 3,
    spaces: [8, 24, 42, 74, 90, 108],
    file: '04-SIGNOFF-3-characters.md',
    title: 'Phase 4 Sign-Off 3: the character cards (Brother Adam, John Knox, Martin Luther, Augustine, Lady Geneva, Queen Wisdom)',
    questions: CHARACTER_QUESTIONS,
    wordingQ: 'Q9',
    previewTail: LEGACY_PREVIEW_TAIL,
    lastItem: '4. The answers to the nine questions at the end. The card behavior and the citation style were settled when the tracer was approved and apply here unchanged.',
    extras: [
      {
        label: 'The Martin Luther board description',
        where: 'the message shown when a pilgrim lands on the Martin Luther space, where the description follows the space name',
        // The old line is copied from src/content/copy.js as it stood before plan 04-08 (the parent of the commit
        // whose subject starts "feat(04-08): Brother Adam and John Knox"). scripts/ is outside the source guard.
        old: 'Here I stand. Sola fide.',
        new: SPACE_TEXT.named[42].desc,
      },
    ],
    defaults:
      'keep the Small Catechism as a reference only and quote no Luther (Q1); keep the new Martin Luther description (Q2); keep the Knox card as written (Q3); keep the Lady Geneva explanation (Q4); keep the Luther quip and the unsourced last sentence (Q5); keep the John 6:44 verse block (Q6); keep the Augustine sourcing and the thousand-year wording (Q7); keep the Queen Wisdom quip (Q8); no wording change on any of the six cards (Q9)',
  },
  places: {
    n: 4,
    spaces: [118, 85, 48, 17, 55, 70, 80, 127],
    file: '04-SIGNOFF-4-places.md',
    title: 'Phase 4 Sign-Off 4: the shortcut and landmark cards (Castle of Rome, Path of Election, The Narrow Way, Forest of Scripture, Mount Sinai, The Cloister, The Dark Wood, Celestial City)',
    questions: PLACES_QUESTIONS,
    wordingQ: 'Q13',
    lastItem: '4. The five corrected notes in "Changes outside the cards", and your answers to the thirteen questions at the end. The card behavior and the citation style were settled when the tracer was approved and apply here unchanged.',
    extrasNote: 'Question Q5 asks about these five notes. They sit in the table of anchors behind the TULIP lines on the setup screen; players never see them.',
    extras: [
      {
        label: 'The note on Total Depravity (ANCHORS, tulip.T)',
        where: 'the ANCHORS table in src/content/copy.js, row tulip.T. The table is never shown on screen; it is the written basis for the Total Depravity line on the setup screen',
        // The old row is copied from src/content/copy.js as it stood before this plan (the parent of the commit whose
        // subject starts "feat(04-13): every doctrinal anchor resolves"). scripts/ is outside the source guard.
        oldAnchors: ["Dort III/IV.3", "WCF 9.1"],
        old: "Dort says people are neither willing nor able to return to God without regenerating grace. Inability is partly shared with other traditions, so the edge is the Dort claim that people are unwilling as well as unable, and the card joke is aimed at the game.",
        newAnchors: ANCHORS['tulip.T'].anchors,
        new: ANCHORS['tulip.T'].why,
        articles: [{ src: 'remon', loc: 'Art. III' }],
      },
      {
        label: 'The note on Unconditional Election (ANCHORS, tulip.U)',
        where: 'the ANCHORS table in src/content/copy.js, row tulip.U. The table is never shown on screen; it is the written basis for the Unconditional Election line on the setup screen',
        // The old row is copied from src/content/copy.js as it stood before this plan (the parent of the commit whose
        // subject starts "feat(04-13): every doctrinal anchor resolves"). scripts/ is outside the source guard.
        oldAnchors: ["WCF 3.5"],
        old: "Election is without any foresight of faith or good works. The Remonstrants held that foreseen faith matters, which is the point Dort denies, so the gloss names it.",
        newAnchors: ANCHORS['tulip.U'].anchors,
        new: ANCHORS['tulip.U'].why,
        articles: [{ src: 'remon', loc: 'Art. I' }],
      },
      {
        label: 'The note on Limited Atonement (ANCHORS, tulip.L)',
        where: 'the ANCHORS table in src/content/copy.js, row tulip.L. The table is never shown on screen; it is the written basis for the Limited Atonement line on the setup screen',
        // The old row is copied from src/content/copy.js as it stood before this plan (the parent of the commit whose
        // subject starts "feat(04-13): every doctrinal anchor resolves"). scripts/ is outside the source guard.
        oldAnchors: ["Dort II.3", "Dort II.8"],
        old: "Sufficient for the world and effective for those given to Christ. The Remonstrants said it is effective for all who believe, so \"given to him\" is the distinctive claim.",
        newAnchors: ANCHORS['tulip.L'].anchors,
        new: ANCHORS['tulip.L'].why,
        articles: [{ src: 'remon', loc: 'Art. II' }],
      },
      {
        label: 'The note on Irresistible Grace (ANCHORS, tulip.I)',
        where: 'the ANCHORS table in src/content/copy.js, row tulip.I. The table is never shown on screen; it is the written basis for the Irresistible Grace line on the setup screen',
        // The old row is copied from src/content/copy.js as it stood before this plan (the parent of the commit whose
        // subject starts "feat(04-13): every doctrinal anchor resolves"). scripts/ is outside the source guard.
        oldAnchors: ["WCF 10.1", "Dort III/IV.16"],
        old: "The call is effectual and also free: made willing, not forced. The Remonstrants said grace can be resisted, so \"does not fail\" is the distinctive claim.",
        newAnchors: ANCHORS['tulip.I'].anchors,
        new: ANCHORS['tulip.I'].why,
        articles: [{ src: 'remon', loc: 'Art. IV' }],
      },
      {
        label: 'The note on Perseverance (ANCHORS, tulip.P)',
        where: 'the ANCHORS table in src/content/copy.js, row tulip.P. The table is never shown on screen; it is the written basis for the Perseverance line on the setup screen',
        // The old row is copied from src/content/copy.js as it stood before this plan (the parent of the commit whose
        // subject starts "feat(04-13): every doctrinal anchor resolves"). scripts/ is outside the source guard.
        oldAnchors: ["WCF 17.1", "WCF 17.3"],
        old: "God keeps his people through real falls. Others hold that a believer may finally fall away, so \"brings them home\" is the distinctive claim.",
        newAnchors: ANCHORS['tulip.P'].anchors,
        new: ANCHORS['tulip.P'].why,
        articles: [{ src: 'remon', loc: 'Art. V' }],
      },
    ],
    defaults:
      'yes, the Catechism sentence states paragraph 1037 fairly (Q1); the Castle of Rome is fair to a practicing Catholic and its framing stays (Q2); keep the name Path of Election and its shortcut message (Q3); keep the Path of Election plain answer and the Remonstrance history lines (Q4); yes, the five notes say what the Remonstrance says (Q5); keep the Narrow Way quip and leave WCF 10.4 uncited (Q6); keep the Trent text (Q7); keep the Augustine locator and framing (Q8); keep Romans 8:29 on both cards, the Paul and John quip and the Acts 13:48 wording (Q9); keep the Cloister quip and the Q64 wording (Q10); keep the Dort I.15 paragraph and the semicolon quip (Q11); keep the Hebrews 6 references, the framing line and the wry tone (Q12); no wording change on any of the eight cards (Q13)',
  },
  'p5-tracer': {
    n: 1,
    dir: P5_DIR,
    phase: 5,
    pool: ['pool.fatalism'],
    file: '05-SIGNOFF-1-tracer.md',
    title: "Phase 5 Sign-Off 1: the tracer card (Isn't Calvinism just fatalism?)",
    questions: P5_TRACER_QUESTIONS,
    wordingQ: 'Q10',
    lastItem: '6. The pick and reveal views and the Phase 5 UI defaults, in the questions at the end (Q1 to Q9), and your answer on the wording (Q10). This one card gates the rest of the pool and every quiz option: nothing else is written in this voice until you answer (D-03).',
    defaults: 'keep every UI default (Q1 to Q9) and make no wording change (Q10)',
  },
  'p5-core': {
    n: 2,
    dir: P5_DIR,
    phase: 5,
    pool: ['pool.pray-for-others', 'pool.share-the-gospel', 'pool.know-chosen'],
    counterparts: P5_CORE_COUNTERPARTS,
    file: '05-SIGNOFF-2-core.md',
    title: 'Phase 5 Sign-Off 2: the core set (why pray, why evangelize, how can I know I am chosen)',
    questions: P5_CORE_QUESTIONS,
    wordingQ: 'Q1',
    lastItem: '6. Your answers to the four questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.',
    defaults: 'no wording change on the three cards or their options (Q1); yes, each card reads as a different question from its fixed counterpart (Q2); yes, the wrong-option labels and notes are fair (Q3); keep the warm card as written (Q4)',
  },
  'p5-fixed-quiz': {
    n: 3,
    dir: P5_DIR,
    phase: 5,
    quizFor: FIXED_BOARD_ORDER,
    file: '05-SIGNOFF-3-fixed-quiz.md',
    title: 'Phase 5 Sign-Off 3: quiz options for the 18 fixed cards',
    questions: P5_FIXED_QUIZ_QUESTIONS,
    wordingQ: 'Q1',
    lastItem: '6. Your answers to the five questions at the end. The 18 cards were approved in Phase 4 and the pick and reveal views and every Phase 5 UI default were settled when the tracer was approved, so this sheet asks only about the options.',
    pathNote: `Switch "${QUIZ_UI.switchLabel}" On on the setup screen before you tap "${SETUP.start}", so the card opens in the pick view, and tap "${QUIZ_UI.pass}" and then "${QUESTION_UI.continue}" on every earlier card, so your path matches this one (a right answer moves the pilgrim, so the path would differ).`,
    defaults:
      'no wording change on any option, label or note (Q1); yes, the error labels are fair names for real errors (Q2); yes, every "Not the Reformed answer" option is a fair statement of that tradition (Q3); yes, the options on the three trap cards read gently (Q4); keep The Narrow Way with two named errors and no Catholic option (Q5)',
  },
  'p5-tulip': {
    n: 4,
    dir: P5_DIR,
    phase: 5,
    pool: P5_TULIP_IDS,
    file: '05-SIGNOFF-4-tulip.md',
    title: 'Phase 5 Sign-Off 4: the TULIP questions',
    questions: P5_TULIP_QUESTIONS,
    wordingQ: 'Q1',
    lastItem: '6. Your answers to the four questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.',
    defaults: 'no wording change on any card or option (Q1); yes, the error labels are fair names for real errors (Q2); yes, every "Not the Reformed answer" option is a fair statement of the Arminian view (Q3); no card contradicts a TULIP gloss on the setup screen (Q4)',
  },
  'p5-comfort': {
    n: 5,
    dir: P5_DIR,
    phase: 5,
    pool: P5_COMFORT_IDS,
    file: '05-SIGNOFF-5-comfort.md',
    title: 'Phase 5 Sign-Off 5: assurance, comfort and the Christian life',
    questions: P5_COMFORT_QUESTIONS,
    wordingQ: 'Q1',
    lastItem: '6. Your answers to the four questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.',
    defaults: 'no wording change on any card or option (Q1); yes, the error labels are fair names for real errors (Q2); yes, the light cards aim their jokes at Calvinists and the game, never at anyone\'s doubts (Q3); no card would worry an anxious reader (Q4)',
  },
  'p5-heavy': {
    n: 6,
    dir: P5_DIR,
    phase: 5,
    pool: P5_HEAVY_IDS,
    file: '05-SIGNOFF-6-heavy.md',
    title: 'Phase 5 Sign-Off 6: the heavy questions',
    questions: P5_HEAVY_QUESTIONS,
    wordingQ: 'Q1',
    lastItem: '6. Your answers to the four questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.',
    defaults: 'no wording change on any card or option (Q1); no line wounds, frightens or overstates (Q2); no heavy-topic word allowed on any card (Q3); no card says more than its cited sections (Q4)',
  },
  'p5-traditions': {
    n: 7,
    dir: P5_DIR,
    phase: 5,
    pool: P5_TRADITIONS_IDS,
    file: '05-SIGNOFF-7-traditions.md',
    title: 'Phase 5 Sign-Off 7: other traditions and the debate',
    questions: P5_TRADITIONS_QUESTIONS,
    wordingQ: 'Q1',
    lastItem: '6. Your answers to the five questions at the end. The pick and reveal views and every Phase 5 UI default were settled when the tracer was approved and apply here unchanged.',
    defaults: 'no wording change on any card or option (Q1); yes, each Catholic, Lutheran and Arminian position is stated fairly in its own words (Q2); yes, the ribbing is good-natured and the self-satire is aimed at Calvinists (Q3); keep the Lutheran and Arminian rows (Q4); keep every call listed (Q5)',
  },
};

/* ═══════════════════ small helpers ═══════════════════ */

const SOURCE_NAMES = { remon: 'Remonstrance' };

const oneLine = (s) => String(s).replace(/\s*\n\s*/g, ' ').trim();
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
const grade = (text) => gradeRounded(text).toFixed(1);

function spaceRecord(at) {
  return SPACE_TEXT.named[at] || SPACE_TEXT.dot[at] || SPACE_TEXT.shortcut[at] || SPACE_TEXT.landmark[at] || null;
}
const spaceName = (at) => (spaceRecord(at) ? oneLine(spaceRecord(at).name) : '#' + at);
const spaceIcon = (at) => spaceRecord(at)?.icon || '';

// A paragraph as players read it: strings as written, a quotation in straight quotes followed by its derived
// citation, a bare citation in parentheses. The same joining rules as the card.
function renderSegs(segs) {
  return segs
    .map((seg) => {
      if (typeof seg === 'string') return seg;
      const id = seg.quote !== undefined ? seg.quote : seg.cite;
      const rec = CITES[id];
      if (!rec) return `[MISSING CITE ${id}]`;
      const label = citeLabel(id);
      const tag = label ? `(${label})` : '';
      if (seg.quote !== undefined) return rec.quote ? `"${rec.quote}"` + (tag ? ' ' + tag : '') : tag;
      return tag;
    })
    .join('');
}

const idsOf = (segs) => segs.filter((s) => typeof s !== 'string').map((s) => (s.quote !== undefined ? s.quote : s.cite));

// The folded section text with each matched run of the quotation in bold.
function boldRuns(sectionText, quote) {
  const hay = fold(sectionText);
  const runs = fold(quote).split(/\s*\.\.\.\s*/).filter(Boolean);
  let out = '';
  let from = 0;
  for (const run of runs) {
    const at = hay.indexOf(run, from);
    if (at < 0) return `[QUOTE NOT FOUND: ${run}] ` + hay;
    out += hay.slice(from, at) + '**' + run + '**';
    from = at + run.length;
  }
  return out + hay.slice(from);
}

/* ═══════════════════ the sources beside the text ═══════════════════ */

export function makeSourceView(sources) {
  // One entry for a cite id: its label, edition line, the full section text (quoted words in bold) and flags.
  function entry(id) {
    const rec = CITES[id];
    const reg = sources.registry[rec.src];
    const sec = sectionOf(sources, rec.src, rec.loc);
    if (!reg || !sec) return { text: `**${citeLabel(id)}**: NO STORED SECTION. Run npm run sources:refresh.`, flags: [] };
    if (sec.referenceOnly) {
      // A copyrighted work: no text is stored, so the sheet sends the reader to the page itself.
      const refHead = `**${citeLabel(id)}** (${oneLine(reg.edition)}; retrieved ${reg.retrievedOn}; reference only, section checked ${sec.checkedOn})`;
      return { text: `${refHead}: this work is copyrighted, so none of its text is stored or printed here. Open this page and confirm the paraphrase: ${sec.url} (${oneLine(sec.note)}).`, flags: [] };
    }
    const body = rec.quote ? boldRuns(sec.text, rec.quote) : fold(sec.text);
    const head = `**${citeLabel(id)}** (${oneLine(reg.edition)}; retrieved ${reg.retrievedOn}; section checked ${sec.checkedOn})`;
    const kind = rec.quote ? 'quoted words in bold' : 'cited as support; full section';
    return { text: `${head}, ${kind}: ${body}`, flags: Array.isArray(sec.flags) ? sec.flags : [] };
  }
  return { entry };
}

// One table row: card text beside the full text of every section it cites or quotes. Section flags go to flagsOut.
function sourceRow(left, ids, view, flagsOut) {
  const seen = [];
  for (const id of ids) if (!seen.includes(id)) seen.push(id);
  if (seen.length === 0) return `| ${cell(left)} | No source: plain wording. |`;
  const parts = seen.map((id) => {
    const e = view.entry(id);
    e.flags.forEach((f) => flagsOut.add(`${citeLabel(id)}: ${f}`));
    return e.text;
  });
  return `| ${cell(left)} | ${cell(parts.join('\n\n'))} |`;
}

// A table of card text beside the full text of every section it cites or quotes (D-09).
function sourceTable(card, view, flagsOut) {
  const rows = [];
  const add = (left, ids) => rows.push(sourceRow(left, ids, view, flagsOut));
  card.deeper.body.forEach((para) => add(renderSegs(para), idsOf(para)));
  if (card.compare) card.compare.body.forEach((para) => add(`[${QUESTION_UI.tradition[card.compare.tradition]}] ` + renderSegs(para), idsOf(para)));
  add(`[Bible verse block] ${CITES[card.deeper.verse].quote} [reference line: ${citeLabel(card.deeper.verse)}]`, [card.deeper.verse]);
  return ['| What the card says | The section it quotes or cites, in full |', '|---|---|', ...rows];
}

/* ═══════════════════ one card ═══════════════════ */

function exceptionLine(card, field) {
  const ex = card.exceptions?.readability?.[field];
  if (!ex) return 'none';
  return `allow ${Number(ex.allow).toFixed(1)}, because "${ex.why}", approved ${ex.approvedOn}`;
}

// The record under check: a fixed card is { key: space, kind: 'fixed' }, a pool card { key: id, kind: 'pool' }. Each rule
// is called with the record in the right collection, so a pool card is read as a pool card.
function collections(record, card) {
  return record.kind === 'pool' ? { q: {}, p: [card] } : { q: { [record.key]: card }, p: [] };
}

function checksFor(record, card, withQuiz = false) {
  const { q, p } = collections(record, card);
  const rows = [
    ['Record shape', shapeOffenders(q, CITES, p)],
    ['Reading level', readabilityOffenders(q, p)],
    ['Tone, heavy-topic words and warm traps', toneOffenders(q, CITES, p)],
    ['Fairness (Catholic denylist)', fairnessOffenders(q, CITES, p)],
    ['Voice', voiceOffenders(q, CITES, p)],
    ['Comparison block', compareOffenders(q, CITES, p)],
    ['Quotations in Go deeper', quoteCountOffenders(q, CITES, p)],
    ['Retired phrases', retiredPhraseOffenders(q, CITES, p)],
  ];
  // The quiz row appears only on Phase 5 sheets, so a Phase 4 sheet prints as it was approved.
  if (withQuiz && (card.quiz !== undefined || record.kind === 'pool')) rows.push(['Quiz options', quizOffenders(q, CITES, p)]);
  return rows;
}

// The quiz of one card as the sheet prints it: the three options in authored order, each with its role, its text and
// a reading score; each wrong option's note as players read it with its score, beside the full text of every section
// the note cites or quotes (quoted words in bold). The game shuffles the order shown.
export function quizBlock(card, view) {
  const L = [];
  L.push('### Quiz options (authored order; the game shuffles the order shown)');
  L.push('');
  const options = card?.quiz?.options;
  if (!Array.isArray(options)) {
    L.push('[MISSING: this card has no quiz]');
    return L;
  }
  const flags = new Set();
  const score = (field) => {
    const text = gatedText(card, field);
    return typeof text === 'string' && text.trim() ? `grade ${grade(text)}` : 'not scored';
  };
  options.forEach((option, i) => {
    const role = i === 0 ? 'Right answer' : option.kind === 'error' ? `Wrong, error: ${option.label}` : `Wrong, tradition: ${option.tradition}`;
    L.push(`**Option ${i + 1}. ${role}**`);
    L.push('');
    L.push(`- Text: ${option.text}`);
    L.push(`- Reading level of the text: ${score(`quiz.${i}.text`)}. Limit ${READABILITY_MAX.toFixed(1)}. Exception: ${exceptionLine(card, `quiz.${i}.text`)}.`);
    if (i > 0 && Array.isArray(option.note)) {
      L.push(`- Note, as players read it: ${renderSegs(option.note)}`);
      L.push(`- Reading level of the note: ${score(`quiz.${i}.note`)}. Limit ${READABILITY_MAX.toFixed(1)}. Exception: ${exceptionLine(card, `quiz.${i}.note`)}.`);
      L.push('');
      L.push('| What the note says | The section it quotes or cites, in full |');
      L.push('|---|---|');
      L.push(sourceRow(renderSegs(option.note), idsOf(option.note), view, flags));
    }
    L.push('');
  });
  L.push(`- Section flags in the notes (information only): ${flags.size ? [...flags].join('; ') : 'none'}.`);
  return L;
}

// The continue note a right answer shows for a stored bonus preview, chosen the way the card chooses it
// (src/QuestionCard.jsx). A pool card never sits on a shortcut, so only the four pool cases are needed here.
function bonusNoteFor(bonus) {
  if (!bonus || typeof bonus !== 'object') return null;
  if (bonus.trapped) return QUIZ_UI.trappedCorrect;
  if (bonus.steps === 0) return QUIZ_UI.noRoom;
  if (typeof bonus.hop === 'number') return QUIZ_UI.shortcutBonus(bonus.hop, bonus.steps, bonus.to);
  return QUIZ_UI.bonusNote(bonus.steps, bonus.to);
}

// What the preview game shows at the pool landing with Quiz mode on: the option order stored with the question
// record and the bonus the card would preview. The game is replayed with no answer given on any earlier card, which
// moves nobody, so it is the same path the preview steps describe. Null when the landing does not come out as expected.
function previewShowing(p, pool) {
  let s = reducer(initialState(), { type: 'START', numP: p.numP, seed: p.seed, quiz: true, pool: appPool(pool) });
  for (let d = 1; d <= p.draws; d++) {
    s = reducer(s, { type: 'DRAW' });
    if (d === p.draws) return s.ts === 'question' && s.question.kind === 'pool' && Array.isArray(s.question.order) ? { order: s.question.order, bonus: s.question.bonus } : null;
    if (s.ts === 'question') s = reducer(s, { type: 'CONTINUE' });
    if (s.ts === 'next') s = reducer(s, { type: 'NEXT' });
  }
  return null;
}

// The pick view and the reveal after a right answer of a pool card, as players see them with Quiz mode on (UI-SPEC
// "Question Card: what changes"). showing is previewShowing()'s result, or null when no stable preview game exists, in
// which case the options are listed in authored order and the sheet says so.
function quizViewLines(card, showing, preview) {
  const L = [];
  const options = card.quiz?.options;
  if (!Array.isArray(options) || options.length !== 3) {
    L.push('### Pick view (Quiz mode on)');
    L.push('');
    L.push('[MISSING: this card has no three-option quiz, so Quiz mode shows its Phase 4 view]');
    return L;
  }
  const order = showing ? showing.order : [0, 1, 2];
  const orderNote = showing
    ? `The options below are in the order the game shows at the landing in "Preview locally" (deck ${encodeSeed(preview.seed)}, ${preview.numP} pilgrims, draw ${preview.draws}). The game shuffles the order from the seed, so another game shows another order and the right answer is not always A.`
    : 'This card has no fixed preview game, so the options are listed in authored order. The game shuffles the order it shows, so on screen the right answer is not always A.';
  const wrongHeading = (o) => (o.kind === 'tradition' ? QUIZ_UI.notReformed : o.label);
  L.push('### Pick view (Quiz mode on)');
  L.push('');
  L.push(`What players see when Quiz mode is On and this card opens, before anything is chosen. ${orderNote}`);
  L.push('');
  L.push(`- Space: ? ${WAYSIDE.name}`);
  L.push(`- Frame label: ${QUESTION_UI.frame}`);
  L.push(`- Question: ${card.question}`);
  L.push(`- Prompt: ${QUIZ_UI.prompt}`);
  order.forEach((src, i) => L.push(`- Option ${QUIZ_UI.letters[i]}: ${options[src].text}`));
  L.push(`- Footer button: [${QUIZ_UI.pass}]. There is no quip, no plain answer and no ${QUESTION_UI.continue} button yet.`);
  L.push('- A tap on an option commits at once, with no confirm step. A second tap does nothing.');
  L.push('');
  L.push('### Reveal after a right answer (Quiz mode on)');
  L.push('');
  L.push('What players see after the right option is tapped. The blocks keep the letters and the order of the pick view.');
  L.push('');
  L.push(`- Result line: ${QUIZ_UI.result.correct}`);
  order.forEach((src, i) => {
    const o = options[src];
    const letter = QUIZ_UI.letters[i];
    if (src === 0) {
      L.push(`- Block ${letter}, the right answer (gold border, check mark): ${o.text}`);
      L.push(`  - Status row: [check mark] ${QUIZ_UI.correct} [${QUIZ_UI.yourPick}]`);
      L.push(`  - Quip, beside the right answer: ${card.quip}`);
    } else {
      L.push(`- Block ${letter}, a wrong answer: ${o.text}`);
      L.push(`  - Heading: ${wrongHeading(o)}`);
      L.push(`  - Note: ${Array.isArray(o.note) ? renderSegs(o.note) : '[MISSING NOTE]'}`);
    }
  });
  L.push(`- Plain answer, after the blocks: ${card.answer}`);
  const note = showing ? bonusNoteFor(showing.bonus) : null;
  L.push(note ? `- Footer note above Continue, for this landing: ${note}` : '- Footer note above Continue: none for this card in the preview game.');
  L.push(`- Buttons: [${QUESTION_UI.goDeeper}] [${QUESTION_UI.continue}]`);
  L.push('- No red and no green mark a right or wrong answer; the check mark, the words and the border carry it. A wrong pick shows the same blocks with "' + QUIZ_UI.yourPick + '" on the tapped block and the result line "' + QUIZ_UI.result.wrong + '"; Pass shows no "' + QUIZ_UI.yourPick + '" tag and the result line "' + QUIZ_UI.result.pass + '".');
  return L;
}

// The lines of one card, fixed or pool. heading and header differ; a pool card has no shortcut and no repeat landing.
// quizViews (pool cards only) is the lines of the pick and reveal views, printed after Go deeper.
function cardLines({ heading, header, card, view, wordingQ, shortcut, repeat, record, withQuiz, quizViews = null, counterpartLines = null }) {
  const L = [];
  L.push(heading);
  L.push('');
  L.push(`Voice: ${card.voice}. Tone: ${card.tone}. Record id: ${card.id}.`);
  L.push('');
  if (counterpartLines) {
    L.push(...counterpartLines);
    L.push('');
  }
  L.push('### How the card reads, as players see it');
  L.push('');
  L.push('**First view** (the first time any pilgrim lands here this game)');
  L.push('');
  L.push(`- Space: ${header}`);
  L.push(`- Frame label: ${QUESTION_UI.frame}`);
  L.push(`- Question: ${card.question}`);
  L.push(`- Quip: ${card.quip}`);
  L.push(`- Buttons: [${QUESTION_UI.showAnswer}] [${QUESTION_UI.continue}]`);
  if (shortcut) L.push(`- ${shortcut}`);
  L.push('');
  L.push(`**After "${QUESTION_UI.showAnswer}"**`);
  L.push('');
  L.push(`- Plain answer: ${card.answer}`);
  L.push(`- Buttons: [${QUESTION_UI.goDeeper}] [${QUESTION_UI.continue}]`);
  L.push('');
  L.push(`**After "${QUESTION_UI.goDeeper}"** (everything above stays; this opens below the buttons)`);
  L.push('');
  card.deeper.body.forEach((para, i) => L.push(`- Paragraph ${i + 1}: ${renderSegs(para)}`));
  if (card.compare) {
    L.push(`- ${QUESTION_UI.tradition[card.compare.tradition]}:`);
    card.compare.body.forEach((para, i) => L.push(`  - Paragraph ${i + 1}: ${renderSegs(para)}`));
  }
  L.push(`- Bible verse, the whole verse: ${CITES[card.deeper.verse].quote}`);
  L.push(`- Reference line under the verse: ${citeLabel(card.deeper.verse)}`);
  L.push(`- ${QUESTION_UI.talkItOver}: ${card.deeper.discuss}`);
  L.push(`- Buttons: [${QUESTION_UI.showLess}] [${QUESTION_UI.continue}]`);
  L.push('');
  if (quizViews) {
    L.push(...quizViews);
    L.push('');
  }
  if (repeat) {
    L.push('**Repeat landing** (any later landing on this space in the same game, by any pilgrim)');
    L.push('');
    L.push(`- Space: ${header}; frame label; quip only: ${card.quip}`);
    L.push(`- Buttons: [${QUESTION_UI.showAnswerAgain}] [${QUESTION_UI.continue}]. The answer and Go deeper then open as above.`);
    L.push('');
  }
  L.push('### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)');
  L.push('');
  L.push(`- Quip: grade ${grade(card.quip)}. Limit ${READABILITY_MAX.toFixed(1)}. Exception: ${exceptionLine(card, 'quip')}.`);
  L.push(`- Plain answer: grade ${grade(card.answer)}. Limit ${READABILITY_MAX.toFixed(1)}. Exception: ${exceptionLine(card, 'answer')}.`);
  L.push('- Go deeper and the discussion prompt are not scored (D-17).');
  L.push(`- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in ${wordingQ} and it is recorded as an exception.`);
  L.push('');
  L.push('### Check the meaning: card text beside the section it quotes or cites');
  L.push('');
  L.push('Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.');
  L.push('');
  const flags = new Set();
  L.push(...sourceTable(card, view, flags));
  L.push('');
  L.push('### Flags and automatic checks');
  L.push('');
  const american = [...flags].filter((f) => f.endsWith('americanAlteration'));
  const noted = [...flags].filter((f) => !f.endsWith('americanAlteration'));
  L.push(`- American alteration flags: ${american.length ? american.join('; ') : 'none'}.`);
  L.push(`- Other section flags (information only): ${noted.length ? noted.join('; ') : 'none'}.`);
  const { q, p } = collections(record, card);
  const lexicon = [...toneOffenders(q, CITES, p), ...fairnessOffenders(q, CITES, p)];
  L.push(`- Tone-lexicon hits (heavy-topic words, satire words, Catholic denylist): ${lexicon.length ? lexicon.join(' | ') : 'none'}.`);
  const tone = card.exceptions?.tone?.allow;
  L.push(`- Tone allowances you have approved on this card: ${Array.isArray(tone) && tone.length ? tone.map((a) => `"${a.word}" in the ${a.field} (${a.approvedOn})`).join('; ') : 'none'}.`);
  for (const [label, list] of checksFor(record, card, withQuiz)) {
    L.push(`- ${label}: ${list.length ? 'FAILS: ' + list.join(' | ') : 'pass'}.`);
  }
  if (withQuiz && card.quiz !== undefined) {
    L.push('');
    L.push(...quizBlock(card, view));
  }
  return L;
}

// A card on a fixed space. A quiz block is added only for a Phase 5 batch, and only when the record has a quiz, so a
// Phase 4 sheet prints byte for byte as it did when it was approved.
function cardSection(number, at, view, wordingQ, { questions = QUESTIONS, withQuiz = false } = {}) {
  const card = questions[at];
  if (!card) throw new Error(`no card record for space ${at}`);
  const name = spaceName(at);
  const icon = spaceIcon(at);
  return cardLines({
    heading: `## Card ${number}: ${name} (space ${at})`,
    header: (icon ? icon + ' ' : '') + name,
    card,
    view,
    wordingQ,
    shortcut: Object.hasOwn(SHORTCUT_IDX, at) ? `Above Continue: ${QUESTION_UI.shortcutNote}` : null,
    repeat: true,
    record: { key: at, kind: 'fixed' },
    withQuiz,
  });
}

// A pool card: the same layout, headed by the shared wayside name and the card's id, whose first view shows "? " and
// the wayside name instead of a space name and icon. A pool question never repeats, so there is no repeat landing.
// The pick and reveal views are printed in the game's order for the preview landing of this card (findPoolPreview), so
// the options and the continue note on the sheet are the ones the reader sees at that landing.
export function poolCardSection(number, card, view, wordingQ = 'the wording question', { pool = POOL, counterpart = null, questions = QUESTIONS } = {}) {
  const preview = findPoolPreview([card.id], pool);
  const showing = preview ? previewShowing(preview, pool) : null;
  // A core card that must not repeat a fixed card prints that card's question, quip and plain answer under its heading.
  const fixed = counterpart === null ? null : questions[counterpart];
  if (counterpart !== null && !fixed) throw new Error(`no card record for counterpart space ${counterpart}`);
  const counterpartLines = fixed
    ? [
        `Fixed counterpart: ${spaceName(counterpart)} (space ${counterpart}): ${fixed.question}`,
        '',
        `- Its quip: ${fixed.quip}`,
        `- Its plain answer: ${fixed.answer}`,
      ]
    : null;
  return cardLines({
    counterpartLines,
    heading: `## Card ${number}: ${WAYSIDE.name} (${card.id})`,
    header: `? ${WAYSIDE.name}`,
    card,
    view,
    wordingQ,
    shortcut: null,
    repeat: false,
    record: { key: card.id, kind: 'pool' },
    withQuiz: true,
    quizViews: quizViewLines(card, showing, preview),
  });
}

/* ═══════════════════ the preview seed ═══════════════════ */

// Plays seeds 1 to PREVIEW_SEEDS for 2, 3 and 4 pilgrims through the real reducer and returns the game in which a
// batch space is first landed on in the fewest draws. Deterministic, so --check reproduces it.
export function findPreview(spaces, { pool = null } = {}) {
  let best = null;
  for (const numP of [2, 3, 4]) {
    for (let seed = 1; seed <= PREVIEW_SEEDS; seed++) {
      let s = reducer(initialState(), pool ? { type: 'START', numP, seed, pool } : { type: 'START', numP, seed });
      let draws = 0;
      while (s.phase === 'play') {
        if (best && draws >= best.draws) break; // this game can no longer beat the fewest draws found
        if (s.ts === 'draw') {
          s = reducer(s, { type: 'DRAW' });
          draws += 1;
          if (s.ts === 'question' && s.question.kind !== 'pool' && spaces.includes(s.question.at)) {
            if (!best || draws < best.draws) best = { numP, seed, draws, space: s.question.at, pilgrim: s.cur };
            break;
          }
        } else if (s.ts === 'question') {
          s = reducer(s, { type: 'CONTINUE' });
        } else if (s.ts === 'next') {
          s = reducer(s, { type: 'NEXT' });
        } else {
          break;
        }
      }
    }
  }
  return best;
}

// The pool the app starts every game with (src/App.jsx): the whole pool, with the core capped at its size.
const appPool = (pool) => ({ size: pool.length, core: Math.min(POOL_CORE, pool.length) });

// Plays seeds 1 to PREVIEW_SEEDS for 2, 3 and 4 pilgrims with the app's pool and returns the game in which a pool landing
// first deals one of ids in the fewest draws. Only ids in the core (a POOL index below POOL_CORE) are considered:
// the core order is the part of the dealing order that stays stable as the pool grows. Null when none is reachable.
export function findPoolPreview(ids, pool = POOL) {
  const core = new Set(ids.map((id) => pool.findIndex((c) => c.id === id)).filter((i) => i >= 0 && i < POOL_CORE));
  if (core.size === 0) return null;
  let best = null;
  for (const numP of [2, 3, 4]) {
    for (let seed = 1; seed <= PREVIEW_SEEDS; seed++) {
      let s = reducer(initialState(), { type: 'START', numP, seed, pool: appPool(pool) });
      let draws = 0;
      while (s.phase === 'play') {
        if (best && draws >= best.draws) break;
        if (s.ts === 'draw') {
          s = reducer(s, { type: 'DRAW' });
          draws += 1;
          if (s.ts === 'question' && s.question.kind === 'pool' && core.has(s.question.pid)) {
            if (!best || draws < best.draws) best = { numP, seed, draws, pid: s.question.pid, id: pool[s.question.pid].id, at: s.question.at, pilgrim: s.cur };
            break;
          }
        } else if (s.ts === 'question') {
          s = reducer(s, { type: 'CONTINUE' });
        } else if (s.ts === 'next') {
          s = reducer(s, { type: 'NEXT' });
        } else {
          break;
        }
      }
    }
  }
  return best;
}

/* ═══════════════════ the sheet ═══════════════════ */

const isPhase5 = (batch) => batch.phase === 5;

export function buildBody(batch, data = {}) {
  const questions = data.questions ?? QUESTIONS;
  const pool = data.pool ?? POOL;
  const p5 = isPhase5(batch);
  const sources = loadSources(ROOT);
  const view = makeSourceView(sources);
  const L = [];
  const poolIds = batch.pool ?? [];
  const spaces = batch.spaces ?? [];
  const quizFor = batch.quizFor ?? [];
  const names = [...poolIds.map((id) => `${WAYSIDE.name} (${id})`), ...spaces.map(spaceName), ...quizFor.map(spaceName)];

  if (p5) {
    L.push(`Sheet ${batch.n}: ${names.join(', ')}. Printed by \`node scripts/signoff.mjs ${batchName(batch)}\` from \`src/content/questions.js\`, \`src/content/copy.js\` and the pinned extracts under \`sources/\`. Nothing has been pushed (D-01): the release comes once the whole phase is signed off and verified, and it needs your separate go-ahead.`);
    L.push('');
    L.push('## What you are approving');
    L.push('');
    L.push('For each card below:');
    L.push('');
    // A sheet that prints only quiz options (quizFor, no pool card and no full card) does not reprint the layers.
    const quizOnly = quizFor.length > 0 && poolIds.length === 0 && spaces.length === 0;
    L.push(
      quizOnly
        ? '1. The question on each card. It was approved in Phase 4 and is repeated here only so each set of options has its context; the quip, the plain answer and Go deeper are not reprinted and stay as approved.'
        : '1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).',
    );
    L.push('2. The three quiz options: the right answer, and for each wrong option its label (or the tradition that owns it) and its note. Each note is printed as players read it, beside the full text of every section it cites or quotes.');
    L.push('3. That each paraphrase says what the section it cites says, for the card and for every option note. Nobody else has checked the meaning, and a model reading it would not count (D-09).');
    L.push('4. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.');
    L.push('5. The reading scores. They come from a counter known to undercount syllables (review WR-04), so a score near 8.0 may be a little higher than printed.');
    L.push(batch.lastItem ?? '6. The answers to the questions at the end.');
    L.push('');
    L.push(`The sheet is regenerated from the shipped data. \`node scripts/signoff.mjs ${batchName(batch)} --check\` fails if this text no longer matches it, and npm test runs the same check for every committed sheet.`);
    L.push('');
  } else {
    L.push(`Sheet ${batch.n}: ${names.join(', ')}. Printed by \`node scripts/signoff.mjs ${batchName(batch)}\` from \`src/content/questions.js\`, \`src/content/copy.js\` and the pinned extracts under \`sources/\`. Nothing has been pushed (D-18): the release comes once all 18 cards are signed off and the phase is verified, and it needs your separate go-ahead.`);
    L.push('');
    L.push('## What you are approving');
    L.push('');
    L.push('For each card below:');
    L.push('');
    L.push('1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).');
    L.push('2. That each paraphrase says what the section it cites says. The table under each card prints the whole of every cited section next to the sentence that relies on it, so you judge the meaning yourself. Nobody else has checked the meaning, and a model reading it would not count (D-09).');
    L.push('3. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.');
    L.push(batch.lastItem ?? '4. The card behavior and citation style in the questions at the end.');
    L.push('');
    L.push('The sheet is regenerated from the shipped data. `node scripts/signoff.mjs ' + batchName(batch) + ' --check` fails if this text no longer matches it, and it is run before every sign-off is offered.');
    L.push('');
  }
  L.push('## How to answer');
  L.push('');
  L.push('Reply in chat with one of:');
  L.push('');
  L.push(`- \`approve\`: the card ships as written and the defaults stand: ${batch.defaults}.`);
  L.push('- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.');
  L.push('');
  L.push('Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.');
  L.push('');
  let number = 0;
  for (const id of poolIds) {
    const card = pool.find((c) => c.id === id);
    if (!card) throw new Error(`no pool record with id ${id}`);
    number += 1;
    L.push(...poolCardSection(number, card, view, batch.wordingQ ?? 'Q5', { pool, questions, counterpart: batch.counterparts?.[id] ?? null }));
    L.push('');
  }
  spaces.forEach((at) => {
    number += 1;
    L.push(...cardSection(number, at, view, batch.wordingQ ?? 'Q5', { questions, withQuiz: p5 }));
    L.push('');
  });
  for (const at of quizFor) {
    const card = questions[at];
    if (!card) throw new Error(`no card record for space ${at}`);
    if (card.quiz === undefined) throw new Error(`space ${at} has no quiz to print`);
    number += 1;
    L.push(`## Card ${number}: ${spaceName(at)} (space ${at})`);
    L.push('');
    L.push(`Voice: ${card.voice}. Tone: ${card.tone}. Record id: ${card.id}. The question and its quip are signed off already; this sheet adds the quiz.`);
    L.push('');
    L.push(`- Question: ${card.question}`);
    L.push('');
    L.push(...quizBlock(card, view));
    L.push('');
    L.push('### Automatic checks');
    L.push('');
    for (const [label, list] of checksFor({ key: at, kind: 'fixed' }, card, true)) L.push(`- ${label}: ${list.length ? 'FAILS: ' + list.join(' | ') : 'pass'}.`);
    L.push('');
  }
  if (batch.extras?.length) {
    L.push('## Changes outside the cards');
    L.push('');
    L.push('These lines are not on any card, but they are part of what this batch changes. Each is shown as it was and as it is now. Both are printed from the shipped data, and the old text is kept here only so you can compare.');
    L.push('');
    for (const x of batch.extras) {
      L.push(`### ${x.label}`);
      L.push('');
      L.push(`- Where it shows: ${x.where}.`);
      if (x.oldAnchors) L.push(`- Old anchors: ${x.oldAnchors.join('; ')}`);
      L.push(`- Old wording: ${x.old}`);
      if (x.newAnchors) L.push(`- New anchors: ${x.newAnchors.join('; ')}`);
      L.push(`- New wording: ${x.new}`);
      for (const a of x.articles ?? []) {
        const sec = sectionOf(sources, a.src, a.loc);
        const reg = sources.registry[a.src];
        L.push(`- ${SOURCE_NAMES[a.src] ?? a.src} ${a.loc}, the article the new wording rests on (${reg ? oneLine(reg.edition) : 'no registry entry'}), in full: ${sec?.text ? fold(sec.text) : 'NO STORED SECTION. Run npm run sources:refresh.'}`);
      }
      L.push('');
    }
    if (batch.extrasNote) {
      L.push(batch.extrasNote);
      L.push('');
    }
  }
  L.push('## Questions');
  L.push('');
  (batch.questions ?? []).forEach((q) => {
    L.push(q);
    L.push('');
  });
  L.push(`Defaults if you reply \`approve\`: ${batch.defaults}.`);
  L.push('');
  L.push('## Preview locally');
  L.push('');
  if (p5) L.push(...previewLines(batch, { poolIds, previewSpaces: [...spaces, ...quizFor], pool }));
  else L.push(...phase4PreviewLines(batch));
  return L.join('\n');
}

// The Phase 4 preview, kept as it was when the first four sheets were approved.
function phase4PreviewLines(batch) {
  const L = [];
  const p = findPreview(batch.spaces);
  if (!p) {
    L.push(`No game with seeds 1 to ${PREVIEW_SEEDS} landed on these spaces, so there is no preview link. Run \`npm run dev\` and play until a pilgrim lands on one.`);
  } else {
    const code = encodeSeed(p.seed);
    L.push(`Of the games with seeds 1 to ${PREVIEW_SEEDS} for 2, 3 and 4 pilgrims, this one reaches ${spaceName(p.space)} (space ${p.space}) in the fewest draws. It is fixed, so it is the same each time this sheet is printed.`);
    L.push('');
    L.push('1. In the project folder run `npm run dev`.');
    L.push(`2. Open ${PREVIEW_URL}?seed=${code}`);
    L.push(`3. Choose ${p.numP} pilgrims and tap "${SETUP.start}". The setup screen says "${SETUP.replaying(code)}".`);
    L.push(`4. Tap "${CARD.draw}" ${p.draws} time${p.draws === 1 ? '' : 's'}, tapping "${SIGNED_NEXT_LABEL}" after each draw that does not open a card. Draw number ${p.draws} (${PLAYER_NAMES[p.pilgrim]}) lands on ${spaceName(p.space)} and opens this card. ${batch.previewTail ?? CURRENT_PREVIEW_TAIL}`);
    L.push(`5. Deck code ${code}, ${p.numP} pilgrims, draw ${p.draws}.`);
  }
  return L;
}

// What every Phase 5 preview says about the path: the reader keeps Quiz mode off, or passes every earlier card, so the
// draws match the ones counted here (a right answer moves the pilgrim, so the path would differ).
const P5_PATH_NOTE = `Keep "${QUIZ_UI.switchLabel}" off (its starting position), or tap "${QUIZ_UI.pass}" on every earlier card, so your path matches this one. Any card that opens before then closes with "${QUESTION_UI.continue}", which also passes the turn.`;

// The preview section of a Phase 5 sheet: a fixed-space game for the quiz cards, a pool game for the pool cards.
function previewLines(batch, { poolIds, previewSpaces, pool }) {
  const L = [];
  const steps = (p, where, landing) => {
    const code = encodeSeed(p.seed);
    L.push(`Of the games with seeds 1 to ${PREVIEW_SEEDS} for 2, 3 and 4 pilgrims, this one ${where} in the fewest draws. It is fixed, so it is the same each time this sheet is printed.`);
    L.push('');
    L.push('1. In the project folder run `npm run dev`.');
    L.push(`2. Open ${PREVIEW_URL}?seed=${code}`);
    L.push(`3. Choose ${p.numP} pilgrims and tap "${SETUP.start}". The setup screen says "${SETUP.replaying(code)}".`);
    L.push(`4. Tap "${CARD.draw}" ${p.draws} time${p.draws === 1 ? '' : 's'}, tapping "${SIGNED_NEXT_LABEL}" after each draw that does not open a card. Draw number ${p.draws} (${PLAYER_NAMES[p.pilgrim]}) ${landing} ${batch.pathNote ?? P5_PATH_NOTE}`);
    L.push(`5. Deck code ${code}, ${p.numP} pilgrims, draw ${p.draws}.`);
  };
  if (poolIds.length) {
    // One pool card: its own preview game, then a line on how to see the pick and reveal views. Several cards (a batch
    // of core cards): each opens in a different game, so each gets its own preview game, and the line on the views is
    // printed once after them.
    const viewHint = `To see the pick and reveal views printed above, switch "${QUIZ_UI.switchLabel}" On on the setup screen before you tap "${SETUP.start}". The pool card then opens in the pick view.`;
    const several = poolIds.length > 1;
    poolIds.forEach((id, i) => {
      const p = findPoolPreview(several ? [id] : poolIds, pool);
      if (several) {
        L.push(`**Card ${i + 1} (${id})**`);
        L.push('');
      }
      if (!p) {
        L.push(`Only the core cards (the first ${POOL_CORE} in the pool) have a fixed place in a game; the rest are dealt in each game's seeded order after the core, so no one game is the same for every reader. The views above show every state of each pool card. Run \`npm run dev\` and play until a pilgrim lands on a gold ? space to see one in the game.`);
      } else {
        steps(p, `first lands on a gold ? space that deals ${p.id}`, `lands on space ${p.at}, a gold ? space, and opens the card for ${p.id}.`);
        if (!several) {
          L.push('');
          L.push(viewHint);
        }
      }
      L.push('');
    });
    if (several) {
      L.push(viewHint);
      L.push('');
    }
  }
  if (previewSpaces.length) {
    const p = findPreview(previewSpaces, { pool: appPool(pool) });
    if (!p) {
      L.push(`No game with seeds 1 to ${PREVIEW_SEEDS} landed on these spaces, so there is no preview link. Run \`npm run dev\` and play until a pilgrim lands on one.`);
    } else {
      steps(p, `reaches ${spaceName(p.space)} (space ${p.space})`, `lands on ${spaceName(p.space)} and opens this card.`);
    }
  }
  return L;
}

const batchName = (batch) => batch.name ?? Object.keys(BATCHES).find((k) => BATCHES[k] === batch);

/* ═══════════════════ files ═══════════════════ */

const lf = (s) => String(s).replace(/\r\n/g, '\n');

function sheetPath(batch) {
  return join(batch.dir ?? PHASE_DIR, batch.file);
}

// The text between the markers, or null when the file has no markers.
function regionOf(text) {
  const a = text.indexOf(MARK_START);
  const b = text.indexOf(MARK_END);
  if (a < 0 || b < a) return null;
  return { before: text.slice(0, a + MARK_START.length), region: text.slice(a + MARK_START.length, b), after: text.slice(b) };
}

function freshFile(batch, body) {
  return `# ${batch.title}\n\n${MARK_START}\n${body}\n${MARK_END}\n\n## Your reply\n\nStatus: awaiting sign-off\n`;
}

// Compares the committed sheet with the sheet rebuilt from the shipped data. status is 'unknown batch', 'missing' (no
// sheet file), 'out of date' (no markers, or the generated region differs) or 'ok'; message is what run --check prints.
function compareBatch(name) {
  const batch = Object.hasOwn(BATCHES, name) ? BATCHES[name] : null;
  if (!batch) return { status: 'unknown batch', message: `unknown batch "${name}". Defined: ${Object.keys(BATCHES).join(', ')}.` };
  const file = sheetPath(batch);
  if (!existsSync(file)) return { status: 'missing', message: `out of date: ${batch.file} does not exist. Run node scripts/signoff.mjs ${name}` };
  const parts = regionOf(lf(readFileSync(file, 'utf8')));
  if (!parts) return { status: 'out of date', message: `out of date: ${batch.file} has no generated markers. Run node scripts/signoff.mjs ${name}` };
  if (parts.region !== `\n${buildBody(batch)}\n`) return { status: 'out of date', message: `out of date: ${batch.file} no longer matches the shipped data. Run node scripts/signoff.mjs ${name}` };
  return { status: 'ok', message: `up to date: ${batch.file}` };
}

// 'ok' | 'out of date' | 'missing' | 'unknown batch'. npm test runs this for every batch whose sheet exists (WR-03).
export function checkBatch(name) {
  return compareBatch(name).status;
}

export function run(argv) {
  const args = argv.filter((a) => !a.startsWith('--'));
  const check = argv.includes('--check');
  const name = args[0];
  if (!name) {
    console.error(`usage: node scripts/signoff.mjs <${Object.keys(BATCHES).join('|')}> [--check]`);
    return 2;
  }
  const batch = Object.hasOwn(BATCHES, name) ? BATCHES[name] : null;
  if (!batch) {
    console.error(`unknown batch "${name}". Defined: ${Object.keys(BATCHES).join(', ')}.`);
    return 2;
  }
  const file = sheetPath(batch);

  if (check) {
    const r = compareBatch(name);
    if (r.status === 'ok') {
      console.log(r.message);
      return 0;
    }
    console.error(r.message);
    return 1;
  }

  const body = buildBody(batch);
  if (!existsSync(file)) {
    writeFileSync(file, freshFile(batch, body), 'utf8');
    console.log(`created ${batch.file}`);
    return 0;
  }
  const parts = regionOf(lf(readFileSync(file, 'utf8')));
  if (!parts) {
    console.error(`${batch.file} exists but has no generated markers; refusing to overwrite it.`);
    return 1;
  }
  writeFileSync(file, `${parts.before}\n${body}\n${parts.after}`, 'utf8');
  console.log(`updated the generated region of ${batch.file}`);
  return 0;
}

// Run only as a command, never when another module imports it. Paths are compared as the OS spells them.
const samePath = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
if (process.argv[1] && samePath(resolve(process.argv[1]), resolve(fileURLToPath(import.meta.url)))) {
  process.exitCode = run(process.argv.slice(2));
}
