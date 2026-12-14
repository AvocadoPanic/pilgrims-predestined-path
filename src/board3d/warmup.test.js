import { describe, it, expect, vi, afterEach } from 'vitest';
import { BackSide, BoxGeometry, DirectionalLight, DoubleSide, FogExp2, FrontSide, Group, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial, Object3D, OrthographicCamera, PMREMGenerator, PerspectiveCamera, REVISION, Scene, ShaderMaterial, Sprite, Texture } from 'three';
import { WARM_LIMIT_MS, asShadowPass, depthVariant, materialJobs, pmremMaterials, sceneParts, shadowPassJob, warmPrograms } from './warmup.js';

// A renderer with only what warmPrograms touches: the bound target and compileAsync. Every call is recorded in order.
const fakeRenderer = (compile) => {
  let current = null;
  const calls = [];
  return {
    calls,
    getRenderTarget: () => current,
    setRenderTarget: (t) => {
      current = t;
      calls.push(['set', t]);
    },
    compileAsync: (object, camera, targetScene) => {
      calls.push(['compile', current, object, camera, targetScene]);
      return compile(object, camera, targetScene);
    },
  };
};

afterEach(() => {
  vi.useRealTimers();
});

describe('depthVariant: the depth material WebGLShadowMap draws a caster with', () => {
  it('flips the side the way three does: front to back, back to front, double stays double', () => {
    const cache = new Map();
    expect(depthVariant(new MeshStandardMaterial({ side: FrontSide }), cache).side).toBe(BackSide);
    expect(depthVariant(new MeshStandardMaterial({ side: BackSide }), cache).side).toBe(FrontSide);
    expect(depthVariant(new MeshStandardMaterial({ side: DoubleSide }), cache).side).toBe(DoubleSide);
  });

  it('gives a set shadowSide as it is', () => {
    const cache = new Map();
    const m = new MeshStandardMaterial({ side: FrontSide });
    m.shadowSide = DoubleSide;
    expect(depthVariant(m, cache).side).toBe(DoubleSide);
  });

  it('is a MeshDepthMaterial with the default depth packing', () => {
    const v = depthVariant(new MeshStandardMaterial(), new Map());
    expect(v).toBeInstanceOf(MeshDepthMaterial);
    expect(v.depthPacking).toBe(new MeshDepthMaterial().depthPacking);
  });

  it('copies map and alphaTest, and gives alphaToCoverage an alphaTest of 0.5', () => {
    const cache = new Map();
    const map = new Texture();
    const a = depthVariant(new MeshStandardMaterial({ map, alphaTest: 0.3 }), cache);
    expect(a.map).toBe(map);
    expect(a.alphaTest).toBe(0.3);
    const m = new MeshStandardMaterial({ map });
    m.alphaToCoverage = true;
    expect(depthVariant(m, cache).alphaTest).toBe(0.5);
  });

  it('keeps one instance for the same fields and another for a different side', () => {
    const cache = new Map();
    const a = depthVariant(new MeshStandardMaterial({ side: FrontSide }), cache);
    const b = depthVariant(new MeshBasicMaterial({ side: FrontSide }), cache);
    const c = depthVariant(new MeshStandardMaterial({ side: DoubleSide }), cache);
    expect(b).toBe(a);
    expect(c).not.toBe(a);
    expect(cache.size).toBe(2);
    expect(new Set(cache.values())).toEqual(new Set([a, c]));
  });
});

describe('asShadowPass: casters draw with their depth variants while fn runs', () => {
  const build = () => {
    const root = new Group();
    const parent = new Group();
    const casterMat = new MeshStandardMaterial();
    const hiddenMat = new MeshStandardMaterial({ side: DoubleSide });
    const plainMat = new MeshStandardMaterial();
    const caster = new Mesh(new BoxGeometry(), casterMat);
    caster.castShadow = true;
    const hidden = new Mesh(new BoxGeometry(), hiddenMat);
    hidden.castShadow = true;
    parent.visible = false;
    parent.add(hidden);
    const plain = new Mesh(new BoxGeometry(), plainMat);
    const arr = [new MeshStandardMaterial(), new MeshStandardMaterial({ side: BackSide })];
    const multi = new Mesh(new BoxGeometry(), arr);
    multi.castShadow = true;
    root.add(caster, parent, plain, multi);
    return { root, caster, hidden, plain, multi, casterMat, hiddenMat, plainMat, arr, parent };
  };

  it('draws a caster and a hidden caster with depth variants, a non-caster as it was, and changes no visibility', () => {
    const w = build();
    const cache = new Map();
    let seen = null;
    const result = asShadowPass(w.root, cache, () => {
      seen = {
        caster: w.caster.material,
        hidden: w.hidden.material,
        plain: w.plain.material,
        multi: w.multi.material,
        parentVisible: w.parent.visible,
        hiddenVisible: w.hidden.visible,
      };
      return 'done';
    });
    expect(result).toBe('done');
    expect(seen.caster).toBeInstanceOf(MeshDepthMaterial);
    expect(seen.hidden).toBeInstanceOf(MeshDepthMaterial);
    expect(seen.hidden.side).toBe(DoubleSide);
    expect(seen.plain).toBe(w.plainMat);
    expect(Array.isArray(seen.multi)).toBe(true);
    expect(seen.multi.map((m) => m.side)).toEqual([BackSide, FrontSide]);
    expect(seen.parentVisible).toBe(false);
    expect(seen.hiddenVisible).toBe(true);
  });

  it('restores every material after fn', () => {
    const w = build();
    asShadowPass(w.root, new Map(), () => {});
    expect(w.caster.material).toBe(w.casterMat);
    expect(w.hidden.material).toBe(w.hiddenMat);
    expect(w.plain.material).toBe(w.plainMat);
    expect(w.multi.material).toBe(w.arr);
    expect(w.multi.material[0]).toBe(w.arr[0]);
  });

  it('restores every material when fn throws, and lets the error through', () => {
    const w = build();
    expect(() =>
      asShadowPass(w.root, new Map(), () => {
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(w.caster.material).toBe(w.casterMat);
    expect(w.hidden.material).toBe(w.hiddenMat);
    expect(w.multi.material).toBe(w.arr);
  });
});

describe('warmPrograms: every job compiled with its own target, the previous target put back', () => {
  const camera = new PerspectiveCamera();
  const job = (name, extra = {}) => ({ object: { name }, camera, ...extra });

  it('binds each job target for its compile and restores the previous target after each', async () => {
    const before = { name: 'before' };
    const rt = { name: 'rt' };
    const r = fakeRenderer(() => Promise.resolve());
    r.setRenderTarget(before);
    r.calls.length = 0;
    const scene = new Scene();
    const out = await warmPrograms(r, [job('a', { target: rt, targetScene: scene }), job('b')]);
    expect(out).toEqual({ timedOut: false });
    const compiles = r.calls.filter((c) => c[0] === 'compile');
    expect(compiles.map((c) => [c[1], c[2].name, c[4]])).toEqual([
      [rt, 'a', scene],
      [null, 'b', null],
    ]);
    expect(r.getRenderTarget()).toBe(before);
    // the target is back to the previous one right after each compile call, before the next job's compile
    const order = r.calls.map((c) => (c[0] === 'set' ? `set:${c[1] && c[1].name}` : `compile:${c[2].name}`));
    expect(order).toEqual(['set:rt', 'compile:a', 'set:before', 'set:null', 'compile:b', 'set:before']);
  });

  it('runs a job inside its around(fn) when given', async () => {
    const r = fakeRenderer(() => Promise.resolve());
    const log = [];
    const around = (fn) => {
      log.push('in');
      try {
        return fn();
      } finally {
        log.push('out');
      }
    };
    await warmPrograms(r, [{ ...job('a'), around }]);
    expect(log).toEqual(['in', 'out']);
    expect(r.calls.filter((c) => c[0] === 'compile').length).toBe(1);
  });

  it('issues every job before any of them settles', async () => {
    const r = fakeRenderer(() => new Promise(() => {}));
    const done = warmPrograms(r, [job('a'), job('b'), job('c')], { limitMs: 10, setTimer: (fn) => fn() && 0 });
    expect(r.calls.filter((c) => c[0] === 'compile').length).toBe(3);
    await done;
  });

  it('resolves timedOut true at limitMs when a compile never settles', async () => {
    vi.useFakeTimers();
    const r = fakeRenderer(() => new Promise(() => {}));
    let result = null;
    warmPrograms(r, [job('a')]).then((v) => {
      result = v;
    });
    await vi.advanceTimersByTimeAsync(WARM_LIMIT_MS - 1);
    expect(result).toBeNull();
    await vi.advanceTimersByTimeAsync(2);
    expect(result).toEqual({ timedOut: true });
  });

  it('counts a job that throws as done, never rejects, and still restores the target', async () => {
    const before = { name: 'before' };
    const r = fakeRenderer((object) => {
      if (object.name === 'bad') throw new Error('no context');
      return Promise.resolve();
    });
    r.setRenderTarget(before);
    const out = await warmPrograms(r, [job('bad', { target: { name: 'rt' } }), job('ok')]);
    expect(out).toEqual({ timedOut: false });
    expect(r.getRenderTarget()).toBe(before);
    expect(r.calls.filter((c) => c[0] === 'compile').length).toBe(2);
  });

  it('counts a rejected compile as done', async () => {
    const r = fakeRenderer(() => Promise.reject(new Error('lost')));
    await expect(warmPrograms(r, [job('a')])).resolves.toEqual({ timedOut: false });
  });

  it('resolves with no jobs', async () => {
    await expect(warmPrograms(fakeRenderer(() => Promise.resolve()), [])).resolves.toEqual({ timedOut: false });
  });
});

describe('warmPrograms with pause and signal: each job is issued in a task of its own', () => {
  const camera = new PerspectiveCamera();
  const job = (name) => ({ object: { name }, camera });
  const names = (r) => r.calls.filter((c) => c[0] === 'compile').map((c) => c[2].name);

  it('issues the first job at once and awaits pause before each later one, with the target put back after each', async () => {
    const before = { name: 'before' };
    const r = fakeRenderer(() => Promise.resolve());
    r.setRenderTarget(before);
    const events = [];
    const waits = [];
    const pause = () => {
      events.push(`pause after ${names(r).length}`);
      return new Promise((resolve) => waits.push(resolve));
    };
    let result = null;
    warmPrograms(r, [job('a'), job('b'), job('c')], { pause }).then((v) => {
      result = v;
    });
    expect(names(r)).toEqual(['a']);
    expect(events).toEqual(['pause after 1']);
    waits[0]();
    await Promise.resolve();
    await Promise.resolve();
    expect(names(r)).toEqual(['a', 'b']);
    expect(r.getRenderTarget()).toBe(before);
    waits[1]();
    await vi.waitFor(() => expect(result).toEqual({ timedOut: false }));
    expect(names(r)).toEqual(['a', 'b', 'c']);
    expect(events).toEqual(['pause after 1', 'pause after 2']);
    expect(r.getRenderTarget()).toBe(before);
  });

  it('does not resolve before the last job is issued, even when the limit has passed', async () => {
    const r = fakeRenderer(() => new Promise(() => {}));
    let release = null;
    const pause = () => new Promise((resolve) => {
      release = resolve;
    });
    let result = null;
    warmPrograms(r, [job('a'), job('b')], { pause, limitMs: 0, setTimer: (fn) => fn() && 0 }).then((v) => {
      result = v;
    });
    await Promise.resolve();
    await Promise.resolve();
    expect(result).toBeNull();
    release();
    await vi.waitFor(() => expect(result).toEqual({ timedOut: true }));
    expect(names(r)).toEqual(['a', 'b']);
  });

  it('issues no later job after an abort seen after a pause, and resolves aborted without rejecting', async () => {
    const before = { name: 'before' };
    const r = fakeRenderer(() => Promise.resolve());
    r.setRenderTarget(before);
    const ctl = new AbortController();
    let pauses = 0;
    const pause = async () => {
      pauses += 1;
      if (pauses === 2) ctl.abort();
    };
    const out = await warmPrograms(r, [job('a'), job('b'), job('c'), job('d')], { pause, signal: ctl.signal });
    expect(out).toEqual({ timedOut: false, aborted: true });
    expect(names(r)).toEqual(['a', 'b']);
    expect(r.getRenderTarget()).toBe(before);
  });

  it('with ahead, issues a job only when the job ahead + 1 before it has settled', async () => {
    const resolvers = [];
    const r = fakeRenderer(() => new Promise((resolve) => resolvers.push(resolve)));
    const flush = async () => {
      for (let i = 0; i < 8; i += 1) await Promise.resolve();
    };
    warmPrograms(r, [job('a'), job('b'), job('c'), job('d')], { pause: async () => {}, ahead: 1 });
    await flush();
    expect(names(r)).toEqual(['a', 'b']);
    resolvers[0]();
    await flush();
    expect(names(r)).toEqual(['a', 'b', 'c']);
    resolvers[1]();
    await flush();
    expect(names(r)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('with ahead, stops waiting at the limit and issues the rest', async () => {
    vi.useFakeTimers();
    const r = fakeRenderer(() => new Promise(() => {}));
    let result = null;
    warmPrograms(r, [job('a'), job('b'), job('c')], { pause: async () => {}, ahead: 0, limitMs: 1000 }).then((v) => {
      result = v;
    });
    await vi.advanceTimersByTimeAsync(500);
    expect(names(r)).toEqual(['a']);
    await vi.advanceTimersByTimeAsync(600);
    expect(names(r)).toEqual(['a', 'b', 'c']);
    expect(result).toEqual({ timedOut: true });
  });

  it('with slice, pauses only when a slice has passed since the last pause, so cheap jobs share a task', async () => {
    let clock = 0;
    const r = fakeRenderer(() => {
      clock += 10;
      return Promise.resolve();
    });
    let pauses = 0;
    const out = await warmPrograms(r, [job('a'), job('b'), job('c'), job('d'), job('e'), job('f'), job('g')], {
      pause: async () => {
        pauses += 1;
      },
      slice: 25,
      now: () => clock,
    });
    expect(out).toEqual({ timedOut: false });
    expect(names(r)).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g']);
    // a at 0 to 10, b to 20, c to 30; the pause before d (30 since the start), then d, e, f; the pause before g
    expect(pauses).toBe(2);
  });

  it('without pause every job is issued in the same call, as before', () => {
    const r = fakeRenderer(() => new Promise(() => {}));
    warmPrograms(r, [job('a'), job('b'), job('c')], { limitMs: 10, setTimer: () => 0 });
    expect(names(r)).toEqual(['a', 'b', 'c']);
  });

  it('a pause that throws does not stop the later jobs', async () => {
    const r = fakeRenderer(() => Promise.resolve());
    const out = await warmPrograms(r, [job('a'), job('b')], {
      pause: () => {
        throw new Error('no scheduler');
      },
    });
    expect(out).toEqual({ timedOut: false });
    expect(names(r)).toEqual(['a', 'b']);
  });
});

describe('pmremMaterials: the two programs a PMREM from a scene links, made without drawing', () => {
  // a renderer whose every method throws: building the materials must not touch it
  const stub = new Proxy(
    {},
    {
      get(_, name) {
        throw new Error(`renderer.${String(name)} used`);
      },
    },
  );

  it('is pinned to the three it was written for: an upgrade fails here so pmremMaterials is re-checked', () => {
    // pmremMaterials reads PMREMGenerator._applyPMREM, _ggxMaterial, _integrationMaterial and _sourceTarget
    // (node_modules/three/src/extras/PMREMGenerator.js:60-77 and :390-435); re-read them before changing this number
    expect(REVISION).toBe('187');
  });

  it('returns the generator\'s own GGX and integration materials and leaves _sourceTarget null', () => {
    const pmrem = new PMREMGenerator(stub);
    const out = pmremMaterials(pmrem);
    expect(out.length).toBe(2);
    expect(out[0]).toBeInstanceOf(ShaderMaterial);
    expect(out[1]).toBeInstanceOf(ShaderMaterial);
    expect(out[0].name).toBe('PMREMGGXConvolution');
    expect(out[1].name).toBe('PMREMGGXIntegration');
    expect(out[0]).toBe(pmrem._ggxMaterial);
    expect(out[1]).toBe(pmrem._integrationMaterial);
    expect(pmrem._sourceTarget).toBeNull();
  });

  it('returns the same two instances the second time', () => {
    const pmrem = new PMREMGenerator(stub);
    const a = pmremMaterials(pmrem);
    const b = pmremMaterials(pmrem);
    expect(b[0]).toBe(a[0]);
    expect(b[1]).toBe(a[1]);
  });

  it('returns [] and does not throw for an object without the private fields', () => {
    expect(pmremMaterials({})).toEqual([]);
    expect(pmremMaterials(null)).toEqual([]);
    expect(pmremMaterials({ _applyPMREM() { throw new Error('changed'); }, _ggxMaterial: null, _integrationMaterial: null, _sourceTarget: null })).toEqual([]);
  });
});

describe('materialJobs target option', () => {
  it('puts the target on every job, and null when there is no option', () => {
    const a = new MeshBasicMaterial();
    const b = new MeshBasicMaterial();
    const rt = { name: 'rt' };
    const withTarget = materialJobs([a, b], { target: rt });
    expect(withTarget.jobs.map((j) => j.target)).toEqual([rt, rt]);
    const without = materialJobs([a]);
    expect(without.jobs[0].target).toBeNull();
    withTarget.dispose();
    without.dispose();
  });
});

describe('materialJobs: one throwaway quad per material', () => {
  it('makes a job per material, each on its own mesh with that material and the one shared orthographic camera', () => {
    const a = new MeshBasicMaterial();
    const b = new MeshBasicMaterial();
    const { jobs, dispose } = materialJobs([a, b]);
    expect(jobs.length).toBe(2);
    expect(jobs[0].object).toBeInstanceOf(Mesh);
    expect(jobs[0].object.material).toBe(a);
    expect(jobs[1].object.material).toBe(b);
    expect(jobs[0].object).not.toBe(jobs[1].object);
    expect(jobs[0].camera).toBeInstanceOf(OrthographicCamera);
    expect(jobs[1].camera).toBe(jobs[0].camera);
    dispose();
  });

  it('dispose frees the geometries and leaves the materials alone', () => {
    const a = new MeshBasicMaterial();
    const { jobs, dispose } = materialJobs([a]);
    const geometry = jobs[0].object.geometry;
    const onGeometry = vi.fn();
    const onMaterial = vi.fn();
    geometry.addEventListener('dispose', onGeometry);
    a.addEventListener('dispose', onMaterial);
    dispose();
    expect(onGeometry).toHaveBeenCalledTimes(1);
    expect(onMaterial).not.toHaveBeenCalled();
  });
});

describe('shadowPassJob: the sun camera over the casters only, with no fog, as the real pass has', () => {
  const camera = new OrthographicCamera();
  const build = () => {
    const scene = new Scene();
    scene.fog = new FogExp2('#ffffff', 0.01);
    const casterMat = new MeshStandardMaterial();
    const plainMat = new MeshStandardMaterial();
    const caster = new Mesh(new BoxGeometry(), casterMat);
    caster.castShadow = true;
    const plain = new Mesh(new BoxGeometry(), plainMat);
    scene.add(caster, plain);
    return { scene, caster, plain, casterMat, plainMat };
  };

  it('is a job for the sun camera, the scene as target scene and the given target', () => {
    const { scene } = build();
    const rt = { name: 'rt' };
    const j = shadowPassJob(scene, camera, rt, new Map());
    expect(j.camera).toBe(camera);
    expect(j.target).toBe(rt);
    expect(j.targetScene).toBe(scene);
  });

  it('hands compile an object that enumerates the casters and no light or non-caster', () => {
    const { scene, caster } = build();
    const j = shadowPassJob(scene, camera, null, new Map());
    const seen = [];
    j.object.traverse((o) => seen.push(o));
    expect(seen).toEqual([caster]);
    const lit = [];
    j.object.traverseVisible((o) => lit.push(o));
    expect(lit).toEqual([]);
  });

  it('draws casters with depth variants and the scene with no fog inside around, and puts both back after, also on a throw', () => {
    const { scene, caster, casterMat } = build();
    const fog = scene.fog;
    const j = shadowPassJob(scene, camera, null, new Map());
    let during = null;
    j.around(() => {
      during = { fog: scene.fog, material: caster.material };
    });
    expect(during.fog).toBeNull();
    expect(during.material).toBeInstanceOf(MeshDepthMaterial);
    expect(scene.fog).toBe(fog);
    expect(caster.material).toBe(casterMat);
    expect(() =>
      j.around(() => {
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(scene.fog).toBe(fog);
    expect(caster.material).toBe(casterMat);
  });
});

describe('sceneParts: the direct children of the scene that hold something to compile', () => {
  it('lists a mesh, a group with a mesh under it and a sprite, in order, and leaves out lights, the sun target and empty groups', () => {
    const scene = new Scene();
    const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
    mesh.name = 'ground';
    const group = new Group();
    group.add(new Mesh(new BoxGeometry(), new MeshBasicMaterial()));
    const sprite = new Sprite();
    const light = new DirectionalLight();
    scene.add(light, light.target, new Group(), new Object3D(), mesh, group, sprite);
    const parts = sceneParts(scene);
    expect(parts.map((p) => p.object)).toEqual([mesh, group, sprite]);
    expect(parts.map((p) => p.name)).toEqual(['ground', 'Group5', 'Sprite6']);
    expect(parts.map((p) => p.casts)).toEqual([false, false, false]);
    mesh.castShadow = true;
    expect(sceneParts(scene).map((p) => p.casts)).toEqual([true, false, false]);
  });
});

describe('shadowPassJob over one part of the scene', () => {
  it('enumerates only the casters under the root, draws only those with depth variants and still nulls the scene fog', () => {
    const scene = new Scene();
    scene.fog = new FogExp2('#ffffff', 0.01);
    const a = new Group();
    const b = new Group();
    const ca = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    const cb = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    ca.castShadow = true;
    cb.castShadow = true;
    a.add(ca);
    b.add(cb);
    scene.add(a, b);
    const j = shadowPassJob(scene, new OrthographicCamera(), null, new Map(), a);
    const seen = [];
    j.object.traverse((o) => seen.push(o));
    expect(seen).toEqual([ca]);
    expect(j.targetScene).toBe(scene);
    let during = null;
    j.around(() => {
      during = { fog: scene.fog, a: ca.material, b: cb.material };
    });
    expect(during.fog).toBeNull();
    expect(during.a).toBeInstanceOf(MeshDepthMaterial);
    expect(during.b).toBeInstanceOf(MeshStandardMaterial);
  });
});
