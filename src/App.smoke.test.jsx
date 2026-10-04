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
});
