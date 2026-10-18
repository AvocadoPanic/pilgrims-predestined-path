// The question cards for the special spaces (Phase 4). Data only: this module imports nothing, and game
// modules never import it. Quote text and the citation that names its source are one record, so the words
// on a card and the place they come from cannot drift apart. Quotes are checked against the stored
// source texts in plan 04-02; the wording of every card is a draft until the user signs it off (D-15).

// Where a citation comes from. The label and suffix are shown on the card; the pieces are joined by citeLabel.
export const SOURCES = {
  wcf: { label: 'WCF', suffix: '' },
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
  'inst-III.20.3': { src: 'inst', loc: 'III.20.3', quote: 'It was not so much for his sake as for ours.' },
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
