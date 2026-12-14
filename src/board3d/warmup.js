/* Shader program warm-up for the 3D road (GFX-01, 06.1-REVIEW CR-01 and WR-01). WebGLRenderer.compile builds the programs of
   a scene's materials without drawing, but it misses two kinds of program the frames then link themselves, inside a frame,
   where the player feels it: the depth programs of the sun's shadow pass (WebGLShadowMap draws casters with its own depth
   material, never the caster's) and the post chain's programs (full-screen materials that belong to no scene). The helpers
   here build those two kinds the same way, so that every program the world draws with is linked before its first frame.
   (The parts hidden at rest need no help: compile walks hidden objects too, WebGLRenderer.js:1464.)
   three is pinned at exactly 0.187.0 and depthVariant copies what WebGLShadowMap.getDepthMaterial copies
   (node_modules/three/src/renderers/webgl/WebGLShadowMap.js:51 and :481-507); a three upgrade must re-read those lines.
   This module imports three.js, so it is reached only through world.js, in the lazy chunk. */
import { BackSide, DoubleSide, FrontSide, Mesh, MeshDepthMaterial, OrthographicCamera, PlaneGeometry } from 'three';

/* How long the world waits for the programs to report ready before it starts its frames anyway, so a driver without
   parallel compile (where the first frames build what they draw) still shows the road. */
export const WARM_LIMIT_MS = 5000;

/* The side a caster's depth is drawn with: the opposite face for a closed solid (WebGLShadowMap.js:51), unless the material
   sets shadowSide (:490). */
const SHADOW_SIDE = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };

const idOf = (t) => (t ? t.uuid : '-');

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
   see the same light counts as the real pass. */
export function shadowPassJob(scene, camera, target, cache) {
  const casters = {
    traverse(fn) {
      scene.traverse((o) => {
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
        return asShadowPass(scene, cache, fn);
      } finally {
        scene.fog = fog;
      }
    },
  };
}

/* warmPrograms(renderer, jobs, options): for each job { object, camera, target = null, targetScene = null, around } it
   remembers the renderer's target, binds `target`, calls renderer.compileAsync(object, camera, targetScene) (inside
   around(fn) when given) and restores the previous target in a finally. A job that throws or whose promise rejects counts as
   done. Resolves { timedOut } when every promise has settled or limitMs has passed, whichever is first; never rejects.
   All jobs are issued in the one call, with no yield between them: compileAsync runs compile synchronously
   (WebGLRenderer.js:1519-1521), and only the wait for the programs to link is asynchronous. */
export function warmPrograms(renderer, jobs, { limitMs = WARM_LIMIT_MS, setTimer = globalThis.setTimeout, clearTimer = globalThis.clearTimeout } = {}) {
  const settled = [];
  for (const job of jobs) {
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
    } finally {
      try {
        renderer.setRenderTarget(was);
      } catch {
        /* nothing left to restore on a lost context */
      }
    }
  }
  return new Promise((resolve) => {
    let timer = 0;
    let done = false;
    const finish = (timedOut) => {
      if (done) return;
      done = true;
      if (timer) clearTimer(timer);
      resolve({ timedOut });
    };
    timer = setTimer(() => finish(true), limitMs);
    Promise.all(settled).then(() => finish(false));
  });
}

/* materialJobs(materials): warm-up jobs for full-screen materials that belong to no scene (the post chain's): one job per
   material, on a throwaway quad with one shared orthographic camera. These are raw shader materials, whose program key
   holds their sources, defines and flags only (WebGLPrograms.js getProgramCacheKey), not the bound target, so the job needs no
   target. dispose() frees the throwaway geometries; the materials belong to their owner. */
export function materialJobs(materials) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometries = [];
  const jobs = materials.map((material) => {
    const geometry = new PlaneGeometry(2, 2);
    geometries.push(geometry);
    return { object: new Mesh(geometry, material), camera };
  });
  return {
    jobs,
    dispose: () => {
      for (const g of geometries) g.dispose();
    },
  };
}
