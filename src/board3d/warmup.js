/* Shader program warm-up for the 3D road (GFX-01, 06.1-REVIEW CR-01 and WR-01). WebGLRenderer.compile builds the programs of
   a scene's materials without drawing, but it misses two kinds of program the frames then link themselves, inside a frame,
   where the player feels it: the depth programs of the sun's shadow pass (WebGLShadowMap draws casters with its own depth
   material, never the caster's) and the post chain's programs (full-screen materials that belong to no scene). The helpers
   here build those two kinds the same way, so that every program the world draws with is linked before its first frame.
   (The parts hidden at rest need no help: compile walks hidden objects too, WebGLRenderer.js:1464.)
   three is pinned at exactly 0.187.0 and depthVariant copies what WebGLShadowMap.getDepthMaterial copies
   (node_modules/three/src/renderers/webgl/WebGLShadowMap.js:51 and :481-507); a three upgrade must re-read those lines.
   pmremMaterials reads private fields of PMREMGenerator at that same pin (see it). This module imports three.js, so it is reached
   only through world.js, in the lazy chunk. */
import { BackSide, DoubleSide, FrontSide, Mesh, MeshDepthMaterial, OrthographicCamera, PlaneGeometry } from 'three';

/* How long the world waits for the programs to report ready before it starts its frames anyway, so a driver without
   parallel compile (where the first frames build what they draw) still shows the road. */
export const WARM_LIMIT_MS = 5000;

/* The side a caster's depth is drawn with: the opposite face for a closed solid (WebGLShadowMap.js:51), unless the material
   sets shadowSide (:490). */
const SHADOW_SIDE = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };

const idOf = (t) => (t ? t.uuid : '-');

const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/* depthVariant(material, cache): the MeshDepthMaterial WebGLShadowMap draws a caster of `material` with, set up from the same
   fields (side, map, alphaMap, alphaTest with 0.5 for alphaToCoverage, displacement, clipping, wireframe, visible). One
   instance per distinct combination, kept in cache (a Map) so its owner disposes them. The default depth material has the
   default depth packing, which is what a new MeshDepthMaterial has. */
export function depthVariant(material, cache) {
  const side = material.shadowSide !== null && material.shadowSide !== undefined ? material.shadowSide : SHADOW_SIDE[material.side];
  const alphaTest = material.alphaToCoverage === true ? 0.5 : material.alphaTest;
  const planes = Array.isArray(material.clippingPlanes) ? material.clippingPlanes : null;
  const key = [
    side,
    idOf(material.map),
    idOf(material.alphaMap),
    alphaTest,
    idOf(material.displacementMap),
    material.displacementMap ? material.displacementScale : '-',
    material.displacementMap ? material.displacementBias : '-',
    material.clipShadows,
    planes ? planes.length : -1,
    material.clipIntersection,
    material.wireframe,
    material.visible,
  ].join('|');
  let v = cache.get(key);
  if (v === undefined) {
    v = new MeshDepthMaterial();
    v.side = side;
    v.map = material.map || null;
    v.alphaMap = material.alphaMap || null;
    v.alphaTest = alphaTest;
    v.displacementMap = material.displacementMap || null;
    if (material.displacementScale !== undefined) v.displacementScale = material.displacementScale;
    if (material.displacementBias !== undefined) v.displacementBias = material.displacementBias;
    v.clipShadows = material.clipShadows;
    v.clippingPlanes = planes;
    v.clipIntersection = material.clipIntersection;
    v.wireframe = material.wireframe === true;
    v.visible = material.visible !== false;
    cache.set(key, v);
  }
  return v;
}

/* asShadowPass(root, cache, fn): while fn() runs (synchronously), every mesh, line or points under root with castShadow true,
   hidden ones included (found with traverse), draws with its depth variant (an array of materials element by element). Every
   other object keeps its material, and no object's visibility changes: compile prepares the non-casters too, but with the
   same target and target scene as the scene's own job their program keys are the ones that job built, so they link nothing
   new. Every material is restored after fn, also when it throws. Returns what fn returns. */
export function asShadowPass(root, cache, fn) {
  const swapped = [];
  root.traverse((o) => {
    if (!(o.isMesh || o.isLine || o.isPoints) || o.castShadow !== true || !o.material) return;
    swapped.push([o, o.material]);
    o.material = Array.isArray(o.material) ? o.material.map((m) => depthVariant(m, cache)) : depthVariant(o.material, cache);
  });
  try {
    return fn();
  } finally {
    for (const [o, m] of swapped) o.material = m;
  }
}

/* The shadow pass's warm-up job for a scene (the sun's camera `camera`, drawn into `target`).
   Two things about the real pass decide its shape. It runs with no scene (WebGLRenderer.renderBufferDirect substitutes an
   empty one), so a depth program's key has no fog, whereas compile reads the fog of its target scene: the job nulls scene.fog
   while it compiles (restored in a finally). And compile prepares every mesh under its object, so a job over the whole scene
   would prepare the non-casters with that fogless scene and link programs no frame uses (WebGLRenderer.js:1464); the object
   the job hands compile is therefore a stand-in that only enumerates the casters (compile reads nothing else of it but the
   lights under it, and the lights are found through the target scene). The lights are the scene's own, so the depth programs
   see the same light counts as the real pass. `root` (the scene by default) is the part of the scene the job covers: world.js
   makes one job per direct child of the scene (sceneParts), so each runs in a task of its own; the casters, the lights and the
   fog are still the scene's. */
export function shadowPassJob(scene, camera, target, cache, root = scene) {
  const casters = {
    traverse(fn) {
      root.traverse((o) => {
        if ((o.isMesh || o.isLine || o.isPoints) && o.castShadow === true) fn(o);
      });
    },
    traverseVisible() {},
  };
  return {
    object: casters,
    camera,
    target,
    targetScene: scene,
    around: (fn) => {
      const fog = scene.fog;
      scene.fog = null;
      try {
        return asShadowPass(root, cache, fn);
      } finally {
        scene.fog = fog;
      }
    },
  };
}

/* sceneParts(scene): the direct children of the scene that hold something compile prepares (a mesh, points, line or sprite, in
   the child or under it), as [{ name, object, casts }] in the scene's order (casts: something under it casts a shadow, so it has a shadow job), the name being the child's own name or else its type
   and index. Lights, the sun's target and empty groups are left out: a light under a job's object is counted a second time
   when the object is not the target scene (WebGLRenderer.js:1428-1446) and would build a variant no frame draws. */
export function sceneParts(scene) {
  const parts = [];
  scene.children.forEach((object, i) => {
    let holds = false;
    let casts = false;
    object.traverse((o) => {
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) holds = true;
      if ((o.isMesh || o.isPoints || o.isLine) && o.castShadow === true) casts = true;
    });
    if (holds) parts.push({ name: object.name || `${object.type}${i}`, object, casts });
  });
  return parts;
}

/* warmPrograms(renderer, jobs, options): for each job { object, camera, target = null, targetScene = null, around } it
   remembers the renderer's target, binds `target`, calls renderer.compileAsync(object, camera, targetScene) (inside
   around(fn) when given) and restores the previous target in a finally. A job that throws or whose promise rejects counts as
   done. Resolves { timedOut } when every promise has settled or limitMs has passed, whichever is first; never rejects.
   One job is one main-thread task: compileAsync runs compile synchronously (WebGLRenderer.js:1519-1521) and compile creates
   every program of the job, each linked by the WebGLProgram constructor (WebGLProgram.js:820, gl.linkProgram); only the wait
   for the programs to report ready is asynchronous. So without `pause` all jobs are issued in the one call, as plan
   06.1-33 built it. With `pause` (an async function, yieldToMain in world.js) the first job is issued at once and pause() is
   awaited before each later job, so every job's synchronous compile runs in a task of its own (CR-02). With `signal`, an
   abort seen after a pause issues no later job and the result is { timedOut: false, aborted: true } at once. The limit counts
   from the call, but the result never resolves before the last job is issued (or the abort).
   `ahead` (a whole number, unlimited by default) is how many jobs may be waiting for their programs at once: with a pause, a
   job is issued only when the jobs more than `ahead` before it have settled. The driver takes each program's shader sources
   through the page's command buffer, and when the GPU process is still translating the earlier ones the page's call to
   gl.shaderSource blocks until there is room, for 0.3 to 1 s in one task on a phone's GPU (measured with a CPU profile,
   plan 06.1-34); keeping the backlog short keeps each call short. The wait ends at limitMs, after which the rest are issued
   without waiting.
   `slice` (ms, 0 by default) lets cheap jobs share a task: with a pause, pause() is awaited only when at least `slice` ms have
   passed (by `now`) since the last pause, so most jobs (a few ms each) are issued together up to about one slice and only
   the slice boundaries cost a pause; 0 pauses before every job. */
export function warmPrograms(renderer, jobs, { limitMs = WARM_LIMIT_MS, setTimer = globalThis.setTimeout, clearTimer = globalThis.clearTimeout, pause = null, signal = null, ahead = Infinity, slice = 0, now = clock } = {}) {
  const settled = [];
  let sliceStart = now();
  let aborted = false;
  let late = false;
  let lateNow = () => {};
  const isLate = new Promise((resolve) => {
    lateNow = resolve;
  });
  const issue = (job) => {
    const was = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(job.target || null);
      const run = () => renderer.compileAsync(job.object, job.camera, job.targetScene || null);
      const p = typeof job.around === 'function' ? job.around(run) : run();
      settled.push(Promise.resolve(p).then(
        () => {},
        () => {},
      ));
    } catch {
      /* the frames build whatever this job would have */
      settled.push(Promise.resolve());
    } finally {
      try {
        renderer.setRenderTarget(was);
      } catch {
        /* nothing left to restore on a lost context */
      }
    }
  };
  /* An async function runs synchronously up to its first await, so with no pause every job is issued in this call. */
  const issuing = (async () => {
    for (let i = 0; i < jobs.length; i += 1) {
      if (i > 0 && typeof pause === 'function') {
        let paused = false;
        if (now() - sliceStart >= slice) {
          paused = true;
          try {
            await pause();
          } catch {
            /* a pause that fails only means the next job shares this task */
          }
        }
        const gate = i - ahead - 1;
        if (!late && gate >= 0) await Promise.race([settled[gate], isLate]);
        if (signal && signal.aborted) {
          aborted = true;
          return;
        }
        if (paused) sliceStart = now();
      }
      issue(jobs[i]);
    }
  })();
  return new Promise((resolve) => {
    let timer = 0;
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      if (timer) clearTimer(timer);
      resolve(result);
    };
    timer = setTimer(() => {
      late = true;
      lateNow();
      issuing.then(() => finish(aborted ? { timedOut: false, aborted: true } : { timedOut: true }));
    }, limitMs);
    issuing.then(() => {
      if (aborted) finish({ timedOut: false, aborted: true });
      else Promise.all(settled).then(() => finish({ timedOut: false }));
    });
  });
}

/* materialJobs(materials, { target }): warm-up jobs for full-screen materials that belong to no scene (the post chain's, and
   the environment map's): one job per material, on a throwaway quad with one shared orthographic camera. These are raw shader
   materials, whose program key holds their sources, defines and flags only (WebGLPrograms.js getProgramCacheKey) and the
   bound target's output color space and tone mapping, so a job for a material that is drawn into a render target takes
   that target (null when none is given). dispose() frees the throwaway geometries; the materials belong to their owner. */
export function materialJobs(materials, { target = null } = {}) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometries = [];
  const jobs = materials.map((material) => {
    const geometry = new PlaneGeometry(2, 2);
    geometries.push(geometry);
    return { object: new Mesh(geometry, material), camera, target };
  });
  return {
    jobs,
    dispose: () => {
      for (const g of geometries) g.dispose();
    },
  };
}

/* pmremMaterials(pmrem): the two programs PMREMGenerator.fromScene links the first time it runs, as materials a warm-up job
   can compile (CR-02: the first environment map linked three programs on the main thread, 0.9 s). The generator makes them
   itself, inside _applyPMREM, only when it first draws; this runs that method once against a placeholder result with no
   mip levels (maxLod is -1, so the loop draws nothing) and a placeholder source whose texture is null, so the generator
   creates and keeps its own _ggxMaterial ('PMREMGGXConvolution') and _integrationMaterial ('PMREMGGXIntegration') without
   touching the renderer, and puts _sourceTarget back to null. The real run then reuses those very instances, so their
   programs are the ones already linked. It relies on private fields of three 0.187.0 (PMREMGenerator.js:60-77 for the
   constructor's fields, :390-435 for _applyPMREM); the test "is pinned to the three it was written for" fails on any other
   REVISION so a three upgrade sends someone to re-read them. If the generator does not have that shape, or anything throws,
   it returns [] and changes nothing: the first environment map then links what it needs itself, as before. */
export function pmremMaterials(pmrem) {
  try {
    if (!pmrem || typeof pmrem._applyPMREM !== 'function') return [];
    if (!('_ggxMaterial' in pmrem) || !('_integrationMaterial' in pmrem) || !('_sourceTarget' in pmrem)) return [];
    if (pmrem._ggxMaterial === null && pmrem._integrationMaterial === null) {
      const was = pmrem._sourceTarget;
      pmrem._sourceTarget = { texture: null };
      try {
        pmrem._applyPMREM({ texture: { mipmaps: [] } });
      } finally {
        pmrem._sourceTarget = was;
      }
    }
    const ggx = pmrem._ggxMaterial;
    const integration = pmrem._integrationMaterial;
    return ggx && integration && ggx.isShaderMaterial === true && integration.isShaderMaterial === true ? [ggx, integration] : [];
  } catch {
    return [];
  }
}
