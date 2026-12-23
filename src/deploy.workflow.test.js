import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Text pins for .github/workflows/deploy.yml (Phase 8, D-08 to D-10): the workflow cannot be run here, so its
// shape is checked as text. The same file also pins the names live-update.mjs uses to find the live step.
const root = process.cwd();
const yml = readFileSync(join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');
const liveUpdate = readFileSync(join(root, 'e2e', 'checks', 'live-update.mjs'), 'utf8');

const lines = yml.split(/\r?\n/);
const jobsAt = lines.findIndex((l) => l === 'jobs:');

// The text of one job: from its "  <name>:" line to the next "  <name>:" line (or the end of the file).
const jobStarts = lines
  .map((l, i) => ({ l, i }))
  .filter(({ l, i }) => i > jobsAt && /^ {2}[a-z][a-z-]*:\s*$/.test(l))
  .map(({ l, i }) => ({ name: l.trim().slice(0, -1), i }));
const section = (name) => {
  const at = jobStarts.findIndex((j) => j.name === name);
  if (at < 0) return '';
  const end = at + 1 < jobStarts.length ? jobStarts[at + 1].i : lines.length;
  return lines.slice(jobStarts[at].i, end).join('\n');
};
const build = section('build');
const release = section('release');
const live = section('live');

// The text of the top-level block that starts at "<key>:" (up to the next unindented line).
const topBlock = (key) => {
  const at = lines.findIndex((l) => l === `${key}:`);
  if (at < 0) return '';
  const out = [];
  for (let i = at + 1; i < lines.length && (lines[i] === '' || /^\s/.test(lines[i])); i++) out.push(lines[i]);
  return out.join('\n');
};

const count = (text, needle) => text.split(needle).length - 1;

describe('deploy workflow shape', () => {
  it('is named Build and release and has the three jobs in order', () => {
    expect(lines[0]).toBe('name: Build and release');
    expect(jobStarts.map((j) => j.name)).toEqual(['build', 'release', 'live']);
    expect(build).not.toBe('');
    expect(release).not.toBe('');
    expect(live).not.toBe('');
  });

  it('runs on every non-docs push to main and by hand, keeping the four paths-ignore entries', () => {
    const on = topBlock('on');
    expect(on).toMatch(/push:\s*\n\s+branches: \[main\]/);
    for (const p of ["'.planning/**'", "'docs/**'", "'**/*.md'", "'.claude/**'"]) {
      expect(on).toContain(`- ${p}`);
    }
    expect(on).toContain('workflow_dispatch:');
  });

  it('grants contents: read at the top and contents: write once, on the release job only', () => {
    const perms = topBlock('permissions').split('\n').map((l) => l.trim()).filter(Boolean);
    expect(perms).toEqual(['contents: read']);
    expect(count(yml, 'contents: write')).toBe(1);
    expect(release).toContain('contents: write');
    expect(build).not.toContain('contents: write');
    expect(live).not.toContain('contents: write');
  });

  it('queues deploys instead of cancelling them', () => {
    const c = topBlock('concurrency');
    expect(c).toContain('group: release');
    expect(c).toContain('cancel-in-progress: false');
  });

  it('has no GitHub Pages job, permission or action (the old address keeps the Phase 7 build)', () => {
    for (const s of ['actions/configure-pages', 'actions/upload-pages-artifact', 'actions/deploy-pages', 'pages: write', 'id-token: write']) {
      expect(yml, s).not.toContain(s);
    }
  });

  it('builds behind the tests: npm ci, npm test, npm run build, then the packager, in that order', () => {
    const at = ['npm ci', 'npm test', 'npm run build', 'package-release.sh'].map((s) => build.indexOf(s));
    expect(at.every((n) => n >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(build).toContain('bash deploy/bin/package-release.sh "$GITHUB_SHA" dist release-out');
    expect(existsSync(join(root, 'deploy', 'bin', 'package-release.sh'))).toBe(true);
  });

  it('runs no npm code in the release job, which holds the write token', () => {
    expect(release).not.toContain('npm ');
    expect(release).not.toContain('npx ');
  });

  it('does not persist checkout credentials', () => {
    expect(yml).toContain('persist-credentials: false');
  });

  it('pins every action to a 40-character commit SHA with a version comment', () => {
    const uses = lines.filter((l) => /^\s*-?\s*uses:/.test(l));
    expect(uses.length).toBeGreaterThanOrEqual(4);
    for (const l of uses) expect(l.trim(), l).toMatch(/uses: [\w.-]+\/[\w.-]+@[0-9a-f]{40} # v\d/);
  });

  it('publishes one draft release, then publishes it and marks it latest', () => {
    expect(release).toMatch(/gh release create [^\n]*--draft/);
    expect(release).toMatch(/gh release edit [^\n]*--draft=false/);
    expect(release).toContain('release-out/pilgrims-site.tar.gz');
    expect(release).toContain('release-out/pilgrims-site.tar.gz.sha256');
    expect(release).toContain('release-out/release.txt');
    expect(release).toMatch(/GH_TOKEN: \$\{\{ github\.token \}\}/);
    expect(release).toMatch(/TAG="b\$\{GITHUB_RUN_NUMBER\}\.\$\{GITHUB_RUN_ATTEMPT\}-\$\{GITHUB_SHA::7\}"/);
  });

  it('polls the new origin until release.txt equals the pushed commit, then checks files and headers', () => {
    expect(live).toContain('https://pilgrims.519green.net/');
    expect(live).toMatch(/release\.txt\?cb=/);
    expect(live).toContain('= "$GITHUB_SHA"');
    expect(live).toContain('seq 1 60');
    expect(live).toContain('exit 1');
    for (const f of ['manifest.webmanifest', 'sw.js', 'pwa-192x192.png', 'pwa-512x512.png', 'maskable-icon-512x512.png', 'apple-touch-icon-180x180.png', 'favicon.svg']) {
      expect(live, f).toContain(f);
    }
    expect(live).toContain('assets/index-');
    expect(live).toContain('^cache-control: no-cache');
    expect(live).toContain("^content-security-policy: default-src 'self'");
    expect(live).toContain('^strict-transport-security: max-age=31536000');
  });

  it('never sets PPP_BASE and never reads a repository secret', () => {
    expect(yml).not.toContain('PPP_BASE');
    expect(yml).not.toContain('secrets.');
  });
});

describe('live-update.mjs and deploy.yml agree on the workflow and step names', () => {
  const constant = (name) => {
    const m = liveUpdate.match(new RegExp(`const ${name} = '([^']+)';`));
    return m ? m[1] : null;
  };
  const stepNames = [...yml.matchAll(/^\s*-\s*name:\s*(.+?)\s*$/gm)].map((m) => m[1]);

  it('DEPLOY_WORKFLOW equals the workflow name', () => {
    const name = lines[0].replace(/^name:\s*/, '');
    expect(constant('DEPLOY_WORKFLOW')).toBe(name);
  });

  it('SMOKE_STEP equals the name of the live step', () => {
    expect(constant('SMOKE_STEP')).toBe('Live check on pilgrims.519green.net');
    expect(stepNames).toContain(constant('SMOKE_STEP'));
    expect(live).toContain(`- name: ${constant('SMOKE_STEP')}`);
  });
});
