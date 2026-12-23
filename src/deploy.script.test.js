import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Runs deploy/test/pull-test.sh, which drives deploy/bin/pilgrims-pull.sh against local
// fixture servers. The script needs real symlinks, flock and GNU tar, so it runs under bash
// on Linux and macOS (CI) and through WSL on Windows (git-bash copies instead of linking).
const TOOLS = ['python3', 'curl', 'tar', 'sha256sum', 'flock'];
// `command -v a b c` answers 0 when only some names exist, so chain one check per name.
// No quotes or $ in it: wsl.exe hands the string to a shell of its own first.
// A cold WSL VM takes about 30 s to answer the first call, so the probe waits 60 s.
const TOOL_CHECK = TOOLS.map((t) => `command -v ${t} > /dev/null`).join(' && ');

const CASES = [
  'no-release-yet',
  'happy-path',
  'relative-link',
  'no-op-same-release',
  'bad-release-id',
  'checksum-mismatch',
  'sha256-file-names-other',
  'tar-traversal',
  'tar-absolute',
  'tar-symlink',
  'missing-required-file',
  'embedded-id-mismatch',
  'smoke-fail-rollback',
  'failed-marker-holds',
  'newer-release-after-failure',
  'first-release-smoke-fail',
  'prune-keeps-3',
  'busy-lock',
  'leftover-partial-cleaned',
  'manual-rollback',
  'carry-first-release',
  'carry-previous-assets',
  'carry-no-chain',
  'carry-rollback',
  'carry-never-overwrites',
  'carry-missing-list',
  'prune-own-assets',
];

function findRunner() {
  if (process.platform === 'linux' || process.platform === 'darwin') {
    const r = spawnSync('bash', ['-c', TOOL_CHECK], { encoding: 'utf8', timeout: 60_000 });
    if (r.status === 0) return { cmd: 'bash', args: [] };
    return { why: `bash with ${TOOLS.join(', ')} is not available` };
  }
  if (process.platform === 'win32') {
    const r = spawnSync('wsl', ['bash', '-c', TOOL_CHECK], { encoding: 'utf8', timeout: 60_000 });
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
      timeout: 170_000,
    });
  }, 180_000);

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

// The units are installed by hand on the server (plan 08-06), so a test pins their text.
const read = (path) => readFileSync(path, 'utf8');
const SERVICE = read('deploy/systemd/pilgrims-pull.service');
const TIMER = read('deploy/systemd/pilgrims-pull.timer');
const SCRIPTS = [
  'deploy/bin/package-release.sh',
  'deploy/bin/pilgrims-pull.sh',
  'deploy/bin/pilgrims-rollback.sh',
];

describe('systemd units and deploy scripts', () => {
  it('runs the pull script as a hardened oneshot as james', () => {
    for (const line of [
      'Type=oneshot',
      'User=james',
      'ExecStart=/opt/519green-site/bin/pilgrims-pull.sh',
      'NoNewPrivileges=true',
      'PrivateTmp=true',
      'ProtectSystem=strict',
    ]) {
      expect(SERVICE.split('\n'), line).toContain(line);
    }
  });

  it('has one ReadWritePaths entry and it is the script default PILGRIMS_ROOT', () => {
    const lines = SERVICE.split('\n').filter((l) => l.startsWith('ReadWritePaths='));
    expect(lines).toHaveLength(1);
    const root = /PILGRIMS_ROOT:-([^}"]+)\}/.exec(read('deploy/bin/pilgrims-pull.sh'));
    expect(root, 'PILGRIMS_ROOT default in the pull script').not.toBeNull();
    expect(lines[0]).toBe(`ReadWritePaths=${root[1]}`);
    const rollback = /PILGRIMS_ROOT:-([^}"]+)\}/.exec(read('deploy/bin/pilgrims-rollback.sh'));
    expect(rollback[1]).toBe(root[1]);
  });

  it('polls every 2 minutes and survives a reboot', () => {
    const lines = TIMER.split('\n');
    expect(lines).toContain('OnUnitActiveSec=2min');
    expect(lines).toContain('Persistent=true');
    expect(lines).toContain('WantedBy=timers.target');
  });

  it.each(SCRIPTS)('%s stops on errors, has LF endings and no in-place sed', (path) => {
    const text = read(path);
    expect(text).toContain('set -euo pipefail');
    expect(text).not.toContain('\r');
    expect(text).not.toContain('sed -i');
  });

  it('keeps the harness LF and free of in-place sed', () => {
    const text = read('deploy/test/pull-test.sh');
    expect(text).not.toContain('\r');
    expect(text).not.toContain('sed -i');
  });
});
