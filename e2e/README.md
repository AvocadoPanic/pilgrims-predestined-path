# e2e: browser checks for the production build

A dev-only package. It drives the Chrome (or Edge) already installed on this machine with
playwright-core against the real production build. It downloads no browser and is never
shipped to players.

## Install

    npm --prefix e2e ci --ignore-scripts

## Run

    node e2e/run.mjs smoke
    node e2e/run.mjs shell --expect-fail

Flags: `--expect-fail` (exit 0 only if a check failed, proof the tool can fail), `--browser chrome|msedge`,
`--out <dir>` (folder for screenshots). Each group prints one JSON line, then `E2E OK` or `E2E FAIL`.
Groups live in `e2e/checks/<group>.mjs`. `node e2e/seeds.mjs` prints the scenario deck codes.

## Presets (`e2e/lib/harness.mjs`)

| Name | Size | DPR | Notes |
| --- | --- | --- | --- |
| phone | 390x844 | 3 | touch, safe-area insets 47 top and 34 bottom |
| phoneSmall | 320x568 | 2 | touch |
| phoneWide | 844x390 | 3 | touch |
| shortWide | 667x375 | 2 | touch |
| tablet | 768x1024 | 2 | touch |
| laptop | 1366x650 | 1 | mouse |
| projector | 1920x1080 | 1 | mouse |

## Rule

This package never enters the root package.json, the root lockfile or the deploy workflow.
`npm test` and `npm ci` at the repository root do not touch it.
