import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { translationControl } from './controls.jsx';
import { BIBLE } from '../content/copy.js';
import { TRANSLATION_IDS, TRANSLATIONS } from '../content/translations.js';
import { u, ACCENT } from '../ui/tokens.js';

// Render pins on the translation picker (BIB-01, D-05 as amended by D-21): three buttons in a fixed order, one pressed,
// named in full, with a helper that names the picked translation.

const NOOP = () => {};
const render = (props) => {
  const html = renderToString(<div>{translationControl({ idPrefix: 'setup', onPick: NOOP, ...props })}</div>);
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
};
const allButtonTags = (html) => [...html.matchAll(/<button[^>]*>[^<]*<\/button>/g)].map((m) => m[0]);
// The three picker buttons only: the credits button after the helper (plan 07-12) is a fourth button of its own.
const buttonTags = (html) => allButtonTags(html).filter((t) => t.includes('data-translation-option='));
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const optionOf = (tag) => attr(tag, 'data-translation-option');
const pressedOf = (html) => buttonTags(html).filter((t) => attr(t, 'aria-pressed') === 'true').map(optionOf);

describe('the translation control', () => {
  it.each(TRANSLATION_IDS)('presses exactly one button, and it is %j when that is the value', (id) => {
    const html = render({ value: id });
    expect(buttonTags(html)).toHaveLength(3);
    expect(pressedOf(html)).toEqual([id]);
  });

  it('lists the buttons in the fixed order BSB, KJV, NET, each showing its abbreviation', () => {
    const tags = buttonTags(render({ value: 'net' }));
    expect(tags.map(optionOf)).toEqual(['bsb', 'kjv', 'net']);
    expect(tags.map((t) => t.replace(/<[^>]*>/g, ''))).toEqual(['BSB', 'KJV', 'NET']);
    tags.forEach((t) => expect(attr(t, 'type')).toBe('button'));
  });

  it('names each button with its abbreviation first and the full name after it', () => {
    const tags = buttonTags(render({ value: 'net' }));
    expect(tags.map((t) => attr(t, 'aria-label'))).toEqual(['BSB, Berean Standard Bible', 'KJV, King James Version', 'NET, NET Bible']);
    tags.forEach((t) => expect(attr(t, 'aria-label').startsWith(t.replace(/<[^>]*>/g, ''))).toBe(true));
  });

  it('is a role group named by the label and described by the helper', () => {
    const html = render({ value: 'kjv', idPrefix: 'sheet' });
    const group = html.match(/<div role="group"[^>]*>/)[0];
    expect(attr(group, 'aria-labelledby')).toBe('sheet-translation-label');
    expect(attr(group, 'aria-describedby')).toBe('sheet-translation-help');
    expect(group).toContain('data-translation-group=""');
    expect(html).toContain(`<p id="sheet-translation-label"`);
    expect(html).toContain(`<p id="sheet-translation-help"`);
    expect(html).toContain(`>${BIBLE.label}<`);
  });

  it.each(TRANSLATION_IDS)('has a helper that names the full name of %j', (id) => {
    const html = render({ value: id });
    expect(html).toContain(`>${BIBLE.helper(TRANSLATIONS[id].name)}<`);
    // The other two full names are not in the helper.
    for (const other of TRANSLATION_IDS.filter((x) => x !== id)) expect(html).not.toContain(`>${BIBLE.helper(TRANSLATIONS[other].name)}<`);
  });

  it('keeps the helper out of any live region', () => {
    const html = render({ value: 'net' });
    expect(html).not.toContain('aria-live');
    expect(html).not.toContain('role="status"');
  });

  it.each(['esv', 'ESV', 'BSB', ' net', 'net ', '', 'toString', '__proto__', undefined, null, 7, {}, []])('presses the NET for the unknown value %j', (value) => {
    const html = render({ value });
    expect(buttonTags(html)).toHaveLength(3);
    expect(pressedOf(html)).toEqual(['net']);
    expect(html).toContain(`>${BIBLE.helper(TRANSLATIONS.net.name)}<`);
  });

  it('disables all three buttons together, and none otherwise', () => {
    const off = buttonTags(render({ value: 'net', disabled: true }));
    expect(off).toHaveLength(3);
    off.forEach((t) => expect(t).toContain(' disabled=""'));
    buttonTags(render({ value: 'net' })).forEach((t) => expect(t).not.toContain(' disabled'));
  });

  it('lays the group out as three equal columns with an 8u gap, so 320px and Large text keep one row', () => {
    const group = render({ value: 'net' }).match(/<div role="group"[^>]*style="([^"]*)"/)[1];
    expect(group).toContain('display:grid');
    expect(group).toContain('grid-template-columns:repeat(3, minmax(0, 1fr))');
    expect(group).toContain(`gap:${u(8)}`);
    expect(group).not.toContain('auto-fit');
  });

  it('gives each button a 44u minimum height and lets the helper wrap with no fixed height', () => {
    const html = render({ value: 'net' });
    buttonTags(html).forEach((t) => {
      expect(attr(t, 'style')).toContain(`min-height:${u(44)}`);
      expect(attr(t, 'style')).toContain('min-width:0');
    });
    const help = html.match(/<p id="setup-translation-help" style="([^"]*)"/)[1];
    expect(help).toContain('overflow-wrap:break-word');
    expect(help).not.toMatch(/(^|;)height:/);
  });

  it('returns the label, the group, the helper and the credits button, in that order', () => {
    const parts = translationControl({ value: 'net', idPrefix: 'setup', onPick: NOOP });
    expect(parts).toHaveLength(4);
    expect(parts.map((p) => p.key)).toEqual(['label', 'group', 'help', 'credits']);
  });

  // BIB-03, D-07: the fourth element is the credits button, one per place the control is built.
  describe('the credits button (plan 07-12)', () => {
    const creditsTag = (html) => allButtonTags(html).find((t) => attr(t, 'data-credits-link') !== null);

    it.each(['setup', 'settings'])('is a button with id %s-credits-link, data-credits-link and aria-haspopup dialog', (idPrefix) => {
      const html = render({ value: 'net', idPrefix });
      const tag = creditsTag(html);
      expect(tag).toBeTruthy();
      expect(attr(tag, 'id')).toBe(`${idPrefix}-credits-link`);
      expect(attr(tag, 'type')).toBe('button');
      expect(attr(tag, 'aria-haspopup')).toBe('dialog');
      expect(tag.replace(/<[^>]*>/g, '')).toBe(BIBLE.credits.button);
      expect(allButtonTags(html)).toHaveLength(4);
    });

    it('comes after the helper, so the picker keeps its three buttons and its helper before it', () => {
      const html = render({ value: 'net' });
      expect(html.indexOf('id="setup-translation-help"')).toBeLessThan(html.indexOf('id="setup-credits-link"'));
    });

    it('is outlined and muted, never gold-filled, a 44u target that wraps its text', () => {
      const style = attr(creditsTag(render({ value: 'net' })), 'style');
      expect(style).toContain('background:transparent');
      expect(style).toContain('border:1px solid');
      expect(style).not.toContain(ACCENT);
      expect(style).not.toMatch(/gradient/);
      expect(style).toContain(`min-height:${u(44)}`);
      expect(style).toContain('white-space:normal');
      expect(style).toContain('overflow-wrap:break-word');
    });

    it('calls onCredits with no argument when pressed, and does nothing without one', () => {
      const seen = [];
      const parts = translationControl({ value: 'net', idPrefix: 'setup', onPick: NOOP, onCredits: (...args) => seen.push(args) });
      parts[3].props.onClick({ type: 'click' });
      expect(seen).toEqual([[]]);
      const bare = translationControl({ value: 'net', idPrefix: 'setup', onPick: NOOP });
      expect(() => bare[3].props.onClick()).not.toThrow();
    });

    it('stays enabled while an update applies, because reading the notices changes nothing', () => {
      expect(creditsTag(render({ value: 'net', disabled: true }))).not.toContain(' disabled');
    });
  });
});
