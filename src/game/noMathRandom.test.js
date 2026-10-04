import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, sep } from 'node:path';

const SRC = fileURLToPath(new URL('..', import.meta.url));
const SKIPPED = [`${sep}test-utils${sep}`, `${sep}__fixtures__${sep}`];
const NEEDLE = 'Math.' + 'random';

// Non-test .js and .jsx files under src, excluding the test helpers and the fixtures.
const sourceFiles = () =>
  readdirSync(SRC, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.jsx?$/.test(e.name) && !e.name.includes('.test.'))
    .map((e) => join(e.parentPath, e.name))
    .filter((p) => !SKIPPED.some((s) => p.includes(s)));

describe('no Math.random in game source', () => {
  const files = sourceFiles();

  it('scans enough files for the check to mean something', () => {
    expect(files.length).toBeGreaterThanOrEqual(8);
  });

  it('finds no Math.random in any non-test source file', () => {
    const offenders = files.filter((f) => readFileSync(f, 'utf8').includes(NEEDLE));
    expect(offenders).toEqual([]);
  });
});
