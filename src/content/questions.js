// The question cards for the special spaces (Phase 4). Data only: this module imports nothing, and game
// modules never import it. Quote text and the citation that names its source are one record, so the words
// on a card and the place they come from cannot drift apart. Quotes are checked against the stored
// source texts in plan 04-02; the wording of every card is a draft until the user signs it off (D-15).

// Where a citation comes from. The label and suffix are shown on the card; the pieces are joined by citeLabel.
// `assembly` marks a record of a church council or synod: only such a record can back a Named heresy (check V12).
export const SOURCES = {
  wcf: { label: 'WCF', suffix: '' },
  hc: { label: 'Heidelberg Catechism', suffix: '' },
  dort: { label: 'Canons of Dort', suffix: '', assembly: 'synod' },
  fc: { label: 'Formula of Concord, Epitome', suffix: '' },
  sc: { label: 'Luther, Small Catechism', suffix: '' },
  inst: { label: 'Calvin, Institutes', suffix: '(Beveridge)' },
  'aug-pred': { label: 'Augustine, On the Predestination of the Saints', suffix: '(NPNF)' },
  'aug-conf': { label: 'Augustine, Confessions', suffix: '(NPNF)' },
  trent: { label: 'Council of Trent', suffix: '(Waterworth)', assembly: 'council' },
  // The Pelagian canons of the Code of Canons of the African Church. The date is left out of the label on purpose:
  // Percival prints more than one (418 for the synod, 419 for the Code) and more than one canon number.
  carthage: { label: 'Synod of Carthage', suffix: '(NPNF)', assembly: 'synod' },
  // A reference work that uses the name of an error; it is no church record, so it can back a Named error only.
  'sh-encyc': { label: 'New Schaff-Herzog:', suffix: '' },
  remon: { label: 'Remonstrance', suffix: '' },
  ccc: { label: 'Catechism of the Catholic Church', suffix: '' },
  bsb: { label: '', suffix: '(BSB)' },
};

// Atomic citation records. `quote`, when present, is the verbatim text of the named edition.
export const CITES = {
  // The setup-screen epigraph. SETUP.epigraph.quote in copy.js holds the same sentence inside straight quotes.
  epigraph: { src: 'inst', loc: 'III.24.5', quote: 'Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election.' },
  'wcf-3.6': { src: 'wcf', loc: '3.6' },
  'wcf-5.2': { src: 'wcf', loc: '5.2' },
  'wcf-5.3': { src: 'wcf', loc: '5.3', quote: 'maketh use of means, yet is free to work without, above, and against them, at his pleasure' },
  'wcf-18.1': { src: 'wcf', loc: '18.1' },
  'wcf-18.2': { src: 'wcf', loc: '18.2' },
  'wcf-18.3': { src: 'wcf', loc: '18.3' },
  'wcf-18.4': { src: 'wcf', loc: '18.4', quote: 'shaken, diminished, and intermitted' },
  'wcf-18.4-seed': { src: 'wcf', loc: '18.4', quote: 'never utterly destitute of that seed of God, and life of faith' },
  'wcf-18.4-revived': { src: 'wcf', loc: '18.4', quote: 'by the operation of the Spirit, this assurance may in due time be revived' },
  'wcf-5.4': { src: 'wcf', loc: '5.4', quote: 'neither is nor can be the author or approver of sin' },
  'wcf-5.7': { src: 'wcf', loc: '5.7' },
  'dort-I.12': { src: 'dort', loc: 'I.12', quote: 'not by inquisitively prying into the secret and deep things of God' },
  'dort-V.6': { src: 'dort', loc: 'V.6' },
  'hc-Q1': { src: 'hc', loc: 'Q1', quote: 'my faithful Saviour Jesus Christ' },
  'hc-Q26': { src: 'hc', loc: 'Q26', quote: 'he is able to do it, being Almighty God, and willing also, being a faithful Father' },
  'hc-Q28': { src: 'hc', loc: 'Q28' },
  'inst-III.20.3': { src: 'inst', loc: 'III.20.3', quote: 'It was not so much for his sake as for ours.' },
  'inst-III.24.5': { src: 'inst', loc: 'III.24.5' },
  'wcf-3.6-means': { src: 'wcf', loc: '3.6', quote: 'foreordained all the means thereunto' },
  'wcf-9.1': { src: 'wcf', loc: '9.1' },
  'wcf-9.3-lost': { src: 'wcf', loc: '9.3', quote: 'wholly lost all ability of will to any spiritual good accompanying salvation' },
  'wcf-9.4': { src: 'wcf', loc: '9.4' },
  'wcf-14.1-ministry': { src: 'wcf', loc: '14.1', quote: 'ordinarily wrought by the ministry of the Word' },
  'dort-I.3': { src: 'dort', loc: 'I.3' },
  'dort-III/IV.3': { src: 'dort', loc: 'III/IV.3', quote: 'neither able nor willing' },
  'dort-III/IV.10': { src: 'dort', loc: 'III/IV.10' },
  // The Synod of Dort names the view that credits conversion to a will that sets itself above others. Backs the Named
  // heresy tag on Brother Adam's "No grace needed" option (D-15, D-16).
  'dort-III/IV.10-pelagius': { src: 'dort', loc: 'III/IV.10', quote: 'the proud heresy of Pelagius' },
  'wcf-11.1-gift': { src: 'wcf', loc: '11.1', quote: 'which faith they have not of themselves, it is the gift of God' },
  'wcf-11.2': { src: 'wcf', loc: '11.2' },
  'wcf-14.1': { src: 'wcf', loc: '14.1' },
  'dort-III/IV.14': { src: 'dort', loc: 'III/IV.14', quote: 'produces both the will to believe and the act of believing also' },
  // The Lutheran side of Martin Luther's comparison block. The Small Catechism is cited by reference only (no quote).
  'sc-creed-3': { src: 'sc', loc: 'Creed, Third Article' },
  'fc-xi-3': { src: 'fc', loc: 'XI.3' },
  'fc-xi-4': { src: 'fc', loc: 'XI.4', quote: 'extends only to the good and beloved children of God, and this is the cause of their salvation' },
  'fc-xi-14': { src: 'fc', loc: 'XI.14' },
  'bsb-1-john-5-13': {
    src: 'bsb',
    loc: '1 John 5:13',
    quote: 'I have written these things to you who believe in the name of the Son of God, so that you may know that you have eternal life.',
  },
  'bsb-ephesians-2-8': {
    src: 'bsb',
    loc: 'Ephesians 2:8',
    quote: 'For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God,',
  },
  'bsb-genesis-50-20': { src: 'bsb', loc: 'Genesis 50:20' },
  'bsb-isaiah-42-3': {
    src: 'bsb',
    loc: 'Isaiah 42:3',
    quote: 'A bruised reed He will not break and a smoldering wick He will not extinguish; He will faithfully bring forth justice.',
  },
  'bsb-psalm-23-4': {
    src: 'bsb',
    loc: 'Psalm 23:4',
    quote: 'Even though I walk through the valley of the shadow of death, I will fear no evil, for You are with me; Your rod and Your staff, they comfort me.',
  },
  'bsb-acts-18-9': { src: 'bsb', loc: 'Acts 18:9' },
  'bsb-acts-18-10': { src: 'bsb', loc: 'Acts 18:10' },
  'bsb-john-6-44': {
    src: 'bsb',
    loc: 'John 6:44',
    quote: '"No one can come to Me unless the Father who sent Me draws him, and I will raise him up at the last day.',
  },
  'bsb-romans-5-12': { src: 'bsb', loc: 'Romans 5:12' },
  'bsb-romans-10-14': {
    src: 'bsb',
    loc: 'Romans 10:14',
    quote: 'How then can they call on the One in whom they have not believed? And how can they believe in the One of whom they have not heard? And how can they hear without someone to preach?',
  },
  'bsb-acts-27-22': { src: 'bsb', loc: 'Acts 27:22' },
  // Augustine, in the 1886 NPNF text on CCEL (never the edited New Advent text). The locator is the chapter number.
  'aug-pred-19': {
    src: 'aug-pred',
    loc: '19',
    quote: 'between grace and predestination there is only this difference, that predestination is the preparation for grace, while grace is the donation itself',
  },
  'aug-pred-36': { src: 'aug-pred', loc: '36' },
  'wcf-3.5-foresight': { src: 'wcf', loc: '3.5', quote: 'without any foresight of faith or good works' },
  // Lady Geneva (the church) and Queen Wisdom (secret and revealed things). WCF 25.6 is never cited (D-14).
  'hc-Q54-whole': { src: 'hc', loc: 'Q54', quote: 'out of the whole human race, from the beginning to the end of the world' },
  'wcf-25.1': { src: 'wcf', loc: '25.1' },
  'wcf-25.2': { src: 'wcf', loc: '25.2' },
  'wcf-25.2-visible': { src: 'wcf', loc: '25.2', quote: 'consists of all those, throughout the world, that profess the true religion, and of their children' },
  'wcf-25.4': { src: 'wcf', loc: '25.4' },
  'wcf-25.5': { src: 'wcf', loc: '25.5' },
  'bsb-revelation-7-9': {
    src: 'bsb',
    loc: 'Revelation 7:9',
    quote: 'After this I looked and saw a multitude too large to count, from every nation and tribe and people and tongue, standing before the throne and before the Lamb. They were wearing white robes and holding palm branches in their hands.',
  },
  'wcf-3.8': { src: 'wcf', loc: '3.8' },
  'wcf-3.8-care': { src: 'wcf', loc: '3.8', quote: 'handled with special prudence and care' },
  'dort-I.14-secret': { src: 'dort', loc: 'I.14', quote: 'without vainly attempting to investigate the secret ways of the Most High' },
  'dort-I.14-published': { src: 'dort', loc: 'I.14', quote: 'it is still to be published in due time and place in the Church of God' },
  'dort-III/IV.7': { src: 'dort', loc: 'III/IV.7' },
  'bsb-deuteronomy-29-29': {
    src: 'bsb',
    loc: 'Deuteronomy 29:29',
    quote: 'The secret things belong to the LORD our God, but the things revealed belong to us and to our children forever, so that we may follow all the words of this law.',
  },
  'bsb-romans-8-29': {
    src: 'bsb',
    loc: 'Romans 8:29',
    quote: 'For those God foreknew, He also predestined to be conformed to the image of His Son, so that He would be the firstborn among many brothers.',
  },
  'bsb-acts-27-31': {
    src: 'bsb',
    loc: 'Acts 27:31',
    quote: 'But Paul said to the centurion and the soldiers, "Unless these men remain with the ship, you cannot be saved."',
  },
  // Castle of Rome. The Reformed layer cites the Westminster Confession; WCF 25.6 is never cited (D-14).
  'wcf-3.1': { src: 'wcf', loc: '3.1' },
  'wcf-10.2': { src: 'wcf', loc: '10.2' },
  'wcf-11.1': { src: 'wcf', loc: '11.1' },
  'bsb-romans-5-1': {
    src: 'bsb',
    loc: 'Romans 5:1',
    quote: 'Therefore, since we have been justified through faith, we have peace with God through our Lord Jesus Christ,',
  },
  // The Catholic side of the Castle of Rome comparison: the Council of Trent, Sixth Session, in Waterworth's 1848
  // English. The Catechism of the Catholic Church is copyrighted, so it is cited by paragraph only and never quoted.
  'trent-6-5': { src: 'trent', loc: 'Session VI, ch. V' },
  'trent-6-7': { src: 'trent', loc: 'Session VI, ch. VII' },
  'trent-6-8': { src: 'trent', loc: 'Session VI, ch. VIII' },
  'trent-6-8-faith': {
    src: 'trent',
    loc: 'Session VI, ch. VIII',
    quote: 'faith is the beginning of human salvation, the foundation, and the root of all Justification',
  },
  'trent-6-12': {
    src: 'trent',
    loc: 'Session VI, ch. XII',
    quote: 'except by special revelation, it cannot be known whom God hath chosen unto Himself',
  },
  'trent-can-4': { src: 'trent', loc: 'Session VI, canon IV' },
  'trent-can-17': { src: 'trent', loc: 'Session VI, canon XVII' },
  // Quiz notes (Phase 5, plan 05-13): the Catholic wrong options on Castle of Rome, The Cloister and Celestial City.
  // Each quotation is from a chapter of the same Sixth Session, in the same Waterworth English.
  'trent-6-7-renewal': { src: 'trent', loc: 'Session VI, ch. VII', quote: 'not remission of sins merely, but also the sanctification and renewal of the inward man' },
  'trent-6-14': { src: 'trent', loc: 'Session VI, ch. XIV' },
  'trent-6-15-lost': { src: 'trent', loc: 'Session VI, ch. XV', quote: 'by any other mortal sin whatever, though faith be not lost' },
  'trent-6-16-merited': { src: 'trent', loc: 'Session VI, ch. XVI', quote: 'truly merited eternal life' },
  'trent-6-16-gifts': { src: 'trent', loc: 'Session VI, ch. XVI', quote: 'will have the things which are His own gifts be their merits' },
  'ccc-1037': { src: 'ccc', loc: '1037' },
  // Path of Election. The Reformed layer cites Dort and the Confession; the Arminian side is the Remonstrance of 1610
  // in Schaff's English, never a later summary.
  'dort-I.1-injustice': { src: 'dort', loc: 'I.1', quote: 'God would have done no injustice by leaving them all to perish' },
  'dort-I.7': { src: 'dort', loc: 'I.7' },
  'dort-I.7-deserving': { src: 'dort', loc: 'I.7', quote: 'neither better nor more deserving than others' },
  'dort-I.18': { src: 'dort', loc: 'I.18' },
  'wcf-3.5': { src: 'wcf', loc: '3.5' },
  'wcf-3.7': { src: 'wcf', loc: '3.7' },
  'bsb-romans-9-14': { src: 'bsb', loc: 'Romans 9:14' },
  'bsb-romans-9-16': {
    src: 'bsb',
    loc: 'Romans 9:16',
    quote: "So then, it does not depend on man's desire or effort, but on God's mercy.",
  },
  'remon-1': {
    src: 'remon',
    loc: 'Art. I',
    quote: 'those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end',
  },
  'remon-3': { src: 'remon', loc: 'Art. III' },
  'remon-4': { src: 'remon', loc: 'Art. IV' },
  'remon-4-resist': { src: 'remon', loc: 'Art. IV', quote: 'it is not irresistible' },
  // The Narrow Way. WCF 10.4 is not cited at all; 10.3 is cited for exactly what it says.
  'wcf-10.3': { src: 'wcf', loc: '10.3' },
  'bsb-matthew-7-14': { src: 'bsb', loc: 'Matthew 7:14' },
  'bsb-acts-4-12': { src: 'bsb', loc: 'Acts 4:12' },
  'bsb-genesis-18-25': { src: 'bsb', loc: 'Genesis 18:25' },
  'bsb-romans-10-15': {
    src: 'bsb',
    loc: 'Romans 10:15',
    quote: 'And how can they preach unless they are sent? As it is written: "How beautiful are the feet of those who bring good news!"',
  },
  // Mount Sinai. Augustine's Confessions in the 1886 NPNF text on CCEL (never the edited New Advent text). The
  // locator is the book and chapter as printed.
  'aug-conf-x-29': { src: 'aug-conf', loc: 'X.29', quote: 'Give what Thou commandest, and command what Thou wilt.' },
  'wcf-19.2': { src: 'wcf', loc: '19.2' },
  'wcf-19.5': { src: 'wcf', loc: '19.5' },
  'wcf-19.6': { src: 'wcf', loc: '19.6' },
  'wcf-19.7': { src: 'wcf', loc: '19.7' },
  'wcf-19.7-spirit': { src: 'wcf', loc: '19.7', quote: 'the Spirit of Christ subduing and enabling the will of man' },
  'wcf-9.3': { src: 'wcf', loc: '9.3' },
  'bsb-romans-3-20': { src: 'bsb', loc: 'Romans 3:20' },
  'bsb-galatians-3-24': {
    src: 'bsb',
    loc: 'Galatians 3:24',
    quote: 'So the law became our guardian to lead us to Christ, that we might be justified by faith.',
  },
  // Forest of Scripture. One verse in full (the verse block); the other verses are references only. Translation
  // differences on Acts 13:48 are left for Phase 7 (D-08).
  'wcf-1.6-consequence': { src: 'wcf', loc: '1.6', quote: 'by good and necessary consequence' },
  'wcf-1.7-learned': {
    src: 'wcf',
    loc: '1.7',
    quote: 'not only the learned, but the unlearned, in a due use of the ordinary means, may attain unto a sufficient understanding of them',
  },
  'dort-I.6': { src: 'dort', loc: 'I.6' },
  'dort-I.10': { src: 'dort', loc: 'I.10' },
  'bsb-ephesians-1-4': { src: 'bsb', loc: 'Ephesians 1:4' },
  'bsb-john-6-37': { src: 'bsb', loc: 'John 6:37' },
  'bsb-john-6-44-ref': { src: 'bsb', loc: 'John 6:44' },
  'bsb-acts-13-48': { src: 'bsb', loc: 'Acts 13:48' },
  // The Cloister.
  'wcf-16.2': { src: 'wcf', loc: '16.2' },
  'wcf-16.5': { src: 'wcf', loc: '16.5' },
  'wcf-16.6': { src: 'wcf', loc: '16.6' },
  'wcf-13.1': { src: 'wcf', loc: '13.1' },
  'wcf-16.4-short': { src: 'wcf', loc: '16.4', quote: 'fall short of much which in duty they are bound to do' },
  'hc-Q86-thankful': { src: 'hc', loc: 'Q86', quote: 'with our whole life we may show ourselves thankful to God' },
  'hc-Q64': { src: 'hc', loc: 'Q64' },
  'bsb-ephesians-2-10': {
    src: 'bsb',
    loc: 'Ephesians 2:10',
    quote: "For we are God's workmanship, created in Christ Jesus to do good works, which God prepared in advance as our way of life.",
  },
  'bsb-titus-3-8': { src: 'bsb', loc: 'Titus 3:8' },
  // The Dark Wood. WCF 3.1 and 5.4 are the two quotations; WCF 6.1 and Dort I.5 and I.15 are cited by what they say.
  'wcf-3.1-author': { src: 'wcf', loc: '3.1', quote: 'neither is God the author of sin, nor is violence offered to the will of the creatures' },
  'wcf-5.4-providence': { src: 'wcf', loc: '5.4' },
  'wcf-6.1': { src: 'wcf', loc: '6.1' },
  'dort-I.5': { src: 'dort', loc: 'I.5' },
  'dort-I.15': { src: 'dort', loc: 'I.15' },
  'bsb-acts-2-23': {
    src: 'bsb',
    loc: 'Acts 2:23',
    quote: "He was delivered up by God's set plan and foreknowledge, and you, by the hands of the lawless, put Him to death by nailing Him to the cross.",
  },
  'bsb-james-1-13': { src: 'bsb', loc: 'James 1:13' },
  // Celestial City. The Confession (17.1 to 17.3) and the Canons of Dort (V.3, V.6 to V.8) only; Hebrews 6 and
  // 1 John 2:19 are references. No Trent (D-13).
  'wcf-17.1-persevere': { src: 'wcf', loc: '17.1', quote: 'can neither totally nor finally fall away from the state of grace' },
  'wcf-17.2': { src: 'wcf', loc: '17.2' },
  'wcf-17.3': { src: 'wcf', loc: '17.3' },
  'dort-V.3': { src: 'dort', loc: 'V.3' },
  'dort-V.7': { src: 'dort', loc: 'V.7' },
  'dort-V.8': { src: 'dort', loc: 'V.8' },
  'dort-V.8-mercy': {
    src: 'dort',
    loc: 'V.8',
    quote: "it is not in consequence of their own merits or strength, but of God's free mercy, that they do not totally fall from faith and grace",
  },
  'bsb-john-10-28': {
    src: 'bsb',
    loc: 'John 10:28',
    quote: 'I give them eternal life, and they will never perish. No one can snatch them out of My hand.',
  },
  'bsb-hebrews-6-4': { src: 'bsb', loc: 'Hebrews 6:4' },
  'bsb-hebrews-6-6': { src: 'bsb', loc: 'Hebrews 6:6' },
  'bsb-hebrews-6-9': { src: 'bsb', loc: 'Hebrews 6:9' },
  'bsb-1-john-2-19': { src: 'bsb', loc: '1 John 2:19' },
  // Wayside question P01, the fatalism card (Phase 5). WCF 3.1 and Dort III/IV.16 are the two quotations; the
  // verse block is Philippians 2:13, and Philippians 2:12 is a reference. Acts 27 stays with the providence card.
  'wcf-3.1-will': { src: 'wcf', loc: '3.1', quote: 'nor is violence offered to the will of the creatures' },
  'dort-III/IV.16-blocks': { src: 'dort', loc: 'III/IV.16', quote: 'does not treat men as senseless stocks and blocks' },
  'bsb-philippians-2-12': { src: 'bsb', loc: 'Philippians 2:12' },
  'bsb-philippians-2-13': {
    src: 'bsb',
    loc: 'Philippians 2:13',
    quote: 'For it is God who works in you to will and to act on behalf of His good purpose.',
  },
  // Wayside question P16, praying for another person (Phase 5, core card two). WCF 21.3 and 21.4 and Heidelberg
  // Q116 are the sources; the verse block is Romans 10:1. Nothing from the providence card (WCF 3.6, 5.2, 5.3,
  // Institutes III.20.3, Acts 27) is used here.
  'wcf-21.3': { src: 'wcf', loc: '21.3' },
  'wcf-21.4': { src: 'wcf', loc: '21.4' },
  'wcf-21.4-all': { src: 'wcf', loc: '21.4', quote: 'for all sorts of men living, or that shall live hereafter' },
  'hc-Q116-chief': { src: 'hc', loc: 'Q116', quote: 'the chief part of the thankfulness which God requires of us' },
  'bsb-romans-10-1': {
    src: 'bsb',
    loc: 'Romans 10:1',
    quote: "Brothers, my heart's desire and prayer to God for the Israelites is for their salvation.",
  },
  // Wayside question P17, sharing the gospel with someone who seems hopeless (core card three). WCF 7.3 and Dort II.5
  // are the sources; the verse block is Acts 16:31. John Knox's card keeps WCF 3.6, 14.1, Dort I.3, Romans 10:14 and
  // Acts 18:9 and 18:10, and none of them is used here.
  'wcf-7.3': { src: 'wcf', loc: '7.3' },
  'wcf-7.3-offered': { src: 'wcf', loc: '7.3', quote: 'freely offered unto sinners life and salvation by Jesus Christ' },
  'dort-II.5': { src: 'dort', loc: 'II.5' },
  'dort-II.5-declared': { src: 'dort', loc: 'II.5', quote: 'ought to be declared and published to all nations' },
  'bsb-acts-16-30': { src: 'bsb', loc: 'Acts 16:30' },
  'bsb-acts-16-31': {
    src: 'bsb',
    loc: 'Acts 16:31',
    quote: 'They replied, "Believe in the Lord Jesus and you will be saved, you and your household."',
  },
  // Wayside question, how I can tell whether I am one of God's chosen (core card four, warm). Dort V.9 and V.10 and
  // WCF 16.2 are the sources; the verse block is 2 Peter 1:10. The Slough of Despond card keeps WCF 18.1 to 18.3,
  // Dort I.12, Institutes III.24.5, Heidelberg Q1 and 1 John 5:13, and none of them is used here.
  'dort-V.9': { src: 'dort', loc: 'V.9' },
  'dort-V.10': { src: 'dort', loc: 'V.10' },
  'dort-V.10-promises': {
    src: 'dort',
    loc: 'V.10',
    quote: "springs from faith in God's promises, which he has most abundantly revealed in his Word for our comfort",
  },
  'wcf-16.2-fruits': { src: 'wcf', loc: '16.2', quote: 'fruits and evidences of a true and lively faith' },
  'bsb-2-peter-1-10': {
    src: 'bsb',
    loc: '2 Peter 1:10',
    quote: 'Therefore, brothers, strive to make your calling and election sure. For if you practice these things you will never stumble,',
  },
  // Wayside question P02, how God can blame me (tulip card one). WCF 3.1, 5.4 and 6.1 and Dort I.5 are the sources;
  // the verse block is Romans 9:20 and Romans 9:19 is a reference. Acts 2:23 stays with the Dark Wood card.
  'wcf-5.4-creature': { src: 'wcf', loc: '5.4', quote: 'the sinfulness thereof proceedeth only from the creature, and not from God' },
  'dort-I.5-guilt': { src: 'dort', loc: 'I.5', quote: 'nowise in God, but in man himself' },
  'bsb-romans-9-19': { src: 'bsb', loc: 'Romans 9:19' },
  'bsb-romans-9-20': {
    src: 'bsb',
    loc: 'Romans 9:20',
    quote: 'But who are you, O man, to talk back to God? Shall what is formed say to Him who formed it, "Why did You make me like this?"',
  },
  // Wayside question P05, whether election and reprobation are mirror images (tulip card two). Dort I.5, I.6 and I.15 and
  // WCF 3.7 are the sources; the verse block is Romans 9:23 and Romans 9:22 is a reference. WCF 3.7 and Dort I.15 are
  // also on the fairness and author-of-sin cards, whose verses are Romans 9:16 and Acts 2:23. The Arminian option note
  // quotes the Remonstrance in Schaff's English.
  'dort-I.6-left': { src: 'dort', loc: 'I.6', quote: 'leaves the non-elect in his just judgment to their own wickedness and obduracy' },
  'wcf-3.7-sin': { src: 'wcf', loc: '3.7', quote: 'to pass by, and to ordain them to dishonor and wrath for their sin' },
  'bsb-romans-9-22': { src: 'bsb', loc: 'Romans 9:22' },
  'bsb-romans-9-22-verse': {
    src: 'bsb',
    loc: 'Romans 9:22',
    quote: 'What if God, intending to show His wrath and make His power known, bore with great patience the vessels of His wrath, prepared for destruction?',
  },
  'bsb-romans-9-23': {
    src: 'bsb',
    loc: 'Romans 9:23',
    quote: 'What if He did this to make the riches of His glory known to the vessels of His mercy, whom He prepared in advance for glory-',
  },
  'remon-1-leave': { src: 'remon', loc: 'Art. I', quote: 'to leave the incorrigible and unbelieving in sin and under wrath, and to condemn them as alienate from Christ' },
  // Wayside question P06, whether God chose me because he knew I would believe (tulip card three). WCF 3.2, 3.5 and 10.2
  // and Dort I.9 and I.10 are the sources; the verse block is Ephesians 1:4 as the BSB divides it (it ends with the
  // words In love, which begin the sentence of verse 5). The Arminian option note quotes Remonstrance Art. I.
  'wcf-3.2-decreed': { src: 'wcf', loc: '3.2', quote: 'decreed any thing because he foresaw it as future' },
  'dort-I.9': { src: 'dort', loc: 'I.9' },
  'dort-I.9-chosen': { src: 'dort', loc: 'I.9', quote: 'men are chosen to faith and to the obedience of faith' },
  'bsb-ephesians-1-4-verse': {
    src: 'bsb',
    loc: 'Ephesians 1:4',
    quote: 'For He chose us in Him before the foundation of the world to be holy and blameless in His presence. In love',
  },
  'remon-1-believe': { src: 'remon', loc: 'Art. I', quote: 'those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus' },
  // Wayside question P07, whether Jesus died for everyone or only for the elect (tulip card four). Dort II.3, II.5 and
  // II.8 and WCF 8.5 and 8.8 are the sources; the verse block is John 3:16. The Arminian option note quotes Remonstrance
  // Art. II. This card's answer follows the setup-screen gloss for the L in TULIP.
  'dort-II.3-sufficient': { src: 'dort', loc: 'II.3', quote: 'abundantly sufficient to expiate the sins of the whole world' },
  'dort-II.8': { src: 'dort', loc: 'II.8' },
  'dort-II.8-only': {
    src: 'dort',
    loc: 'II.8',
    quote: 'all those, and those only, who were from eternity chosen to salvation, and given to him by the Father',
  },
  'wcf-8.5': { src: 'wcf', loc: '8.5' },
  'wcf-8.8': { src: 'wcf', loc: '8.8' },
  'bsb-john-3-16': {
    src: 'bsb',
    loc: 'John 3:16',
    quote: 'For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.',
  },
  'remon-2': { src: 'remon', loc: 'Art. II' },
  'remon-2-all': { src: 'remon', loc: 'Art. II', quote: 'died for all men and for every man' },
  // Wayside question P10, whether irresistible grace drags people in against their will (tulip card five). WCF 10.1 and
  // Dort III/IV.12 and III/IV.16 are the sources; the verse block is Psalm 110:3. Dort III/IV.16 is also on the
  // fatalism card, whose verse is Philippians 2:13. The Arminian option note uses the Remonstrance Art. IV cites.
  'wcf-10.1-willing': { src: 'wcf', loc: '10.1', quote: 'they come most freely, being made willing by his grace' },
  'dort-III/IV.12': { src: 'dort', loc: 'III/IV.12' },
  'dort-III/IV.12-delightful': { src: 'dort', loc: 'III/IV.12', quote: 'most powerful, and at the same time most delightful' },
  'dort-III/IV.16': { src: 'dort', loc: 'III/IV.16' },
  'bsb-psalm-110-3': {
    src: 'bsb',
    loc: 'Psalm 110:3',
    quote: 'Your people shall be willing on Your day of battle. Arrayed in holy splendor, from the womb of the dawn, to You belongs the dew of Your youth.',
  },
  // Wayside question P11, whether total depravity means everyone is as bad as possible (tulip card ten). WCF 6.4, 9.3 and
  // 16.7 and Dort III/IV.4 are the sources; the verse block is Romans 2:15, and Romans 3:20 is a reference. WCF 9.3 is
  // also on the law card (Brother Adam's card uses 9.3 and John 6:44), and neither its question nor its verse is used here.
  'wcf-6.4-corruption': { src: 'wcf', loc: '6.4', quote: 'utterly indisposed, disabled, and made opposite to all good, and wholly inclined to all evil' },
  'wcf-9.3-convert': { src: 'wcf', loc: '9.3', quote: 'not able, by his own strength, to convert himself, or to prepare himself thereunto' },
  'wcf-16.7': { src: 'wcf', loc: '16.7' },
  'dort-III/IV.4': { src: 'dort', loc: 'III/IV.4' },
  'dort-III/IV.4-light': { src: 'dort', loc: 'III/IV.4', quote: 'the glimmerings of natural light' },
  'bsb-romans-2-15': {
    src: 'bsb',
    loc: 'Romans 2:15',
    quote: 'So they show that the work of the law is written on their hearts, their consciences also bearing witness, and their thoughts either accusing or defending them',
  },
  // Wayside question P20, whether election is about individuals or about the church as a group (tulip card eleven).
  // Dort I.7 and WCF 3.4 are the sources, and WCF 25.1 joins the two (it is also on the Castle of Rome card); the verse
  // block is Romans 8:30. Dort I.7 is also on the fairness card, whose verse is Romans 9:16 and which quotes other words
  // of it. The Arminian option note quotes the whole condition of Remonstrance Art. I, so nothing in it is left out.
  'dort-I.7-persons': { src: 'dort', loc: 'I.7', quote: 'a certain number of persons to redemption in Christ' },
  'wcf-3.4': { src: 'wcf', loc: '3.4' },
  'wcf-3.4-designed': { src: 'wcf', loc: '3.4', quote: 'particularly and unchangeably designed' },
  'wcf-25.1-gathered': {
    src: 'wcf',
    loc: '25.1',
    quote: 'consists of the whole number of the elect, that have been, are, or shall be gathered into one, under Christ the head thereof',
  },
  'remon-1-persevere': {
    src: 'remon',
    loc: 'Art. I',
    quote: 'those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end',
  },
  'bsb-romans-8-30': {
    src: 'bsb',
    loc: 'Romans 8:30',
    quote: 'And those He predestined, He also called; those He called, He also justified; those He justified, He also glorified.',
  },
  // Wayside question P21, why Jesus needed to die if God chose us (tulip card twelve). WCF 3.6, 8.5 and 8.8, Heidelberg
  // Q1 and Dort II.8 are the sources; the verse block is Ephesians 1:7. The Slough of Despond card quotes other words of
  // Heidelberg Q1, and the died-for-whom card quotes other words of Dort II.8.
  'wcf-3.6-redeemed': { src: 'wcf', loc: '3.6', quote: 'being fallen in Adam, are redeemed by Christ' },
  'hc-Q1-satisfied': { src: 'hc', loc: 'Q1' },
  'dort-II.8-purchased': {
    src: 'dort',
    loc: 'II.8',
    quote: 'faith, which, together with all the other saving gifts of the Holy Spirit, he purchased for them by his death',
  },
  'dort-II.8-gracious': { src: 'dort', loc: 'II.8', quote: 'sovereign counsel and most gracious will and purpose of God the Father' },
  'bsb-ephesians-1-7': {
    src: 'bsb',
    loc: 'Ephesians 1:7',
    quote: 'In Him we have redemption through His blood, the forgiveness of our trespasses, according to the riches of His grace',
  },
  // Wayside question P22, whether there are only so many seats in heaven (tulip card thirteen). WCF 3.4 and Dort I.11 are
  // the sources; the verse block is Luke 14:22, and Luke 14:23 and John 6:37 are references. Lady Geneva's card keeps
  // Revelation 7:9, which is not used here.
  'wcf-3.4-number': { src: 'wcf', loc: '3.4', quote: 'so certain and definite that it can not be either increased or diminished' },
  'dort-I.11': { src: 'dort', loc: 'I.11' },
  'dort-I.11-cast': { src: 'dort', loc: 'I.11', quote: 'neither can the elect be cast away, nor their number diminished' },
  'dort-I.11-annulled': { src: 'dort', loc: 'I.11', quote: 'can neither be interrupted nor changed, recalled nor annulled' },
  'bsb-luke-14-22': { src: 'bsb', loc: 'Luke 14:22', quote: "'Sir,' the servant replied, 'what you ordered has been done, and there is still room.'" },
  'bsb-luke-14-23': { src: 'bsb', loc: 'Luke 14:23' },
  // Wayside question P09, what hyper-Calvinism is and whether it is the same thing (comfort card one). WCF 7.3 and Dort
  // II.5, III/IV.8 and III/IV.9 are the sources; the verse block is Isaiah 55:1. WCF 7.3 and Dort II.5 are also on the
  // share-the-gospel card, whose verse is Acts 16:31 and which quotes other words of both. The label itself is defined in
  // the card's own words: no confession uses it.
  'dort-III/IV.8-called': { src: 'dort', loc: 'III/IV.8', quote: 'unfeignedly called' },
  'dort-III/IV.9': { src: 'dort', loc: 'III/IV.9' },
  'bsb-isaiah-55-1': {
    src: 'bsb',
    loc: 'Isaiah 55:1',
    quote: '"Come, all you who are thirsty, come to the waters; and you without money, come, buy, and eat! Come, buy wine and milk without money and without cost!',
  },
  // Wayside question P12, whether an elect person can sin freely (comfort card two). Heidelberg Q64, Dort I.13 and V.13
  // and WCF 17.3 are the sources; the verse block is Romans 6:2 and Romans 6:1 is a reference. Heidelberg Q64 is also on
  // The Cloister, whose verse is Ephesians 2:10; this card quotes Dort and does not quote Q64 or Q86. WCF 17.3 is also on
  // the Celestial City card, here cited for what it says about believers who stumble.
  'dort-I.13-remiss': { src: 'dort', loc: 'I.13', quote: 'so far from encouraging remissness in the observance of the divine commands' },
  'dort-V.13-licentious': { src: 'dort', loc: 'V.13', quote: 'produce licentiousness or a disregard to piety' },
  'bsb-romans-6-1': { src: 'bsb', loc: 'Romans 6:1' },
  'bsb-romans-6-2': { src: 'bsb', loc: 'Romans 6:2', quote: 'Certainly not! How can we who died to sin live in it any longer?' },
  // Wayside question P14, whether I can tell who else is elect (comfort card three). Dort III/IV.7 and WCF 3.8 are the
  // sources; the verse block is Matthew 7:21 and Romans 14:4 is a reference. Both sections are also on Queen Wisdom's card
  // (verse Deuteronomy 29:29), which cites them for humility about God's secret plans; this card quotes other words of
  // each, for the habit of labeling other people.
  'dort-III/IV.7-pry': { src: 'dort', loc: 'III/IV.7', quote: "not curiously to pry into the severity and justice of God's judgments displayed in others" },
  'wcf-3.8-assured': { src: 'wcf', loc: '3.8', quote: 'from the certainty of their effectual vocation, be assured of their eternal election' },
  'bsb-matthew-7-21': {
    src: 'bsb',
    loc: 'Matthew 7:21',
    quote: "Not everyone who says to Me, 'Lord, Lord,' will enter the kingdom of heaven, but only he who does the will of My Father in heaven.",
  },
  'bsb-romans-14-4': { src: 'bsb', loc: 'Romans 14:4' },
  // Wayside question P23, whether believing this makes Calvinists arrogant (comfort card four). Dort I.13 and WCF 3.8 are
  // the planned sources, and the card adds Dort I.7 and V.12, which speak of pride and merit directly; the verse block is
  // 1 Corinthians 4:7. Queen Wisdom's card asks about claiming to know God's secret plans and cites WCF 3.8 for its
  // reasons to be humble, whose other words are quoted here. Dort I.7 is also on the fairness card.
  'dort-I.13-humiliation': { src: 'dort', loc: 'I.13', quote: 'additional matter for daily humiliation before him, for adoring the depth of his mercies' },
  'wcf-3.8-humility': { src: 'wcf', loc: '3.8', quote: 'humility, diligence, and abundant consolation' },
  'dort-V.12': { src: 'dort', loc: 'V.12' },
  'bsb-1-corinthians-4-7': {
    src: 'bsb',
    loc: '1 Corinthians 4:7',
    quote: 'For who makes you so superior? What do you have that you did not receive? And if you did receive it, why do you boast as though you did not?',
  },
  // Wayside question P24, whether all this is depressing and where the comfort is (comfort card five). Heidelberg Q1, WCF
  // 3.8 and Dort I.6 are the sources; the verse block is Romans 8:38 as the BSB divides it (the sentence runs on into
  // verse 39, a reference). Heidelberg Q1 is also on the Slough of Despond card, which quotes other words of it, and
  // WCF 3.8 and Dort I.6 are on other cards for other words; this card uses them for consolation.
  'hc-Q1-comfort': { src: 'hc', loc: 'Q1', quote: 'thy only comfort in life and in death' },
  'dort-I.6-consolation': { src: 'dort', loc: 'I.6', quote: 'affords unspeakable consolation' },
  'bsb-romans-8-38': {
    src: 'bsb',
    loc: 'Romans 8:38',
    quote: 'For I am convinced that neither death nor life, neither angels nor principalities, neither the present nor the future, nor any powers,',
  },
  'bsb-romans-8-39': { src: 'bsb', loc: 'Romans 8:39' },
  // Wayside question new row 19, whether God decides which card I draw (comfort card six, the first of the second
  // half). WCF 5.1 and 5.2 are the sources, with Heidelberg Q27 added for "not by chance"; the verse block is
  // Proverbs 16:33. WCF 5.2 is also on the fatalism card and on Sea of Providence, which cites it as a reference; this
  // card quotes WCF 5.1 and the Catechism and does not touch the WCF 5.3 words that Sea of Providence quotes.
  'wcf-5.1': { src: 'wcf', loc: '5.1' },
  'wcf-5.1-govern': { src: 'wcf', loc: '5.1', quote: 'uphold, direct, dispose, and govern all creatures, actions, and things, from the greatest even to the least' },
  'hc-Q27-chance': { src: 'hc', loc: 'Q27', quote: 'come not by chance, but by his fatherly hand' },
  'bsb-proverbs-16-33': {
    src: 'bsb',
    loc: 'Proverbs 16:33',
    quote: 'The lot is cast into the lap, but its every decision is from the LORD.',
  },
  // Wayside question new row 20, why make plans if God has planned my life (comfort card seven). WCF 3.1 and 5.2 are the
  // sources, with Heidelberg Q28 and James 4 added for trusting him with the future; the verse block is Proverbs 16:9.
  // The fatalism card quotes other words of WCF 3.1, Sea of Providence cites WCF 5.2 (why pray) and the Valley of the
  // Shadow card cites Heidelberg Q28 (suffering) as references; this card quotes other words and keeps to planning.
  'wcf-3.1-counsel': { src: 'wcf', loc: '3.1', quote: 'by the most wise and holy counsel of his own will' },
  'hc-Q28-future': { src: 'hc', loc: 'Q28', quote: 'for what is future have good confidence in our faithful God and Father' },
  'bsb-proverbs-16-9': { src: 'bsb', loc: 'Proverbs 16:9', quote: "A man's heart plans his course, but the LORD determines his steps." },
  'bsb-james-4-13': { src: 'bsb', loc: 'James 4:13' },
  'bsb-james-4-15': { src: 'bsb', loc: 'James 4:15' },
  // Wayside question new row 21, whether God changes his mind when we pray (comfort card eight). WCF 2.1 and 5.2 are the
  // sources; the verse block is Numbers 23:19, with Numbers 23:16, Exodus 32:11 and 32:14 and 1 Samuel 15:11 and 15:29
  // as references. Sea of Providence asks why pray and cites WCF 5.2 only as a reference; this card is about God's mind
  // and quotes WCF 2.1.
  'wcf-2.1': { src: 'wcf', loc: '2.1' },
  'wcf-2.1-will': { src: 'wcf', loc: '2.1', quote: 'working all things according to the counsel of his own immutable and most righteous will' },
  'wcf-2.1-passions': { src: 'wcf', loc: '2.1', quote: 'without body, parts, or passions' },
  'wcf-2.1-rewarder': { src: 'wcf', loc: '2.1', quote: 'the rewarder of them that diligently seek him' },
  'bsb-numbers-23-16': { src: 'bsb', loc: 'Numbers 23:16' },
  'bsb-numbers-23-19': {
    src: 'bsb',
    loc: 'Numbers 23:19',
    quote: 'God is not a man, that He should lie, or a son of man, that He should change His mind. Does He speak and not act? Does He promise and not fulfill?',
  },
  'bsb-exodus-32-11': { src: 'bsb', loc: 'Exodus 32:11' },
  'bsb-exodus-32-14': { src: 'bsb', loc: 'Exodus 32:14' },
  'bsb-1-samuel-15-11': { src: 'bsb', loc: '1 Samuel 15:11' },
  'bsb-1-samuel-15-29': { src: 'bsb', loc: '1 Samuel 15:29' },
  // Wayside question new row 22, why Christians still sin if grace changes the heart (comfort card nine, the last
  // comfort row). WCF 13.1 and 13.2 and Dort V.1 and V.2 are the sources; the verse block is 1 John 1:8, with 1 John 1:9
  // and Romans 7:19 as references. WCF 13.1 is also on The Cloister (verse Ephesians 2:10) as a reference, and the
  // sin-freely card asks the neighboring question of license; this card quotes WCF 13.2 and Dort V.2, which neither
  // uses, and keeps to the unfinished work of sanctification.
  'wcf-13.2': { src: 'wcf', loc: '13.2' },
  'wcf-13.2-remnants': { src: 'wcf', loc: '13.2', quote: 'there abideth still some remnants of corruption in every part' },
  'dort-V.1': { src: 'dort', loc: 'V.1' },
  'dort-V.2-humiliation': { src: 'dort', loc: 'V.2', quote: 'constant matter for humiliation before God, and flying for refuge to Christ crucified' },
  'bsb-1-john-1-8': { src: 'bsb', loc: '1 John 1:8', quote: 'If we say we have no sin, we deceive ourselves, and the truth is not in us.' },
  'bsb-1-john-1-9': { src: 'bsb', loc: '1 John 1:9' },
  'bsb-romans-7-19': { src: 'bsb', loc: 'Romans 7:19' },
  'dort-I.1': { src: 'dort', loc: 'I.1' },
  'dort-I.16': { src: 'dort', loc: 'I.16' },
  'dort-I.17': { src: 'dort', loc: 'I.17' },
  'bsb-2-samuel-12-23': {
    src: 'bsb',
    loc: '2 Samuel 12:23',
    quote: 'But now that he is dead, why should I fast? Can I bring him back again? I will go to him, but he will not return to me."',
  },
  'dort-I.16-alarmed': { src: 'dort', loc: 'I.16', quote: 'ought not to be alarmed at the mention of reprobation, nor to rank themselves among the reprobate, but diligently to persevere in the use of means' },
  'inst-III.24.5-eyes': { src: 'inst', loc: 'III.24.5', quote: 'we must turn our eyes to Christ, in whom alone the Father is well pleased' },
  'bsb-john-6-37-verse': { src: 'bsb', loc: 'John 6:37', quote: 'Everyone the Father gives Me will come to Me, and the one who comes to Me I will never drive away.' },
  'wcf-10.3-infants': { src: 'wcf', loc: '10.3', quote: 'Elect infants, dying in infancy, are regenerated and saved' },
  'dort-I.17-doubt': { src: 'dort', loc: 'I.17', quote: 'godly parents have no reason to doubt of the election and salvation of their children whom it pleaseth God to call out of this life in their infancy' },
  'wcf-3.3': { src: 'wcf', loc: '3.3' },
  'wcf-3.7-ground': { src: 'wcf', loc: '3.7', quote: 'for their sin, to the praise of his glorious justice' },
  'dort-I.15-sins': { src: 'dort', loc: 'I.15', quote: 'not only on account of their unbelief, but also for all their other sins' },
  'dort-III/IV.8': { src: 'dort', loc: 'III/IV.8' },
  'dort-III/IV.8-promises': { src: 'dort', loc: 'III/IV.8', quote: 'seriously promises eternal life and rest to as many as shall come to him, and believe on him' },
  'wcf-7.3-ordained': { src: 'wcf', loc: '7.3', quote: 'to give unto all those that are ordained unto life his Holy Spirit, to make them willing and able to believe' },
  'bsb-1-timothy-2-4': { src: 'bsb', loc: '1 Timothy 2:4', quote: 'who wants everyone to be saved and to come to the knowledge of the truth.' },
  'wcf-6.1-permit': { src: 'wcf', loc: '6.1', quote: 'according to his wise and holy counsel, to permit, having purposed to order it to his own glory' },
  'dort-I.2-son': { src: 'dort', loc: 'I.2', quote: 'in this the love of God was manifested, that he sent his only-begotten Son into the world' },
  'bsb-romans-11-33': {
    src: 'bsb',
    loc: 'Romans 11:33',
    quote: "O, the depth of the riches of the wisdom and knowledge of God! How unsearchable are His judgments, and untraceable His ways!",
  },
  // Wayside question row 28, Pharaoh (heavy batch, sub-batch b). WCF 5.6 speaks of hardening but does not name
  // Pharaoh; the card says so. Exodus 7:3, 8:15 and 9:12 are the story's three statements. Dort I.6 (planned in the
  // line-up) is left out so the card stays on Pharaoh and does not turn to the non-elect.
  'wcf-5.6': { src: 'wcf', loc: '5.6' },
  'wcf-5.6-judge': { src: 'wcf', loc: '5.6', quote: 'as a righteous judge, for former sins, doth blind and harden' },
  'wcf-5.6-themselves': { src: 'wcf', loc: '5.6', quote: 'they harden themselves, even under those means which God useth for the softening of others' },
  'bsb-exodus-7-3': { src: 'bsb', loc: 'Exodus 7:3' },
  'bsb-exodus-8-15': { src: 'bsb', loc: 'Exodus 8:15' },
  'bsb-exodus-9-12': { src: 'bsb', loc: 'Exodus 9:12', quote: "But the LORD hardened Pharaoh's heart, and he would not listen to them, just as the LORD had said to Moses." },
  // Wayside question row 29, Judas (WCF 3.1 and 5.4; verse Luke 22:22), and row 30, God's love for people who are not
  // chosen (Dort III/IV.8 and III/IV.9; verse Ezekiel 33:11). Neither confession names Judas, and neither Dort
  // section uses the word love; each card says so. The card on row 30 leaves out the end of III/IV.9 ("the fault lies in
  // themselves") and John 3:16, which row 8 holds, and both are listed for the heavy sign-off.
  'bsb-luke-22-22': { src: 'bsb', loc: 'Luke 22:22', quote: 'Indeed, the Son of Man will go as it has been determined, but woe to that man who betrays Him."' },
  'dort-III/IV.9-gifts': { src: 'dort', loc: 'III/IV.9', quote: 'calls men by the gospel, and confers upon them various gifts' },
  'bsb-ezekiel-33-11': {
    src: 'bsb',
    loc: 'Ezekiel 33:11',
    quote: "Say to them: 'As surely as I live, declares the Lord GOD, I take no pleasure in the death of the wicked, but rather that the wicked should turn from their ways and live. Turn! Turn from your evil ways! For why should you die, O house of Israel?'",
  },
  // Wayside question row 31, what "many are called, but few are chosen" means (WCF 10.1; Dort III/IV.8 and III/IV.9;
  // verse Matthew 22:14, with 22:2, 22:3 and 22:10 as references to the parable it ends). WCF 10.4 is left out, as on
  // The Narrow Way. None of these sections mentions Matthew 22:14, so the card reads the verse beside them and says
  // so. The parable's last verses (22:11 to 22:13) are not cited.
  'wcf-10.1': { src: 'wcf', loc: '10.1' },
  'wcf-10.1-effectual': { src: 'wcf', loc: '10.1', quote: 'effectually to call, by his Word and Spirit' },
  'dort-III/IV.9-refuse': { src: 'dort', loc: 'III/IV.9', quote: 'those who are called by the ministry of the Word refuse to come and be converted' },
  'bsb-matthew-22-2': { src: 'bsb', loc: 'Matthew 22:2' },
  'bsb-matthew-22-3': { src: 'bsb', loc: 'Matthew 22:3' },
  'bsb-matthew-22-10': { src: 'bsb', loc: 'Matthew 22:10' },
  'bsb-matthew-22-14': { src: 'bsb', loc: 'Matthew 22:14', quote: 'For many are called, but few are chosen."' },
  // Wayside question row 32, where Lutherans and Reformed agree and disagree (traditions card one). WCF 3.5, 3.7, 3.8 and
  // 9.3 are the Reformed sources; the Lutheran side is the Formula of Concord (Epitome XI) and the Small Catechism, which
  // appear only in the option note, and the Small Catechism is cited by reference with no word of Luther quoted. The verse
  // block is Romans 8:33. The Martin Luther card (space 42) asks about faith and justification; this card is about election.
  'wcf-3.5-grace-love': { src: 'wcf', loc: '3.5', quote: 'out of his mere free grace and love' },
  'bsb-romans-8-33': { src: 'bsb', loc: 'Romans 8:33', quote: "Who will bring any charge against God's elect? It is God who justifies." },
  // Wayside question row 33, how Arminians differ and whether they are still Christians (traditions card two). WCF 3.5,
  // 10.1, 11.2, 17.1 and 25.2 are the Reformed sources, and the Arminian side is the Remonstrance of 1610 in the option note
  // only (Art. I, III and IV; Art. V leaves falling away open, so the card states no Arminian view of it). The verse block is
  // Titus 3:5. The Path of Election card (space 85) carries the Remonstrance in a comparison block; this card quotes other
  // words of it and the foreseen-faith card quotes Art. I for other words. That Arminians are Christians is this card's own
  // reading of WCF 25.2, which does not name them, and the card says so.
  'wcf-3.5-foresight-persevere': { src: 'wcf', loc: '3.5', quote: 'without any foresight of faith or good works, or perseverance in either of them' },
  'wcf-17.1': { src: 'wcf', loc: '17.1' },
  'remon-3-born': { src: 'remon', loc: 'Art. III', quote: 'be born again of God in Christ, through his Holy Spirit' },
  'bsb-titus-3-5': {
    src: 'bsb',
    loc: 'Titus 3:5',
    quote: 'He saved us, not by the righteous deeds we had done, but according to His mercy, through the washing of new birth and renewal by the Holy Spirit.',
  },
  // Wayside question row 34, whether Catholics believe in predestination (traditions card three). WCF 3.1, 3.5, 10.1 and
  // 18.2 to 18.3 are the Reformed sources; the Catholic side is Trent Session VI canon XVII and the Catechism (1037, by
  // reference only, never quoted) in the option note only. Row 34 planned Romans 8:30 as its verse, but the individual-or-
  // church card already uses that verse, so the verse block is Ephesians 1:5 instead (flagged for the traditions sign-off).
  'wcf-3.1-not-author': { src: 'wcf', loc: '3.1', quote: 'neither is God the author of sin' },
  'wcf-18.2-infallible': { src: 'wcf', loc: '18.2', quote: 'an infallible assurance of faith' },
  'trent-can-17-evil': {
    src: 'trent',
    loc: 'Session VI, canon XVII',
    quote: 'are called indeed, but receive not grace, as being, by the divine power, predestined unto evil',
  },
  'bsb-ephesians-1-5': {
    src: 'bsb',
    loc: 'Ephesians 1:5',
    quote: 'He predestined us for adoption as His sons through Jesus Christ, according to the good pleasure of His will,',
  },
  // Wayside question row 35, what the Council of Trent says about being sure of salvation (traditions card four). WCF 18.2
  // and 18.3 are the Reformed sources; the Catholic side is Trent Session VI chapter IX and chapter XII, in the option note
  // only (canon XVI, also planned in the line-up, says the same of perseverance and is left out). The verse block is Romans
  // 8:16. The Castle of Rome card cites WCF 18.2 and 18.3 and Trent ch. XII in its two layers; this card quotes other words.
  'wcf-18.2-promises': { src: 'wcf', loc: '18.2', quote: 'the divine truth of the promises of salvation' },
  'wcf-18.3-revelation': { src: 'wcf', loc: '18.3', quote: 'without extraordinary revelation' },
  'wcf-18.3-looseness': { src: 'wcf', loc: '18.3', quote: 'so far is it from inclining men to looseness' },
  'trent-6-9': { src: 'trent', loc: 'Session VI, ch. IX' },
  'trent-6-9-certainty': {
    src: 'trent',
    loc: 'Session VI, ch. IX',
    quote: 'no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God',
  },
  'bsb-romans-8-16': { src: 'bsb', loc: 'Romans 8:16', quote: "The Spirit Himself testifies with our spirit that we are God's children." },
  // Wayside question row 36, what 'foreknew' means (traditions card five). The row plans WCF 3.5, Dort I.9 and Remonstrance
  // Art. I, which the foreseen-faith card also uses, so this card adds WCF 3.2 (God knows all things ahead) and keeps to the
  // word study. The verse block is 1 Peter 1:2, because Romans 8:29 is the verse block of two fixed cards and is cited here
  // as a reference. The reading of Romans 11:2 and 1 Peter 1:1 beside the confessions is this card's own, and says so. The
  // Remonstrance article does not use the word foreknew, which the Arminian note says.
  'wcf-3.2-knows': { src: 'wcf', loc: '3.2', quote: 'knows whatsoever may or can come to pass upon all supposed conditions' },
  'remon-1-christs-sake': {
    src: 'remon',
    loc: 'Art. I',
    quote: "to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus",
  },
  'bsb-romans-11-2': { src: 'bsb', loc: 'Romans 11:2' },
  'bsb-1-peter-1-1': { src: 'bsb', loc: '1 Peter 1:1' },
  'bsb-1-peter-1-2': {
    src: 'bsb',
    loc: '1 Peter 1:2',
    quote: 'according to the foreknowledge of God the Father and sanctified by the Spirit for obedience to Jesus Christ and sprinkling by His blood: Grace and peace be yours in abundance.',
  },
  // Wayside question row 37, what the Synod of Dort decided and why (traditions card six). The Canons are the only Reformed
  // source, read head by head; the card claims no date, place or event, because no pinned text gives one. The Remonstrance
  // is cited in the Arminian note only, and the card's only claim about the two documents is that they take up the same
  // matters, which a reader can check against the printed text. The verse block is Ephesians 4:3. Other cards quote Dort
  // I.7, I.9, II.8, III/IV.12 and V.3 for other words; this card quotes I.7 and V.3 for words they do not.
  'dort-I.7-mere-grace': { src: 'dort', loc: 'I.7', quote: 'out of mere grace, according to the sovereign good pleasure of his own will' },
  'dort-II.3': { src: 'dort', loc: 'II.3' },
  'dort-III/IV.3-ref': { src: 'dort', loc: 'III/IV.3' },
  'dort-III/IV.12-believes': { src: 'dort', loc: 'III/IV.12', quote: 'man is himself rightly said to believe and repent' },
  'dort-V.3-preserves': { src: 'dort', loc: 'V.3', quote: 'mercifully confirms and powerfully preserves them therein, even to the end' },
  'bsb-ephesians-4-3': { src: 'bsb', loc: 'Ephesians 4:3', quote: 'and with diligence to preserve the unity of the Spirit through the bond of peace.' },
  // Wayside question row 38, why Calvinists argue about this so much (traditions card seven; self-satire aimed at
  // Calvinists only). The line-up plans WCF 31.3 for "councils may err", but in the pinned 1647 text of Schaff that sentence is
  // chapter 31 section 4 (the section Schaff brackets as III), so the card cites 31.4; flagged for the traditions sign-off. Dort
  // I.14 is quoted on the Wisdom card for other words (the secret ways of the Most High); this card quotes its "discretion
  // and piety" clause. The verse block is 2 Timothy 2:24.
  'dort-I.14': { src: 'dort', loc: 'I.14' },
  'dort-I.14-discretion': { src: 'dort', loc: 'I.14', quote: 'with reverence, in the spirit of discretion and piety' },
  'wcf-31.4': { src: 'wcf', loc: '31.4' },
  'wcf-31.4-err': { src: 'wcf', loc: '31.4', quote: 'may err, and many have erred' },
  'bsb-2-timothy-2-24': { src: 'bsb', loc: '2 Timothy 2:24', quote: 'And a servant of the Lord must not be quarrelsome, but must be kind to everyone, able to teach, and forbearing.' },
  // Wayside question row 39, why God is kind to everyone (traditions card eight). Dort III/IV.4 and WCF 16.7 are the Reformed
  // sources; the total depravity card (row 10) uses them for human nature, this card for God's kindness, and quotes other
  // words. The name common grace is not in either text, and the card says it is the name Reformed Christians use, without
  // a citation or a claim about who first used it. The verse block is Matthew 5:45; Acts 14:17 and Psalm 145:9 are references.
  'dort-III/IV.4-order': { src: 'dort', loc: 'III/IV.4', quote: 'some regard for virtue, good order in society' },
  'dort-III/IV.4-saving': { src: 'dort', loc: 'III/IV.4', quote: 'sufficient to bring him to a saving knowledge of God' },
  'wcf-16.7-good-use': { src: 'wcf', loc: '16.7', quote: 'of good use both to themselves and others' },
  'bsb-matthew-5-45': {
    src: 'bsb',
    loc: 'Matthew 5:45',
    quote: 'that you may be sons of your Father in heaven. He causes His sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous.',
  },
  'bsb-acts-14-17': { src: 'bsb', loc: 'Acts 14:17' },
  'bsb-psalm-145-9': { src: 'bsb', loc: 'Psalm 145:9' },
  // Wayside question row 40, whether angels are predestined (traditions card nine; a short, light card). WCF 3.3 and 3.4 are
  // the only sources, with 1 Timothy 5:21 (the phrase elect angels) as the verse block. The Confession's own words are
  // some men and angels predestinated unto life and others foreordained to death; the card quotes the first part and
  // points to the section for the rest, and says it goes no further than those two sections and the verse. Pairing the
  // verse with the Confession is this card's own reading.
  'wcf-3.3-angels': { src: 'wcf', loc: '3.3', quote: 'some men and angels are predestinated unto everlasting life' },
  'bsb-1-timothy-5-21': { src: 'bsb', loc: '1 Timothy 5:21', quote: 'I solemnly charge you before God and Christ Jesus and the elect angels to maintain these principles without bias, and to do nothing out of partiality.' },
  // Answer tag sources (Phase 6.1 plan 08, D-15, D-16). Each quote is the proof for a Named heresy or Named error.
  // Pelagianism: the synod anathematizes saying that without grace we could fulfil the commandments.
  'carthage-cxiii': { src: 'carthage', loc: 'Canon CXIII', quote: 'we could even without grace fulfil the divine commandments, let him be anathema' },
  // Pelagianism: the council anathematizes saying a person is justified by his own works, by nature or by the law, without grace.
  'trent-6-canon-i': { src: 'trent', loc: 'Session VI, canon I', quote: 'justified before God by his own works, whether done through the teaching of human nature, or that of the law, without the grace of God through Jesus Christ; let him be anathema' },
  // Author of sin: the Westminster Confession uses the name and denies it.
  'wcf-3.1-author': { src: 'wcf', loc: '3.1', quote: 'neither is God the author of sin, nor is violence offered to the will of the creatures' },
  // Antinomianism: the encyclopedia article that names it, and its list of what seventeenth-century antinomians taught.
  'sh-antinomianism': { src: 'sh-encyc', loc: 'Antinomianism I.1', quote: 'The name antinomianism is a comparatively modern designation of several types of ethical thought in which hostility to the Mosaic law (including the decalogue) and to the principles therein embodied has led to immoral teaching and practise.' },
  'sh-antinomianism-law': { src: 'sh-encyc', loc: 'Antinomianism I.5', quote: 'seventeenth-century Antinomians ... That the Moral Law is of no use at all to a believer, nor a rule for him to walk in' },
  'sh-antinomianism-grace': { src: 'sh-encyc', loc: 'Antinomianism I.5', quote: 'seventeenth-century Antinomians ... if a man know himself to be in a state of grace, though he be drunk, or commit murder, God sees no sin in him' },
  // Hyper-Calvinism: the encyclopedia uses the name for the view that disowns human agency in spreading the gospel.
  'sh-hyper-calvinism': { src: 'sh-encyc', loc: 'Antinomianism I.7', quote: 'hyper-Calvinistic (supralapsarian) type of thought ... the disowning of human agency and responsibility in the extension of the kingdom of Christ' },
};

// The text shown for one citation, for example "WCF 5.3" or "Acts 27:31 (BSB)". Never typed by hand on a card.
export function citeLabel(citeId) {
  const { src, loc } = CITES[citeId];
  const { label, suffix } = SOURCES[src];
  return [label, loc].filter(Boolean).join(' ') + (suffix ? ' ' + suffix : '');
}

// One record per special space, keyed by space index. A Segment is a string, { cite: citeId } or { quote: citeId }.
export const QUESTIONS = {
  8: {
    id: 'fixed.free-will',
    voice: 'first-person',
    tone: 'wry',
    question: "Can't I just choose God whenever I like?",
    quip: 'I was free to eat from every tree in the garden but one. Guess which one I picked.',
    answer:
      'You really do choose, and nobody drags you. But since Adam sinned, we have all been turned away from God, so left alone we are neither willing nor able to come to him. When God changes the heart, you choose him gladly.',
    deeper: {
      body: [
        [
          'The Westminster Confession begins with what is true of every person. God gave the will a natural liberty that is not forced, and that is not fixed by any necessity of nature toward good or toward evil ',
          { cite: 'wcf-9.1' },
          '.',
        ],
        [
          'Paul traces the trouble back to Adam. Sin entered the world through one man, and death through sin, and death was passed on to all, because all sinned ',
          { cite: 'bsb-romans-5-12' },
          '.',
        ],
        [
          'The Confession then says what the fall into sin did to the will. A person who has fallen into sin has ',
          { quote: 'wcf-9.3-lost' },
          ', and being dead in sin and turned away from that good, such a person cannot convert or prepare themselves.',
        ],
        [
          'The Canons of Dort say the same about turning back to God. Without the regenerating grace of the Holy Spirit, people are ',
          { quote: 'dort-III/IV.3' },
          '.',
        ],
        [
          'That is not the end of the story. When God converts a sinner, the Confession says, he frees that person from the bondage of sin, and by his grace alone enables them freely to will and to do what is spiritually good, though not perfectly, because some corruption remains ',
          { cite: 'wcf-9.4' },
          '. Dort says that when people who hear the gospel obey and are converted, this is not to be credited to a free will by which one person sets themselves above others. The credit belongs wholly to God ',
          { cite: 'dort-III/IV.10' },
          '.',
        ],
      ],
      verse: 'bsb-john-6-44',
      discuss: 'Think of something that is good for you that you still do not feel like doing. What could help you want it?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. Left alone, nobody wants God, but when God changes the heart, you choose him gladly.' },
        {
          text: "You need God's grace first, but you can still resist it.",
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 agrees that nobody can do anything truly good without grace ',
            { cite: 'remon-3' },
            '. It differs from the Reformed answer on how grace works, saying of it: ',
            { quote: 'remon-4-resist' },
            '.',
          ],
        },
        {
          text: 'Yes. Anyone can choose God any time, with no help from him.',
          kind: 'error',
          label: 'No grace needed',
          tag: 'heresy',
          name: 'Pelagianism',
          nameIn: 'Pelagius',
          cite: 'dort-III/IV.10-pelagius',
          note: ['Jesus says that no one can come to him unless the Father draws them ', { cite: 'bsb-john-6-44-ref' }, '. The Confession says a fallen person has ', { quote: 'wcf-9.3-lost' }, '.'],
        },
      ],
    },
  },
  24: {
    id: 'fixed.evangelism',
    voice: 'narrated',
    tone: 'wry',
    question: 'If God has already chosen who is saved, why bother telling anyone?',
    quip: 'Knox climbs the pulpit stairs anyway. God planned the sermon too, so nobody may say it ran long.',
    answer:
      'God chooses the way people are saved as well as who is saved. He brings people to faith through the good news, and he sends messengers to tell it. So telling someone is not wasted breath; it is one of the ways God saves.',
    deeper: {
      body: [
        ['John Knox was a Scottish minister and reformer of the 1500s, best known as a preacher, so this question was close to his own work.'],
        [
          'The Westminster Confession says that God, who has appointed the elect to glory, has also ',
          { quote: 'wcf-3.6-means' },
          ', and among those means is being called to faith in Christ by his Spirit.',
        ],
        [
          'That faith is the work of the Spirit of Christ in the hearts of the elect, the Confession says, and it is ',
          { quote: 'wcf-14.1-ministry' },
          '.',
        ],
        [
          'The Canons of Dort give the same pattern. So that people may come to believe, God mercifully sends the messengers of the good news to whom he will, and when he pleases, and through their ministry people are called to repentance and faith in Christ crucified ',
          { cite: 'dort-I.3' },
          ". The Canons then ask Paul's questions from Romans, shown below.",
        ],
        [
          'The Lord encouraged Paul in the same way. In Corinth he told him to keep on speaking and not be silent ',
          { cite: 'bsb-acts-18-9' },
          ', because he had many people in that city ',
          { cite: 'bsb-acts-18-10' },
          '.',
        ],
      ],
      verse: 'bsb-romans-10-14',
      discuss: 'Who first told you about God, and what did they say that stayed with you?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'God gathers his people through the message we tell, so telling someone is never wasted.' },
        {
          text: 'It is not needed. God will save his chosen with or without a messenger.',
          kind: 'error',
          label: 'Means not needed',
          tag: 'error',
          name: 'Hyper-Calvinism',
          nameIn: 'hyper-Calvinistic',
          cite: 'sh-hyper-calvinism',
          note: [
            'God plans the way as well as the end. The Confession says he appointed the elect to glory and ordained the means to it ',
            { cite: 'wcf-3.6' },
            ', and that faith is ',
            { quote: 'wcf-14.1-ministry' },
            '.',
          ],
        },
        {
          text: 'Tell only the people who look as if God has chosen them.',
          kind: 'error',
          label: 'Pick and choose',
          note: [
            'We cannot see who is chosen. Paul was told to keep speaking in Corinth ',
            { cite: 'bsb-acts-18-9' },
            ', because God had many people there ',
            { cite: 'bsb-acts-18-10' },
            '. The Canons add that the gospel is for all persons without distinction ',
            { cite: 'dort-II.5' },
            '.',
          ],
        },
      ],
    },
  },
  35: {
    id: 'fixed.assurance',
    voice: 'plain',
    tone: 'warm',
    question: "How can I know I'm elect?",
    quip: 'Many pilgrims have sat in this mud. The hand reaching down to them is Christ\'s.',
    answer:
      "You do not find out by peeking at God's hidden choice. You look to Christ and to what he has promised, and you watch for faith and love growing in you, because the Holy Spirit uses those to make us sure. If this question weighs on you, talk it over with a parent or a pastor.",
    deeper: {
      body: [
        [
          "You do not have to climb into God's secret plans to find out. The Westminster Confession says that people who truly believe in the Lord Jesus and love him sincerely can be sure in this life that they are in God's grace ",
          { cite: 'wcf-18.1' },
          '.',
        ],
        ['The Canons of Dort say that God\'s people gain this assurance ', { quote: 'dort-I.12' }, ', but by looking for the fruits that the Word of God points out: true faith in Christ, a godly sorrow for sin, and a hunger and thirst for righteousness.'],
        [
          "This certainty rests on God's promises, on the signs of his grace in us, and on the Holy Spirit telling our spirits that we are God's children ",
          { cite: 'wcf-18.2' },
          '. It can take a long time and a hard struggle to reach. Every believer should give real effort to make their calling and election sure, so that the heart can rest in peace and joy ',
          { cite: 'wcf-18.3' },
          '.',
        ],
        [
          'Calvin said that we should look at Christ: if we are joined to him, we have clear proof that God has chosen us ',
          { cite: 'inst-III.24.5' },
          '. The Heidelberg Catechism starts in the same place. It asks for our only comfort in life and in death, and the first answer points to ',
          { quote: 'hc-Q1' },
          '.',
        ],
      ],
      verse: 'bsb-1-john-5-13',
      discuss: 'Think of a time you felt unsure about something. Who helped you feel sure again?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Look to Christ and what he has promised, not to a hidden list of the chosen.' },
        {
          text: 'By how sure you feel today.',
          kind: 'error',
          label: 'Feelings decide',
          note: ['Feelings rise and fall. The Confession says even true assurance can be ', { quote: 'wcf-18.4' }, '. It rests on the promises of God, not on a passing mood ', { cite: 'wcf-18.2' }, '.'],
        },
        {
          text: 'You cannot know for sure unless God tells you himself.',
          kind: 'tradition',
          tradition: 'catholic',
          note: [
            'This is the Catholic view. The Council of Trent says that no one should presume to be certain of being among the chosen, because ',
            { quote: 'trent-6-12' },
            ". Reformed churches say a believer can be sure, since assurance rests on God's promises.",
          ],
        },
      ],
    },
  },
  42: {
    id: 'fixed.faith-gift',
    voice: 'narrated',
    tone: 'wry',
    question: 'Is faith something I do or something God gives?',
    quip: 'Luther pins a note to the door: faith is a gift, not a trophy. The door has no comment.',
    answer:
      'You are the one who believes, but God is the one who gives you faith. Faith does not earn anything. It only holds out empty hands to Christ, who saves.',
    deeper: {
      body: [
        [
          'Martin Luther was a German monk and professor of the 1500s whose teaching helped start the Reformation. His big question was how a sinner is made right with God, and that is where faith comes in.',
        ],
        [
          'The Westminster Confession says that faith is the only instrument of justification, which means being counted righteous before God. It receives and rests on Christ and his righteousness, but it is never alone in the person who has it, because it comes with the other saving graces and works by love ',
          { cite: 'wcf-11.2' },
          '.',
        ],
        [
          'That faith does not start with us. Of the faith by which people rest on Christ, the Confession says: ',
          { quote: 'wcf-11.1-gift' },
          '.',
        ],
        [
          'The Spirit of Christ works this faith in the hearts of the elect, and ordinarily does it through the ministry of the Word ',
          { cite: 'wcf-14.1' },
          '.',
        ],
        [
          'The Canons of Dort add that faith is a gift in a strong sense. It is not a gift that God merely offers for us to accept or turn down. God works in us, and in their words he ',
          { quote: 'dort-III/IV.14' },
          '.',
        ],
      ],
      verse: 'bsb-ephesians-2-8',
      discuss: 'Think of a gift you could never have earned. How did it feel to receive it?',
    },
    compare: {
      tradition: 'lutheran',
      body: [
        [
          "Lutherans agree that faith is a gift. In Luther's Small Catechism the believer confesses that by their own reason or strength they cannot believe in Jesus Christ or come to him, and that the Holy Spirit has called them through the Gospel ",
          { cite: 'sc-creed-3' },
          '.',
        ],
        [
          "The Formula of Concord is a Lutheran confession from the 1500s, and its Epitome is a short summary of it. The Epitome says that God's predestination or eternal election ",
          { quote: 'fc-xi-4' },
          '.',
        ],
        [
          'It adds that God saves us according to his own purpose, out of pure compassion, with no merit of our own ',
          { cite: 'fc-xi-14' },
          ". It also draws a line between two things. God's foreknowledge reaches good and evil people alike ",
          { cite: 'fc-xi-3' },
          ', but election reaches only his own children.',
        ],
        [
          "So Lutherans and Reformed Christians stand together on faith as God's gift. They part ways further on, in how they speak about election, and that is a longer conversation than a game card.",
        ],
      ],
    },
    exceptions: {},
    quiz: {
      options: [
        { text: 'You are the one who believes, and God is the one who gives you faith.' },
        {
          text: 'Faith is your own good work, and it earns your salvation.',
          kind: 'error',
          label: 'Faith as a work',
          tag: 'heresy',
          name: 'Pelagianism',
          cite: 'trent-6-canon-i',
          note: [
            'Faith earns nothing. It only receives and rests on Christ and his righteousness ',
            { cite: 'wcf-11.2' },
            '. Of the faith that rests on Christ, the Confession says: ',
            { quote: 'wcf-11.1-gift' },
            '.',
          ],
        },
        {
          text: 'God chooses to save the people who will believe and keep on believing.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided in Christ to save ',
            { quote: 'remon-1' },
            ". So in this view God's choice is of believers, while the Reformed answer is that God gives faith to the people he has chosen.",
          ],
        },
      ],
    },
  },
  65: {
    id: 'fixed.dark-night',
    voice: 'plain',
    tone: 'warm',
    question: 'What if my faith feels dead?',
    quip: 'Many faithful pilgrims have walked this dark stretch, and the Lord walked it with them.',
    answer:
      'A faith that feels dead can still be alive. Our sense of being close to God can fade for a while, but he does not let go of his own, and he keeps the seed of faith in them. When the dark days are long, tell a friend you trust, a parent or a pastor.',
    deeper: {
      body: [
        [
          'The Westminster Confession is honest about this. It says that true believers may have their assurance ',
          { quote: 'wcf-18.4' },
          ', through carelessness, a sin that troubles the conscience, a sudden temptation, or God withdrawing the light of his face so that even people who fear him walk in the dark.',
        ],
        [
          'Yet the same section says such believers are ',
          { quote: 'wcf-18.4-seed' },
          '. Out of that seed, by the Spirit, assurance can be revived in time, and until then it supports them so that they do not fall into utter despair.',
        ],
        [
          "The Canons of Dort speak of God's side of it. He does not take his Holy Spirit entirely away from his own people, even when they stumble badly, and he does not let them be completely abandoned ",
          { cite: 'dort-V.6' },
          '.',
        ],
        [
          'The name Dark Night of the Soul comes from John of the Cross, a Spanish Carmelite friar of the 1500s who wrote about times when God feels far away. He was not a Reformed writer, but Christians of many traditions use his phrase for a season when faith feels dry.',
        ],
        [
          'A long dark stretch is a good reason to tell someone you trust, such as a parent, a friend or a pastor. If a heavy sadness will not lift, a doctor can help too. Asking for help is not a failure of faith.',
        ],
      ],
      verse: 'bsb-isaiah-42-3',
      discuss: 'Who could you talk to when things feel dark, and what would you want them to know?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'God keeps the seed of faith alive, even when it feels dead.' },
        {
          text: 'Then it was never real faith in the first place.',
          kind: 'error',
          label: 'Never real',
          note: ['A dry season does not prove that faith was never there. Of true believers the Confession says they are ', { quote: 'wcf-18.4-seed' }, '.'],
        },
        {
          text: 'Bring it back by trying harder. It is all up to you.',
          kind: 'error',
          label: 'Try harder',
          tag: 'heresy',
          name: 'Pelagianism',
          cite: 'carthage-cxiii',
          note: [
            'Effort is good, but faith does not come back by effort alone. The Confession says that ',
            { quote: 'wcf-18.4-revived' },
            '. The Canons add that God does not wholly withdraw the Holy Spirit from his own people ',
            { cite: 'dort-V.6' },
            '.',
          ],
        },
      ],
    },
  },
  98: {
    id: 'fixed.suffering',
    voice: 'plain',
    tone: 'warm',
    question: 'If God is in control, why does he let terrible things happen?',
    quip: 'The valley is real, and the Shepherd walks through it with us.',
    answer:
      'God rules over hard things as well as good ones, yet he is never the author of evil. He turns what is meant for harm into good for his people, and he stays with them in the valley. The Bible does not explain every sorrow, so you may ask him why, and ask someone you trust to sit with you.',
    deeper: {
      body: [
        [
          'The Heidelberg Catechism says a believer can trust God to turn whatever hardship comes in this life into good, because ',
          { quote: 'hc-Q26' },
          '.',
        ],
        [
          'The catechism also says why this matters to us: so that we may be patient when things go badly and have good confidence that nothing can separate us from his love ',
          { cite: 'hc-Q28' },
          '.',
        ],
        [
          "The Westminster Confession is careful at this point. God's rule reaches even to sin, but the sinfulness of it comes only from the creature and not from God, who ",
          { quote: 'wcf-5.4' },
          '.',
        ],
        [
          'His care is closest of all for his own people, and he arranges all things for their good ',
          { cite: 'wcf-5.7' },
          '. Joseph told the brothers who had wronged him that they meant it for evil, but God meant it for good, to save many lives ',
          { cite: 'bsb-genesis-50-20' },
          '.',
        ],
      ],
      verse: 'bsb-psalm-23-4',
      discuss: 'Who has stayed close to you in a hard time, and what did they do that helped?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'God rules over suffering, he is never its author, and he works it for the good of his people.' },
        {
          text: 'Nobody is in charge. Terrible things just happen.',
          kind: 'error',
          label: 'Blind chance',
          note: ['Hard things are not outside his rule. The Heidelberg Catechism says a believer can trust God to turn them to good, because ', { quote: 'hc-Q26' }, '.'],
        },
        {
          text: 'God sends terrible things because he is cruel.',
          kind: 'error',
          label: 'God is cruel',
          note: [
            'The Confession says that the sinfulness of an evil deed comes only from the creature, and that God ',
            { quote: 'wcf-5.4' },
            '. His care is closest of all for his own people ',
            { cite: 'wcf-5.7' },
            '.',
          ],
        },
      ],
    },
  },
  74: {
    id: 'fixed.augustine',
    voice: 'narrated',
    tone: 'wry',
    question: "Didn't Calvin just invent all this?",
    quip: 'Augustine wrote a whole book on this more than a thousand years before Calvin. Someone should check the dates.',
    answer:
      "No. Augustine taught more than a thousand years before Calvin that God's grace comes first and that God prepares it ahead of time. Calvin taught it too, but he did not start it.",
    deeper: {
      body: [
        [
          'Augustine was the bishop of Hippo, in North Africa, and is often called the Doctor of Grace. In 428 or 429, according to the edition used here, he wrote a treatise called On the Predestination of the Saints.',
        ],
        [
          "Pelagius was a monk and teacher who held that people can choose good by their own will, and Augustine argued against him and his followers. In this treatise he imagines a Pelagian saying that God chose people because he saw ahead that they would be holy by their own free choice. Augustine replied from Paul's letter to the Ephesians. God chose us before the foundation of the world, he said, so that we would be holy, and not because we were going to be holy ",
          { cite: 'aug-pred-36' },
          '.',
        ],
        [
          'He also explained how grace and predestination fit together. He wrote that ',
          { quote: 'aug-pred-19' },
          '. In plain words, predestination is God getting grace ready, and grace is God giving it.',
        ],
        [
          'The Westminster Confession, written more than a thousand years later, makes the same point about why God chooses. God chose his people in Christ ',
          { quote: 'wcf-3.5-foresight' },
          ', or any other thing in the creature as a condition or cause moving him to it.',
        ],
        [
          'That does not mean Augustine and Calvin agreed on every detail. The point of this card is smaller: the idea that grace comes first, prepared by God ahead of time, was argued for long before Calvin was born.',
        ],
      ],
      verse: 'bsb-romans-8-29',
      discuss: 'Think of something that was waiting for you before you got there, like a made bed or a meal on the table. Who got it ready?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. Augustine taught that grace comes first more than a thousand years before Calvin.' },
        {
          text: 'Yes. Calvin made it up in the 1500s.',
          kind: 'error',
          label: "Calvin's invention",
          note: ['Augustine wrote about it more than a thousand years before Calvin was born. He said that ', { quote: 'aug-pred-19' }, '.'],
        },
        {
          text: 'It has no root in the Bible. It is only human philosophy.',
          kind: 'error',
          label: 'A Bible-free idea',
          note: [
            'Augustine built his case on Paul. Paul wrote that God chose his people before the foundation of the world ',
            { cite: 'bsb-ephesians-1-4' },
            '. Augustine used that verse against the claim that God chose people for the holiness he saw coming ',
            { cite: 'aug-pred-36' },
            '.',
          ],
        },
      ],
    },
  },
  90: {
    id: 'fixed.geneva',
    voice: 'first-person',
    tone: 'wry',
    question: 'Are Calvinists the only ones going to heaven?',
    quip: 'I am a city, not a club. The crowd around the throne comes from every nation and tribe, and nobody there is checking membership cards.',
    answer:
      'No. The church God gathers comes from the whole human race, and it is bigger than any one denomination, the Reformed churches included. Only God knows everyone who belongs to it.',
    deeper: {
      body: [
        [
          'The Heidelberg Catechism asks what we believe about the holy catholic church. Its answer is that the Son of God, by his Spirit and Word, gathers and keeps for himself a chosen communion in the unity of the true faith, drawn ',
          { quote: 'hc-Q54-whole' },
          '.',
        ],
        [
          'The Westminster Confession first describes the catholic church that is invisible. It is the whole number of the elect, in every age, gathered into one under Christ as its head ',
          { cite: 'wcf-25.1' },
          '.',
        ],
        [
          'Then it describes the visible church, the one people can see. This church is not confined to one nation, and the Confession says it ',
          { quote: 'wcf-25.2-visible' },
          '. It calls this church the house and family of God, out of which there is no ordinary possibility of salvation ',
          { cite: 'wcf-25.2' },
          '.',
        ],
        [
          'That last phrase can sound narrow, so read it with the rest of the section. The Confession does not name a denomination here. It names everyone throughout the world who professes the true religion, together with their children ',
          { cite: 'wcf-25.2' },
          '. Nothing in that section limits it to Reformed churches.',
        ],
        [
          'The Confession adds that the particular churches that belong to this one church are more or less pure, depending on how purely the gospel is taught and embraced, the ordinances are administered and public worship is performed ',
          { cite: 'wcf-25.4' },
          '. It also says that even the purest churches on earth are subject to mixture and error ',
          { cite: 'wcf-25.5' },
          '.',
        ],
      ],
      verse: 'bsb-revelation-7-9',
      discuss: 'Think of a crowd you were part of, like a stadium. What made you feel part of it, even when you knew only a few people?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. The church God gathers comes from every nation, and it is bigger than any one denomination.' },
        {
          text: 'Yes. Only people who belong to a Reformed church will be there.',
          kind: 'error',
          label: 'Club membership',
          note: [
            'The Heidelberg Catechism says the Son of God gathers his church ',
            { quote: 'hc-Q54-whole' },
            '. That is wider than any one denomination. The Confession speaks of all who profess the true religion, with their children ',
            { cite: 'wcf-25.2' },
            '.',
          ],
        },
        {
          text: 'Yes. Only people who understand all five points of Calvinism will be there.',
          kind: 'error',
          label: 'Doctrine exam',
          note: [
            'The church is the whole number of the elect, gathered under Christ ',
            { cite: 'wcf-25.1' },
            '. It is not a class that passed an exam, and even the purest churches are subject to mixture and error ',
            { cite: 'wcf-25.5' },
            '.',
          ],
        },
      ],
    },
  },
  108: {
    id: 'fixed.wisdom',
    voice: 'first-person',
    tone: 'wry',
    question: "Isn't it arrogant to claim to know God's secret plans?",
    quip: 'I have been around since before the hills, and even I do not ask for the secret folder. I read the part God handed us.',
    answer:
      "It would be arrogant to claim to know God's secret plans, and the Reformed confessions say not to try. They point us to what God has told us in his Word, and ask us to teach it with care and humility. The secret things stay with him.",
    deeper: {
      body: [
        [
          'The Westminster Confession calls predestination a high mystery, and it says the doctrine is to be ',
          { quote: 'wcf-3.8-care' },
          '.',
        ],
        [
          'The aim is that people who pay attention to the will of God revealed in his Word, and obey it, can be sure of their election from the certainty of their calling. Handled this way, the Confession says, the doctrine leads to praise, reverence and admiration of God, and to humility, diligence and plenty of comfort for everyone who sincerely obeys the gospel ',
          { cite: 'wcf-3.8' },
          '.',
        ],
        [
          "The Canons of Dort say that election is to be taught in the church with reverence, discretion and piety, for the glory of God's name and to enliven and comfort his people, ",
          { quote: 'dort-I.14-secret' },
          '.',
        ],
        [
          'Dort adds a word for those who have received this grace. They are to answer with humble and grateful hearts, and with Paul to adore God, rather than to pry curiously into his judgments on others ',
          { cite: 'dort-III/IV.7' },
          '.',
        ],
        [
          'So the Reformed answer to the charge of arrogance is not a claim to know everything. It is to hold to what God has said and to leave the secret things to him.',
        ],
      ],
      verse: 'bsb-deuteronomy-29-29',
      discuss: 'Think of a time a parent or teacher knew something you did not. What helped you trust them anyway?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "God's secret plans stay his. We hold to what he has shown us in his Word." },
        {
          text: 'We can tell who is chosen if we watch people closely enough.',
          kind: 'error',
          label: 'Secret knowledge',
          note: [
            'We cannot see who is chosen. The Canons ask that election be taught ',
            { quote: 'dort-I.14-secret' },
            ', and they warn against prying curiously into his judgments on others ',
            { cite: 'dort-III/IV.7' },
            '.',
          ],
        },
        {
          text: 'We should never speak about election at all, since it is a secret.',
          kind: 'error',
          label: 'Never mention it',
          note: [
            'The Canons say of election: ',
            { quote: 'dort-I.14-published' },
            '. The Confession adds that it is to be handled with care, and that it brings praise, humility and comfort ',
            { cite: 'wcf-3.8' },
            '.',
          ],
        },
      ],
    },
  },
  103: {
    id: 'fixed.providence',
    voice: 'plain',
    tone: 'wry',
    question: 'If God has already decided everything, why pray?',
    quip: 'Yes, God knew you were going to ask. That is why he told you to.',
    answer: 'God plans how things happen as well as what happens. Prayer is one of the ways he works, and he tells us to pray. Praying also teaches us to trust him.',
    deeper: {
      body: [
        [
          'God does not only decide where the road ends. He decides the steps along it too ',
          { cite: 'wcf-3.6' },
          '. Everything happens as he plans, and he plans for it to happen through real causes, including our free choices ',
          { cite: 'wcf-5.2' },
          '.',
        ],
        ['In his usual way of working, God ', { quote: 'wcf-5.3' }, '.'],
        ['Calvin heard this objection too. Why did the Lord teach us to pray? ', { quote: 'inst-III.20.3' }],
        [
          'Paul shows how it works on a ship in a storm. God promised that no one on board would die ',
          { cite: 'bsb-acts-27-22' },
          '. Then Paul told the soldiers that the sailors had to stay on board or they could not be saved ',
          { cite: 'bsb-acts-27-31' },
          '. The promise and the means went together.',
        ],
      ],
      verse: 'bsb-acts-27-31',
      discuss: 'What is something you would pray for and also work for?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Prayer is one of the ways God carries out his plan, and he tells us to pray.' },
        {
          text: "Prayer is pointless, since God's mind is already made up.",
          kind: 'error',
          label: 'Pointless prayer',
          note: ['God decides the road as well as where it ends ', { cite: 'wcf-3.6' }, '. Calvin answered this very objection about prayer: ', { quote: 'inst-III.20.3' }],
        },
        {
          text: "Prayer is how we change God's mind and get him to drop his plan.",
          kind: 'error',
          label: 'Talking God round',
          note: [
            'God promised Paul that nobody on the ship would die ',
            { cite: 'bsb-acts-27-22' },
            ', yet Paul told the soldiers the sailors had to stay aboard to be saved ',
            { cite: 'bsb-acts-27-31' },
            ". The Confession says prayer is made according to God's will ",
            { cite: 'wcf-21.3' },
            ', so we ask, and the plan stays his.',
          ],
        },
      ],
    },
  },
  118: {
    id: 'fixed.rome',
    voice: 'plain',
    tone: 'wry',
    question: 'How do Reformed and Catholic Christians differ?',
    quip: 'The moat is full of Latin. The drawbridge is full of good questions.',
    answer:
      'They agree that grace comes first, and that God does not predestine anyone to evil. They differ on how a sinner is made right with God and on how sure a believer can be. A good way to learn more is to ask a Catholic friend what they believe, in their own words.',
    deeper: {
      body: [
        [
          "Reformed and Catholic Christians share more than the old arguments suggest. Both say that salvation begins with God's grace. The Westminster Confession says that the effectual call is of his free and special grace alone, and does not rest on anything foreseen in man ",
          { cite: 'wcf-10.2' },
          '.',
        ],
        [
          'Both also refuse to say that God predestines anyone to evil. The Confession says that God ordains whatever comes to pass, yet so that he is not the author of sin ',
          { cite: 'wcf-3.1' },
          '. In its chapter on providence it says that God, who is most holy and righteous, ',
          { quote: 'wcf-5.4' },
          '.',
        ],
        [
          "The first difference is how a sinner is made right with God. The Confession says that God freely justifies those he effectually calls, not by putting righteousness into them but by pardoning their sins and counting them righteous, for Christ's sake alone ",
          { cite: 'wcf-11.1' },
          '. It adds that faith is the only instrument of this, though it is never alone in the person who has it, because it comes with the other saving graces and works by love ',
          { cite: 'wcf-11.2' },
          '.',
        ],
        [
          'The second difference is how sure a believer can be. The Confession says that this certainty is not a bare conjecture but an infallible assurance of faith, founded on the promises of salvation, the inward evidence of grace and the witness of the Spirit ',
          { cite: 'wcf-18.2' },
          '. A true believer may wait long and struggle before reaching it, the Confession adds, but can attain it in the right use of ordinary means, without extraordinary revelation ',
          { cite: 'wcf-18.3' },
          '.',
        ],
        [
          'There are other differences, such as in worship, and a game card cannot do them justice. The best way to understand what Catholic Christians believe is to hear it in their own words, which is why the comparison below quotes the Council of Trent.',
        ],
      ],
      verse: 'bsb-romans-5-1',
      discuss: 'Think of a friend whose family does things differently from yours. What could you ask them kindly, and what could you learn?',
    },
    compare: {
      tradition: 'catholic',
      body: [
        [
          "The Council of Trent was a general council of the Catholic Church in the 1500s. Its sixth session set out Catholic teaching on justification. The quotations below are the council's own words, in the English translation that J. Waterworth made in 1848.",
        ],
        [
          "Catholic teaching puts grace first. Trent says that in adults the beginning of justification comes from the grace of God that goes before us, a call that comes without any merits on the person's part. A person is able to reject that grace, it adds, yet cannot move himself to justice in God's sight by his own free will, without the grace of God ",
          { cite: 'trent-6-5' },
          ". A canon of the same session says that the will, moved and excited by God, co-operates by assenting to his call in preparing itself for justification, and is not merely passive ",
          { cite: 'trent-can-4' },
          '.',
        ],
        [
          'Trent also says that we are said to be justified by faith because ',
          { quote: 'trent-6-8-faith' },
          '. It adds that we are justified freely, because none of the things that come before justification, whether faith or works, merit the grace of justification itself ',
          { cite: 'trent-6-8' },
          ". Justification, in Trent's teaching, is not only the forgiveness of sins but also the sanctification and renewal of the inward man ",
          { cite: 'trent-6-7' },
          '.',
        ],
        [
          'On being sure of your own salvation, Trent urges caution. No one in this mortal life ought to presume, about the secret mystery of predestination, to decide for certain that he is among the predestinate, it says, because ',
          { quote: 'trent-6-12' },
          '.',
        ],
        [
          'Trent also addresses predestination to evil. Another canon condemns the teaching that those who are called but do not receive grace are, by the divine power, predestined to evil ',
          { cite: 'trent-can-17' },
          ". The Catechism of the Catholic Church, the Church's catechism today, says that God predestines no one to go to hell, and that this takes a deliberate turning away from God that lasts to the end ",
          { cite: 'ccc-1037' },
          '.',
        ],
        [
          'So the two traditions stand together in saying that grace comes first and in refusing to say that God predestines anyone to evil. They part ways on how a sinner is made right with God and on how sure a believer can be. Those are longer conversations than a game card.',
        ],
      ],
    },
    exceptions: {},
    quiz: {
      options: [
        { text: 'They share much, but they differ on how a person is made right with God.' },
        {
          text: 'To be made right with God is to be renewed inside, and not only forgiven.',
          kind: 'tradition',
          tradition: 'catholic',
          note: [
            'This is the Catholic view. The Council of Trent says that justification is ',
            { quote: 'trent-6-7-renewal' },
            ". Reformed churches say a sinner is made right by being pardoned and counted righteous for Christ's sake alone.",
          ],
        },
        {
          text: 'They have nothing in common, because Catholics do not believe in grace.',
          kind: 'error',
          label: 'Nothing in common',
          note: [
            "Both traditions say grace comes first. The Confession says the effectual call is of God's free and special grace alone ",
            { cite: 'wcf-10.2' },
            ", and Go deeper on this card gives the Council of Trent's own words on grace coming first.",
          ],
        },
      ],
    },
  },
  85: {
    id: 'fixed.fairness',
    voice: 'plain',
    tone: 'wry',
    question: "Isn't it unfair that God chooses some and not others?",
    quip: 'Free shortcut, no line. Complaints go to Romans 9.',
    answer:
      'No one deserves to be saved, because everyone has sinned. So God does no wrong when he shows mercy to some, and no one is left out who was owed a place. Election is a gift, not a prize for being better.',
    deeper: {
      body: [
        [
          'The Canons of Dort start with the human problem. Everyone has sinned in Adam and lies under the curse, and on that ground the Canons say that ',
          { quote: 'dort-I.1-injustice' },
          '.',
        ],
        [
          "So election is not a payment God owes. The Canons call it God's unchangeable purpose to choose a certain number of people to redemption in Christ, out of mere grace, from a human race that had fallen into sin through its own fault ",
          { cite: 'dort-I.7' },
          '. Those chosen are, by nature, ',
          { quote: 'dort-I.7-deserving' },
          '.',
        ],
        [
          'The Westminster Confession says the same about why God chooses. He chose his people in Christ out of his mere free grace and love, without any foresight of faith or good works, or anything else in the creature as a condition or cause moving him to it ',
          { cite: 'wcf-3.5' },
          '.',
        ],
        [
          'The Confession also speaks, with care, about those who are not chosen. It says God was pleased to pass by the rest of mankind and to ordain them to dishonor and wrath for their sin, to the praise of his glorious justice ',
          { cite: 'wcf-3.7' },
          '. The reason it names is their sin.',
        ],
        [
          'Paul raises this very objection in his letter to the Romans. He asks whether God is unjust, and answers that he is not ',
          { cite: 'bsb-romans-9-14' },
          ". Dort does not claim to explain every part of it. To those who object, it answers with Paul's words, and then it joins him in wonder at the depth of the riches of God's wisdom and knowledge ",
          { cite: 'dort-I.18' },
          '.',
        ],
      ],
      verse: 'bsb-romans-9-16',
      discuss: 'Think of a time someone was kind to you when you had not earned it. What did it make you want to do?',
    },
    compare: {
      tradition: 'arminian',
      body: [
        [
          'The Arminian position was set out in the Remonstrance of 1610, a statement of five articles by a group of Dutch ministers who became known as the Remonstrants. The Canons of Dort were written in answer to it. The quotations below are the Remonstrance in its own words, in the English that Philip Schaff made for his edition. It is a statement from 1610, so Arminian churches today may put things in their own words.',
        ],
        [
          "Arminians confess that no one is saved without grace, and the Remonstrance says so from the start. Article I says that God, by an eternal and unchangeable purpose in Jesus Christ, decided before the foundation of the world to save in Christ, for Christ's sake and through Christ, ",
          { quote: 'remon-1' },
          '.',
        ],
        [
          'Article III says that man has no saving grace of himself or from the energy of his free will, and that, in the state of apostasy and sin, he can neither think, will nor do anything truly good by himself. He must be born again of God in Christ, through his Holy Spirit ',
          { cite: 'remon-3' },
          '.',
        ],
        [
          'Article IV calls this grace the beginning, continuance and accomplishment of all good, so that every good deed must be credited to the grace of God in Christ ',
          { cite: 'remon-4' },
          '. But about the way this grace works, it says that ',
          { quote: 'remon-4-resist' },
          ', since it is written of many that they have resisted the Holy Ghost ',
          { cite: 'remon-4' },
          '.',
        ],
        [
          'So Arminian Christians and Reformed Christians agree that no one comes to God without grace. They part ways on the place of faith in God\'s choice, and on whether grace can be resisted. Those are longer conversations than a game card.',
        ],
      ],
    },
    exceptions: {},
    quiz: {
      options: [
        { text: 'No one deserves to be saved, so choosing some is mercy. It is a gift, not a prize.' },
        {
          text: 'God chose to save those who, by his grace, would believe and hold on to the end.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided to save in Christ ',
            { quote: 'remon-1' },
            ". Reformed churches say that God's choice rests on nothing he saw in us, so election is mercy.",
          ],
        },
        {
          text: 'Yes. Everyone is owed the same chance, so God is unfair to skip anyone.',
          kind: 'error',
          label: 'Unfair God',
          note: [
            'Nobody is owed mercy, or it would not be mercy. Paul asks whether there is injustice on God\'s part, and answers that there is not ',
            { cite: 'bsb-romans-9-14' },
            '. He adds: ',
            { quote: 'bsb-romans-9-16' },
          ],
        },
      ],
    },
  },
  48: {
    id: 'fixed.unreached',
    voice: 'plain',
    tone: 'wry',
    question: 'What about people who never hear the gospel?',
    quip: 'The way is narrow, so God keeps sending messengers to point at it.',
    answer:
      'The Bible says that salvation comes through Christ alone, and it also says that the Judge of all the earth does what is right. It does not tell us how God deals with each person who has never heard, so we should not pretend to know. It does tell us to send messengers with the good news, and that part is ours.',
    deeper: {
      body: [
        [
          "This space is named for the narrow way. Jesus spoke of a small gate and a narrow way that leads to life ",
          { cite: 'bsb-matthew-7-14' },
          '. The Bible also says that salvation is found in no one but Christ ',
          { cite: 'bsb-acts-4-12' },
          '.',
        ],
        [
          'How does anyone come to faith? The Westminster Confession says that faith is the work of the Spirit of Christ in the hearts of the elect, and that it is ',
          { quote: 'wcf-14.1-ministry' },
          '.',
        ],
        [
          'Ordinarily does not mean always. The Confession says that elect infants who die in infancy are regenerated and saved by Christ through the Spirit, who works when, where and how he pleases, and so are all other elect persons who cannot be called outwardly by the ministry of the Word ',
          { cite: 'wcf-10.3' },
          '. It does not say who those other persons are, and this card will not guess.',
        ],
        [
          'Abraham once asked whether the Judge of all the earth would not do what is right ',
          { cite: 'bsb-genesis-18-25' },
          ". Reformed Christians trust that he does. The Canons of Dort say that those who have received this grace should acknowledge it with humble and grateful hearts, and not pry curiously into God's judgments on others ",
          { cite: 'dort-III/IV.7' },
          '.',
        ],
        [
          'What we are told to do is send messengers. Dort says that God mercifully sends the messengers of the good news to whom he will, and at what time he pleases, and that through their ministry people are called to repentance and faith in Christ crucified ',
          { cite: 'dort-I.3' },
          '. Paul asks how people can believe in someone they have never heard of, and how they can hear without someone to preach ',
          { cite: 'bsb-romans-10-14' },
          '. His next question, shown below, is how anyone can preach unless they are sent.',
        ],
      ],
      verse: 'bsb-romans-10-15',
      discuss: 'Who first told you about Jesus? Who could you tell, or send a note to, this week?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Scripture names no other way than Christ, and God sends messengers to tell the good news.' },
        {
          text: 'Nobody who never heard can be lost, since they did nothing wrong.',
          kind: 'error',
          label: 'Ignorance saves',
          note: [
            'The Bible says salvation is found in no one but Christ ',
            { cite: 'bsb-acts-4-12' },
            ', and Paul asks how people can believe in someone they have never heard of ',
            { cite: 'bsb-romans-10-14' },
            '. So not hearing does not settle the matter. Reformed Christians do not claim to know how God deals with each person who never heard, and trust that the Judge of all the earth does what is right ',
            { cite: 'bsb-genesis-18-25' },
            '.',
          ],
        },
        {
          text: 'God punishes people for turning down Jesus, even if they never heard of him.',
          kind: 'error',
          label: 'Punished for not hearing',
          note: [
            'The Bible grounds judgment in sin, not in news people missed: death spread to all because all sinned ',
            { cite: 'bsb-romans-5-12' },
            ". The Canons of Dort add that we should not pry curiously into God's judgments on others ",
            { cite: 'dort-III/IV.7' },
            '.',
          ],
        },
      ],
    },
  },
  55: {
    id: 'fixed.law',
    voice: 'plain',
    tone: 'wry',
    question: "If we can't keep God's law, why did he give it?",
    quip: 'Ten commandments, zero perfect scores. Sinai is a mirror, not a ladder.',
    answer:
      'God gave the law to show us what he asks and how short we fall. That sends us to Christ. For those he has forgiven, the law is still a guide for living, and the Spirit helps them to follow it.',
    deeper: {
      body: [
        [
          'The Westminster Confession says the law was delivered by God on Mount Sinai in ten commandments, written on two tables. The first four contain our duty to God, and the other six our duty to other people ',
          { cite: 'wcf-19.2' },
          '.',
        ],
        [
          'Why do we fall short of it? The Confession says that by his fall into sin, man has wholly lost all ability of will to any spiritual good that accompanies salvation ',
          { cite: 'wcf-9.3' },
          '.',
        ],
        [
          "Paul says that no one will be justified in God's sight by works of the law, because the law brings awareness of sin ",
          { cite: 'bsb-romans-3-20' },
          '. The Confession adds that the law shows believers the sinful pollutions of their nature, hearts and lives, so that, as they examine themselves by it, they may come to further conviction of sin and to a clearer sight of their need of Christ and of the perfection of his obedience ',
          { cite: 'wcf-19.6' },
          '. Paul puts it as a picture, shown below.',
        ],
        [
          'The law does not stop at showing sin. The Confession says true believers are not under the law as a covenant of works, to be justified or condemned by it. Even so, it is of great use to them as a rule of life, informing them of the will of God and their duty ',
          { cite: 'wcf-19.6' },
          '. It adds that the moral law binds everyone for ever, the justified as well as others, and that Christ in the gospel does not dissolve this obligation but much strengthens it ',
          { cite: 'wcf-19.5' },
          '.',
        ],
        [
          'The Confession also says that these uses of the law do not oppose the grace of the gospel, but fit with it, so that the will does freely and cheerfully what the will of God requires ',
          { cite: 'wcf-19.7' },
          '. The reason it gives is ',
          { quote: 'wcf-19.7-spirit' },
          '.',
        ],
        [
          'Augustine, a bishop in the early church, prayed in his Confessions about God\'s command of continency, which is a word for self-control. He prayed: ',
          { quote: 'aug-conf-x-29' },
        ],
      ],
      verse: 'bsb-galatians-3-24',
      discuss: 'Think of a rule that is hard to keep without help. Who could help you keep it, and how?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'It shows us our need of Christ, and it guides the life of thanks that follows.' },
        {
          text: 'God gave it so that people could earn salvation by keeping the rules.',
          kind: 'error',
          label: 'Saved by rule-keeping',
          tag: 'heresy',
          name: 'Pelagianism',
          cite: 'trent-6-canon-i',
          note: [
            "Paul says no one will be justified in God's sight by works of the law ",
            { cite: 'bsb-romans-3-20' },
            '. The Confession says true believers are not under the law as a covenant of works, to be justified or condemned by it ',
            { cite: 'wcf-19.6' },
            '.',
          ],
        },
        {
          text: 'Once you are forgiven, the law no longer matters, so you can ignore it.',
          kind: 'error',
          label: 'Law is useless',
          tag: 'error',
          name: 'Antinomianism',
          nameIn: 'Antinomian',
          cite: 'sh-antinomianism-law',
          note: [
            'The Confession says the moral law binds the justified as well as others, and that Christ does not dissolve it but strengthens it ',
            { cite: 'wcf-19.5' },
            '. The two fit together because of ',
            { quote: 'wcf-19.7-spirit' },
            '.',
          ],
        },
      ],
    },
  },
  17: {
    id: 'fixed.scripture',
    voice: 'plain',
    tone: 'wry',
    question: 'Is predestination really in the Bible, or just a couple of proof texts?',
    quip: 'Predestination is not hiding behind one tree. This is the Forest of Scripture, and Paul and John planted several.',
    answer:
      "It is in the Bible, in Paul's letters and in John's Gospel, not in just a couple of verses. The Confession says not every passage is equally plain. But what we need to know for salvation is clear enough for ordinary readers.",
    deeper: {
      body: [
        [
          'Paul writes that God chose us in Christ before the foundation of the world, to be holy and blameless in his presence ',
          { cite: 'bsb-ephesians-1-4' },
          '. He also writes that those God foreknew he predestined, in the verse shown below.',
        ],
        [
          'In the Gospel of John, Jesus says that everyone the Father gives him will come to him, and that he will never drive away the one who comes ',
          { cite: 'bsb-john-6-37' },
          '. He also says that no one can come to him unless the Father who sent him draws that person ',
          { cite: 'bsb-john-6-44-ref' },
          '.',
        ],
        [
          'In Acts, after the Gentiles heard the message, they rejoiced and glorified the word of the Lord, and all who were appointed for eternal life believed ',
          { cite: 'bsb-acts-13-48' },
          '.',
        ],
        [
          "The Canons of Dort do not rest on one verse either. One article says it is God's eternal decree that explains why some receive the gift of faith and others do not, and it points to verses in Acts and Ephesians ",
          { cite: 'dort-I.6' },
          '. Another calls the good pleasure of God the sole cause of this gracious election, and points to verses in Romans and Acts ',
          { cite: 'dort-I.10' },
          '.',
        ],
        [
          'The Westminster Confession says that Scripture teaches more than any single verse says outright. It says the whole counsel of God about all things necessary for his glory, our salvation, faith and life is either expressly set down in Scripture or may be deduced from it ',
          { quote: 'wcf-1.6-consequence' },
          '.',
        ],
        [
          'The Confession admits that not everything in Scripture is equally plain. But it says that the things necessary to be known, believed and observed for salvation are so clearly set out in some place of Scripture or other that ',
          { quote: 'wcf-1.7-learned' },
          '.',
        ],
      ],
      verse: 'bsb-romans-8-29',
      discuss: 'Think of something you know because several different people told you the same thing. Why does hearing it more than once make you trust it?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'It runs through many passages in Paul and John, so it does not rest on one verse.' },
        {
          text: 'It rests on one verse, which was stretched to cover the whole idea.',
          kind: 'error',
          label: 'One proof text',
          note: [
            'It is not one verse. Paul writes that God chose us in Christ before the world began ',
            { cite: 'bsb-ephesians-1-4' },
            ', and Jesus speaks of all the Father gives him ',
            { cite: 'bsb-john-6-37' },
            '. The Canons of Dort point to verses in Romans and Acts as well ',
            { cite: 'dort-I.10' },
            '.',
          ],
        },
        {
          text: 'No one taught it before the 1500s, so it cannot be in the Bible.',
          kind: 'error',
          label: 'Invented later',
          note: [
            'The idea is in the Bible itself. Paul wrote that God chose us in Christ before the foundation of the world ',
            { cite: 'bsb-ephesians-1-4' },
            '. The Canons of Dort point to verses in Acts and Ephesians for it ',
            { cite: 'dort-I.6' },
            ', so the Reformers were reading what was already written.',
          ],
        },
      ],
    },
  },
  70: {
    id: 'fixed.works',
    voice: 'plain',
    tone: 'wry',
    question: 'If grace is free, do good works count for anything?',
    quip: 'Calvinists love a long word, so the Confession has one for extra credit. Then it says there is none.',
    answer:
      'They count, but not as a way to earn forgiveness. Good works are the fruit of real faith, and a way to thank God. Even our best works fall short of what we owe, so we are saved by grace and not by them.',
    deeper: {
      body: [
        [
          'The Heidelberg Catechism asks the same question: since we are redeemed by grace, without any merit of ours, why must we do good works? Its answer is that Christ renews us by his Spirit, so that ',
          { quote: 'hc-Q86-thankful' },
          '.',
        ],
        [
          "The Westminster Confession calls good works done in obedience to God's commandments the fruits and evidences of a true and lively faith. By them believers show their thankfulness, strengthen their assurance, build up others, and glorify God ",
          { cite: 'wcf-16.2' },
          '. Paul wants Titus to stress these things, so that those who have believed God will take care to devote themselves to good deeds ',
          { cite: 'bsb-titus-3-8' },
          '.',
        ],
        [
          'They do not earn pardon. The Confession says we cannot, by our best works, merit pardon of sin or eternal life from God, and that when we have done all we can, we have done but our duty ',
          { cite: 'wcf-16.5' },
          '. The Confession has a word for doing more than God requires: supererogate. It says that even those who reach the greatest height of obedience possible in this life are so far from being able to do it that they ',
          { quote: 'wcf-16.4-short' },
          '.',
        ],
        [
          'The Catechism raises the worry that this doctrine makes people careless and profane. It answers that it is impossible for those who are implanted into Christ by true faith not to bring forth fruits of righteousness ',
          { cite: 'hc-Q64' },
          '.',
        ],
        [
          'The Confession also says that, because the persons of believers are accepted through Christ, their good works are accepted in him. They are not wholly blameless, but God, looking on them in his Son, is pleased to accept and reward what is sincere, although it comes with many weaknesses and imperfections ',
          { cite: 'wcf-16.6' },
          '.',
        ],
        [
          'Good works also belong to a larger change. The Confession says that those who are effectually called and regenerated are further sanctified through the virtue of Christ\'s death and resurrection, by his Word and Spirit dwelling in them, and are more and more strengthened in all saving graces, to the practice of true holiness ',
          { cite: 'wcf-13.1' },
          '.',
        ],
      ],
      verse: 'bsb-ephesians-2-10',
      discuss: 'Think of a gift you were given. How could you say thank you with something you do, not to pay it back, but because you are glad?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Works never earn salvation, but they are the fruit of real faith and a way to thank God.' },
        {
          text: "Good works done in God's grace truly earn eternal life, though even that merit is his gift.",
          kind: 'tradition',
          tradition: 'catholic',
          note: [
            'This is the Catholic view. The Council of Trent says that nothing before justification, whether faith or works, earns the grace of justification itself ',
            { cite: 'trent-6-8' },
            '. After that, it says, the justified by works done in God have ',
            { quote: 'trent-6-16-merited' },
            ', if they depart in grace, and it adds that God ',
            { quote: 'trent-6-16-gifts' },
            '. Reformed churches say that even our best works cannot earn eternal life, because they always fall short.',
          ],
        },
        {
          text: 'Works do not matter at all, so it makes no difference how you live.',
          kind: 'error',
          label: 'Works do not matter',
          tag: 'error',
          name: 'Antinomianism',
          cite: 'sh-antinomianism',
          note: [
            'Good works matter as the fruit of faith. The Confession calls them ',
            { quote: 'wcf-16.2-fruits' },
            '. The Catechism says that it is impossible for those joined to Christ by true faith not to bring forth fruits of righteousness ',
            { cite: 'hc-Q64' },
            '.',
          ],
        },
      ],
    },
  },
  80: {
    id: 'fixed.author-of-sin',
    voice: 'plain',
    tone: 'wry',
    question: 'Is God the author of sin?',
    quip: 'The Confession turns on one semicolon. God ordains all that comes to pass before it. He is not the author of sin after it.',
    answer:
      'No. God ordains all that comes to pass, yet he is not the author of sin, and his plan does no violence to the will of his creatures. The Confession says the sinfulness of any sin comes only from the creature, and not from God.',
    deeper: {
      body: [
        [
          'The Westminster Confession says that God freely and unchangeably ordains whatever comes to pass, and in the same sentence it adds that this is done in such a way that ',
          { quote: 'wcf-3.1-author' },
          '.',
        ],
        [
          'It does not leave sin outside his providence. The Confession says God\'s providence reaches even to the first fall and all other sins of angels and men, and that this is not by a bare permission, but with a most wise and powerful bounding and ordering of them ',
          { cite: 'wcf-5.4-providence' },
          '. It then adds that the sinfulness of those sins proceeds only from the creature, and not from God, who, being most holy and righteous, ',
          { quote: 'wcf-5.4' },
          '.',
        ],
        [
          'On the first fall, the Confession says that our first parents were seduced by the subtlety and temptation of Satan, and sinned in eating the forbidden fruit. This sin, it says, God was pleased to permit, having purposed to order it to his own glory ',
          { cite: 'wcf-6.1' },
          '.',
        ],
        [
          'The Canons of Dort say that the cause or guilt of unbelief, and of all other sins, is nowise in God, but in man himself ',
          { cite: 'dort-I.5' },
          '. They also teach that God has decreed to leave some in the common misery into which they have willfully plunged themselves, and at last to condemn and punish them forever, not only for their unbelief but for all their other sins. They say this decree of reprobation by no means makes God the author of sin, and that the very thought of that is blasphemy ',
          { cite: 'dort-I.15' },
          '.',
        ],
        [
          'Scripture puts God\'s plan and a wrong act side by side. In Acts, the verse shown below says that Jesus was delivered up by God\'s set plan and foreknowledge, and that the lawless put him to death.',
        ],
        [
          'James writes that no one who is tempted should say God is tempting them, because God cannot be tempted by evil and does not tempt anyone ',
          { cite: 'bsb-james-1-13' },
          '.',
        ],
      ],
      verse: 'bsb-acts-2-23',
      discuss: "The verse says two things about one event: God's plan and human wrong. Why might people want to drop one of them? What would be lost?",
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. God rules over evil without doing evil, and the blame belongs to the one who sins.' },
        {
          text: 'Yes. If God planned everything, then he is the one who does the wrong.',
          kind: 'error',
          label: 'God does evil',
          tag: 'error',
          name: 'Author of sin',
          cite: 'wcf-3.1-author',
          note: [
            'The Confession says God ordains whatever comes to pass in such a way that ',
            { quote: 'wcf-3.1-author' },
            '. James writes that God does not tempt anyone ',
            { cite: 'bsb-james-1-13' },
            '.',
          ],
        },
        {
          text: 'No. God just stands back and lets evil happen, and has no say in it.',
          kind: 'error',
          label: 'Out of control',
          note: [
            "The Confession says God's rule reaches even to sin. It is no bare permission, since God wisely and powerfully bounds and orders it ",
            { cite: 'wcf-5.4-providence' },
            ". In Acts, Jesus was delivered up by God's set plan, and lawless men did the deed ",
            { cite: 'bsb-acts-2-23' },
            '.',
          ],
        },
      ],
    },
  },
  127: {
    id: 'fixed.perseverance',
    voice: 'plain',
    tone: 'wry',
    question: 'Can a real Christian lose their salvation?',
    quip: 'Nobody reaches the Celestial City on their own strength. The Confession says God keeps his people, stumbles and all.',
    answer:
      'No. True believers can fall into grievous sins and stay in them for a time, but they cannot fall away totally or finally. God keeps them, and it rests on his love and on Christ and the Spirit, not on their own free will.',
    deeper: {
      body: [
        [
          'The Westminster Confession says that those whom God has accepted in his Beloved, effectually called and sanctified by his Spirit, ',
          { quote: 'wcf-17.1-persevere' },
          '.',
        ],
        [
          'That does not say believers never fall. The Confession says they may, through the temptations of Satan and of the world, the prevalence of the corruption remaining in them, and neglect of the means of their preservation, fall into grievous sins and for a time continue in them. Among the results, they incur God\'s displeasure, grieve his Holy Spirit, and come to be deprived of some measure of their graces and comforts ',
          { cite: 'wcf-17.3' },
          '.',
        ],
        [
          'The reason is not the believer\'s grip. The Confession says this perseverance depends not upon their own free will, but upon the unchangeable decree of election, flowing from the free and unchangeable love of God the Father; upon the merit and intercession of Jesus Christ; and upon the abiding of the Spirit and of the seed of God within them ',
          { cite: 'wcf-17.2' },
          '.',
        ],
        [
          'The Canons of Dort say that, because of remaining sin, and the temptations of sin and of the world, those who are converted could not persevere in a state of grace if left to their own strength. But God is faithful, and having conferred grace, he mercifully confirms and powerfully preserves them in it to the end ',
          { cite: 'dort-V.3' },
          '.',
        ],
        [
          'Dort also describes what God does in their falls. He does not wholly withdraw the Holy Spirit from his people, even in their melancholy falls, nor suffer them to proceed so far as to lose the grace of adoption and forfeit the state of justification ',
          { cite: 'dort-V.6' },
          '. In those falls he preserves in them the incorruptible seed of regeneration from perishing or being totally lost, and renews them to repentance ',
          { cite: 'dort-V.7' },
          '. Dort concludes that ',
          { quote: 'dort-V.8-mercy' },
          '. It adds that a final falling away, with respect to themselves, is not only possible but would undoubtedly happen, while with respect to God it is utterly impossible, since his counsel cannot be changed nor his promise fail ',
          { cite: 'dort-V.8' },
          '.',
        ],
        [
          'Then there is Hebrews 6. It says it is impossible for those who have once been enlightened, who have tasted the heavenly gift and shared in the Holy Spirit, and then have fallen away, to be restored to repentance ',
          { cite: 'bsb-hebrews-6-4' },
          ' ',
          { cite: 'bsb-hebrews-6-6' },
          '. A few verses later the writer tells his readers that, even though he speaks like this, he is convinced of better things in their case, things that accompany salvation ',
          { cite: 'bsb-hebrews-6-9' },
          '.',
        ],
        [
          'John writes of some who went out from his own company without belonging to it, and says that if they had belonged to it, they would have remained with it ',
          { cite: 'bsb-1-john-2-19' },
          '. The verse shown below is from John\'s Gospel, where Jesus speaks of his sheep.',
        ],
      ],
      verse: 'bsb-john-10-28',
      discuss: "Think of a child crossing a busy street holding a parent's hand. Whose grip matters more? What changes if the child is the only one holding on?",
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. God keeps his people to the end, even when they stumble.' },
        {
          text: 'Yes. A grave sin can cost a person the grace of God, though it can be won back.',
          kind: 'tradition',
          tradition: 'catholic',
          note: [
            'This is the Catholic view. The Council of Trent says that the grace of justification is lost by unbelief, and also ',
            { quote: 'trent-6-15-lost' },
            '. It also says that those who have fallen may be justified again ',
            { cite: 'trent-6-14' },
            '. Reformed churches say true believers cannot fall away totally or finally, because God keeps them.',
          ],
        },
        {
          text: 'No. Once you are saved, you can sin as much as you like and nothing changes.',
          kind: 'error',
          label: 'License to sin',
          tag: 'error',
          name: 'Antinomianism',
          nameIn: 'Antinomian',
          cite: 'sh-antinomianism-grace',
          note: [
            'Perseverance does not make sin harmless. The Confession says believers who fall into grievous sins displease God, grieve his Holy Spirit and lose some of their graces and comforts ',
            { cite: 'wcf-17.3' },
            '. God keeps them by renewing them to repentance ',
            { cite: 'dort-V.7' },
            '.',
          ],
        },
      ],
    },
  },
};

// The question pool (Phase 5, D-02 to D-04): pool cards are dealt in this order on the question spaces, the core
// set first and the fatalism question at index 0. Plan 05-06 wrote the first card, after the line-up sheet
// (plan 05-02) was approved (D-02). A pool card is always plain-voiced, carries no comparison block and has a
// quiz of three options: the right answer first, then two wrong ones (an error with a label, or a tradition).
export const POOL = [
  {
    id: 'pool.fatalism',
    voice: 'plain',
    tone: 'wry',
    question: "Isn't Calvinism just fatalism?",
    quip: 'A fatalist says why bother. The Confession says God planned the bother, too.',
    answer:
      "No. Fatalism says what will be will be, whatever anyone does. The Reformed confessions say God's plan includes our real choices and the means he uses, and he never forces the will, so our choices matter because God uses them.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that God ordained whatever comes to pass. Then it rules out the fatalist reading. God is not the author of sin, ',
          { quote: 'wcf-3.1-will' },
          '. The Confession adds that the liberty or contingency of second causes is not taken away, but established. Second causes are the real people and things that make events happen.',
        ],
        [
          'God plans the means as well as the end. The Confession says he appointed the elect to glory and also ordained everything that leads there ',
          { cite: 'wcf-3.6' },
          '. By the same providence he arranges each event to happen according to the kind of cause involved, whether necessarily, freely, or contingently ',
          { cite: 'wcf-5.2' },
          '.',
        ],
        [
          'On the will itself, the Confession says God gave it a natural liberty that is not forced ',
          { cite: 'wcf-9.1' },
          '. The Canons of Dort say the same about the grace that makes a sinner new. The grace of regeneration, which means new birth, ',
          { quote: 'dort-III/IV.16-blocks' },
          ', and it does not take away the will. It heals and bends it, sweetly and powerfully.',
        ],
        [
          'Scripture holds both together. Paul tells the Philippians to continue working out their salvation with fear and trembling ',
          { cite: 'bsb-philippians-2-12' },
          '. In the very next verse, shown below, he gives the reason: God is the one at work in them, to will and to act.',
        ],
      ],
      verse: 'bsb-philippians-2-13',
      discuss: 'A farmer plants seed and trusts God for the harvest. Why does planting still matter?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "No. God's plan includes our real choices and the means he uses." },
        {
          text: 'Yes. If God has planned everything, nothing you do changes anything.',
          kind: 'error',
          label: 'Fatalism',
          note: ['Fatalism leaves out the means and the will. God ordains the road as well as the end ', { cite: 'wcf-3.6' }, ', and the will he gave us is neither forced nor fixed by necessity ', { cite: 'wcf-9.1' }, '.'],
        },
        {
          text: 'No. God plans everything, so he makes people sin against their will.',
          kind: 'error',
          label: 'Author of sin',
          tag: 'error',
          name: 'Author of sin',
          cite: 'wcf-3.1-author',
          note: ['The Confession rules this out. God ordained whatever comes to pass, yet he is not the author of sin, and no violence is done to the will ', { cite: 'wcf-3.1' }, '.'],
        },
      ],
    },
  },
  {
    id: 'pool.pray-for-others',
    voice: 'plain',
    tone: 'wry',
    question: "If someone's salvation is already settled, why pray for them?",
    quip: "God already knows Aunt Carol's name. He still wants you to say it.",
    answer:
      "Because God tells us to pray for all sorts of people, and he works through our prayers. Paul prayed for the salvation of his own people. So praying for someone does not argue with God's plan; it is one of the ways we take part in it.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that prayer is part of the worship God asks of every person. It is made in the name of the Son, by the help of his Spirit, and according to his will ',
          { cite: 'wcf-21.3' },
          '.',
        ],
        [
          'The Confession then says who prayer is for. It is to be made ',
          { quote: 'wcf-21.4-all' },
          '. It names only two exceptions: the dead, and those who are known to have sinned the sin unto death.',
        ],
        [
          "Paul prayed for people in just this way. He told the Romans that his heart's desire and prayer to God for his own people, the Israelites, was for their salvation ",
          { cite: 'bsb-romans-10-1' },
          '. The verse is shown below.',
        ],
        [
          'The Heidelberg Catechism asks why prayer is necessary for Christians. It answers that prayer is ',
          { quote: 'hc-Q116-chief' },
          ', and that God gives his grace and Holy Spirit only to those who earnestly and constantly ask him for them and thank him for them.',
        ],
      ],
      verse: 'bsb-romans-10-1',
      discuss: 'Who is someone you could pray for this week? What would you ask God for them?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Because God tells us to pray for all sorts of people, and he works through our prayers.' },
        {
          text: 'It is pointless. If they are chosen they will be saved anyway, and if not, prayer cannot help.',
          kind: 'error',
          label: 'Why bother',
          note: ['The plan is no reason to stop praying. The Confession says prayer is required of all people ', { cite: 'wcf-21.3' }, ', and that it is to be made for all sorts of people who are living ', { cite: 'wcf-21.4' }, '.'],
        },
        {
          text: 'Because your prayers decide whether they are saved.',
          kind: 'error',
          label: 'Prayer as lever',
          note: ['The Confession says prayer is made according to God\'s will, so we ask and he decides ', { cite: 'wcf-21.3' }, '. Our prayers do not overrule his plan.'],
        },
      ],
    },
  },
  {
    id: 'pool.share-the-gospel',
    voice: 'plain',
    tone: 'wry',
    question: 'Should I share the gospel with someone who seems hopeless?',
    quip: 'Nobody asked you to check the guest list. You were asked to hand out the invitations.',
    answer:
      'Yes. The promise of the gospel and the call to repent and believe go to everyone, and God is the one who makes people willing to believe. So nobody is too hopeless to be told.',
    deeper: {
      body: [
        [
          'The Westminster Confession says that after the fall God made a second covenant, called the covenant of grace. In it he ',
          { quote: 'wcf-7.3-offered' },
          ', and he asks them to have faith in him so that they may be saved.',
        ],
        [
          'The Confession also says who makes the difference. God promises to give his Holy Spirit to all those who are ordained to life, to make them willing and able to believe ',
          { cite: 'wcf-7.3' },
          '. The offer goes to sinners, and the willingness is his gift.',
        ],
        [
          'The Canons of Dort say that the promise of the gospel is that everyone who believes in Christ crucified will have everlasting life. This promise, together with the command to repent and believe, ',
          { quote: 'dort-II.5-declared' },
          '. It goes to all persons without distinction, wherever God in his good pleasure sends the gospel.',
        ],
        [
          'Someone once asked Paul and Silas what he must do to be saved ',
          { cite: 'bsb-acts-16-30' },
          '. Their reply is shown below. It is a call to believe in the Lord Jesus, and it comes with a promise.',
        ],
      ],
      verse: 'bsb-acts-16-31',
      discuss: 'Who is someone you think would never listen? What is one kind way you could share good news with them anyway?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Yes. The good news is for everyone, and God is the one who makes people willing to believe.' },
        {
          text: 'No. If they seem hopeless, God has probably not chosen them.',
          kind: 'error',
          label: 'Write them off',
          note: ['The Canons say the promise and the call to repent and believe go to all persons without distinction ', { cite: 'dort-II.5' }, '. So no one is skipped for seeming unlikely.'],
        },
        {
          text: 'Yes, and it is up to you to talk them into believing.',
          kind: 'error',
          label: 'Up to you',
          note: ['The Confession says God promises to give his Holy Spirit to make his people willing and able to believe ', { cite: 'wcf-7.3' }, '. Telling the good news is our part, and making people willing is his.'],
        },
      ],
    },
  },
  {
    id: 'pool.know-chosen',
    voice: 'plain',
    tone: 'warm',
    question: "How can I tell whether I'm one of God's chosen?",
    quip: 'You do not need a secret message from heaven. God has already written the promises down.',
    answer:
      "You will not find out by searching for a secret message about God's plans. Look to Christ and the promises God has given in his Word, and notice the faith and the wish to do right that God grows in you. If this worry feels heavy, talk with someone you trust, such as a parent or a pastor.",
    deeper: {
      body: [
        [
          'The Canons of Dort say that true believers can and do gain assurance for themselves, in the measure of their faith. They come to be sure that they will always belong to the Church, that they experience forgiveness of sins, and that they will at last inherit eternal life ',
          { cite: 'dort-V.9' },
          '.',
        ],
        [
          'The Canons then say where this assurance does not come from. It is not produced by any special revelation that goes against, or stands apart from, the Word of God. Instead it ',
          { quote: 'dort-V.10-promises' },
          '. It also comes from the testimony of the Holy Spirit, who tells our spirits that we are children and heirs of God, and from a serious and holy desire to keep a good conscience and do good works.',
        ],
        [
          'The Westminster Confession says that the good works believers do in obedience to God are the ',
          { quote: 'wcf-16.2-fruits' },
          '. By them believers also strengthen their assurance. Fruit comes after faith. It does not earn it.',
        ],
        [
          'Peter urges Christians to strive to make their calling and election sure ',
          { cite: 'bsb-2-peter-1-10' },
          '. The verse is shown below. His advice to strive fits what the Canons say: assurance comes in measure, and it can grow.',
        ],
      ],
      verse: 'bsb-2-peter-1-10',
      discuss: 'Who is someone you trust that you could talk with when you feel unsure about something big?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "By trusting in Christ and God's promises, and by noticing the faith and good desires God grows in you." },
        {
          text: 'By waiting for a special sign or message from God.',
          kind: 'error',
          label: 'Secret message',
          note: ['The Canons say assurance does not come from a special revelation apart from the Word of God ', { cite: 'dort-V.10' }, '. It comes from trusting the promises he has given in his Word.'],
        },
        {
          text: 'By never having a single doubt.',
          kind: 'error',
          label: 'No doubts allowed',
          note: ["The Canons say assurance comes in the measure of a person's faith ", { cite: 'dort-V.9' }, '. A small faith can grow, so a hard day does not settle the question.'],
        },
      ],
    },
  },
  {
    id: 'pool.blame-me',
    voice: 'plain',
    tone: 'wry',
    question: 'If God ordained everything, how can he blame me?',
    quip: 'Blaming the decree makes a poor alibi. The Confession says the sinfulness of sin comes from the creature, never from God.',
    answer:
      "Because God's plan and my guilt are both real, and neither cancels the other. God ordains whatever happens, yet the sinfulness of sin comes only from the person who sins, never from God. So when I do wrong, I do it willingly, and the blame is mine.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that God ordains whatsoever comes to pass. In the same sentence it says this does not make him the author of sin, and that no violence is done to the will of the creatures ',
          { cite: 'wcf-3.1' },
          '.',
        ],
        [
          "On sin in particular, the Confession says God's providence reaches even to the first fall and all other sins. It says this is not by a bare permission, but with a wise and powerful bounding and ordering of them to his own holy ends ",
          { cite: 'wcf-5.4-providence' },
          '. Yet of every such sin it says that ',
          { quote: 'wcf-5.4-creature' },
          '.',
        ],
        [
          'The Confession tells the first sin as something our first parents did. They sinned in eating the forbidden fruit, after Satan seduced them. It adds that God was pleased to permit this, having purposed to order it to his own glory ',
          { cite: 'wcf-6.1' },
          '.',
        ],
        [
          'The Canons of Dort give the same answer about unbelief. The cause or guilt of unbelief, and of all other sins, is ',
          { quote: 'dort-I.5-guilt' },
          '. Faith in Jesus Christ and salvation through him are different. They are the free gift of God ',
          { cite: 'dort-I.5' },
          '.',
        ],
        [
          'Paul raises this very objection. Someone asks why God still finds fault, since no one can resist his will ',
          { cite: 'bsb-romans-9-19' },
          '. His reply is in the verse shown below. He does not offer a theory. He reminds the one asking who God is.',
        ],
      ],
      verse: 'bsb-romans-9-20',
      discuss: 'Think of a time you blamed someone else for something you did. What would it take to say, I did that, and I am sorry?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "Because God's plan and my guilt are both real. The sin comes from me, not from God." },
        {
          text: 'He cannot. If God ordained it, I had no part in it and am not at fault.',
          kind: 'error',
          label: 'Plan excuses me',
          note: ['The Confession says the sinfulness of sin comes only from the creature ', { cite: 'wcf-5.4-providence' }, '. The Canons say the guilt of sin is ', { quote: 'dort-I.5-guilt' }, '.'],
        },
        {
          text: 'Unfairly. God makes people sin and then holds it against them.',
          kind: 'error',
          label: 'God makes me sin',
          tag: 'error',
          name: 'Author of sin',
          cite: 'wcf-3.1-author',
          note: ['God makes no one sin. The Confession says no violence is done to the will of the creatures ', { cite: 'wcf-3.1' }, ', and James says God tempts no one ', { cite: 'bsb-james-1-13' }, '.'],
        },
      ],
    },
  },
  {
    id: 'pool.mirror-images',
    voice: 'plain',
    tone: 'wry',
    question: 'Are election and reprobation two mirror images?',
    quip: 'Symmetry looks tidy on a whiteboard. The Canons will not draw it that way: one is a gift, and the other is a judgment on sin.',
    answer:
      "No. God gives salvation as a free gift, but he does not cause anyone's unbelief. Those who are passed by are left in the sin they chose, and the guilt is theirs.",
    deeper: {
      body: [
        [
          "The Canons of Dort say that some people receive the gift of faith and others do not, and that this comes from God's eternal decree ",
          { cite: 'dort-I.6' },
          '. They do not describe the two sides in the same words. God graciously softens the hearts of the elect and inclines them to believe, while he ',
          { quote: 'dort-I.6-left' },
          '.',
        ],
        [
          'Unbelief has a different source. The Canons say its cause or guilt, like that of every other sin, is in man himself, while faith and salvation are the free gift of God ',
          { cite: 'dort-I.5' },
          '.',
        ],
        [
          'The Westminster Confession speaks of the rest of mankind with the same care. It says God was pleased, by his own unsearchable counsel, ',
          { quote: 'wcf-3.7-sin' },
          ', to the praise of his glorious justice. The ground it names is their sin.',
        ],
        [
          'The Canons add that those who are passed by are left in the common misery into which they have willfully plunged themselves, and are condemned for all their sins, not only for unbelief. They say this decree by no means makes God the author of sin ',
          { cite: 'dort-I.15' },
          '.',
        ],
        [
          'Paul uses two different pictures in Romans. In the verse before the one shown below, God bears with great patience the vessels of his wrath ',
          { cite: 'bsb-romans-9-22' },
          '. In the verse shown below, God makes known the riches of his glory to the vessels of his mercy, whom he prepared in advance for glory.',
        ],
      ],
      verse: 'bsb-romans-9-23',
      discuss: 'Think of a gift you did not earn and a mistake you did make. Why do those two feel so different?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "No. Salvation is God's free gift, and the guilt of unbelief belongs to the person, not to God." },
        {
          text: 'Yes. God makes some people believe and others disbelieve, in exactly the same way.',
          kind: 'error',
          label: 'Equal causes',
          note: [
            'The Canons do not draw it that way. They say the guilt of unbelief is in man himself ',
            { cite: 'dort-I.5' },
            '. God softens the hearts of the elect, but he leaves the rest in their own wickedness ',
            { cite: 'dort-I.6' },
            '.',
          ],
        },
        {
          text: 'Yes. God saves those who believe and leaves those who do not believe in their sin.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided to save those who believe through the grace of the Holy Ghost, and ',
            { quote: 'remon-1-leave' },
            ". Reformed churches say that faith itself is God's gift, so the two sides are not the same.",
          ],
        },
      ],
    },
  },
  {
    id: 'pool.foreseen-faith',
    voice: 'plain',
    tone: 'wry',
    question: 'Did God choose me because he knew I would believe?',
    quip: 'God did not pick his team after watching tryouts. The Confession says his choice was not based on faith or good deeds he saw coming.',
    answer:
      'No. The Reformed confessions say God chose his people out of free grace and love, not because he saw faith or good works coming. Faith is a fruit of his choice, not the reason for it.',
    deeper: {
      body: [
        [
          'The Westminster Confession first says that God knows whatever may come to pass under any supposed condition. Then it adds that God has not ',
          { quote: 'wcf-3.2-decreed' },
          '.',
        ],
        [
          'On election itself, the Confession says God chose those predestined to life in Christ out of his mere free grace and love. He did it not because he foresaw faith or good works, or anything else in the creature that could move him ',
          { cite: 'wcf-3.5' },
          '.',
        ],
        [
          'The Canons of Dort name the idea they reject. Election does not consist in God foreseeing the qualities of human actions and choosing some of them as a condition of salvation ',
          { cite: 'dort-I.10' },
          '. They say election was not founded on foreseen faith. Instead, ',
          { quote: 'dort-I.9-chosen' },
          '. Election is the fountain of every saving good, and faith and holiness come from it as its fruits ',
          { cite: 'dort-I.9' },
          '.',
        ],
        [
          "The Confession ties this to the call. The effectual call is of God's free and special grace alone, and not from anything at all foreseen in man ",
          { cite: 'wcf-10.2' },
          '.',
        ],
        [
          'Paul writes that God chose us in Christ before the foundation of the world, to be holy and blameless. The verse is shown below. The Canons read it to mean that we were chosen to be holy, and not because we already were ',
          { cite: 'dort-I.9' },
          '.',
        ],
      ],
      verse: 'bsb-ephesians-1-4-verse',
      discuss: 'Think of a gift you got before you did anything to deserve it. How did that change the way you said thank you?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. God chooses out of free grace, and faith is a fruit of his choice, not the reason for it.' },
        {
          text: 'Yes. God decided to save the people who would believe in his Son, through his grace.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided to save, in Christ, ',
            { quote: 'remon-1-believe' },
            ". Reformed churches say that God's choice comes first, and that faith follows from it.",
          ],
        },
        {
          text: 'Yes. He looked ahead, saw who would be good enough, and chose them for it.',
          kind: 'error',
          label: 'Earned it',
          note: [
            'Nobody earns the choice. The Confession says God chose out of mere free grace and love, and not for any good works he saw ',
            { cite: 'wcf-3.5' },
            '. The Canons say the same of holiness and every other good quality ',
            { cite: 'dort-I.9' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.died-for-whom',
    voice: 'plain',
    tone: 'wry',
    question: 'Did Jesus die for everyone or only for the elect?',
    quip: "'Limited' is the TULIP word that needs the most explaining. The short version: the cross is enough for the whole world.",
    answer:
      "Both are true in different ways. His death is of infinite worth, enough to cover the sins of the whole world, and the promise of the gospel is for everyone who believes. But the confessions say God's purpose was that Christ's death save his chosen people, and for them it works without fail.",
    deeper: {
      body: [
        [
          'The Canons of Dort say that the death of the Son of God is the only and most perfect sacrifice for sin. It is of infinite worth and value, ',
          { quote: 'dort-II.3-sufficient' },
          '.',
        ],
        [
          'The Canons also say that the promise of the gospel is that everyone who believes in Christ crucified will have everlasting life. That promise, with the command to repent and believe, is to be declared to all persons without distinction ',
          { cite: 'dort-II.5' },
          '.',
        ],
        [
          'Then the Canons say what God purposed. The saving power of his Son\'s death was to reach the elect and bring them to salvation. They say that by his blood Christ was to redeem effectually, out of every people, tribe, nation and language, ',
          { quote: 'dort-II.8-only' },
          '.',
        ],
        [
          'The Westminster Confession says that Christ purchased reconciliation and an everlasting inheritance for all those whom the Father has given him ',
          { cite: 'wcf-8.5' },
          '. It adds that to all those for whom Christ purchased redemption, he certainly and effectually applies it ',
          { cite: 'wcf-8.8' },
          '.',
        ],
        [
          "The verse shown below is among the best known in the Bible. It says that everyone who believes in him will have eternal life. The Canons agree with that promise, and they add that Christ's death also purchased faith for the people God gave him ",
          { cite: 'dort-II.8' },
          '.',
        ],
      ],
      verse: 'bsb-john-3-16',
      discuss: 'The offer of the gospel goes to everyone without distinction. Who is someone you would like to hear it, and how could you tell them?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Both. His death is enough for the whole world, and it saves everyone God gave to him.' },
        {
          text: 'He died to win forgiveness for every person. Each one gets it only by believing.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that Jesus Christ ',
            { quote: 'remon-2-all' },
            ', and that no one actually enjoys this forgiveness except the believer ',
            { cite: 'remon-2' },
            '. Reformed churches agree the gospel is for everyone. They differ on what his death was meant to do.',
          ],
        },
        {
          text: 'Only for the chosen, so the good news is not meant for everyone.',
          kind: 'error',
          label: 'Gospel not for all',
          note: [
            'The Canons say the promise of the gospel is to be declared to all persons without distinction ',
            { cite: 'dort-II.5' },
            '. They also call his death ',
            { quote: 'dort-II.3-sufficient' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.irresistible-grace',
    voice: 'plain',
    tone: 'wry',
    question: 'If grace is irresistible, does God drag people in against their will?',
    quip: 'Irresistible sounds like a kidnapping. The Confession describes a change of heart instead, and then the person walks in gladly.',
    answer:
      'No. God changes the heart, so a person who once said no now comes freely, because God has made them willing. His grace works so surely that it does not fail, yet no one is dragged.',
    deeper: {
      body: [
        [
          'The Westminster Confession says God calls all those he has predestined to life, by his Word and Spirit, out of sin and death. He takes away their heart of stone and gives them a heart of flesh, and he renews their wills. It adds that ',
          { quote: 'wcf-10.1-willing' },
          '.',
        ],
        [
          'The Canons of Dort call this new birth a supernatural work, ',
          { quote: 'dort-III/IV.12-delightful' },
          '. They say it is not done merely by outside preaching or moral persuasion, and that all in whose hearts God works in this way do believe. The will thus renewed becomes itself active, so the person is rightly said to believe and repent ',
          { cite: 'dort-III/IV.12' },
          '.',
        ],
        [
          'The Canons say the same in another place. The grace of regeneration does not treat people like blocks of wood, and it does not take away the will or do violence to it. It heals the will and bends it, sweetly and powerfully ',
          { cite: 'dort-III/IV.16' },
          '.',
        ],
        [
          'So the word irresistible does not mean the will is skipped. It means that when God works in this way, his grace does not fail. The verse shown below pictures God\'s people as willing on his day of battle. The Confession and the Canons say where that willingness comes from.',
        ],
      ],
      verse: 'bsb-psalm-110-3',
      discuss: 'Think of a time you changed your mind without anyone forcing you. What changed in you first?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. God changes the heart, so people come freely because he has made them willing.' },
        {
          text: 'Grace is not irresistible. People can resist the Holy Spirit, and many do.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that every good deed must be credited to the grace of God in Christ ',
            { cite: 'remon-4' },
            ', but that in the way it works, ',
            { quote: 'remon-4-resist' },
            ", since it is written of many that they have resisted the Holy Ghost. Reformed churches say that God's call changes the will, so it does not fail.",
          ],
        },
        {
          text: 'Yes. God overpowers the will of each person, whether they want it or not.',
          kind: 'error',
          label: 'Dragged in',
          note: [
            'Nobody comes unwillingly. The Confession says of those God calls that ',
            { quote: 'wcf-10.1-willing' },
            '. The Canons say this grace does not take away the will ',
            { cite: 'dort-III/IV.16' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.total-depravity',
    voice: 'plain',
    tone: 'wry',
    question: "Does 'total depravity' mean everyone is as bad as possible?",
    quip: 'Your kind neighbor is not a secret monster. Total depravity says sin touches every part of us, not that anyone is as bad as possible.',
    answer:
      'No. It means sin has touched every part of a person, so no one can turn to God or please him by their own strength. Some light of nature remains, so people still do things that are good for others.',
    deeper: {
      body: [
        [
          'The word total is about how far sin reaches, not about how bad each person is. The Westminster Confession describes the damage in strong words. From our original corruption, it says, we are ',
          { quote: 'wcf-6.4-corruption' },
          ', and from it come all our actual sins.',
        ],
        [
          'The Confession says what this means for the will. A natural person, being averse to spiritual good and dead in sin, cannot convert himself or prepare himself for conversion by his own strength ',
          { cite: 'wcf-9.3' },
          '.',
        ],
        [
          'The Canons of Dort say that something remains. Since the fall, a person still has ',
          { quote: 'dort-III/IV.4-light' },
          ', by which he keeps some knowledge of God and of natural things, knows the difference between good and evil, and shows some regard for virtue and for good order in society. But the Canons say this light cannot bring anyone to a saving knowledge of God or to true conversion. A person cannot even use it aright in things natural and civil, and he pollutes it in many ways, so that he is without excuse before God ',
          { cite: 'dort-III/IV.4' },
          '.',
        ],
        [
          'The Confession says the same about deeds. The works of people who do not believe may be things God commands, and may be of good use to themselves and to others. But they do not come from a heart made pure by faith, and they are not done in the right way or for the right end, which is the glory of God. So the Confession calls them sinful, and says they cannot please God or make a person fit to receive grace from him. It adds that leaving such works undone is more sinful still ',
          { cite: 'wcf-16.7' },
          '.',
        ],
        [
          "Paul speaks of a conscience at work in people who do not have the law. In the verse shown below, they show that the work of the law is written on their hearts. Yet the same letter says that no one will be justified in God's sight by works of the law ",
          { cite: 'bsb-romans-3-20' },
          '.',
        ],
      ],
      verse: 'bsb-romans-2-15',
      discuss: 'Think of the kindest person you know. Is there still something they need help with?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. Sin reaches every part of a person, yet some light of nature remains, so people still do things that help others.' },
        {
          text: 'Yes. Everyone is as wicked as they could possibly be, with no good left in anyone.',
          kind: 'error',
          label: 'As bad as possible',
          note: [
            'The Canons say that since the fall there remain in man ',
            { quote: 'dort-III/IV.4-light' },
            ', with some regard for virtue and good order in society ',
            { cite: 'dort-III/IV.4' },
            '. The Confession says the deeds of people who do not believe may be of good use to themselves and others ',
            { cite: 'wcf-16.7' },
            '.',
          ],
        },
        {
          text: 'No. People are basically good, and a little effort is all they need to turn to God.',
          kind: 'error',
          label: 'Basically good',
          tag: 'heresy',
          name: 'Pelagianism',
          cite: 'dort-III/IV.10-pelagius',
          note: [
            'Total does not mean as bad as possible, but it does mean no part of us is left untouched. The Confession says a natural person is ',
            { quote: 'wcf-9.3-convert' },
            ', and Paul says no one will be justified by works of the law ',
            { cite: 'bsb-romans-3-20' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.individual-or-church',
    voice: 'plain',
    tone: 'wry',
    question: 'Is election about individuals or about the church as a group?',
    quip: 'Election is not a list of loners. The Canons speak of a certain number of persons, and the Confession gathers them all into one church.',
    answer:
      'It is about individuals who become one church. God chose a certain number of persons in Christ, and he gathers them into one under Christ as their head. So election is personal, and it is never private.',
    deeper: {
      body: [
        [
          'The Canons of Dort say that God, out of mere grace, chose from the whole human race, which had fallen into sin through its own fault, ',
          { quote: 'dort-I.7-persons' },
          '. They add that God appointed Christ from eternity as the Mediator and head of the elect, and as the foundation of salvation ',
          { cite: 'dort-I.7' },
          '.',
        ],
        [
          'The Westminster Confession speaks the same way. It says that the angels and men who are predestined are ',
          { quote: 'wcf-3.4-designed' },
          ', and that their number is so certain and definite that it cannot be increased or diminished ',
          { cite: 'wcf-3.4' },
          '.',
        ],
        [
          'The Confession then speaks of the church. The universal church, which is invisible, consists of the whole number of the elect, who have been, are, or shall be gathered into one under Christ, the head of it. It is his spouse and his body ',
          { cite: 'wcf-25.1' },
          '. The persons chosen are not left apart from one another.',
        ],
        [
          "Some readers prefer to speak of election mainly as God's choice of a people in Christ, with each person sharing in it by being joined to him. Paul writes in the plural when he says that God chose us in Christ before the foundation of the world ",
          { cite: 'bsb-ephesians-1-4' },
          '. The Confession and the Canons keep both sides: they speak of particular persons, and they say those persons are gathered into one body.',
        ],
        [
          'The Canons end their account of election with the verse shown below ',
          { cite: 'dort-I.7' },
          '. It follows those whom God predestined through every step to glory: called, justified, glorified. A group is named, and every one in it arrives.',
        ],
      ],
      verse: 'bsb-romans-8-30',
      discuss: 'Think of a family or team you belong to. How are you your own person and part of the group at the same time?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Particular people. God chose a certain number of persons in Christ, and together they make up his church.' },
        {
          text: 'A group. God chose those who believe in Christ and keep believing, and each person joins them by faith.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided, before the foundation of the world, to save in Christ ',
            { quote: 'remon-1-persevere' },
            '. Reformed churches say that God chose particular persons, and that the church is the whole number of them.',
          ],
        },
        {
          text: 'Individuals only. Each chosen person stands alone, and the church has nothing to do with it.',
          kind: 'error',
          label: 'Chosen alone',
          note: [
            'No one is chosen to stand alone. The Confession says the universal church ',
            { quote: 'wcf-25.1-gathered' },
            ', and the Canons call Christ the head of the elect ',
            { cite: 'dort-I.7' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.why-the-cross',
    voice: 'plain',
    tone: 'wry',
    question: 'If God chose us, why did Jesus need to die?',
    quip: 'A plan with no road goes nowhere. The Confession says God chose his people for glory and chose the way there too: the cross.',
    answer:
      "Because the cross is part of the plan, not a rival to it. God chose his people for glory and also planned the way there: Christ redeems them by his death. In it he fully satisfied God's justice, so those he chose are forgiven and brought home.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that as God appointed the elect to glory, he also foreordained all the means to it ',
          { cite: 'wcf-3.6' },
          '. Christ is among those means. Those who are elected, ',
          { quote: 'wcf-3.6-redeemed' },
          '. They are then called to faith by his Spirit, and are justified, adopted, sanctified, and kept by his power through faith unto salvation.',
        ],
        [
          'The Confession says what the cross did. By his perfect obedience and the sacrifice of himself, Christ fully satisfied the justice of his Father. He purchased not only reconciliation but an everlasting inheritance in the kingdom of heaven, for all those whom the Father has given him ',
          { cite: 'wcf-8.5' },
          '.',
        ],
        [
          'It adds that Christ certainly and effectually applies this redemption to all those for whom he purchased it. He makes intercession for them, and persuades them by his Spirit to believe and obey ',
          { cite: 'wcf-8.8' },
          '.',
        ],
        [
          'The Canons of Dort say it was the will of God the Father that the saving power of his Son\'s death should reach the elect, and that Christ should give them ',
          { quote: 'dort-II.8-purchased' },
          '. Even faith, on this view, is a gift that the cross bought ',
          { cite: 'dort-II.8' },
          '.',
        ],
        [
          'The Heidelberg Catechism puts the same truth in the first person. It says my only comfort is that I belong to my faithful Saviour, who with his precious blood has fully satisfied for all my sins ',
          { cite: 'hc-Q1-satisfied' },
          '. Paul wrote the verse shown below in the same passage in which he says that God chose us in Christ ',
          { cite: 'bsb-ephesians-1-4' },
          '. There he says we have redemption through his blood, so in this letter choosing and redeeming belong together.',
        ],
      ],
      verse: 'bsb-ephesians-1-7',
      discuss: 'Think of a gift someone gave you that cost them a lot. How did knowing the cost change the way you said thank you?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "Because the cross is part of God's plan. He chose his people for glory and chose Christ's death as the way there." },
        {
          text: 'It was not needed. God chose us, so forgiveness was already settled without the cross.',
          kind: 'error',
          label: 'Cross not needed',
          note: [
            'God chose the way as well as the goal. The Confession says those who are elected, ',
            { quote: 'wcf-3.6-redeemed' },
            ', and that Christ fully satisfied the justice of his Father ',
            { cite: 'wcf-8.5' },
            '.',
          ],
        },
        {
          text: "The cross changed God's mind. Jesus died to win over a God who did not want to save us.",
          kind: 'error',
          label: 'Cross wins God over',
          note: [
            "The cross did not change God's mind. The Canons call it the ",
            { quote: 'dort-II.8-gracious' },
            ', that the death of his Son should bring the elect to salvation ',
            { cite: 'dort-II.8' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.limited-seats',
    voice: 'plain',
    tone: 'wry',
    question: 'Are there only so many seats in heaven?',
    quip: 'Heaven has no sold-out sign. The number is certain, as the Confession says, yet Jesus says he will never drive away anyone who comes.',
    answer:
      'No. The Confession says the number of those God chose is so certain and definite that it cannot grow or shrink. But that is not a limit that locks anyone out, because Jesus says he will never drive away the one who comes to him.',
    deeper: {
      body: [
        [
          'The Westminster Confession speaks of a number when it speaks of those God chose. It says their number is ',
          { quote: 'wcf-3.4-number' },
          '.',
        ],
        [
          'The Canons of Dort give the reason. God is most wise, unchangeable, omniscient, and omnipotent, so the election made by him cannot be interrupted or changed, recalled or annulled ',
          { cite: 'dort-I.11' },
          '. They add that ',
          { quote: 'dort-I.11-cast' },
          '.',
        ],
        [
          'The word number can sound like a quota, as if heaven were a theater with a fixed count of seats, and the first people in get them. Neither text says that. They speak of a purpose of God that does not change, and not of a ceiling that turns people away.',
        ],
        [
          'Jesus speaks of the people the Father gives him. They will all come to him, and the one who comes to him he will never drive away ',
          { cite: 'bsb-john-6-37' },
          '. The number is God\'s, and the welcome is real.',
        ],
        [
          'The verse shown below comes from the parable of the great banquet. A servant tells his master that what he ordered has been done, and that there is still room. In the next verse the master sends the servant out again, to bring more guests in so that his house will be full ',
          { cite: 'bsb-luke-14-23' },
          '. The picture is of a host who wants a full house.',
        ],
      ],
      verse: 'bsb-luke-14-22',
      discuss: 'Think of a party where the host was glad you came. What made you feel welcome?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "No. God's number is certain, but it is not a limit that shuts anyone out, because Jesus never drives away anyone who comes." },
        {
          text: 'Yes. Heaven fills up first come, first served, and latecomers are turned away.',
          kind: 'error',
          label: 'First come, first served',
          note: [
            'Nothing in the texts says seats go to whoever arrives first. The Confession says the number is ',
            { quote: 'wcf-3.4-number' },
            ', and Jesus says he will never drive away the one who comes ',
            { cite: 'bsb-john-6-37' },
            '.',
          ],
        },
        {
          text: 'No. God has no one in particular in mind, so the number is left open and can change.',
          kind: 'error',
          label: 'Number left open',
          note: [
            'The Confession says those God chose are ',
            { quote: 'wcf-3.4-designed' },
            '. The Canons say the election made by him ',
            { quote: 'dort-I.11-annulled' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.hyper-calvinism',
    voice: 'plain',
    tone: 'wry',
    question: 'What is hyper-Calvinism, and is it the same thing?',
    quip: 'Calvinism did not need an extra shot of anything. The Confession says the gospel is freely offered to sinners, and the hyper version leaves that out.',
    answer:
      'No. Hyper-Calvinism is a name for views that go beyond the confessions and deny that the gospel is freely offered to everyone. The Reformed confessions say the offer and the call to repent and believe go to all people.',
    deeper: {
      body: [
        [
          'The name hyper-Calvinism is used for views that go further than the Reformed confessions. Some of them hold that the gospel should not be offered to everyone, or that only people who show signs of being chosen are called to believe. The confessions teach neither.',
        ],
        [
          'The Westminster Confession says that in the covenant of grace God ',
          { quote: 'wcf-7.3-offered' },
          '. The offer is not a prize for people who already look chosen. It is made to sinners, and it comes with a call to have faith.',
        ],
        [
          'The Canons of Dort say that the promise of the gospel, together with the command to repent and believe, is to be published to all nations and to all persons without distinction, wherever God sends the gospel ',
          { cite: 'dort-II.5' },
          '. A teaching that held the offer back from some people would go against this.',
        ],
        [
          'The Canons also say that the call is sincere. Everyone the gospel calls is ',
          { quote: 'dort-III/IV.8-called' },
          '. God has truly and earnestly said in his Word that all who are called should accept the invitation, and he promises eternal life and rest to everyone who comes and believes.',
        ],
        [
          'When people refuse, the Canons put the fault in the right place. It is not the fault of the gospel, of Christ, or of God who calls. It lies with the people who reject the Word ',
          { cite: 'dort-III/IV.9' },
          '.',
        ],
        [
          'Isaiah records an open invitation. God calls everyone who is thirsty to come to the waters, whether or not they have money to pay ',
          { cite: 'bsb-isaiah-55-1' },
          '. The verse is shown below.',
        ],
      ],
      verse: 'bsb-isaiah-55-1',
      discuss: 'Think of an invitation you almost did not send because you thought the answer would be no. What happened when you sent it?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. Hyper-Calvinism says the gospel is not offered freely to everyone. The Reformed confessions say it must be.' },
        {
          text: 'Yes. It is just another name for Calvinism, so the gospel is not really meant for everyone.',
          kind: 'error',
          label: 'Same thing',
          note: [
            'Reformed churches have not taught that. The Canons say that the promise of the gospel, with the command to repent and believe, ',
            { quote: 'dort-II.5-declared' },
            '.',
          ],
        },
        {
          text: 'No. It is Calvinism held more strictly, with a stronger doctrine of election.',
          kind: 'error',
          label: 'Stricter Calvinism',
          note: [
            'The mark of hyper-Calvinism is not a stronger doctrine of election. It is the offer. The Canons say that all who are called by the gospel are ',
            { quote: 'dort-III/IV.8-called' },
            ', so the call is sincere.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.sin-freely',
    voice: 'plain',
    tone: 'wry',
    question: "If I'm elect, can I just sin freely?",
    quip: 'The Heidelberg Catechism saw this loophole coming in 1563. Its answer to the same worry begins with No.',
    answer:
      'No. Election is a gift, not a license, and the grace that saves us also changes us. Believers still stumble, but faith in Christ bears fruit, and those who know how kind God is want to please him.',
    deeper: {
      body: [
        [
          'The Heidelberg Catechism asks a close question about the teaching of free grace: does it not make people careless and profane? It answers No, because it is impossible that those who are joined to Christ by true faith should fail to bring forth fruits of righteousness ',
          { cite: 'hc-Q64' },
          '.',
        ],
        [
          'The Canons of Dort answer for election itself. They say that thinking about election is ',
          { quote: 'dort-I.13-remiss' },
          ', and just as far from lulling people into careless ease. In the just judgment of God, they say, careless living is the usual result of rash presumption, or of idle trifling with the grace of election, in people who refuse to walk in the ways of the elect.',
        ],
        [
          'Believers are not made perfect. The Confession says they can fall into grievous sins through temptation and the corruption that remains in them, and stay in those sins for a time. When they do, they displease God, grieve his Holy Spirit, lose some of their comforts, and hurt others ',
          { cite: 'wcf-17.3' },
          '. A believer who sins does not get away with it. The cost is real.',
        ],
        [
          'The Canons say the same about believers who have been brought back from a fall. Renewed confidence does not ',
          { quote: 'dort-V.13-licentious' },
          '. It makes them much more careful to keep to the ways of the Lord, because they would not want to lose the sight of his kind face, which the godly value more than life.',
        ],
        [
          'Paul raises the same worry in his letter to the Romans. He asks whether we should keep on sinning so that grace may increase ',
          { cite: 'bsb-romans-6-1' },
          '. His answer is the verse shown below: a firm no, and then a question about how people who have died to sin can go on living in it.',
        ],
      ],
      verse: 'bsb-romans-6-2',
      discuss: 'Think of a gift you were given that you would never want to misuse. What makes you careful with it?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. Election is a gift, not a license, and the grace that saves us also changes us.' },
        {
          text: 'Yes. If I am chosen, nothing I do can matter, so I can live however I like.',
          kind: 'error',
          label: 'Free pass',
          tag: 'error',
          name: 'Antinomianism',
          nameIn: 'Antinomian',
          cite: 'sh-antinomianism-grace',
          note: [
            'A chosen person is not set free to ignore God. The Canons say that thinking about election is ',
            { quote: 'dort-I.13-remiss' },
            '. The Catechism adds that those joined to Christ by true faith cannot fail to bring forth fruits of righteousness ',
            { cite: 'hc-Q64' },
            '.',
          ],
        },
        {
          text: 'No. A chosen person never sins again, so the question does not come up.',
          kind: 'error',
          label: 'Never sin again',
          note: [
            'Believers still sin. The Confession says they can fall into grievous sins through temptation and the corruption that remains in them, and stay in those sins for a time ',
            { cite: 'wcf-17.3' },
            '. Grace does not make them sinless, but it does not leave them as they were.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.who-else-is-elect',
    voice: 'plain',
    tone: 'wry',
    question: 'Can I tell who else is elect?',
    quip: 'No clipboard came with the doctrine. If you catch yourself sorting the pews into elect and not elect, put the pencil down.',
    answer:
      "No. We look to Christ and his promises for our own assurance, but we cannot see into another person's heart. The confessions tell us not to pry into God's judgments on others, so sorting people is a job nobody gave us.",
    deeper: {
      body: [
        [
          "The Canons of Dort say that people who have received God's grace owe him humble and grateful hearts. They are to adore him, ",
          { quote: 'dort-III/IV.7-pry' },
          '. So the right response to grace is thanks, not a list of who is in and who is out.',
        ],
        [
          "The Westminster Confession speaks of assurance about oneself. It says that people who attend to God's will in his Word, and obey it, may, ",
          { quote: 'wcf-3.8-assured' },
          ". An effectual vocation is God's calling a person to faith. The road to certainty runs through a person's own calling, and the Confession says nothing about reading anyone else's standing.",
        ],
        [
          'In the verse shown below, Jesus says that not everyone who calls him Lord will enter the kingdom of heaven, but only the one who does the will of his Father ',
          { cite: 'bsb-matthew-7-21' },
          '. People cannot read that from the outside. It is a good reason to leave the verdict to God.',
        ],
        [
          "Paul says something close to this about fellow Christians. He asks who we are to judge someone else's servant, and says that the servant stands or falls before his own master. He adds that the Lord is able to make him stand ",
          { cite: 'bsb-romans-14-4' },
          '.',
        ],
        [
          'None of this should make anyone anxious about their own faith. The confessions send believers to the promises of God and to the calling they have received. About other people they ask for humility, and they leave the verdict with God.',
        ],
      ],
      verse: 'bsb-matthew-7-21',
      discuss: 'Think of a time someone made a guess about you before they knew you. What would you want them to ask first?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "No. We look to Christ for our own assurance, and we leave God's judgments on other people to God." },
        {
          text: 'Yes. If someone looks religious and acts kindly, we can be sure they are chosen.',
          kind: 'error',
          label: 'Judging by looks',
          note: [
            'Outward signs do not settle it. Jesus says that not everyone who calls him Lord will enter the kingdom of heaven ',
            { cite: 'bsb-matthew-7-21' },
            ", and the Canons ask us not to pry into God's judgments on others ",
            { cite: 'dort-III/IV.7' },
            '.',
          ],
        },
        {
          text: 'No. And if we cannot tell about others, nobody can be sure about themselves either.',
          kind: 'error',
          label: 'Nobody can be sure',
          note: [
            "We cannot read other people, but we can know our own standing. The Confession says that people who obey God's Word may be sure of their own election, from the certainty of their calling ",
            { cite: 'wcf-3.8' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.arrogant-calvinists',
    voice: 'plain',
    tone: 'wry',
    question: "Doesn't believing this make Calvinists arrogant?",
    quip: 'A Calvinist who brags has misread the doctrine. It says we were chosen for nothing we did, so there is nothing left to brag about.',
    answer:
      'It should do the opposite. If God chose us out of mercy, and not because we were better, there is nothing to boast about. The confessions say this teaching is meant to make believers humble and thankful, though Calvinists have not always lived up to it.',
    deeper: {
      body: [
        [
          'The Canons of Dort say that the sense and certainty of election give the children of God ',
          { quote: 'dort-I.13-humiliation' },
          ', and for loving him in return, because he loved them first. The doctrine is meant to humble the people who hold it.',
        ],
        [
          'The Canons say what election is built on. The chosen are by nature neither better nor more deserving than others, but share with them in one common misery ',
          { cite: 'dort-I.7' },
          '. Nothing in a believer earned the choice, so boasting has nothing to stand on.',
        ],
        [
          'The Westminster Confession says that this teaching, handled with care, gives believers matter for ',
          { quote: 'wcf-3.8-humility' },
          '. Humility is not an extra. It is one of the things the doctrine is meant to produce.',
        ],
        [
          "The Canons also take up pride by name. They say that a believer's certainty that God will keep him is far from making him proud. It is the real source of humility, reverence, true piety, patience in trouble, and prayer ",
          { cite: 'dort-V.12' },
          '.',
        ],
        [
          'Paul asks the Corinthians who makes them so superior, and what they have that they did not receive ',
          { cite: 'bsb-1-corinthians-4-7' },
          '. The verse is shown below. If everything is a gift, boasting makes no sense.',
        ],
      ],
      verse: 'bsb-1-corinthians-4-7',
      discuss: 'Think of something you are good at. Who helped you get there, and what did they give you?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'It should not. God chose us out of mercy, not because we were better, so there is nothing to boast about.' },
        {
          text: 'Yes. God chose the better people, so the chosen have good reason to feel proud.',
          kind: 'error',
          label: 'Chosen for merit',
          note: [
            'God did not choose people for being better. The Canons say the chosen are, by nature, ',
            { quote: 'dort-I.7-deserving' },
            ', but are involved with them in one common misery.',
          ],
        },
        {
          text: 'No. A Calvinist cannot be arrogant, because the doctrine rules out pride.',
          kind: 'error',
          label: 'Immune to pride',
          note: [
            'The teaching calls for humility, but it does not make anyone proof against pride. The Confession says the doctrine is to be ',
            { quote: 'wcf-3.8-care' },
            ', which shows that it can be mishandled.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.depressing',
    voice: 'plain',
    tone: 'wry',
    question: "Isn't all this depressing? Where is the comfort?",
    quip: 'Calvinists are known for a solemn face, but the Heidelberg Catechism does not open with a warning. It opens with comfort.',
    answer:
      "It can feel heavy, but it is taught for comfort. God's people belong to Christ, and nothing can separate them from his love. If it weighs on you, talk it over with a parent or a pastor.",
    deeper: {
      body: [
        [
          'The Heidelberg Catechism does not open with a rule or a warning. It opens by asking for ',
          { quote: 'hc-Q1-comfort' },
          ". Its answer is that I belong, body and soul, to my faithful Saviour, who has paid for all my sins, and who so keeps me that not a hair can fall from my head without my Father's will. It adds that all things must work together for my salvation.",
        ],
        [
          'The Canons of Dort admit that some people twist the teaching of election and reprobation to their own harm. Yet they say that for devout believers it ',
          { quote: 'dort-I.6-consolation' },
          '.',
        ],
        [
          'The Westminster Confession lists comfort among the purposes of the doctrine. It says that, handled with care, the doctrine gives abundant consolation to all who sincerely obey the gospel ',
          { cite: 'wcf-3.8' },
          '.',
        ],
        [
          'Paul ends that chapter of Romans with a promise. Nothing in all creation, including death, life, angels, powers, height and depth, will be able to separate believers from the love of God in Christ Jesus our Lord ',
          { cite: 'bsb-romans-8-39' },
          '. The first part of that sentence is the verse shown below.',
        ],
      ],
      verse: 'bsb-romans-8-38',
      discuss: 'Think of a time someone reassured you when you were worried. What did they say that helped?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "It can feel heavy, but it is taught for comfort. God's people belong to Christ, and nothing can separate them from his love." },
        {
          text: 'Yes. It is a hard teaching, so the only comfort is to avoid thinking about it.',
          kind: 'error',
          label: 'Just avoid it',
          note: [
            'The confessions do not tell anyone to look away. The Canons say that for devout believers it ',
            { quote: 'dort-I.6-consolation' },
            '.',
          ],
        },
        {
          text: 'No. The comfort is that God loves those who work hard enough to earn it.',
          kind: 'error',
          label: 'Earned comfort',
          note: [
            'The comfort does not rest on our effort. The Catechism says I am not my own, but belong to ',
            { quote: 'hc-Q1' },
            ', who has paid for all my sins.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.which-card-i-draw',
    voice: 'plain',
    tone: 'wry',
    question: 'Does God decide which card I draw?',
    quip: 'Calvinists believe God governs every draw. They still groan when the card sends them to the Slough.',
    answer:
      "Yes, in the sense that nothing happens outside God's rule. The Confession says he governs all things, even the least, and Proverbs says the lot is cast but every decision is from the Lord. He does it through ordinary causes, so a shuffled deck is still a shuffled deck.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that God does ',
          { quote: 'wcf-5.1-govern' },
          '. Nothing is too small for his rule, and a card drawn from a deck is among the smallest of things.',
        ],
        [
          'God does not rule the draw by making the shuffle fake. The Confession says that by the same providence he orders each event to fall out according to the nature of its causes, whether necessarily, freely, or contingently ',
          { cite: 'wcf-5.2' },
          '. A shuffled deck falls out by shuffling. Nobody at the table can predict it, and God still governs the result.',
        ],
        [
          'The Heidelberg Catechism says the same about everything from rain and drought to riches and poverty. All things, it says, ',
          { quote: 'hc-Q27-chance' },
          '. A card from a deck is one of those things.',
        ],
        [
          'Proverbs says it about the lot, an old way of settling a matter, like drawing straws. The lot is cast into the lap, but its every decision is from the Lord ',
          { cite: 'bsb-proverbs-16-33' },
          '. The verse is shown below.',
        ],
        [
          'None of this makes a card a message to the player, and a bad draw is not a verdict on anyone. The Confession says only that his rule reaches even the least thing, and the draw is one of them ',
          { cite: 'wcf-5.1' },
          '.',
        ],
      ],
      verse: 'bsb-proverbs-16-33',
      discuss: 'Think of one small thing that went well for you this week. Who could you thank for it?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Yes. God governs all things, even a draw, and he works through ordinary causes like a shuffle.' },
        {
          text: 'No. A shuffled deck is pure chance, and God has no part in it.',
          kind: 'error',
          label: 'Pure chance',
          note: [
            'The Catechism says that all things, from rain and drought to riches and poverty, ',
            { quote: 'hc-Q27-chance' },
            '. The Confession says his rule reaches even the least thing ',
            { cite: 'wcf-5.1' },
            '.',
          ],
        },
        {
          text: 'Yes. God sets each card by hand, so the shuffle is only for show.',
          kind: 'error',
          label: 'Rigged shuffle',
          note: [
            'The Confession says God orders events to fall out according to the nature of their causes ',
            { cite: 'wcf-5.2' },
            '. The shuffle is a real cause, and his rule works through it.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.why-make-plans',
    voice: 'plain',
    tone: 'wry',
    question: 'If God has planned my life, why make plans?',
    quip: 'God has planned your week, and the plan includes you checking the bus schedule.',
    answer:
      "Because God's plan includes the means he uses to carry it out, and making plans is one of them. Proverbs says a person plans his course, but the Lord determines his steps. So we plan with care and hold the plans loosely, trusting him with the result.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that God ordained whatever comes to pass ',
          { quote: 'wcf-3.1-counsel' },
          '. That plan is not a script that skips the people in it.',
        ],
        [
          'A person who makes a plan is a real cause in the world. The Confession lists free causes among the ways God orders events to fall out ',
          { cite: 'wcf-5.2' },
          ". So a human plan is not a rival to God's plan. It is one of the means by which his plan is carried out.",
        ],
        [
          'Proverbs puts both halves in one verse. A person plans his course, but the Lord determines his steps ',
          { cite: 'bsb-proverbs-16-9' },
          '. The verse is shown below. It does not tell anyone to stop planning.',
        ],
        [
          'James writes to people who say they will go to a city, spend a year there and make a profit ',
          { cite: 'bsb-james-4-13' },
          '. He does not tell them to stop planning. He tells them to add that they will do it if the Lord is willing ',
          { cite: 'bsb-james-4-15' },
          '.',
        ],
        [
          'The Heidelberg Catechism says what it profits us to know that God upholds all things. It lets us be patient in adversity and thankful in prosperity, and ',
          { quote: 'hc-Q28-future' },
          '. Planning and trusting go together.',
        ],
      ],
      verse: 'bsb-proverbs-16-9',
      discuss: 'What is a plan you made this year? Which part of it did you hold loosely?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Plans are one of the means God uses. We plan, and he determines how things turn out.' },
        {
          text: 'Plans are pointless. If God has settled my life, nothing I plan changes it.',
          kind: 'error',
          label: 'Pointless plans',
          note: [
            'A plan is not pointless because God has one. The Confession says God ordained all things without offering violence to the will of the creatures ',
            { cite: 'wcf-3.1' },
            '. Proverbs says a person plans his course, and the Lord determines his steps ',
            { cite: 'bsb-proverbs-16-9' },
            '.',
          ],
        },
        {
          text: 'Plans decide the outcome. If I plan well enough, God must make it happen.',
          kind: 'error',
          label: 'Plans in charge',
          note: [
            'A good plan does not bind God. Proverbs says a person plans his course, but the Lord determines his steps ',
            { cite: 'bsb-proverbs-16-9' },
            '. James tells planners to add that they will do it if the Lord is willing ',
            { cite: 'bsb-james-4-15' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.god-changes-mind',
    voice: 'plain',
    tone: 'wry',
    question: 'Does God change his mind when we pray?',
    quip: 'Calvinists say God never changes his mind. They still pray for sunshine on picnic day.',
    answer:
      "No. The Bible says God is not a man who changes his mind, and the Confession calls his will unchanging. Where it says God relented, Reformed readers take that as God speaking in human terms, and prayer is still one of the ways he works.",
    deeper: {
      body: [
        [
          'The Westminster Confession says that God is immutable, which means unchanging. It describes him as ',
          { quote: 'wcf-2.1-will' },
          '.',
        ],
        [
          'The Confession also says that God is ',
          { quote: 'wcf-2.1-passions' },
          '. Reformed readers have taken that to mean that when Scripture says God regretted or relented, it describes his dealings with us in human terms. It does not mean his purpose has wavered.',
        ],
        [
          'Scripture says both things. Numbers records Balaam saying, in a message God put in his mouth ',
          { cite: 'bsb-numbers-23-16' },
          ', that God is not a man, that he should change his mind ',
          { cite: 'bsb-numbers-23-19' },
          '. The verse is shown below. Yet after Moses sought the favor of the Lord for the people ',
          { cite: 'bsb-exodus-32-11' },
          ', the Lord relented from the calamity he had threatened ',
          { cite: 'bsb-exodus-32-14' },
          '.',
        ],
        [
          'One chapter of 1 Samuel holds both statements. The Lord says he regrets that he made Saul king ',
          { cite: 'bsb-1-samuel-15-11' },
          ', and later Samuel says that the Glory of Israel does not lie or change his mind, for he is not a man ',
          { cite: 'bsb-1-samuel-15-29' },
          '.',
        ],
        [
          'An unchanging God is not a cold one. The same section of the Confession calls him most loving, gracious and merciful ',
          { cite: 'wcf-2.1' },
          '. So prayer is not shouting at a wall. It is asking the God who hears.',
        ],
      ],
      verse: 'bsb-numbers-23-19',
      discuss: 'What do you hope for in prayer besides getting what you ask?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "No. God's purpose never changes, yet he hears our prayers and uses them." },
        {
          text: 'Yes. God did not know what we would ask, so our prayers give him new information.',
          kind: 'error',
          label: 'Surprised God',
          note: [
            'The Confession says that all things come to pass according to the foreknowledge and decree of God, certainly and without fail ',
            { cite: 'wcf-5.2' },
            '. Nothing we pray is news to him.',
          ],
        },
        {
          text: 'No. God never changes, so he is cold and does not care what we ask.',
          kind: 'error',
          label: 'Cold and distant',
          note: ['The Confession that calls God unchanging also calls him ', { quote: 'wcf-2.1-rewarder' }, '. Unchanging does not mean uncaring.'],
        },
      ],
    },
  },
  {
    id: 'pool.christians-still-sin',
    voice: 'plain',
    tone: 'wry',
    question: 'Why do Christians still sin if grace changes the heart?',
    quip: 'Calvinists did not need a study to learn that Christians still sin. The Westminster Confession said so in 1647.',
    answer:
      'Because grace changes the heart without making it perfect in this life. Christians grow more and more, but some sin stays in every part of them, so the struggle is what the Bible tells us to expect. It does not mean grace failed.',
    deeper: {
      body: [
        [
          'The Westminster Confession says that people who are called and born anew are further made holy, really and personally. The rule of sin over them is broken, and its desires are weakened more and more ',
          { cite: 'wcf-13.1' },
          '. The change is real.',
        ],
        [
          'The change is also unfinished. The Confession says this sanctification reaches the whole person but is imperfect in this life, and that ',
          { quote: 'wcf-13.2-remnants' },
          '. The result is a continual war between the flesh and the spirit ',
          { cite: 'wcf-13.2' },
          '.',
        ],
        [
          'The Canons of Dort say the same. God delivers the people he calls from the dominion and slavery of sin in this life, though not altogether from the body of sin and the weakness of the flesh as long as they live in this world ',
          { cite: 'dort-V.1' },
          '.',
        ],
        [
          'So daily sins of weakness spring up, the Canons say, and even the best works of believers have spots on them. This gives believers ',
          { quote: 'dort-V.2-humiliation' },
          '. Remaining sin is meant to send believers back to Christ, not away from him.',
        ],
        [
          'John says that if we say we have no sin, we deceive ourselves ',
          { cite: 'bsb-1-john-1-8' },
          '. The verse is shown below. The next verse gives the way forward: if we confess our sins, he is faithful and just to forgive us our sins ',
          { cite: 'bsb-1-john-1-9' },
          '.',
        ],
        [
          'Paul describes a struggle many believers know. He says he does not do the good he wants to do, but keeps on doing the evil he does not want to do ',
          { cite: 'bsb-romans-7-19' },
          '.',
        ],
      ],
      verse: 'bsb-1-john-1-8',
      discuss: 'Think of a habit you are still working to change. What helps you keep going when progress is slow?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Because grace changes the heart without making it perfect in this life.' },
        {
          text: 'Because grace did not really change them. A Christian who still sins was never changed at all.',
          kind: 'error',
          label: 'Grace failed',
          note: [
            'The Confession says believers are really and personally made holy ',
            { cite: 'wcf-13.1' },
            '. It also says this is imperfect in this life ',
            { cite: 'wcf-13.2' },
            '. Remaining sin is not proof that nothing changed.',
          ],
        },
        {
          text: 'Because they have not tried hard enough. Enough willpower would end all sin.',
          kind: 'error',
          label: 'Try harder',
          tag: 'heresy',
          name: 'Pelagianism',
          cite: 'carthage-cxiii',
          note: [
            'The Confession says holiness grows by the Word and Spirit of Christ dwelling in believers ',
            { cite: 'wcf-13.1' },
            '. It stays imperfect in this life ',
            { cite: 'wcf-13.2' },
            ', so a believer who still struggles has not simply failed to try hard enough.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.adam-fall',
    voice: 'plain',
    tone: 'warm',
    question: 'Why did God let Adam fall at all?',
    quip: 'This is one of the oldest questions there is. The Confession answers honestly and does not claim to know more.',
    answer:
      'God permitted the fall, and the Confession says he purposed to use it for his own glory. Our first parents sinned, and the sin was theirs; beyond that the Confession gives no reason, so we look to Christ, the Son God sent. If this question troubles you, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The Westminster Confession tells the first sin plainly. Our first parents were tempted by Satan and sinned by eating the forbidden fruit. The Confession adds that this sin God was pleased, ',
          { quote: 'wcf-6.1-permit' },
          '. That section gives no further reason.',
        ],
        [
          'The Canons of Dort say what the fall meant for everyone. All have sinned in Adam, lie under the curse, and are liable to eternal death, and God would have done no injustice by leaving them all to perish and handing them over to condemnation for sin ',
          { cite: 'dort-I.1' },
          '. But the very next article turns to what God did. It says that ',
          { quote: 'dort-I.2-son' },
          ', so that whoever believes in him should not perish but have everlasting life.',
        ],
        [
          "Paul ends a long argument about God's ways by stopping to praise God instead of explaining everything. In the verse shown below he marvels at the depth of God's wisdom and knowledge, and calls his judgments unsearchable and his ways untraceable ",
          { cite: 'bsb-romans-11-33' },
          '.',
        ],
        [
          'If this question troubles you, you are not the first to ask it. Take it to God, and take it to someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-romans-11-33',
      discuss: 'Is there a question about God you have not been able to answer? Who could you wonder about it with?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'God permitted it for his own wise and holy purposes, and the sin was still their own.' },
        {
          text: 'God made Adam sin, so the fall was really God\'s doing.',
          kind: 'error',
          label: 'God did it',
          tag: 'error',
          name: 'Author of sin',
          cite: 'wcf-3.1-author',
          note: [
            'God did not make Adam sin. The Confession says our first parents sinned after Satan tempted them ',
            { cite: 'wcf-6.1' },
            ', and that God, who is most holy and righteous, ',
            { quote: 'wcf-5.4' },
            '.',
          ],
        },
        {
          text: 'The fall took God by surprise, and he could not have stopped it.',
          kind: 'error',
          label: 'Caught off guard',
          note: [
            'The Confession says God was pleased to permit it, having purposed to order it to his own glory ',
            { cite: 'wcf-6.1' },
            '. So it did not catch him off guard.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.hell-for-no-reason',
    voice: 'plain',
    tone: 'warm',
    question: 'Does God send people to hell for no reason?',
    quip: 'A hard question deserves a careful answer. The confessions name a reason for judgment, and the reason is sin.',
    answer:
      'No. Those who are passed by are judged for their sin, not for no reason, and the promise of the gospel is that everyone who believes in Christ has everlasting life. If this frightens you, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The Canons of Dort start from what is true of everyone. All have sinned in Adam, lie under the curse, and are liable to eternal death ',
          { cite: 'dort-I.1' },
          '. The Canons call the difference between people profound, merciful and righteous at the same time, and they say that all are equally involved in ruin ',
          { cite: 'dort-I.6' },
          '.',
        ],
        [
          "The Westminster Confession says that, for the manifestation of God's glory, some are foreordained to everlasting death ",
          { cite: 'wcf-3.3' },
          '. Of the rest of mankind it says God was pleased to pass them by and to ordain them to dishonor and wrath, and it names the ground in the same clause: ',
          { quote: 'wcf-3.7-ground' },
          '.',
        ],
        [
          'The Canons say the same about those who are passed by. God decreed to leave them in the common misery into which they have willfully plunged themselves, and at last to condemn and punish them forever, ',
          { quote: 'dort-I.15-sins' },
          '. They add that this decree by no means makes God the author of sin, and that it shows him to be a righteous judge ',
          { cite: 'dort-I.15' },
          '.',
        ],
        [
          'The Canons do not leave the matter there. The promise of the gospel is that everyone who believes in Christ crucified will not perish but have everlasting life, and it is to be declared to all persons without distinction ',
          { cite: 'dort-II.5' },
          '.',
        ],
        [
          'Paul writes about this in Romans. In the verse shown below he asks what if God bore with great patience those he calls the vessels of his wrath. The next verse speaks of the vessels of his mercy, and of the riches of his glory made known to them ',
          { cite: 'bsb-romans-9-23' },
          '.',
        ],
        [
          'Jesus says that the one who comes to him he will never drive away ',
          { cite: 'bsb-john-6-37' },
          '. If this teaching weighs on you, bring that worry to him, and to someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-romans-9-22-verse',
      discuss: 'Is there a hard teaching that worries you? Who could you talk it over with?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'No. God judges people for their sin, and the gospel promises life to everyone who believes in Christ.' },
        {
          text: 'Yes. God picks some people to be lost for no reason at all.',
          kind: 'error',
          label: 'No reason',
          note: [
            'The Canons name a reason. Those who are passed by are condemned ',
            { quote: 'dort-I.15-sins' },
            '.',
          ],
        },
        {
          text: 'No. Nobody is really guilty, so there is nothing for God to judge.',
          kind: 'error',
          label: 'Nobody is guilty',
          note: [
            'The Canons say all have sinned in Adam and lie under the curse ',
            { cite: 'dort-I.1' },
            '. Sin is real, which is why the gospel is such good news.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.want-all-saved',
    voice: 'plain',
    tone: 'warm',
    question: "Doesn't God want everyone to be saved?",
    quip: 'The invitation is meant. The Canons say God calls everyone who hears the gospel earnestly and truly.',
    answer:
      'The Bible says God wants everyone to be saved, and the Canons say his call to all is sincere, with life promised to all who come to Christ. The Confession adds that God gives his Spirit to those he has ordained to life. If you worry about someone you love, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The First Letter to Timothy says that God wants everyone to be saved and to come to the knowledge of the truth ',
          { cite: 'bsb-1-timothy-2-4' },
          '. The verse is shown below.',
        ],
        [
          'The Canons of Dort say that the call is meant. God has most earnestly and truly declared in his Word what is acceptable to him, which is that all who are called should accept the invitation ',
          { cite: 'dort-III/IV.8' },
          '. They add that he ',
          { quote: 'dort-III/IV.8-promises' },
          '.',
        ],
        [
          'The Westminster Confession says that in the covenant of grace God freely offered sinners life and salvation by Jesus Christ ',
          { cite: 'wcf-7.3' },
          '. In the same section it says he promises ',
          { quote: 'wcf-7.3-ordained' },
          '.',
        ],
        [
          "These texts keep two things side by side. The call is for everyone who hears, and making people willing is God's work in those he has ordained to life. Neither section explains how the two fit together.",
        ],
        [
          'If this question comes from worry about someone you love, you are not alone in asking it. Talk it over with someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-1-timothy-2-4',
      discuss: 'Is there someone you wish could hear the good news? What is one kind thing you could do or pray for them?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'His call to all is sincere, and he gives his Spirit to those he has ordained to life.' },
        {
          text: 'No. God invites everyone, but he does not really mean it for the ones he did not choose.',
          kind: 'error',
          label: 'Empty invitation',
          note: [
            'The Canons say the call is meant. God has most earnestly and truly declared what he asks of everyone called, and he ',
            { quote: 'dort-III/IV.8-promises' },
            '.',
          ],
        },
        {
          text: 'Yes. God wants everyone saved, so in the end everyone will be.',
          kind: 'error',
          label: 'Everyone will be saved',
          note: [
            'The texts promise life to those who believe. The Canons say the promise is that whoever believes in Christ crucified will have everlasting life ',
            { cite: 'dort-II.5' },
            ', which is why the call goes out to all.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.not-elect',
    voice: 'plain',
    tone: 'warm',
    question: "What if I'm not elect?",
    quip: 'If you are asking this, the Canons have a word for you: do not be alarmed, and do not count yourself out.',
    answer:
      'The Canons of Dort tell anxious people not to be alarmed and not to count themselves out, but to keep using the ways God has given and to wait humbly for more grace. Look to Christ, who says he will never drive away the one who comes to him. If this worry feels heavy, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The Canons of Dort speak straight to this worry. They say that people who do not yet experience a lively faith in Christ, an assured confidence of soul, or peace of conscience, and who still keep using the means God has appointed to work these graces in us, ',
          { quote: 'dort-I.16-alarmed' },
          '. They add that such people are to wait, with ardent desires, devoutly and humbly, for a season of richer grace.',
        ],
        [
          'The Canons go further for people who seriously desire to be turned to God, to please him only, and to be delivered from the body of death, yet cannot reach the measure of holiness and faith they long for. They say a merciful God has promised that he will not quench the smoking flax or break the bruised reed ',
          { cite: 'dort-I.16' },
          '. The same article does say that the teaching is justly terrible to people who, regardless of God and of the Saviour Jesus Christ, have given themselves wholly to the cares of the world, and are not seriously converted to God. That warning is for people who give God no thought, and the article tells the anxious not to count themselves among them.',
        ],
        [
          "Calvin points the same way. He says that when we seek the Father's mercy and favor, ",
          { quote: 'inst-III.24.5-eyes' },
          '. He adds that if we are chosen in Christ, we cannot find the certainty of our election in ourselves ',
          { cite: 'inst-III.24.5' },
          '.',
        ],
        [
          'The Westminster Confession says this teaching is to be handled with special prudence and care. It says that it should give people reason for humility, diligence and abundant consolation, if they sincerely obey the gospel ',
          { cite: 'wcf-3.8' },
          '.',
        ],
        [
          'Jesus says in the verse shown below that everyone the Father gives him will come to him, and that the one who comes to him he will never drive away ',
          { cite: 'bsb-john-6-37-verse' },
          '. The promise is to the one who comes.',
        ],
        [
          'If this worry feels heavy, you do not have to carry it alone. Talk with someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-john-6-37-verse',
      discuss: 'What is a worry about God that you have been carrying? Who could you tell, and what would you want them to know?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Do not count yourself out. Look to Christ, who will never drive away the one who comes to him.' },
        {
          text: 'If you worry about it, that is a sign you are not chosen.',
          kind: 'error',
          label: 'Worry is a sign',
          note: [
            'The Canons say the opposite. Someone who does not yet feel a lively faith, and keeps using the ways God has given, ought not to count themselves out ',
            { cite: 'dort-I.16' },
            '. They add that a serious desire to be turned to God is no reason to be terrified.',
          ],
        },
        {
          text: 'Give up trying, since if you are not chosen nothing you do matters.',
          kind: 'error',
          label: 'Give up',
          note: [
            'The Canons tell such people to keep using the means God gave and to wait for richer grace ',
            { cite: 'dort-I.16' },
            '. The Confession says the teaching should lead to humility and diligence ',
            { cite: 'wcf-3.8' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.babies-who-die',
    voice: 'plain',
    tone: 'warm',
    question: 'What happens to babies who die?',
    quip: 'This question comes from grief. The confessions answer it briefly, and we will be careful not to say more than they do.',
    answer:
      'The Confession says infants chosen by God who die in infancy are saved by Christ, and the Canons say godly parents have no reason to doubt for their children. They say no more than that, so we do not guess. If you are grieving, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The Westminster Confession speaks of infants in one sentence. It says: ',
          { quote: 'wcf-10.3-infants' },
          ' by Christ through the Spirit, who works when, where and how he pleases ',
          { cite: 'wcf-10.3' },
          '. It says no more about infants than that.',
        ],
        [
          'The Canons of Dort speak to parents. They say we are to judge the will of God from his Word, and that the Word testifies that the children of believers are holy, not by nature but by the covenant of grace, in which they are included together with their parents. So, they say, ',
          { quote: 'dort-I.17-doubt' },
          '.',
        ],
        [
          'These two sections are careful. The Confession speaks of infants chosen by God, and the Canons speak of the children of believers. Neither says more than that about other infants, and this card says no more either.',
        ],
        [
          'The verse shown below comes from a grieving father. After his child died, David said that he would go to the child, though the child would not return to him ',
          { cite: 'bsb-2-samuel-12-23' },
          ". They are a father's words in sorrow, and they are in the Bible for us to read.",
        ],
        [
          'Grief like this is heavy. If you are carrying it, you do not have to carry it alone. Talk with someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-2-samuel-12-23',
      discuss: 'Who has been kind to you when you were sad? What did they do or say that helped?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Chosen infants who die are saved by Christ, and godly parents have no reason to doubt for their children.' },
        {
          text: 'The confessions say nothing at all about babies, so there is nothing to hope for.',
          kind: 'error',
          label: 'Nothing is said',
          note: [
            'The Confession says infants chosen by God who die in infancy are saved by Christ ',
            { cite: 'wcf-10.3' },
            '. The Canons say godly parents have no reason to doubt for their children ',
            { cite: 'dort-I.17' },
            '.',
          ],
        },
        {
          text: 'Every baby who dies is saved, and the confessions say so.',
          kind: 'error',
          label: 'More than they say',
          note: [
            'The Confession speaks of infants chosen by God ',
            { cite: 'wcf-10.3' },
            ', and the Canons speak of the children of believers ',
            { cite: 'dort-I.17' },
            '. They say no more than that, so we do not say more either.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.pharaoh',
    voice: 'plain',
    tone: 'warm',
    question: 'Did God harden Pharaoh, or did Pharaoh harden himself?',
    quip: 'The Bible says both. The Confession says God hardens as a righteous judge, and the sin is never his.',
    answer:
      'The Bible says both: Pharaoh hardened his own heart, and the Lord hardened it. The Confession says God hardens as a righteous judge, and that the sin comes only from the creature and never from God. If this troubles you, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The story of Pharaoh says both. The Lord tells Moses beforehand that he will harden Pharaoh\'s heart ',
          { cite: 'bsb-exodus-7-3' },
          '. Then, when Pharaoh saw that there was relief, the story says he hardened his own heart ',
          { cite: 'bsb-exodus-8-15' },
          '. Later, in the verse shown below, the story says the Lord hardened it.',
        ],
        [
          'The Westminster Confession does not name Pharaoh, but it speaks of hardening in its chapter on providence. It speaks of wicked and ungodly people whom God, ',
          { quote: 'wcf-5.6-judge' },
          '. It says he withholds his grace from them, sometimes withdraws gifts they had, and gives them over to their own lusts, the temptations of the world and the power of Satan ',
          { cite: 'wcf-5.6' },
          '. And so, it says, ',
          { quote: 'wcf-5.6-themselves' },
          '.',
        ],
        [
          'The Confession is just as plain about where the sin lies. It says the sinfulness of any sin comes only from the creature, and not from God, who is most holy and righteous ',
          { cite: 'wcf-5.4-providence' },
          '.',
        ],
        [
          'The Canons of Dort say that the promise of the gospel is that whoever believes in Christ crucified will have everlasting life, and that it is to be declared to all persons without distinction ',
          { cite: 'dort-II.5' },
          '. If this question troubles you, take it to God, and to someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-exodus-9-12',
      discuss: 'Have you ever kept saying no to something you knew was right? What helped you change course?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Both. Pharaoh hardened his own heart, and God hardened it as a righteous judge, never as the author of sin.' },
        {
          text: 'Only Pharaoh did it. God had nothing to do with his hard heart.',
          kind: 'error',
          label: 'Only Pharaoh',
          note: [
            'The story does not leave God out. He told Moses beforehand that he would harden Pharaoh\'s heart ',
            { cite: 'bsb-exodus-7-3' },
            ', and the story later says that he did ',
            { cite: 'bsb-exodus-9-12' },
            '.',
          ],
        },
        {
          text: 'Only God did it, so Pharaoh was a puppet with no part in it.',
          kind: 'error',
          label: 'Pharaoh a puppet',
          tag: 'error',
          name: 'Author of sin',
          cite: 'wcf-3.1-author',
          note: [
            'The story says Pharaoh hardened his own heart ',
            { cite: 'bsb-exodus-8-15' },
            '. The Confession says that ',
            { quote: 'wcf-5.4-creature' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.judas',
    voice: 'plain',
    tone: 'warm',
    question: 'Was Judas predestined to betray Jesus?',
    quip: "Jesus spoke of God's plan and of woe to the betrayer in one sentence. The Confession holds the same two things together.",
    answer:
      'Jesus says the Son of Man will go as it has been determined, and he adds woe to the man who betrays him. The Confession says God ordains all that comes to pass, yet the sin is the creature\'s and never God\'s. If this troubles you, look to Christ, and talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'In the verse shown below, Jesus says that the Son of Man will go as it has been determined, and in the same sentence he says woe to the man who betrays him. The plan and the woe are in one sentence, and the verse does not explain how they fit.',
        ],
        [
          "The Westminster Confession does not name Judas, but it speaks of God's plan in general. It says God freely and unchangeably ordains whatever comes to pass, in such a way that ",
          { quote: 'wcf-3.1-author' },
          '.',
        ],
        [
          "It adds that God's providence reaches even to the sins of angels and men ",
          { cite: 'wcf-5.4-providence' },
          '. It also says that ',
          { quote: 'wcf-5.4-creature' },
          '.',
        ],
        [
          "Judas's story is a hard one, and these texts do not say more about him than this. This card does not either.",
        ],
        [
          'If it troubles you, look to Christ, who spoke these words, and talk with someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-luke-22-22',
      discuss: 'What do you do when two things in the Bible are hard to fit together? Who could you talk it over with?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "God's plan was determined, and Judas was still responsible for what he did." },
        {
          text: "Yes. God forced Judas to do it, so none of it was Judas's doing.",
          kind: 'error',
          label: 'Judas was forced',
          tag: 'error',
          name: 'Author of sin',
          cite: 'wcf-3.1-author',
          note: [
            'The Confession says God ordains whatever comes to pass in such a way that ',
            { quote: 'wcf-3.1-author' },
            '. Jesus puts woe on the one who betrays him ',
            { cite: 'bsb-luke-22-22' },
            '.',
          ],
        },
        {
          text: 'No. God had no plan for it, and Jesus did not see it coming.',
          kind: 'error',
          label: 'No plan at all',
          note: [
            'Jesus said the Son of Man would go as it had been determined ',
            { cite: 'bsb-luke-22-22' },
            ". The Confession says God's providence reaches even to the sins of angels and men ",
            { cite: 'wcf-5.4-providence' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.love-for-the-not-chosen',
    voice: 'plain',
    tone: 'warm',
    question: 'Does God love people who are not chosen?',
    quip: 'The Canons answer with what God does: he calls, he promises, and he gives. This card says no more than that.',
    answer:
      'The Canons say God truly calls everyone who hears the gospel, promises life to all who come to Christ, and gives gifts to those he calls. In Ezekiel, God says he wants the wicked to turn from their ways and live. If this question weighs on you, talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'The Canons of Dort say that everyone who is called by the gospel is ',
          { quote: 'dort-III/IV.8-called' },
          '. They say God has most earnestly and truly declared in his Word what is acceptable to him, and that he seriously promises eternal life and rest to as many as come to him and believe ',
          { cite: 'dort-III/IV.8' },
          '.',
        ],
        [
          'They go on to say that it is never the fault of the gospel, or of Christ offered in it, or of God, who ',
          { quote: 'dort-III/IV.9-gifts' },
          ', that some who are called refuse to come ',
          { cite: 'dort-III/IV.9' },
          '.',
        ],
        [
          'The promise of the gospel is that whoever believes in Christ crucified will have everlasting life, and it is to be declared to all persons without distinction ',
          { cite: 'dort-II.5' },
          '.',
        ],
        [
          'In the verse shown below, God says through Ezekiel that he takes no pleasure in the death of the wicked, but wants them to turn from their ways and live. The verse then calls the house of Israel to turn.',
        ],
        [
          "None of these sections says how this sincere call fits with God's choosing, and this card does not try to say. If you are asking about someone you love, or about yourself, you do not have to carry the question alone. Talk with someone you trust, such as a parent or a pastor.",
        ],
      ],
      verse: 'bsb-ezekiel-33-11',
      discuss: 'Is there someone you hope will hear the call of the gospel? What is one kind thing you could do for them?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: "God's call to everyone who hears is sincere, and he gives gifts to those he calls." },
        {
          text: 'No. God gives good gifts only to the people he has chosen.',
          kind: 'error',
          label: 'Gifts for some',
          note: [
            'The Canons speak of God, who ',
            { quote: 'dort-III/IV.9-gifts' },
            '.',
          ],
        },
        {
          text: 'No. Only the chosen should hear the gospel, so there is no point telling anyone else.',
          kind: 'error',
          label: 'Tell no one else',
          tag: 'error',
          name: 'Hyper-Calvinism',
          nameIn: 'hyper-Calvinistic',
          cite: 'sh-hyper-calvinism',
          note: [
            'The Canons say the gospel promise is to be told to all people, with none left out ',
            { cite: 'dort-II.5' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.many-called',
    voice: 'plain',
    tone: 'warm',
    question: "What does 'many are called, but few are chosen' mean?",
    quip: 'Many are called, few are chosen. The confession sections cited here never mention this verse, so we read it beside what they do say.',
    answer:
      'Jesus says many are called but few are chosen, and the Canons say the call to all who hear is sincere. The Confession says God draws those he has chosen for life, and they come willingly. If this question weighs on you, look to Christ, and talk with someone you trust, such as a parent or a pastor.',
    deeper: {
      body: [
        [
          'Jesus says the words in the verse shown below at the end of a parable about a wedding banquet. In the parable, a king prepares a banquet for his son ',
          { cite: 'bsb-matthew-22-2' },
          '. His servants go to call those he had invited, but they refuse to come ',
          { cite: 'bsb-matthew-22-3' },
          '. Later the servants gather everyone they can find, both evil and good, and the wedding hall is filled with guests ',
          { cite: 'bsb-matthew-22-10' },
          '.',
        ],
        [
          'The Canons of Dort speak of a call like that. They say that as many as are called by the gospel are genuinely called ',
          { cite: 'dort-III/IV.8' },
          '. When some refuse, the Canons say the fault is not in the gospel, or in Christ offered in it, or in God. They are speaking of the case in which ',
          { quote: 'dort-III/IV.9-refuse' },
          '.',
        ],
        [
          'The Westminster Confession speaks of another call. It says that all those whom God has predestined to life, and those only, he is pleased in his appointed time ',
          { quote: 'wcf-10.1-effectual' },
          ', out of sin and death to grace and salvation by Jesus Christ. It says he enlightens their minds, renews their wills and draws them to Christ, so that they come freely, made willing by his grace ',
          { cite: 'wcf-10.1' },
          '.',
        ],
        [
          "Read beside these texts, the verse fits two things they say. The call of the gospel goes out to everyone who hears it, and God draws those he has predestined to life so that they come. The texts do not mention this verse, so that way of reading it is this card's own.",
        ],
        [
          'The Confession says this teaching is to be handled with special prudence and care, so that it gives people reason for humility, diligence and abundant consolation if they sincerely obey the gospel ',
          { cite: 'wcf-3.8' },
          '. If this verse worries you, look to Christ, and talk with someone you trust, such as a parent or a pastor.',
        ],
      ],
      verse: 'bsb-matthew-22-14',
      discuss: 'Think of a time someone invited you in. What made it easy to say yes? Who could you talk with about the invitation of the gospel?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'The gospel calls all who hear it, and God draws those he has chosen, who then come willingly.' },
        {
          text: 'Only a few people are ever invited, and they are the few who are chosen.',
          kind: 'error',
          label: 'A small invitation',
          note: [
            'The Canons say the gospel promise is for all people ',
            { cite: 'dort-II.5' },
            ', and that all who are called are truly called ',
            { cite: 'dort-III/IV.8' },
            '.',
          ],
        },
        {
          text: 'The few who are chosen are the ones who were good enough to deserve it.',
          kind: 'error',
          label: 'Good enough',
          note: [
            "The Confession says the call comes by God's free grace alone, not from anything in us ",
            { cite: 'wcf-10.2' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.lutherans',
    voice: 'plain',
    tone: 'wry',
    question: 'Where do Lutherans and Reformed agree and disagree?',
    quip: 'Same grace, same Savior, and a long list of footnotes about election.',
    answer:
      'They agree that grace comes first and that people cannot save themselves. They speak differently about election. Reformed churches say God passes by the rest of mankind, and Lutherans speak of election as reaching only God\'s own children.',
    deeper: {
      body: [
        [
          'Lutheran and Reformed Christians agree that people cannot save themselves. The Westminster Confession says that a fallen person has lost all ability of will to any spiritual good that goes with salvation, and cannot turn himself to God ',
          { cite: 'wcf-9.3' },
          '.',
        ],
        [
          'Reformed churches say that God chose his people in Christ ',
          { quote: 'wcf-3.5-grace-love' },
          '. The Confession also speaks of the rest of mankind. It says that God was pleased ',
          { quote: 'wcf-3.7-sin' },
          '. The reason it names is their sin.',
        ],
        [
          'Here the two traditions speak differently about election. Lutheran churches speak of election as reaching only God\'s own children, and the Reformed Confession goes on to say more about those who are passed by. The Confession adds that this teaching is to be handled with special prudence and care ',
          { cite: 'wcf-3.8' },
          '.',
        ],
        [
          'So Lutheran and Reformed Christians share the same grace and the same Savior. They part ways on how to speak about election, and that is a longer conversation than a game card.',
        ],
      ],
      verse: 'bsb-romans-8-33',
      discuss: 'Think of two people you love who see one thing differently. What do they still agree on?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'They agree that grace comes first, and they speak differently about God\'s choice.' },
        {
          text: 'God\'s choice reaches only his own children, and his knowing ahead is not why anyone is lost.',
          kind: 'tradition',
          tradition: 'lutheran',
          note: [
            'This is the Lutheran view. In Luther\'s Small Catechism the believer confesses that he cannot come to Christ by his own reason or strength ',
            { cite: 'sc-creed-3' },
            '. The Epitome of the Formula of Concord says that election ',
            { quote: 'fc-xi-4' },
            ', and that God\'s foreknowledge is not the cause why anyone is lost ',
            { cite: 'fc-xi-3' },
            '. Reformed churches agree that grace comes first, and say more about those whom God passes by.',
          ],
        },
        {
          text: 'They agree on everything, so there is nothing left to discuss.',
          kind: 'error',
          label: 'No difference',
          note: [
            'The two traditions share much, but they do not put election in the same words. The Confession speaks of God passing by the rest of mankind, and it gives their sin as the reason ',
            { cite: 'wcf-3.7' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.arminians',
    voice: 'plain',
    tone: 'wry',
    question: 'How do Arminians differ, and are they still Christians?',
    quip: 'An argument inside the family. Both sides say we are saved by grace through Christ.',
    answer:
      'Yes, they are Christians. Arminians confess that no one is saved without grace, as Reformed Christians do. They differ on election, on whether grace can be resisted, and on how to speak of perseverance.',
    deeper: {
      body: [
        [
          'Reformed Christians and Arminians both say that a sinner is saved by grace through faith in Christ. The Westminster Confession says that faith, receiving and resting on Christ and his righteousness, is the alone instrument of justification ',
          { cite: 'wcf-11.2' },
          '.',
        ],
        [
          'The first difference is election. The Confession says that God chose his people in Christ out of free grace, ',
          { quote: 'wcf-3.5-foresight-persevere' },
          '.',
        ],
        [
          'The second difference is whether grace can be resisted. The Confession says that God draws those he has predestinated to life, and that ',
          { quote: 'wcf-10.1-willing' },
          '.',
        ],
        [
          'The third difference is perseverance. The Confession says that those whom God has accepted in his Beloved can neither totally nor finally fall away from the state of grace, but will persevere to the end ',
          { cite: 'wcf-17.1' },
          '.',
        ],
        [
          'Are Arminians still Christians? The Confession says that the visible Church consists of all those throughout the world who profess the true religion, and their children ',
          { cite: 'wcf-25.2' },
          '. Arminians confess salvation by grace through faith in Christ, so this card reads that section as including them. The Confession does not name Arminians, so that reading is this card\'s own.',
        ],
      ],
      verse: 'bsb-titus-3-5',
      discuss: 'Is there someone you disagree with and still call a brother or sister in Christ? What helps you stay kind?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Yes, they are Christians. They differ on election, resistible grace and perseverance, but both confess grace through Christ.' },
        {
          text: 'Election is of those who believe and hold on to the end, and grace can be resisted.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided to save in Christ ',
            { quote: 'remon-1-believe' },
            '. On the way grace works, it says ',
            { quote: 'remon-4-resist' },
            '. It also says that a person must ',
            { quote: 'remon-3-born' },
            '. Reformed churches agree that salvation is by grace, and say that God makes his people willing.',
          ],
        },
        {
          text: 'No. Anyone who disagrees about election is outside the church.',
          kind: 'error',
          label: 'Outside the church',
          note: [
            'The Confession says the visible Church is made up of all those in the world who profess the true religion ',
            { cite: 'wcf-25.2' },
            '. The Arminian note on this card gives the Remonstrance\'s own words on grace.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.catholics-predestination',
    voice: 'plain',
    tone: 'wry',
    question: 'Do Catholics believe in predestination?',
    quip: 'Catholics use the word too. What they mean by it is best heard from the Council of Trent, not from this card.',
    answer:
      'Yes, Catholic teaching speaks of predestination, in its own words. The Council of Trent denies that God predestines anyone to evil. The two traditions do not mean the same thing by the word in every way.',
    deeper: {
      body: [
        [
          'Reformed churches use the word predestination for God\'s choice of his people in Christ, made out of free grace ',
          { cite: 'wcf-3.5' },
          '. The Confession adds that all those he has predestinated to life, and those only, he effectually calls ',
          { cite: 'wcf-10.1' },
          '.',
        ],
        [
          'Reformed churches do not say that God is the author of sin. The Confession says that God ordains whatever comes to pass, yet so that ',
          { quote: 'wcf-3.1-not-author' },
          '.',
        ],
        [
          'Reformed churches also teach that a believer can be sure of salvation. The Confession calls this ',
          { quote: 'wcf-18.2-infallible' },
          ', and says a believer can reach it in the right use of ordinary means ',
          { cite: 'wcf-18.3' },
          '.',
        ],
        [
          'Catholic and Reformed Christians do not always mean the same thing by the same word. The best way to learn what Catholic Christians believe is to hear it in their own words, or to ask a Catholic friend kindly.',
        ],
      ],
      verse: 'bsb-ephesians-1-5',
      discuss: 'What is one thing you could ask a Catholic friend about what they believe? How could you ask it kindly?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Yes. Catholic teaching speaks of predestination, though not in the same way as the Reformed confessions.' },
        {
          text: 'The Church condemns saying that those who are called but get no grace are predestined to evil.',
          kind: 'tradition',
          tradition: 'catholic',
          note: [
            'This is the Catholic view. A canon of the Council of Trent condemns saying that justifying grace is only for the predestined, and that all others who are called ',
            { quote: 'trent-can-17-evil' },
            '. The Catechism of the Catholic Church says that God predestines no one to be lost. Being lost takes a willful turning from God that lasts to the end ',
            { cite: 'ccc-1037' },
            '. Reformed churches say that God calls those he has predestinated to life, and those only, and passes by the rest.',
          ],
        },
        {
          text: 'No. Only Reformed Christians use the word, and they say God predestines some people to sin.',
          kind: 'error',
          label: 'Only the Reformed',
          note: [
            'The Westminster Confession does not say that God predestines anyone to sin. It says God ordains whatever comes to pass, yet so that he is not the author of sin ',
            { cite: 'wcf-3.1' },
            '. The Catholic note on this card gives the Council of Trent\'s own use of the word.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.trent-assurance',
    voice: 'plain',
    tone: 'wry',
    question: 'What does the Council of Trent say about being sure of salvation?',
    quip: 'Trent says do not presume. The Confession says a believer can know. Same Bible, two very different assurance policies.',
    answer:
      'The Council of Trent says no one should claim to be sure he is among the predestinate, unless God reveals it. Reformed churches say a believer can be sure, because it rests on God\'s promises and the Spirit. It may take time, but ordinary means can bring it.',
    deeper: {
      body: [
        [
          'Reformed churches teach that a believer can be sure of salvation. The Confession says this assurance is not a fallible hope. It is founded on ',
          { quote: 'wcf-18.2-promises' },
          ', on the inward evidence of grace, and on the witness of the Spirit ',
          { cite: 'wcf-18.2' },
          '.',
        ],
        [
          'The Confession adds that assurance does not belong to the essence of faith, so a true believer may wait long, and struggle with many difficulties, before he has it. But he may reach it ',
          { quote: 'wcf-18.3-revelation' },
          ', in the right use of ordinary means ',
          { cite: 'wcf-18.3' },
          '.',
        ],
        [
          'The Confession also says that it is the duty of every believer to give all diligence to make his calling and election sure. It says that assurance leads to peace, joy, love and obedience, and not to looseness ',
          { cite: 'wcf-18.3' },
          '.',
        ],
        [
          'This card gives the Reformed answer. Catholic Christians can speak for themselves, and a Catholic friend is a good person to ask.',
        ],
      ],
      verse: 'bsb-romans-8-16',
      discuss: 'What helps you trust a promise someone has made to you? How could that help you think about God\'s promises?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'A believer can be sure he is saved. It rests on God\'s promises and the Spirit.' },
        {
          text: 'No one can be sure that he is among the predestinate, unless God reveals it.',
          kind: 'tradition',
          tradition: 'catholic',
          note: [
            'This is the Catholic view. The Council of Trent says that no one ought to presume to decide for certain that he is among the predestinate, because ',
            { quote: 'trent-6-12' },
            '. It also says that ',
            { quote: 'trent-6-9-certainty' },
            '. But it adds that no pious person ought to doubt the mercy of God, the merit of Christ and the power of the sacraments ',
            { cite: 'trent-6-9' },
            '. Reformed churches say that a believer can know, by the promises of God and the witness of the Spirit.',
          ],
        },
        {
          text: 'A believer who is sure of salvation may stop caring how he lives.',
          kind: 'error',
          label: 'Careless certainty',
          note: [
            'The Confession says of assurance, ',
            { quote: 'wcf-18.3-looseness' },
            '. It says assurance enlarges the heart in peace, joy, love and obedience ',
            { cite: 'wcf-18.3' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.foreknew',
    voice: 'plain',
    tone: 'wry',
    question: 'What does \'foreknew\' mean in Romans 8?',
    quip: 'Foreknew has two famous readings. One says God saw faith coming. The other says God set his love on his people first.',
    answer:
      'Reformed churches do not read \'foreknew\' as God watching to see who would believe, because the confessions say his choice was not based on foreseen faith. They read it as God setting his love on his people beforehand. Some Christians read it as God knowing ahead who would believe.',
    deeper: {
      body: [
        [
          'Paul says that those God foreknew he also predestined to be conformed to the image of his Son ',
          { cite: 'bsb-romans-8-29' },
          '. People have read the word in two ways. One reading is that God knew ahead who would believe. The other is that God set his love on his people beforehand.',
        ],
        [
          'Other verses use the word for people God had already chosen. Paul writes that God did not reject his people, whom he foreknew ',
          { cite: 'bsb-romans-11-2' },
          '. Peter writes to the elect who were chosen ',
          { cite: 'bsb-1-peter-1-1' },
          ' according to the foreknowledge of God the Father, as the verse shown below says. This card reads these verses beside the confessions, and that reading is its own.',
        ],
        [
          'The Westminster Confession says that God ',
          { quote: 'wcf-3.2-knows' },
          '. So Reformed churches do not deny that God knows ahead who will believe. They deny that his knowing is the reason for his choice. The Confession says he chose his people in Christ ',
          { quote: 'wcf-3.5-foresight' },
          '. The Canons of Dort say that election was not founded upon foreseen faith, and that people are chosen to faith ',
          { cite: 'dort-I.9' },
          '.',
        ],
      ],
      verse: 'bsb-1-peter-1-2',
      discuss: 'Think of someone who loved you before you knew them, like a grandparent. How does that help you hear the word foreknew?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'God set his love on his people beforehand, and his choice did not wait to see their faith.' },
        {
          text: 'God foreknew who would believe by his grace, and chose to save those people.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view. The Remonstrance of 1610 says that God decided ',
            { quote: 'remon-1-christs-sake' },
            '. That article does not use the word foreknew, so reading the two together is this card\'s own step. Reformed churches say that God\'s choice rests on his grace alone, and not on anything he saw in us.',
          ],
        },
        {
          text: 'It means God does not know what the people he did not choose will do.',
          kind: 'error',
          label: 'Limited knowledge',
          note: [
            'The Confession says that God ',
            { quote: 'wcf-3.2-knows' },
            '. So the question is not what God knows. It is whether his knowing is the reason for his choice.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.synod-of-dort',
    voice: 'plain',
    tone: 'wry',
    question: 'What did the Synod of Dort decide, and why?',
    quip: 'Many articles, one steady theme. God saves, and he gets the credit.',
    answer:
      'The Canons of Dort set out what the Reformed churches teach about election, the death of Christ, sin and conversion, and keeping believers to the end. Their reason is that salvation is God\'s gift from first to last, so the praise is his. They take up the same matters as the five articles of the Remonstrance.',
    deeper: {
      body: [
        [
          'The Canons of Dort are the written decisions of the Synod. They move through four matters in order: election, the death of Christ, human sin and conversion, and the keeping of believers to the end. This card says nothing about dates or events around them, and keeps to what the Canons say.',
        ],
        [
          'The first head says that God chose people ',
          { quote: 'dort-I.7-mere-grace' },
          ', and that his choice was not founded upon foreseen faith ',
          { cite: 'dort-I.9' },
          '.',
        ],
        [
          'The second head says that the death of Christ is of infinite worth, and enough to cover the sins of the whole world ',
          { cite: 'dort-II.3' },
          '. It adds that God purposed it to save the elect ',
          { cite: 'dort-II.8' },
          '. The third and fourth heads, which are printed together, say that without the renewing grace of the Spirit people are neither able nor willing to return to God ',
          { cite: 'dort-III/IV.3-ref' },
          '. They add that God does this work in the will itself, so that a person believes for himself ',
          { cite: 'dort-III/IV.12' },
          '.',
        ],
        [
          'The fifth head says that those who are converted could not last in grace on their own strength. But God ',
          { quote: 'dort-V.3-preserves' },
          '.',
        ],
        [
          'The five articles of the Remonstrance, an Arminian statement, take up the same matters, so the two documents can be read side by side. This card reads them that way and goes no further.',
        ],
        [
          'Paul asks believers to keep the unity of the Spirit through the bond of peace. The verse is shown below. Holding a teaching firmly and holding it in peace can go together, and that reading is this card\'s own.',
        ],
      ],
      verse: 'bsb-ephesians-4-3',
      discuss: 'Think of a time your family or team disagreed but stayed together. What helped you keep the peace?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'It set out what Reformed churches teach on election, Christ\'s death, sin and grace, and being kept to the end.' },
        {
          text: 'It sided with the Remonstrance: God chose those who would believe, and grace can be resisted.',
          kind: 'tradition',
          tradition: 'arminian',
          note: [
            'This is the Arminian view, and it is not what the Canons say. The Remonstrance says that God decided to save ',
            { quote: 'remon-1-believe' },
            ', and it says of the way grace works that ',
            { quote: 'remon-4-resist' },
            '. Reformed churches say that God\'s choice did not wait on foreseen faith, and that his renewing grace does not fail.',
          ],
        },
        {
          text: 'It decided that God drags people to Christ against their will, so no one really believes.',
          kind: 'error',
          label: 'Forced faith',
          note: [
            'The Canons say that once God renews the will, ',
            { quote: 'dort-III/IV.12-believes' },
            '. His grace changes the heart. It does not bypass it.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.calvinists-argue',
    voice: 'plain',
    tone: 'wry',
    question: 'Why do Calvinists argue about this so much?',
    quip: 'Calvinists can turn one verse into a three-hour debate. The confessions ask for care, then admit that even councils can be wrong.',
    answer:
      'Partly because Calvinists like to get things right, and the doctrine has many parts. The Reformed confessions ask for care and peace in handling it. They also admit that church councils can err, which leaves the door open for more debate.',
    deeper: {
      body: [
        [
          'The Canons of Dort say that election is to be taught in the church ',
          { quote: 'dort-I.14-discretion' },
          '. They name the aims as the glory of God\'s name and the comfort of his people ',
          { cite: 'dort-I.14' },
          '. Winning a debate is not on the list.',
        ],
        [
          'The Westminster Confession calls predestination a high mystery, and it says the doctrine is to be handled with special prudence and care ',
          { cite: 'wcf-3.8' },
          '.',
        ],
        [
          'The Confession is also modest about its own kind of document. It says that all synods or councils since the apostles\' times ',
          { quote: 'wcf-31.4-err' },
          '. So they are not the rule of faith or practice, but a help in both ',
          { cite: 'wcf-31.4' },
          '. A confession that admits it can be questioned gives Calvinists plenty to talk about.',
        ],
        [
          'Paul says that a servant of the Lord must not be quarrelsome. The verse is shown below. A Calvinist who wins the argument and loses the kindness has missed the point.',
        ],
      ],
      verse: 'bsb-2-timothy-2-24',
      discuss: 'Think of an argument you had with someone you love. What would have helped you disagree and stay kind?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Partly because they care about getting it right. The confessions ask for care, and admit that councils can err.' },
        {
          text: 'They are told to win every argument. The confessions say so.',
          kind: 'error',
          label: 'Win every debate',
          note: [
            'The Canons ask that the doctrine be taught ',
            { quote: 'dort-I.14-discretion' },
            '. The Confession adds that it is to be handled with special prudence and care ',
            { cite: 'wcf-3.8' },
            '. None of this has stopped Calvinists from arguing, but the documents ask for something better.',
          ],
        },
        {
          text: 'They do not argue. The confessions settled every question.',
          kind: 'error',
          label: 'Nothing left to settle',
          note: [
            'The Confession says that all synods or councils since the apostles\' times ',
            { quote: 'wcf-31.4-err' },
            '. It says they are to be used as a help, and not made the rule of faith ',
            { cite: 'wcf-31.4' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.common-grace',
    voice: 'plain',
    tone: 'wry',
    question: 'If God saves only his chosen, why is he kind to everyone?',
    quip: 'The rain does not check the church roll first. God sends sun and rain on everyone, saved or not.',
    answer:
      'Because his kindness is wider than his saving grace. Jesus says the Father sends sun and rain on the evil and the good, and the Canons say some regard for goodness remains in fallen people. Reformed Christians call this common grace.',
    deeper: {
      body: [
        [
          'In the verse shown below, Jesus says that the Father causes his sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous. The kindness reaches people whether or not they love him.',
        ],
        [
          'Paul tells a crowd that God has not left himself without testimony, because he gives rain from heaven and fruitful seasons ',
          { cite: 'bsb-acts-14-17' },
          '. A psalm says that the LORD is good to all, and his compassion rests on all he has made ',
          { cite: 'bsb-psalm-145-9' },
          '.',
        ],
        [
          'The Canons of Dort say that since the fall people still show ',
          { quote: 'dort-III/IV.4-order' },
          '. They add that this light cannot bring anyone to a saving knowledge of God, and that people pollute it in various ways ',
          { cite: 'dort-III/IV.4' },
          '. That is why Reformed Christians keep this kindness apart from saving grace.',
        ],
        [
          'The Westminster Confession says that the works of people who do not believe may be ',
          { quote: 'wcf-16.7-good-use' },
          ', even though they do not come from a heart made pure by faith ',
          { cite: 'wcf-16.7' },
          '.',
        ],
        [
          'So God\'s kindness to everyone is real, and it is not the same as saving people. It is a reason for thanks, and for kindness in return.',
        ],
      ],
      verse: 'bsb-matthew-5-45',
      discuss: 'Think of a good thing you got today that you did not earn, like sun or a meal. Who gave it?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'His kindness reaches everyone, because his goodness is wider than the people he saves. That is called common grace.' },
        {
          text: 'His kindness to everyone shows that he will save everyone in the end.',
          kind: 'error',
          label: 'Kind means saved',
          note: [
            'Kindness to all is not the same as saving grace. The Canons say that the light which remains in people is not ',
            { quote: 'dort-III/IV.4-saving' },
            '.',
          ],
        },
        {
          text: 'It is not real kindness. God only seems kind to the people he has not chosen.',
          kind: 'error',
          label: 'No real kindness',
          note: [
            'Scripture says that the sun rises on the evil and the good ',
            { cite: 'bsb-matthew-5-45' },
            ', and that the LORD is good to all ',
            { cite: 'bsb-psalm-145-9' },
            '. The Confession says the deeds of people who do not believe may be ',
            { quote: 'wcf-16.7-good-use' },
            '.',
          ],
        },
      ],
    },
  },
  {
    id: 'pool.angels',
    voice: 'plain',
    tone: 'wry',
    question: 'Are angels predestined too?',
    quip: 'Even the angels are in the plan. Paul calls some of them elect, so the word is not only for people.',
    answer:
      'Yes, in a way. The Westminster Confession says that some angels, like some people, are predestinated to everlasting life, and Paul speaks of elect angels. This card keeps to those two texts and goes no further.',
    deeper: {
      body: [
        [
          'The Westminster Confession says that by the decree of God, ',
          { quote: 'wcf-3.3-angels' },
          '. The same section speaks of the others as foreordained to everlasting death, and this card does not go into that here.',
        ],
        [
          'The next section says that these angels and men are particularly and unchangeably designed, and that their number is certain and fixed ',
          { cite: 'wcf-3.4' },
          '.',
        ],
        [
          'In the verse shown below, Paul charges Timothy before God, Christ Jesus and the elect angels. Here the word elect is used of angels. Setting the Confession beside this verse is this card\'s own reading.',
        ],
      ],
      verse: 'bsb-1-timothy-5-21',
      discuss: 'Angels are part of what the Bible calls unseen. What helps you trust what you cannot see?',
    },
    compare: null,
    exceptions: {},
    quiz: {
      options: [
        { text: 'Yes, in a way. The Confession says some angels are predestinated to everlasting life, and Paul speaks of elect angels.' },
        {
          text: 'No. Predestination is only about people, and angels have nothing to do with it.',
          kind: 'error',
          label: 'Only people',
          note: [
            'The Confession says that ',
            { quote: 'wcf-3.3-angels' },
            '. Paul also speaks of the elect angels ',
            { cite: 'bsb-1-timothy-5-21' },
            '.',
          ],
        },
        {
          text: 'Yes, and the number of chosen angels grows or shrinks as time goes on.',
          kind: 'error',
          label: 'A changing number',
          note: [
            'The Confession says that the number of the chosen is ',
            { quote: 'wcf-3.4-number' },
            '.',
          ],
        },
      ],
    },
  },
];
export const POOL_CORE = 4;
