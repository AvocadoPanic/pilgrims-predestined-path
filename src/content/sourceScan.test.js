import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, sep } from 'node:path';
import { BANNED_PHRASES, OLD_PLAYER_NAMES, normalize } from '../test-utils/bannedPhrases.js';

// Guard layer 2: no retired phrase and no retired player name in the app's own source. Tests, the test
// support folder, the recorded fixture and the verse stores (src/content/verses/, whose text is checked by
// verses.coverage.test.js) are skipped, because they are allowed to name what they guard.
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(ROOT, 'src');

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

function scannedFiles() {
  const inSrc = walk(SRC).filter((f) => {
    const rel = f.slice(SRC.length + 1);
    if (rel.includes('.test.')) return false;
    if (rel.startsWith('test-utils' + sep) || rel.startsWith('__fixtures__' + sep)) return false;
    // Verse stores are published scripture, stored exactly as the source prints it (D-03). No copy scan reads them.
    if (rel.startsWith('content' + sep + 'verses' + sep)) return false;
    return true;
  });
  return [...inSrc, join(ROOT, 'index.html'), join(ROOT, 'vite.config.js')];
}

const read = (f) => readFileSync(f, 'utf8').replace(/\r/g, '');

describe('guard layer 2: non-test source files', () => {
  const files = scannedFiles();

  it('scans a real set of files (Edge ACC-05 empty)', () => {
    expect(files.length).toBeGreaterThanOrEqual(10);
    const names = files.map((f) => f.slice(ROOT.length).replace(/\\/g, '/'));
    expect(names).toContain('src/App.jsx');
    expect(names).toContain('src/content/copy.js');
    expect(names).toContain('index.html');
    expect(names).toContain('vite.config.js');
    expect(names.some((n) => n.includes('.test.'))).toBe(false);
    expect(names.some((n) => n.includes('test-utils') || n.includes('__fixtures__'))).toBe(false);
  });

  it('skips exactly the verse stores folder and still scans the card copy (BIB-04)', () => {
    const names = files.map((f) => f.slice(ROOT.length).replace(/\\/g, '/'));
    expect(names.some((n) => n.startsWith('src/content/verses/'))).toBe(false);
    expect(names).toContain('src/content/questions.js');
    // The skip is real, not vacuous: the folder exists and holds verse modules the scan would otherwise read.
    const verseFiles = walk(join(SRC, 'content', 'verses'));
    expect(verseFiles.length).toBeGreaterThanOrEqual(4);
    // Nothing else under src/content is skipped by this rule.
    const contentFiles = walk(join(SRC, 'content')).filter((f) => !f.includes('.test.') && !f.includes(sep + 'verses' + sep));
    for (const f of contentFiles) expect(files).toContain(f);
  });

  it('no file holds a retired phrase', () => {
    const hits = [];
    for (const f of files) {
      const text = normalize(read(f));
      for (const phrase of BANNED_PHRASES) if (text.includes(phrase)) hits.push(phrase + ' in ' + f.slice(ROOT.length));
    }
    expect(hits).toEqual([]);
  });

  it('no file holds a retired player name as a quoted string (ACC-06)', () => {
    const hits = [];
    for (const f of files) {
      const text = read(f);
      for (const name of OLD_PLAYER_NAMES) {
        const re = new RegExp('([\'"`])' + name + '\\1');
        if (re.test(text)) hits.push(name + ' in ' + f.slice(ROOT.length));
      }
    }
    expect(hits).toEqual([]);
  });

  it('the game title is not mistaken for a retired name', () => {
    const re = new RegExp('([\'"`])The Pilgrim\\1');
    expect(re.test('"The Pilgrim\'s"')).toBe(false);
    expect(re.test("'The Pilgrim'")).toBe(true);
  });
});
