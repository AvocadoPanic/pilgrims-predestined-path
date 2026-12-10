import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname, resolve, relative, sep } from 'node:path';

/* Two import boundaries, held by a source scan (D-04 and seeded determinism):
   1. three.js reaches the page only through the lazy chunk. Nothing in src/layout, src/ui, App.jsx or main.jsx may
      statically import 'three', board3d/world.js or board3d/Board3D.jsx (the root of that chunk). A dynamic import() is
      how the chunk is meant to load, so it is allowed.
   2. The 3D code never reads the deck stream. Nothing in src/board3d may import src/game/rng.js, statically or not.
   Test files are skipped, as in noMathRandom.test.js: they are not part of the bundle. */

const SRC = fileURLToPath(new URL('..', import.meta.url));
const RNG = join(SRC, 'game', 'rng.js');
const WORLD = join(SRC, 'board3d', 'world.js');
const BOARD3D = join(SRC, 'board3d', 'Board3D.jsx');

const isSource = (name) => /\.jsx?$/.test(name) && !name.includes('.test.');

const filesUnder = (dir) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && isSource(e.name))
    .map((e) => join(e.parentPath, e.name));

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');

/* Module specifiers of static imports: `import x from 'a'`, `import { a,\n b } from 'a'`, `import 'a'` and
   `export ... from 'a'`. A call written import( is not matched. */
const STATIC = /(?:^|[;}\n])\s*(?:import|export)\s+(?:[\w*\s{},$]+?\s+from\s+)?(['"])([^'"\n]+)\1/g;
const DYNAMIC = /\bimport\s*\(\s*(['"])([^'"\n]+)\1\s*\)/g;

const specifiers = (text, pattern) => [...stripComments(text).matchAll(pattern)].map((m) => m[2]);
export const staticSpecifiers = (text) => specifiers(text, STATIC);
export const dynamicSpecifiers = (text) => specifiers(text, DYNAMIC);

const stripExt = (p) => p.replace(/\.jsx?$/, '');

// True when the specifier, written in `file`, names the module at `target`.
const resolvesTo = (spec, file, target) => {
  if (!spec.startsWith('.')) return false;
  return stripExt(resolve(dirname(file), spec)) === stripExt(target);
};

const isThree = (spec) => spec === 'three' || spec.startsWith('three/');

const rel = (p) => relative(SRC, p).split(sep).join('/');

/* Files whose static imports reach three.js or the root of the lazy chunk. */
const threeOffenders = (files) =>
  files
    .filter((f) =>
      staticSpecifiers(readFileSync(f, 'utf8')).some(
        (s) => isThree(s) || resolvesTo(s, f, WORLD) || resolvesTo(s, f, BOARD3D),
      ),
    )
    .map(rel)
    .sort();

/* Files in the 3D code that import the deck generator, however they load it. */
const rngOffenders = (files) =>
  files
    .filter((f) => {
      const text = readFileSync(f, 'utf8');
      return [...staticSpecifiers(text), ...dynamicSpecifiers(text)].some((s) => resolvesTo(s, f, RNG));
    })
    .map(rel)
    .sort();

const outsideBoard3d = [
  ...filesUnder(join(SRC, 'layout')),
  ...filesUnder(join(SRC, 'ui')),
  ...['App.jsx', 'main.jsx'].map((n) => join(SRC, n)).filter((p) => existsSync(p)),
];
const insideBoard3d = filesUnder(join(SRC, 'board3d'));

describe('the scan reads imports correctly', () => {
  it('sees a static import in each form and ignores dynamic calls and comments', () => {
    const text = [
      "import * as THREE from 'three';",
      "import { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';",
      "import 'three';",
      "import {\n  a,\n  b,\n} from '../board3d/world.js';",
      "export { x } from './rng.js';",
      "const Board3D = lazy(() => import('../board3d/Board3D.jsx'));",
      "// import hidden from 'three';",
      "/* import hidden2 from 'three';\n   import hidden3 from 'three'; */",
      "   * import hidden4 from 'three';",
    ].join('\n');
    expect(staticSpecifiers(text)).toEqual([
      'three',
      'three/src/renderers/WebGLRenderer.js',
      'three',
      '../board3d/world.js',
      './rng.js',
    ]);
    expect(dynamicSpecifiers(text)).toEqual(['../board3d/Board3D.jsx']);
  });

  it('resolves a relative specifier to the module it names, with or without the extension', () => {
    expect(resolvesTo('../game/rng.js', join(SRC, 'board3d', 'x.js'), RNG)).toBe(true);
    expect(resolvesTo('../game/rng', join(SRC, 'board3d', 'x.js'), RNG)).toBe(true);
    expect(resolvesTo('./rng.js', join(SRC, 'game', 'engine.js'), RNG)).toBe(true);
    expect(resolvesTo('../game/engine.js', join(SRC, 'board3d', 'x.js'), RNG)).toBe(false);
    expect(resolvesTo('rng.js', join(SRC, 'game', 'engine.js'), RNG)).toBe(false);
  });
});

describe('three.js only through the lazy chunk (D-04)', () => {
  it('scans files in each of src/layout and src/ui, and App.jsx and main.jsx', () => {
    const names = outsideBoard3d.map(rel);
    expect(names.some((n) => n.startsWith('layout/'))).toBe(true);
    expect(names.some((n) => n.startsWith('ui/'))).toBe(true);
    expect(names).toContain('App.jsx');
    expect(names).toContain('main.jsx');
  });

  it('finds no static import of three, board3d/world.js or board3d/Board3D.jsx outside src/board3d', () => {
    expect(threeOffenders(outsideBoard3d)).toEqual([]);
  });

  it('still loads the 3D chunk with a dynamic import from the play screen', () => {
    const playScreen = join(SRC, 'layout', 'playScreen.jsx');
    expect(dynamicSpecifiers(readFileSync(playScreen, 'utf8'))).toContain('../board3d/Board3D.jsx');
  });
});

describe('the 3D code never reads the deck stream (seeded determinism)', () => {
  it('scans files under src/board3d', () => {
    expect(insideBoard3d.length).toBeGreaterThanOrEqual(1);
  });

  it('finds no import of src/game/rng.js under src/board3d', () => {
    expect(rngOffenders(insideBoard3d)).toEqual([]);
  });
});
