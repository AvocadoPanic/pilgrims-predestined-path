# e2e: browser checks for the production build

A dev-only package. It drives the Chrome (or Edge) already installed on this machine with
playwright-core against the real production build. It downloads no browser and is never
shipped to players.

## Install

    npm --prefix e2e ci --ignore-scripts

## Run

    node e2e/run.mjs smoke
    node e2e/run.mjs shell smoke

Flags: `--expect-fail` (exit 0 only if a check failed, proof the tool can fail), `--browser chrome|msedge`,
`--out <dir>` (folder for screenshots). Each group prints one JSON line, then `E2E OK` or `E2E FAIL`.
Groups live in `e2e/checks/<group>.mjs`. `node e2e/seeds.mjs` prints the scenario deck codes.

`--url <origin>` skips the build and server and runs the groups against that origin (an http or https origin).
`--dispatch` is only read by `live-moved`: it dispatches the moved workflow once (see below).

## Groups for the move to pilgrims.519green.net (Phase 8)

- `csp`: the Content Security Policy of the build, checked on the local server (and on any origin with `--url`).
  Example: `node e2e/run.mjs csp`
- `headers`: the response headers of the live origin (security, cache and type headers).
  Example: `node e2e/run.mjs headers --url https://pilgrims.519green.net`
- `moved`: the last version of the old address (the "We moved" notice and its worker stub). It builds its own sites and
  serves them locally, so it needs no network and is run with `--no-build`.
  Example: `node e2e/run.mjs moved --no-build`
- `live-moved`: the same proof on the real old address, https://avocadopanic.github.io/pilgrims-predestined-path/. Without
  `--dispatch` it is a dry run: it checks that the new origin serves a release on `origin/main`, holds a real old install
  (a worker in control and its caches filled) and stops at `OLD-HELD`. With `--dispatch` it runs
  `gh workflow run moved.yml --ref main` once, waits for the run and for Pages, then checks that the held install, a seed link
  and a missing path all end at the new address, and that other projects' caches on the old origin survive. It refuses to run
  again once the stub is live. Run it with `--dispatch` only after the go-ahead at the gate.
  Examples: `node e2e/run.mjs live-moved --no-build` and `node e2e/run.mjs live-moved --no-build --dispatch`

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
