// Test support: the question pool size the release gates at (QST-04). The value is the approved line-up's answer
// to Q1 (05-LINEUP.md, plan 05-02): keep the gate at 40. The seeded exhaustion test in src/game/density.test.js and
// scripts/simulate.mjs start games with a pool of this size, because src/game tests may not import src/content.
// Plan 05-27 adds the content test that asserts POOL.length is at least this number, which together give the
// shipped bound. This is the one place the number lives.
export const POOL_SIZE_GATE = 40;
