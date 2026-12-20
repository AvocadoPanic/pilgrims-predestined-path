import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rootProps } from './shell.js';
import { layoutStore } from '../ui/store.js';
import { SCALE, PAGE_GRADIENT, FONT, TEXT } from '../ui/tokens.js';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8').replace(/\r/g, '');

describe('rootProps (UI-SPEC "Verification Hooks", D-06, D-08)', () => {
  it('phone layout: data attributes, no density, and the phone scale units', () => {
    const p = rootProps('play', { layout: 'phone', large: false });
    expect(p['data-screen']).toBe('play');
    expect(p['data-layout']).toBe('phone');
    expect('data-density' in p).toBe(false);
    expect(p['data-large-text']).toBe('off');
    expect(p.style['--u']).toBe(SCALE.phone);
    expect(p.style['--t']).toBe('var(--u)');
  });

  it('wide compact layout with large text on', () => {
    const p = rootProps('setup', { layout: 'wide-compact', large: true });
    expect(p['data-screen']).toBe('setup');
    expect(p['data-layout']).toBe('wide');
    expect(p['data-density']).toBe('compact');
    expect(p['data-large-text']).toBe('on');
    expect(p.style['--u']).toBe(SCALE.wide);
    expect(p.style['--t']).toBe('calc(var(--u) * 1.3333)');
  });

  it('wide full layout', () => {
    const p = rootProps('end', { layout: 'wide-full', large: false });
    expect(p['data-screen']).toBe('end');
    expect(p['data-layout']).toBe('wide');
    expect(p['data-density']).toBe('full');
    expect(p['data-large-text']).toBe('off');
    expect(p.style['--u']).toBe(SCALE.wide);
  });

  it('returns exactly the attributes of the contract and nothing else', () => {
    expect(Object.keys(rootProps('play', { layout: 'phone', large: false })).sort()).toEqual(['data-large-text', 'data-layout', 'data-screen', 'style']);
    expect(Object.keys(rootProps('play', { layout: 'wide-full', large: false })).sort()).toEqual(['data-density', 'data-large-text', 'data-layout', 'data-screen', 'style']);
  });

  it('data-tier and data-graphics are present when ui carries them and absent otherwise', () => {
    const on = rootProps('play', { layout: 'phone', large: false, tier: 'low', graphics: 'high' });
    expect(on['data-tier']).toBe('low');
    expect(on['data-graphics']).toBe('high');
    expect(Object.keys(on).sort()).toEqual(['data-graphics', 'data-large-text', 'data-layout', 'data-screen', 'data-tier', 'style']);
    const off = rootProps('play', { layout: 'phone', large: false });
    expect('data-tier' in off).toBe(false);
    expect('data-graphics' in off).toBe(false);
    const html = renderToString(<div {...rootProps('play', { layout: 'phone', large: false, tier: 'classic', graphics: 'auto' })} />);
    expect(html).toContain('data-tier="classic"');
    expect(html).toContain('data-graphics="auto"');
  });

  it('data-translation is present when ui carries a translation and absent otherwise (D-09)', () => {
    for (const id of ['bsb', 'kjv', 'net']) {
      const on = rootProps('play', { layout: 'phone', large: false, translation: id });
      expect(on['data-translation']).toBe(id);
      expect(Object.keys(on).sort()).toEqual(['data-large-text', 'data-layout', 'data-screen', 'data-translation', 'style']);
    }
    expect('data-translation' in rootProps('play', { layout: 'phone', large: false })).toBe(false);
    const html = renderToString(<div {...rootProps('setup', { layout: 'phone', large: false, translation: 'net' })} />);
    expect(html).toContain('data-translation="net"');
  });

  it('data-online is present when ui carries it and absent otherwise (D-15)', () => {
    expect(rootProps('play', { layout: 'phone', large: false, online: true })['data-online']).toBe('true');
    expect(rootProps('play', { layout: 'phone', large: false, online: false })['data-online']).toBe('false');
    expect('data-online' in rootProps('play', { layout: 'phone', large: false })).toBe(false);
    const html = renderToString(<div {...rootProps('play', { layout: 'phone', large: false, online: false })} />);
    expect(html).toContain('data-online="false"');
  });

  it('the root style is fixed, full height and never scrolls on its own', () => {
    expect(rootProps('play', { layout: 'phone', large: false }).style).toEqual({
      '--u': SCALE.phone,
      '--t': 'var(--u)',
      position: 'fixed',
      inset: 0,
      height: '100dvh',
      boxSizing: 'border-box',
      overflow: 'hidden',
      background: PAGE_GRADIENT,
      fontFamily: FONT,
      color: TEXT,
    });
  });

  it('each call returns a fresh style object', () => {
    const ui = { layout: 'phone', large: false };
    const a = rootProps('play', ui);
    const b = rootProps('play', ui);
    expect(a.style).not.toBe(b.style);
    a.style.overflowY = 'auto';
    expect('overflowY' in b.style).toBe(false);
  });

  it('survives renderToString with both custom properties and position fixed', () => {
    const html = renderToString(<div {...rootProps('play', { layout: 'phone', large: false })} />);
    expect(html).toContain('--u:max(1px, min(100vw / 400, 100dvh / 700))');
    expect(html).toContain('--t:var(--u)');
    expect(html).toContain('position:fixed');
    expect(html).toContain('data-screen="play"');
    expect(html).toContain('data-layout="phone"');
    expect(html).not.toContain('data-density');
    expect(html).toContain('data-large-text="off"');

    const wide = renderToString(<div {...rootProps('setup', { layout: 'wide-compact', large: true })} />);
    expect(wide).toContain('--u:max(1px, min(100vw / 960, 100dvh / 600))');
    expect(wide).toContain('--t:calc(var(--u) * 1.3333)');
    expect(wide).toContain('data-layout="wide"');
    expect(wide).toContain('data-density="compact"');
    expect(wide).toContain('data-large-text="on"');
  });

  it('shell.js reads only the tokens module', () => {
    const froms = [...read('./shell.js').matchAll(/from\s+(['"])([^'"]+)\1/g)].map((m) => m[2]);
    expect(froms).toEqual(['../ui/tokens.js']);
  });
});

describe('the layout store singleton (Edge LAY-02 empty, T-06-59)', () => {
  it('loads in Node and answers wide-full', () => {
    expect(typeof window).toBe('undefined');
    expect(layoutStore.getSnapshot()).toBe('wide-full');
    expect(layoutStore.getServerSnapshot()).toBe('wide-full');
    const off = layoutStore.subscribe(() => {});
    expect(typeof off).toBe('function');
    off();
  });

  it('feeds rootProps a wide, full-density root', () => {
    const p = rootProps('setup', { layout: layoutStore.getSnapshot(), large: false });
    expect(p['data-layout']).toBe('wide');
    expect(p['data-density']).toBe('full');
  });
});

describe('the page shell files (plan 06-04, pinned here)', () => {
  it('index.html has the exact viewport meta content', () => {
    const m = read('../../index.html').match(/<meta\s+name="viewport"\s+content="([^"]*)"/);
    expect(m, 'a viewport meta is present').toBeTruthy();
    expect(m[1]).toBe('width=device-width, initial-scale=1.0, viewport-fit=cover');
  });

  it('src/app.css holds the reduced-motion rule and the focus ring, and removes no outline', () => {
    const css = read('../app.css');
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    expect(css).toMatch(/:focus-visible\s*\{\s*outline:\s*2px solid #f0e6d3;\s*outline-offset:\s*2px;\s*\}/);
    expect(/outline(?:-width|-style)?\s*:\s*(?:none|0)\b/i.test(css)).toBe(false);
  });
});
