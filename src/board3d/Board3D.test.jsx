import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { resetHooks, render, find } from '../test-utils/hookHarness.js';

/* Board3D's world effect, run in node against a mocked createWorld, for review finding WR-01: a throw in the createWorld
   continuation (setLight, resize or setView after the world arrived) must be a lost world: data-world failed, onLost, and so
   the Classic board. The shared hook harness drops every effect (its useEffect is a no-op), and this test needs the first
   one, so useEffect is replaced here by a function that captures { fn, deps } and the test runs the effect itself. */

const captured = vi.hoisted(() => []);

vi.mock('react', async (importOriginal) => {
  const original = await importOriginal();
  const mocked = (await import('../test-utils/hookHarness.js')).mockReact(original);
  return {
    ...mocked,
    useEffect(fn, deps) {
      captured.push({ fn, deps });
    },
  };
});
vi.mock('./world.js', () => ({ createWorld: vi.fn() }));

import { createWorld } from './world.js';
import Board3D from './Board3D.jsx';

const tick = () => new Promise((r) => setTimeout(r, 0));

const rect = () => ({ left: 0, top: 0, width: 800, height: 600 });

function fakeWrapper() {
  const attrs = new Map();
  return {
    setAttribute: (k, v) => attrs.set(k, String(v)),
    removeAttribute: (k) => attrs.delete(k),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    getBoundingClientRect: rect,
  };
}

function fakeCanvas() {
  return { clientWidth: 800, clientHeight: 600, style: {}, getBoundingClientRect: rect };
}

/* a world whose method named by `throwing` throws; the rest are spies */
function fakeWorld(throwing = null) {
  const world = {};
  for (const name of ['setLight', 'resize', 'setView', 'dispose']) {
    world[name] = vi.fn(() => {
      if (name === throwing) throw new Error(name + ' threw');
    });
  }
  return world;
}

const PLAYERS = [0, 1, 2].map((id) => ({ id, position: 0, color: 'red' }));

function mount() {
  resetHooks();
  captured.length = 0;
  const onLost = vi.fn();
  const root = render(Board3D, {
    tier: 'high',
    layout: 'wide',
    large: false,
    reduced: false,
    players: PLAYERS,
    cur: 0,
    shownPositions: null,
    tokenMs: 0,
    lift: null,
    ride: null,
    focus: null,
    pulse: false,
    effects: [],
    targetIndex: 0,
    snapKey: 'k',
    glide: 0,
    label: 'Board',
    style: {},
    finale: 'none',
    onFinaleDone: vi.fn(),
    onSlow: vi.fn(),
    onLost,
  });
  const wrapper = fakeWrapper();
  const canvas = fakeCanvas();
  root.props.ref.current = wrapper;
  find(root, (e) => e.type === 'canvas').props.ref.current = canvas;
  expect(captured[0].deps).toEqual(['high']);
  const cleanup = captured[0].fn();
  expect(createWorld).toHaveBeenCalledTimes(1);
  expect(createWorld.mock.calls[0][0]).toBe(canvas);
  return { onLost, wrapper, cleanup };
}

let seen;

beforeEach(() => {
  seen = vi.fn();
  process.on('unhandledRejection', seen);
  vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
});

afterEach(() => {
  process.off('unhandledRejection', seen);
  vi.unstubAllGlobals();
  createWorld.mockReset();
});

describe('Board3D world effect (WR-01)', () => {
  it.each(['setLight', 'resize', 'setView'])('a throw from world.%s after the world arrives is a lost world', async (name) => {
    const world = fakeWorld(name);
    createWorld.mockReturnValue(Promise.resolve(world));
    const { onLost, wrapper, cleanup } = mount();
    await tick();
    await tick();
    expect(onLost).toHaveBeenCalledTimes(1);
    expect(wrapper.getAttribute('data-world')).toBe('failed');
    expect(wrapper.getAttribute('data-shot')).toBe('none');
    expect(seen).not.toHaveBeenCalled();
    cleanup();
    expect(world.dispose).toHaveBeenCalledTimes(1);
  });

  it('a rejection that settles after the owner left calls nothing', async () => {
    let reject;
    createWorld.mockReturnValue(new Promise((_, r) => (reject = r)));
    const { onLost, wrapper, cleanup } = mount();
    cleanup();
    reject(new Error('late'));
    await tick();
    await tick();
    expect(onLost).not.toHaveBeenCalled();
    expect(wrapper.getAttribute('data-world')).toBeNull();
    expect(seen).not.toHaveBeenCalled();
  });

  it('a healthy world is taken as before', async () => {
    const world = fakeWorld();
    createWorld.mockReturnValue(Promise.resolve(world));
    const { onLost, wrapper, cleanup } = mount();
    await tick();
    await tick();
    expect(onLost).not.toHaveBeenCalled();
    expect(wrapper.getAttribute('data-world')).toBeNull();
    expect(world.setLight).toHaveBeenCalledTimes(1);
    expect(world.setLight).toHaveBeenCalledWith(expect.any(Number), { reduced: true });
    expect(world.resize).toHaveBeenCalledWith(800, 600);
    expect(world.setView).toHaveBeenCalledWith(expect.objectContaining({ focus: 0, glideMs: 0 }));
    expect(window.addEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(seen).not.toHaveBeenCalled();
    cleanup();
    expect(world.dispose).toHaveBeenCalledTimes(1);
    expect(window.removeEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});
