import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import PlateLayer from './PlateLayer.jsx';
import { PLATE_SPACES, plateText } from './plates.js';
import { QUESTION_IDX, SPACES } from '../game/board.js';
import { WAYSIDE, PLAY } from '../content/copy.js';

// The DOM layer over the 3D road (GFX-05, plan 06.1-11 and 06.1-14). Effects do not run under renderToString and there
// is no jsdom, so these pins check the markup a first render produces: what text exists, what is hidden from assistive
// technology, and which hooks the stylesheet and the e2e groups read. The per-frame placement is covered by plates.test.js
// (the pure part) and the cinematic e2e group (the live part).

const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

const players = [
  { id: 0, position: 0 },
  { id: 1, position: 0 },
  { id: 2, position: 12 },
];
const render = (props = {}) =>
  decoded(renderToString(<PlateLayer frameRef={{ current: null }} players={players} active={1} shown={null} reduced={false} effects={[]} {...props} />));

describe('PlateLayer markup', () => {
  it('draws one plate per named space, with the name the Classic board uses', () => {
    const html = render();
    for (const i of PLATE_SPACES) {
      const { text } = plateText(i);
      expect(html).toContain(text);
    }
  });

  it('starts every plate and marker hidden and click-through, so nothing shows before the first frame', () => {
    const html = render();
    const layer = html.match(/<div aria-hidden="true"[^>]*>/)[0];
    expect(layer).toContain('pointer-events:none');
    expect(html.match(/visibility:hidden/g).length).toBeGreaterThanOrEqual(PLATE_SPACES.length + players.length);
    expect(html).not.toMatch(/visibility:visible/);
  });

  it('puts the plates and markers in a layer that is aria-hidden', () => {
    const html = render();
    expect(html.startsWith('<div aria-hidden="true"')).toBe(true);
  });

  it('numbers each pilgrim from 1 and marks only the active one', () => {
    const html = render({ active: 1 });
    for (const p of players) expect(html).toMatch(new RegExp(`data-marker="${p.id}"[^>]*>${p.id + 1}</div>`));
    expect(html.match(/data-active="true"/g)).toHaveLength(1);
    expect(html).toMatch(/data-marker="1" data-active="true"/);
  });

  it('stacks pilgrims that share a space, each one slot higher than the last', () => {
    const html = render();
    expect(html).toMatch(/data-marker="0"[^>]*data-stack="0"/);
    expect(html).toMatch(/data-marker="1"[^>]*data-stack="1"/);
    expect(html).toMatch(/data-marker="2"[^>]*data-stack="0"/);
  });

  it('stacks by the space a playing move shows rather than the true one when `shown` is given', () => {
    const html = render({ shown: [5, 5, 5] });
    expect(html).toMatch(/data-marker="0"[^>]*data-stack="0"/);
    expect(html).toMatch(/data-marker="1"[^>]*data-stack="1"/);
    expect(html).toMatch(/data-marker="2"[^>]*data-stack="2"/);
  });

  it('lists every question space for assistive technology in the Classic board words', () => {
    const html = render();
    const list = html.match(/<ul role="list"[\s\S]*?<\/ul>/)[0];
    expect(list.match(/<li>/g)).toHaveLength(QUESTION_IDX.length);
    for (const n of QUESTION_IDX) expect(list).toContain(WAYSIDE.markerLabel(n, SPACES[n].color));
  });

  it('draws no floater unless the presenter has one, and each floater names its pilgrim and its bonus', () => {
    expect(render()).not.toContain('data-floater');
    const html = render({ effects: [{ kind: 'floater', id: 'f1', player: 2, n: 3 }, { kind: 'other', id: 'x' }] });
    expect(html.match(/data-floater=/g)).toHaveLength(1);
    expect(html).toMatch(/data-floater="rise"[^>]*data-floater-id="f1"[^>]*data-player="2"/);
    expect(html).toContain(PLAY.floater(3));
  });

  it('swaps the floater rise for a fade under reduced motion', () => {
    const html = render({ reduced: true, effects: [{ kind: 'floater', id: 'f1', player: 0, n: 1 }] });
    expect(html).toContain('data-floater="fade"');
    expect(html).not.toContain('data-floater="rise"');
  });

  it('ignores a floater that names no pilgrim and an effects value that is not a list', () => {
    expect(render({ effects: [{ kind: 'floater', id: 'f1', n: 1 }] })).not.toContain('data-floater');
    expect(render({ effects: undefined })).not.toContain('data-floater');
  });
});
