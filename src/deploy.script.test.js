import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';

// Runs deploy/test/pull-test.sh, which drives deploy/bin/pilgrims-pull.sh against local
// fixture servers. The script needs real symlinks, flock and GNU tar, so it runs under bash
// on Linux and macOS (CI) and through WSL on Windows (git-bash copies instead of linking).
const TOOLS = ['python3', 'curl', 'tar', 'sha256sum', 'flock'];
// `command -v a b c` answers 0 when only some names exist, so chain one check per name.
// No quotes or $ in it: wsl.exe hands the string to a shell of its own first.
const TOOL_CHECK = TOOLS.map((t) => `command -v ${t} > /dev/null`).join(' && ');

const CASES = [
  'no-release-yet',
  'happy-path',
  'relative-link',
  'no-op-same-release',
];

function findRunner() {
  if (process.platform === 'linux' || process.platform === 'darwin') {
    const r = spawnSync('bash', ['-c', TOOL_CHECK], { encoding: 'utf8', timeout: 30_000 });
    if (r.status === 0) return { cmd: 'bash', args: [] };
    return { why: `bash with ${TOOLS.join(', ')} is not available` };
  }
  if (process.platform === 'win32') {
    const r = spawnSync('wsl', ['bash', '-c', TOOL_CHECK], { encoding: 'utf8', timeout: 30_000 });
    if (r.status === 0) return { cmd: 'wsl', args: ['bash'] };
    return { why: `WSL with bash and ${TOOLS.join(', ')} is not available` };
  }
  return { why: `no bash runner for ${process.platform}` };
}

const runner = findRunner();

describe('pull script harness (deploy/test/pull-test.sh)', () => {
  if (!runner.cmd) {
    const message = `cannot run the pull-script cases: ${runner.why}`;
    if (process.env.CI) {
      it('has a bash runner on CI', () => {
        throw new Error(message);
      });
    } else {
      it.skip(message, () => {});
    }
    return;
  }

  let result;
  beforeAll(() => {
    result = spawnSync(runner.cmd, [...runner.args, 'deploy/test/pull-test.sh'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      timeout: 110_000,
    });
  }, 120_000);

  it('exits 0 and prints PULL-TEST OK', () => {
    expect(result.error, String(result.error)).toBeUndefined();
    expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
    expect(result.stdout).toContain('PULL-TEST OK');
    expect(result.stdout).not.toMatch(/^FAIL /m);
  });

  it.each(CASES)('case %s passes', (name) => {
    expect(result.stdout).toContain(`PASS ${name}\n`);
  });
});
