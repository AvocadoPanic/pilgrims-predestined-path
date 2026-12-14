// A small runner that builds the 3D world in stages with a yield to the browser
// before the first stage and between stages (CR-02). Without it the whole world is
// made in one long task inside a React effect, which freezes the play screen. The
// pause before the first stage matters most: it lets the effect that starts a build
// return at once, so the play screen paints before any of the world exists.

// Resolves in a later task, after the browser has had a frame (CR-02). A chain of continuations that run back to back
// (scheduler.yield() keeps the continuation at the front of its queue, a zero-delay timer is due at once) keeps the main
// thread so busy that the browser never gets to start the next frame or to hand a waiting touch to the page: with the world
// built that way a tap sent 150 ms after the Pass-to dialog's first frame reached it 830 to 930 ms after that frame, and with
// each yield waiting for the next frame it reached it 240 to 260 ms after (Classic: 190 to 230; plan 06.1-34, the handoff
// check). So the pause is a frame: requestAnimationFrame, then a zero-delay timer so the continuation runs after that
// frame's work. A hidden tab never runs animation frames, so a 100 ms timer ends the wait too. Without
// requestAnimationFrame (Node, tests) it is a zero-delay timer.
export const FRAME_WAIT_MS = 100;
export function yieldToMain(env = globalThis) {
  if (typeof env.requestAnimationFrame === 'function') {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve();
      };
      env.requestAnimationFrame(() => env.setTimeout(finish, 0));
      env.setTimeout(finish, FRAME_WAIT_MS);
    });
  }
  return new Promise((resolve) => {
    env.setTimeout(resolve, 0);
  });
}

const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// stages: [{ name, run }], run may return a promise (awaited).
// Pauses once before the first stage and between stages, never after the last.
// Checks signal.aborted before every stage and after every pause and then returns
// false without running anything more. Calls measure(name, startMs, endMs) after
// each stage that ran. Returns true when every stage ran; a stage that throws (or
// returns a rejected promise) rejects the returned promise and no later stage runs.
// A stage may push more stages onto the list while it runs (the list is read live), and measure reads a stage's name after it
// ran, so one object can stand for many steps and name itself for the step it just did (world.js builds the world this way).
export async function runStages(stages, { signal, pause = yieldToMain, measure, now = clock } = {}) {
  for (let i = 0; i < stages.length; i += 1) {
    if (signal && signal.aborted) return false;
    await pause();
    if (signal && signal.aborted) return false;
    const stage = stages[i];
    const start = now();
    await stage.run();
    const end = now();
    if (measure) measure(stage.name, start, end);
  }
  return true;
}
