// The question cards for the special spaces (Phase 4). Data only: this module imports nothing, and game
// modules never import it. Quote text and the citation that names its source are one record, so the words
// on a card and the place they come from cannot drift apart. Quotes are checked against the stored
// source texts in plan 04-02; the wording of every card is a draft until the user signs it off (D-15).

// Where a citation comes from. The label and suffix are shown on the card; the pieces are joined by citeLabel.
export const SOURCES = {
  wcf: { label: 'WCF', suffix: '' },
  hc: { label: 'Heidelberg Catechism', suffix: '' },
  dort: { label: 'Canons of Dort', suffix: '' },
  inst: { label: 'Calvin, Institutes', suffix: '(Beveridge)' },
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
  'dort-I.12': { src: 'dort', loc: 'I.12', quote: 'not by inquisitively prying into the secret and deep things of God' },
  'hc-Q1': { src: 'hc', loc: 'Q1', quote: 'my faithful Saviour Jesus Christ' },
  'inst-III.20.3': { src: 'inst', loc: 'III.20.3', quote: 'It was not so much for his sake as for ours.' },
  'inst-III.24.5': { src: 'inst', loc: 'III.24.5' },
  'bsb-1-john-5-13': {
    src: 'bsb',
    loc: '1 John 5:13',
    quote: 'I have written these things to you who believe in the name of the Son of God, so that you may know that you have eternal life.',
  },
  'bsb-acts-27-22': { src: 'bsb', loc: 'Acts 27:22' },
  'bsb-acts-27-31': {
    src: 'bsb',
    loc: 'Acts 27:31',
    quote: 'But Paul said to the centurion and the soldiers, "Unless these men remain with the ship, you cannot be saved."',
  },
};

// The text shown for one citation, for example "WCF 5.3" or "Acts 27:31 (BSB)". Never typed by hand on a card.
export function citeLabel(citeId) {
  const { src, loc } = CITES[citeId];
  const { label, suffix } = SOURCES[src];
  return [label, loc].filter(Boolean).join(' ') + (suffix ? ' ' + suffix : '');
}

// One record per special space, keyed by space index. A Segment is a string, { cite: citeId } or { quote: citeId }.
export const QUESTIONS = {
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
          'Calvin said that we should look at Christ: if we are joined to him, we have proof clear enough ',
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
  },
};
