# Phase 06 deferred items

Out-of-scope problems found while executing a plan. Each names the plan that found it and how it was shown to predate that plan.

## e2e handoff group: phone tap-guard check fails every run (found in 06-20)

- Check: `phone handoff: a tap at once leaves the handoff open 300ms later (tap guard)` in `e2e/checks/handoff.mjs:182`; the group then throws `locator.tap: Timeout 30000ms exceeded` waiting for `dialog[data-handoff][open] > button` and stops after 13 checks.
- Failed 3 runs in a row on 2026-12-06, with nothing else running, including one run with `src/layout/setupScreen.jsx`, `playScreen.jsx` and `shell.js` set back to commit a4c803a (before 06-20). So it predates 06-20. The phase notes had recorded this check as an occasional flake.
- Not yet diagnosed. Possible causes (inferred, not measured): the time between the handoff opening and the test's first tap (`checkShown` and `readPlay` run in between) now goes past the 400ms guard, or something 06-19 added to the Start and handoff taps.
- Owner: whichever plan next touches the handoff or `e2e/checks/handoff.mjs` (06-22 to 06-24 own the handoff motion).
