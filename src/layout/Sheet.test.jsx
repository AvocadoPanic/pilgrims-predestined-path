import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import Sheet from './Sheet.jsx';
import { openDialog } from '../ui/dialog.js';
import { PLAY } from '../content/copy.js';

// The Sheet surface (UI-SPEC "Sheets and Overlays") and the openDialog helper. renderToString shows a dialog closed
// (RESEARCH Pitfall 11), so these pins check content and attributes; the phone e2e group checks the open state,
// focus, the three ways out and the return of focus.

const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

const sheetHtml = (props = {}) =>
  decoded(
    renderToString(
      <Sheet name="journal" title={PLAY.logTitle} openerId="journal-row" onClose={() => {}} closeLabel={PLAY.closeSheet} {...props}>
        <p>child text</p>
      </Sheet>,
    ),
  );

describe('Sheet', () => {
  it('renders a closed dialog named by its title, with the children and the close button', () => {
    const html = sheetHtml();
    expect(html).toMatch(/^<dialog /);
    expect(html).toContain('data-sheet="journal"');
    expect(html).toContain('aria-labelledby="sheet-title-journal"');
    expect(html).toContain(`id="sheet-title-journal"`);
    expect(html).toContain(`>${PLAY.logTitle}</h2>`);
    expect(html).toContain('<p>child text</p>');
    expect(html).toContain(`>${PLAY.closeSheet}</button>`);
    expect(html).not.toMatch(/<dialog[^>]*\sopen[\s>=]/);
  });

  it('has a scrim child, a frame and a scrolling body, and the body comes before the close button', () => {
    const html = sheetHtml();
    const at = [html.indexOf('data-scrim'), html.indexOf('data-frame'), html.indexOf('data-sheet-body'), html.indexOf('<p>child text</p>'), html.indexOf(`>${PLAY.closeSheet}<`)];
    at.forEach((i) => expect(i).toBeGreaterThan(-1));
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(html).toMatch(/data-sheet-body=""[^>]*overflow-y:auto/);
  });

  it('is a bottom sheet by default and a centered panel with variant center', () => {
    const bottom = sheetHtml();
    expect(bottom).toContain('data-variant="bottom"');
    expect(bottom).toContain('max-height:85dvh');
    expect(bottom).toContain('justify-content:flex-end');
    const center = sheetHtml({ variant: 'center' });
    expect(center).toContain('data-variant="center"');
    expect(center).toContain('width:min(calc(480 * var(--u)), calc(100vw - calc(64 * var(--u))))');
  });

  // Decision 1A (2026-12-07): a centered frame starts below the dialog's Sound button (8u from the top, 44u tall, an
  // 8u gap), so its scrim pads 60u at the top and 16u elsewhere, and the frame is at most 100dvh - 76u tall.
  it('a centered panel keeps 60u from the top and 16u from the other edges', () => {
    const center = sheetHtml({ variant: 'center' });
    expect(center).toMatch(/data-scrim=""[^>]*padding:calc\(60 \* var\(--u\)\) calc\(16 \* var\(--u\)\) calc\(16 \* var\(--u\)\)/);
    expect(center).toMatch(/data-frame=""[^>]*max-height:calc\(100dvh - calc\(76 \* var\(--u\)\)\)/);
    const bottom = sheetHtml();
    expect(bottom).toMatch(/data-scrim=""[^>]*padding:0/);
  });

  it('renders extra last inside the dialog', () => {
    const html = sheetHtml({ extra: <button type="button">extra control</button> });
    expect(html.indexOf('>extra control<')).toBeGreaterThan(html.indexOf(`>${PLAY.closeSheet}<`));
    expect(html.indexOf('>extra control<')).toBeLessThan(html.lastIndexOf('</dialog>'));
  });

  it('never sets an outline', () => {
    expect(sheetHtml()).not.toContain('outline');
  });
});

// A fake dialog that records showModal calls.
function fakeDialog(open = false) {
  const d = {
    open,
    shown: 0,
    showModal() {
      d.shown += 1;
      d.open = true;
    },
  };
  return d;
}
const fakeTarget = () => {
  const target = { focused: 0, focus() { target.focused += 1; } };
  return target;
};

describe('openDialog', () => {
  it('shows the dialog once and focuses the first target that can take focus', () => {
    const d = fakeDialog();
    const a = fakeTarget();
    const b = fakeTarget();
    openDialog(d, null, { focus: 'not a function' }, a, b);
    expect(d.shown).toBe(1);
    expect(d.open).toBe(true);
    expect(a.focused).toBe(1);
    expect(b.focused).toBe(0);
  });

  it('leaves an open dialog alone', () => {
    const d = fakeDialog(true);
    const a = fakeTarget();
    openDialog(d, a);
    expect(d.shown).toBe(0);
    expect(a.focused).toBe(0);
  });

  it('does nothing without a dialog or without showModal, and shows a dialog with no target', () => {
    expect(() => openDialog(null, fakeTarget())).not.toThrow();
    const a = fakeTarget();
    openDialog({ open: false }, a);
    expect(a.focused).toBe(0);
    const d = fakeDialog();
    openDialog(d);
    expect(d.shown).toBe(1);
  });
});
