import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { SETUP } from './content/copy.js';
import { BANNED_PHRASES, normalize, normalizeHtml } from './test-utils/bannedPhrases.js';

describe('App smoke', () => {
  it('renders the setup screen without throwing', () => {
    const html = renderToString(<App />);
    expect(html).toContain('Predestined Path');
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).toContain('>dev<');
    expect(html).not.toContain('A new version will load');
    expect(html).not.toContain('Loading the new version');
    expect(html).not.toMatch(/<button[^>]*disabled/);
    expect(html).not.toContain('Install this game');
    expect(html).not.toContain('Add to Home Screen');
  });

  it('shows the verified epigraph, the TULIP rows and the overshoot rule, with no retired phrase', () => {
    const text = normalizeHtml(renderToString(<App />));
    expect(text.length).toBeGreaterThan(500);
    expect(text).toContain(normalize('Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election.'));
    expect(text).toContain(normalize('III.24.5'));
    expect(text).toContain(normalize(SETUP.tulipLabel));
    expect(text).toContain(normalize(SETUP.overshoot));
    SETUP.tulip.forEach((r) => expect(text).toContain(normalize(r.name + ': ' + r.gloss)));
    expect(BANNED_PHRASES.filter((p) => text.includes(p))).toEqual([]);
  });

  it('puts the layout attributes and the two scale units on the setup root (D-06, D-08)', () => {
    const html = renderToString(<App />);
    expect(html).toContain('data-screen="setup"');
    expect(html).toContain('data-layout="wide"');
    expect(html).toContain('data-density="full"');
    expect(html).toContain('data-large-text="off"');
    expect(html).toContain('--u:max(1px, min(100vw / 960, 100dvh / 600))');

    // All of it sits on one element, the first one, which is the fixed root that scrolls inside itself.
    expect(html.match(/data-screen=/g)).toHaveLength(1);
    const root = html.slice(0, html.indexOf('>') + 1);
    expect(root.startsWith('<div ')).toBe(true);
    ['data-screen="setup"', 'data-layout="wide"', 'data-density="full"', 'data-large-text="off"'].forEach((a) => expect(root).toContain(a));
    expect(root).toContain('--u:max(1px, min(100vw / 960, 100dvh / 600));--t:var(--u)');
    expect(root).toContain('position:fixed');
    expect(root).toContain('height:100dvh');
    expect(root).toContain('overflow-y:auto');
    expect(root).toContain('justify-content:safe center');
  });
});
