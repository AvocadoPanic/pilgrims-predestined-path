// A small runner that builds the 3D world in stages with a yield to the browser
// before the first stage and between stages (CR-02). Without it the whole world is
// made in one long task inside a React effect, which freezes the play screen. The
// pause before the first stage matters most: it lets the effect that starts a build
// return at once, so the play screen paints before any of the world exists.

// Resolves in a later task: scheduler.yield() where the browser has it (it keeps the
// continuation's priority), a zero-delay timer everywhere else.
export function yieldToMain(env = globalThis) {
  if (env.scheduler && typeof env.scheduler.yield === 'function') {
    return env.scheduler.yield();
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
