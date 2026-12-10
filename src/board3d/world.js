/* The 3D road (GFX-01): one imperative three.js world that draws the real game state on a GPU canvas. It owns the
   renderer, the scene and the animation frame loop; React (Board3D.jsx) only hands it a canvas and the state to show.
   Nothing here decides the game: update(state) sets where the pilgrims stand and where the camera looks.
   Space i is exactly board point i (roadMap.js). Every random choice comes from prng.js with constant seeds, so two
   renders of the same game are identical. This file is the only one that imports three, and it is reached only through
   the lazy import of Board3D.jsx, so the entry chunk never holds the renderer (D-04). */
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { SPACES } from '../game/board.js';
import { BG, CHX, PILGRIMS } from '../ui/tokens.js';
import { makeRng, SEEDS } from './prng.js';
import { spaceXZ, tangentAt } from './roadMap.js';
import { createMeterState, meterStep, rollingMedian, RESOLUTION_STEPS, OUTLIER_MS } from './tier.js';

/* The jewel color of every space, exactly the board's color for that space (the same table the Classic board paints
   its stones with). */
export const JEWEL_HEX = SPACES.map((s) => CHX[s.color]);

const ROAD_HALF = 0.6;
const FOG = '#10141f';
const LANTERN = '#ffcf80';
/* How far ahead of the space under the pilgrim the camera looks, how far it stands from that point, and how steeply it
   looks down. Phone and wide values follow the UI-SPEC starting points; plan 06.1-10 owns the full rig. */
const LOOK_AHEAD = 1.5;
const PITCH = (50 * Math.PI) / 180;
const VIEW = { phone: { dist: 7.5, fov: 58 }, wide: { dist: 11, fov: 40 } };
const PHONE_ASPECT = 0.8;
/* Pilgrims sharing a space stand across the road ahead of its stone, this far apart. */
const SHARE_GAP = 0.5;
const STAND_AHEAD = 0.5;

/* How long a lost WebGL context is waited on before the world gives up and reports it lost, how many recent frame
   intervals the data-frame-ms readout takes its median over, and how often that readout is refreshed. */
const RESTORE_WAIT_MS = 3000;
const RING_FRAMES = 30;
const READOUT_MS = 500;

const isSpecial = (s) => s.type !== 'normal';

/* A flat strip along the points, width 2 * half, facing up. */
function ribbonGeometry(points, half, y) {
  const n = points.length;
  const pos = new Float32Array(n * 6);
  const nor = new Float32Array(n * 6);
  const idx = [];
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    let dx = b.x - a.x;
    let dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    const sx = -dz;
    const sz = dx;
    const p = points[i];
    pos.set([p.x + sx * half, y, p.z + sz * half, p.x - sx * half, y, p.z - sz * half], i * 6);
    nor.set([0, 1, 0, 0, 1, 0], i * 6);
    if (i < n - 1) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/* createWorld(canvas, { tier, onSlow, onLost, onReady, onFrameMs }) returns { update(state), resize(width, height),
   setResolution(scale), setBusy(flag), dispose() }, or null when the world cannot be made (the renderer or the scene
   throws): onLost is called in that case and nothing is thrown, so the session can fall back to the Classic board.
   state = { tier, players: [{ id, position, color }], active, shown, targetIndex }: shown is null or the spaces the
   pilgrims stand on while a move plays, in pilgrim order. dispose is idempotent (StrictMode mounts effects twice in
   development).
   The loop feeds every frame interval to the frame meter (tier.js): on 'resolution' it lowers the pixel ratio, on 'tier'
   it calls onSlow once (the caller steps the tier down, which replaces this world). A lost context is prevented and
   waited on for RESTORE_WAIT_MS; if it does not come back, or the rebuild throws, onLost is called. onReady is called
   once, after the first frame is drawn; onFrameMs gets the median recent frame time a couple of times a second.
   setBusy(true) marks a directed shot or the finale: the meter ignores frames while it is set. */
export function createWorld(canvas, options = {}) {
  const { tier = 'high', onLost } = options;
  let renderer = null;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: tier === 'high', powerPreference: 'high-performance' });
    return buildWorld(renderer, canvas, options);
  } catch {
    try {
      if (renderer) renderer.dispose();
    } catch {
      // nothing left to free
    }
    if (typeof onLost === 'function') onLost();
    return null;
  }
}

function buildWorld(renderer, canvas, { tier = 'high', onSlow, onLost, onReady, onFrameMs }) {
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  /* The full pixel ratio for this tier, and the share of it the meter has settled on. */
  const baseRatio = Math.min(globalThis.devicePixelRatio || 1, tier === 'high' ? 2 : 1.5);
  let scale = 1;
  let width = 1;
  let height = 1;
  const applyRatio = () => {
    renderer.setPixelRatio(baseRatio * scale);
    renderer.setSize(width, height, false);
  };
  renderer.setPixelRatio(baseRatio);

  const scene = new Scene();
  scene.background = new Color(BG);
  scene.fog = new FogExp2(FOG, 0.03);

  const camera = new PerspectiveCamera(VIEW.wide.fov, 1, 0.1, 400);

  /* Everything that needs freeing, in one list. */
  const geometries = [];
  const materials = [];
  const meshes = [];
  const geo = (g) => {
    geometries.push(g);
    return g;
  };
  const mat = (m) => {
    materials.push(m);
    return m;
  };

  /* One hemisphere and one directional light, enough to read the road and the figurines in the dark. */
  scene.add(new HemisphereLight('#9fb0cf', '#3a3a30', 2.4));
  const sun = new DirectionalLight('#c4cee4', 2.4);
  sun.position.set(-6, 14, 8);
  scene.add(sun);

  /* The ground, the road and its worn center line. */
  const ground = new Mesh(geo(new PlaneGeometry(260, 260).rotateX(-Math.PI / 2)), mat(new MeshStandardMaterial({ color: '#2d3a24', roughness: 1 })));
  ground.position.y = -0.05;
  scene.add(ground);

  const curve = new CatmullRomCurve3(SPACES.map((s) => {
    const p = spaceXZ(s.i);
    return new Vector3(p.x, 0, p.z);
  }), false, 'centripetal');
  const samples = curve.getSpacedPoints(600);
  const roadMat = mat(new MeshStandardMaterial({ color: '#5a4c3c', roughness: 0.95, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  scene.add(new Mesh(geo(ribbonGeometry(samples, ROAD_HALF, 0.01)), roadMat));
  const lineMat = mat(new MeshStandardMaterial({ color: '#8a7a60', roughness: 0.9, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  scene.add(new Mesh(geo(ribbonGeometry(samples, 0.05, 0.02)), lineMat));

  /* One plinth per space, set in the road; special spaces have a larger stone. */
  const dummy = new Object3D();
  const jitter = makeRng(SEEDS.noise);
  const plinths = new InstancedMesh(geo(new CylinderGeometry(0.5, 0.58, 0.22, 18)), mat(new MeshStandardMaterial({ color: '#77716a', roughness: 0.9 })), SPACES.length);
  SPACES.forEach((s, i) => {
    const p = spaceXZ(i);
    const k = isSpecial(s) ? 0.8 : 0.55;
    dummy.position.set(p.x, 0.11, p.z);
    dummy.rotation.set(0, jitter() * Math.PI * 2, 0);
    dummy.scale.set(k, 1, k);
    dummy.updateMatrix();
    plinths.setMatrixAt(i, dummy.matrix);
  });
  plinths.instanceMatrix.needsUpdate = true;
  scene.add(plinths);
  meshes.push(plinths);

  /* One cut jewel per space, on its plinth, in exactly the space's color. One instanced mesh per color, so each
     material's color is that color. The emissive term lets the hue read in the darkest light. */
  const byColor = new Map();
  SPACES.forEach((s) => {
    if (!byColor.has(s.color)) byColor.set(s.color, []);
    byColor.get(s.color).push(s.i);
  });
  const jewelGeo = geo(new OctahedronGeometry(0.2, 0));
  for (const [color, ids] of byColor) {
    const m = mat(new MeshStandardMaterial({ color: CHX[color], emissive: CHX[color], emissiveIntensity: 1.3, roughness: 0.25, metalness: 0.1 }));
    const jewels = new InstancedMesh(jewelGeo, m, ids.length);
    ids.forEach((i, n) => {
      const p = spaceXZ(i);
      const big = isSpecial(SPACES[i]);
      dummy.position.set(p.x, 0.22 + (big ? 0.2 : 0.17), p.z);
      dummy.rotation.set(0, jitter() * Math.PI * 2, 0);
      dummy.scale.set(big ? 1.3 : 0.95, big ? 1.8 : 1.4, big ? 1.3 : 0.95);
      dummy.updateMatrix();
      jewels.setMatrixAt(n, dummy.matrix);
    });
    jewels.instanceMatrix.needsUpdate = true;
    scene.add(jewels);
    meshes.push(jewels);
  }

  /* One hooded figurine per pilgrim: a cloak cone and a hood sphere in the pilgrim's color, and a lantern. */
  const bodyGeo = geo(new ConeGeometry(0.22, 0.7, 14));
  const headGeo = geo(new SphereGeometry(0.13, 12, 10));
  const lanternGeo = geo(new SphereGeometry(0.06, 8, 6));
  const figures = [];
  const figure = (id) => {
    const fill = PILGRIMS[id % PILGRIMS.length].fill;
    const cloak = mat(new MeshStandardMaterial({ color: fill, roughness: 0.8 }));
    const lantern = mat(new MeshStandardMaterial({ color: LANTERN, emissive: LANTERN, emissiveIntensity: 1, roughness: 0.4 }));
    const group = new Group();
    const body = new Mesh(bodyGeo, cloak);
    body.position.y = 0.35;
    const head = new Mesh(headGeo, cloak);
    head.position.y = 0.78;
    const lamp = new Mesh(lanternGeo, lantern);
    lamp.position.set(0.24, 0.55, 0.05);
    group.add(body, head, lamp);
    group.visible = false;
    scene.add(group);
    return { group, cloak, lantern };
  };

  /* Where the pilgrims stand and where the camera looks, from the latest state. */
  const look = new Vector3();
  const eye = new Vector3();
  const aim = (index) => {
    const at = spaceXZ(index);
    const t = tangentAt(index);
    const view = width / height < PHONE_ASPECT ? VIEW.phone : VIEW.wide;
    look.set(at.x + t.x * LOOK_AHEAD, 0, at.z + t.z * LOOK_AHEAD);
    const back = view.dist * Math.cos(PITCH);
    eye.set(look.x - t.x * back, view.dist * Math.sin(PITCH), look.z - t.z * back);
    camera.position.copy(eye);
    camera.lookAt(look);
  };
  let focus = 0;

  const update = (state) => {
    const players = Array.isArray(state.players) ? state.players : [];
    const shown = Array.isArray(state.shown) ? state.shown : null;
    const where = players.map((p, k) => (shown && typeof shown[k] === 'number' ? shown[k] : p.position));
    const count = new Map();
    where.forEach((w) => count.set(w, (count.get(w) || 0) + 1));
    const used = new Map();
    players.forEach((p, k) => {
      while (figures.length <= k) figures.push(figure(figures.length));
      const f = figures[k];
      const w = where[k];
      const n = count.get(w);
      const slot = used.get(w) || 0;
      used.set(w, slot + 1);
      const at = spaceXZ(w);
      const t = tangentAt(w);
      const across = (slot - (n - 1) / 2) * SHARE_GAP;
      f.group.position.set(at.x + t.x * STAND_AHEAD - t.z * across, 0.01, at.z + t.z * STAND_AHEAD + t.x * across);
      f.group.rotation.y = Math.atan2(t.x, t.z);
      f.cloak.color.set(p.color);
      f.lantern.emissiveIntensity = k === state.active ? 1.6 : 1;
      f.group.visible = true;
    });
    for (let k = players.length; k < figures.length; k++) figures[k].group.visible = false;
    focus = typeof state.targetIndex === 'number' ? state.targetIndex : where[state.active] ?? 0;
    aim(focus);
  };

  const resize = (w, h) => {
    width = Math.max(1, Math.floor(w));
    height = Math.max(1, Math.floor(h));
    applyRatio();
    camera.aspect = width / height;
    camera.fov = (width / height < PHONE_ASPECT ? VIEW.phone : VIEW.wide).fov;
    camera.updateProjectionMatrix();
    aim(focus);
  };

  /* The world's own frame loop. It draws nothing while the page is hidden or the context is lost, allocates nothing per
     frame, and feeds each interval between frames to the meter. The interval of the first frame, of a frame after the
     page was hidden and of the first after a restore is not measured. */
  const meter = createMeterState();
  const ring = new Float64Array(RING_FRAMES);
  let ringAt = 0;
  let ringCount = 0;
  let lastNow = 0;
  let lastReadout = 0;
  let busy = false;
  let slowSent = false;
  let ready = false;
  let contextLost = false;
  let failed = false;
  let disposed = false;
  let restoreTimer = 0;
  let raf = 0;

  /* One way out for every failure after the world exists: tell the owner once. */
  const fail = () => {
    if (failed || disposed) return;
    failed = true;
    globalThis.clearTimeout(restoreTimer);
    if (typeof onLost === 'function') onLost();
  };

  const frame = (now) => {
    raf = globalThis.requestAnimationFrame(frame);
    if (failed || contextLost) {
      lastNow = 0;
      return;
    }
    const hidden = typeof document !== 'undefined' && document.hidden === true;
    const interval = lastNow > 0 ? now - lastNow : -1;
    lastNow = hidden ? 0 : now;
    if (interval >= 0 && !slowSent) {
      const r = meterStep(meter, interval, { hidden, busy });
      if (r.action === 'resolution') {
        scale = RESOLUTION_STEPS[meter.res];
        applyRatio();
      } else if (r.action === 'tier') {
        slowSent = true;
        if (typeof onSlow === 'function') onSlow();
      }
    }
    if (hidden) return;
    if (interval >= 0 && interval <= OUTLIER_MS) {
      ring[ringAt] = interval;
      ringAt = (ringAt + 1) % RING_FRAMES;
      if (ringCount < RING_FRAMES) ringCount += 1;
      if (typeof onFrameMs === 'function' && now - lastReadout >= READOUT_MS) {
        lastReadout = now;
        onFrameMs(rollingMedian(ring, ringCount));
      }
    }
    try {
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }
    if (!ready) {
      ready = true;
      if (typeof onReady === 'function') onReady();
    }
  };

  /* A lost context is prevented, so the browser may bring it back, and waited on. three.js re-creates its own GL state
     when it is restored; the world only has to draw again. No restore in time, or a draw that throws after one, and
     the owner is told the world is lost. */
  const onContextLost = (e) => {
    e.preventDefault();
    contextLost = true;
    globalThis.clearTimeout(restoreTimer);
    restoreTimer = globalThis.setTimeout(fail, RESTORE_WAIT_MS);
  };
  const onContextRestored = () => {
    globalThis.clearTimeout(restoreTimer);
    try {
      contextLost = false;
      applyRatio();
      renderer.render(scene, camera);
    } catch {
      fail();
    }
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);
  aim(0);
  raf = globalThis.requestAnimationFrame(frame);

  const setResolution = (value) => {
    scale = Math.max(0.25, Math.min(1, Number(value) || 1));
    applyRatio();
  };
  const setBusy = (flag) => {
    busy = flag === true;
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    globalThis.cancelAnimationFrame(raf);
    globalThis.clearTimeout(restoreTimer);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    for (const m of meshes) m.dispose();
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    renderer.dispose();
  };

  return { update, resize, setResolution, setBusy, dispose };
}
