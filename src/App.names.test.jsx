import { describe, it, expect, vi, afterEach } from 'vitest';
import { resetHooks, render, find, findAll, textRuns } from './test-utils/hookHarness.js';

vi.mock('react', async (importOriginal) => (await import('./test-utils/hookHarness.js')).mockReact(await importOriginal()));
vi.mock('./pwa/store.js', async () => (await import('./test-utils/hookHarness.js')).mockStore());

import App from './App.jsx';
import { namesStore } from './ui/store.js';
import { PLAYER_NAMES, SETUP, narrate } from './content/copy.js';

// Quick 261213-ht7: a name typed on the setup screen names that pilgrim on the play screen.

afterEach(() => {
  namesStore.writeNames(['', '', '', '']);
  resetHooks();
});

const nameInputs = (tree) => findAll(tree, (e) => e.type === 'input' && 'data-pilgrim-name' in e.props);
const buttonByText = (tree, pred) => find(tree, (e) => e.type === 'button' && pred(textRuns(e).join('')));
const cardView = (tree) => find(tree, (e) => typeof e.type === 'function' && 'onDraw' in e.props && 'drawn' in e.props);

function open() {
  resetHooks();
  return render(App);
}
function type(tree, i, value) {
  nameInputs(tree)[i].props.onChange({ target: { value } });
  return render(App);
}
function pick(tree, n) {
  const b = buttonByText(tree, (t) => t === String(n));
  expect(b, 'count button is on screen').toBeTruthy();
  b.props.onClick();
  return render(App);
}
function start(tree) {
  const b = buttonByText(tree, (t) => t === SETUP.start);
  expect(b, 'Start is on screen').toBeTruthy();
  b.props.onClick();
  return render(App);
}

describe('pilgrim names on setup', () => {
  it('shows one empty labeled field per chosen pilgrim with the default as placeholder', () => {
    const tree = open();
    const inputs = nameInputs(tree);
    expect(inputs).toHaveLength(2);
    inputs.forEach((el, i) => {
      expect(el.props.id).toBe('pilgrim-name-' + (i + 1));
      expect(el.props.value).toBe('');
      expect(el.props.placeholder).toBe(PLAYER_NAMES[i]);
    });
  });

  it('puts a typed name on the play screen and keeps the default for a blank field', () => {
    let tree = open();
    tree = type(tree, 0, 'Ann');
    expect(nameInputs(tree)[0].props.value).toBe('Ann');
    tree = type(tree, 1, '   ');
    tree = start(tree);
    const runs = textRuns(tree);
    expect(runs).toContain('Ann');
    expect(runs).toContain(PLAYER_NAMES[1]);
    expect(runs).not.toContain(PLAYER_NAMES[0]);
    expect(runs.join('|')).toContain('Ann');
  });

  it('puts the typed name in the journal when that pilgrim draws', () => {
    let tree = open();
    tree = type(tree, 0, 'Ann');
    tree = start(tree);
    const cv = cardView(tree);
    expect(cv, 'the draw control is on screen').toBeTruthy();
    cv.props.onDraw();
    tree = render(App);
    expect(textRuns(tree).some((t) => t.startsWith('Ann: '))).toBe(true);
  });

  it('keeps a name typed in field 3 while the count changes', () => {
    let tree = open();
    tree = pick(tree, 4);
    tree = type(tree, 2, 'Cy');
    tree = pick(tree, 2);
    expect(nameInputs(tree)).toHaveLength(2);
    tree = pick(tree, 4);
    expect(nameInputs(tree)[2].props.value).toBe('Cy');
  });

  it('shows the default names everywhere when no name is typed', () => {
    let tree = open();
    tree = start(tree);
    const runs = textRuns(tree);
    expect(runs).toContain(PLAYER_NAMES[0]);
    expect(runs).toContain(PLAYER_NAMES[1]);
    expect(runs).not.toContain('Ann');
    const deal = narrate({ type: 'deal', player: 0 }, PLAYER_NAMES);
    expect(runs.join('|')).toContain(deal.msg);
  });
});
