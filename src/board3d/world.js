/* The 3D road (GFX-01): one imperative three.js world that draws the real game state on a GPU canvas. It owns the
   renderer, the scene and the animation frame loop; React (Board3D.jsx) only hands it a canvas and the state to show.
   Nothing here decides the game: update(state) sets where the pilgrims stand and where the camera looks.
   Space i is exactly board point i (roadMap.js). Every random choice comes from prng.js with constant seeds, so two
   renders of the same game are identical. This file is the only one that imports three, and it is reached only through
   the lazy import of Board3D.jsx, so the entry chunk never holds the renderer (D-04). */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BoxGeometry,
  BackSide,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  PerspectiveCamera,
  PCFShadowMap,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  RGBAFormat,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SPACES, SHORTCUT_IDX, DOT_IDX } from '../game/board.js';
import { ACCENT, BG, CHX, MOTION, PILGRIMS } from '../ui/tokens.js';
import { EFFECT_MS as FX_MS } from '../ui/presenter.js';
import { makeRng, SEEDS } from './prng.js';
import { effectProgress, figurinePose, hopOffset, ribbonPath, walkPath } from './beats.js';
import { spaceXZ, tangentAt, cityXZ, cityPoint, WORLD_SCALE } from './roadMap.js';
import { CAMERA, CITY_BIAS, SHOTS, followPose, roadDirection, viewOffset, easeGlide, glideMs, cityMark, shotMs, shotPose, trapSink, finalePose } from './cameraRig.js';
import { FINALE, finaleState } from './finale.js';
import { PLATE_SPACES } from './plates.js';
import { createMeterState, meterStep, rollingMedian, RESOLUTION_STEPS, OUTLIER_MS } from './tier.js';
import { lightState, boltsAllowed, DAYLIGHT_MIN, DAYLIGHT_SPAN, EASE_MS } from './lightCurve.js';
import { boltSchedule, createFlasher, STORM_LOOP_MS } from './lightning.js';
import { cobbleMaps, softDot, waterNormals, TILE_LENGTH } from './textures.js';
import { bigScreenScaleFor, budgetFor, countsFor, pixelRatioFor, snapToTexel, FULL } from './budgets.js';
import { createPost } from './post.js';
import { materialJobs, pmremMaterials, sceneParts, shadowPassJob, warmPrograms } from './warmup.js';
import { runStages, yieldToMain } from './stages.js';
import { placeScenery, landmarkSpots, STRIDE } from './scenery.js';
import { treeGeometry, grassBladeGeometry, rockGeometry } from './geometry/foliage.js';
import { landmarkGeometry, sinaiGeometry, tabletsGeometry, mudGeometry, pondGeometry, SINAI_HEIGHT } from './geometry/landmarks.js';
import { STONE, PLINTH_HEIGHT, RUNE_Y, MARK_Y, TRAP_RING_Y, plinthGeometry, jewelGeometry, runeRingGeometry, trapRingGeometry, questionMarkGeometry, stoneClass, jewelColors } from './geometry/stones.js';
import { figurineGeometry, faceGeometry, staffGeometry, lanternGeometry, LANTERN_AT } from './geometry/figurine.js';

/* How many warm-up jobs may be waiting for their programs at once (warmup.js warmPrograms `ahead`). */
const WARM_AHEAD = 2;
/* The pause between steps of the world's start-up is a frame (stages.js yieldToMain), so cheap steps share a task: the build
   runs sections, and the warm-up issues jobs, until this many ms of work have gone by since the last pause (CR-02). Each step
   is at most this long plus its own length, which the startup group holds under LONG_TASK_MS. */
const SLICE_MS = 30;
/* How long the world waits after it is asked for before it starts to build (CR-02). The Pass-to dialog that opens on Start
   ignores a tap for 400 ms after its first painted frame (Phase 6, user decision 2A), a frame a cold browser paints 260 to
   350 ms after the dialog opens, and the page has to hand a tap to the dialog in that time: measured with the e2e handoff
   check, a tap sent 150 ms after that frame reached it 170 to 180 ms after it with the build held this long, and 730 to
   830 ms after it (so past the guard, which then let it close the dialog) with the build running at once, although no task
   ran longer than 200 ms: the construction and its program compiles keep the page busy enough in its first second that the
   harness's own round trips and the browser's frames come late. 700 is 400 plus 300. */
const HOLD_MS = 700;

/* The jewel color of every space, exactly the board's color for that space (the same table the Classic board paints
   its stones with). */
export const JEWEL_HEX = jewelColors();

const ROAD_HALF = 0.6;
/* The scenery is drawn in regions of this many of scenery.js's cells on a side, each kind of thing in one instanced mesh a region; how far
   past its root one tree, one rock and one blade of grass reaches (for the sphere that bounds a region's meshes, the trees' with their
   height). Trees do not cast the sun's shadow: the ground they stand over takes no shadow, and the road is out of their reach. */
const BUCKET = 3;
const TREE_REACH = 5;
const ROCK_REACH = 1.5;
const GRASS_REACH = 1;
const TREES_CAST = false;
/* Opaque things are drawn in the order of their renderOrder. The land under everything (the ground and the verge) is drawn after the
   road, the stones, the trees and the figurines it lies under, and the sky after that, so the pixels they cover are thrown away
   by the depth test before the land's or the sky's shader runs (the sky's alone would otherwise run for the whole screen). */
const LAST_ORDER = 10;
const FOG = '#10141f';
/* The fog and the overcast at their lightest (daylight 1), and how the sky dome and its environment copy are sized. The
   dome must sit inside the camera's far plane (400); the environment copy inside the far plane of the map render. */
const FOG_LIFTED = '#9aa6bb';
const SKY_SCALE = 340;
const ENV_SKY_SCALE = 200;
/* How strongly the sky's environment map lights the stones and figurines, and how far daylight must move before it is
   rebuilt. */
const ENV_INTENSITY = 0.55;
const ENV_STEP = 0.02;
/* The Celestial City: a color of its stone, its roofs and its lit windows, the seed its tower heights are drawn from (a
   stream of its own, never the scenery's or the deck's), and the light pillar's height and color. */
const CITY_STONE = '#8d8270';
const CITY_ROOF = '#b8923f';
const CITY_GOLD = '#ffd98a';
const CITY_SEED = 0xc17e5a1d;
const PILLAR_HEIGHT = 160;
const LANTERN = '#ffcf80';
/* The lantern's glow on every figurine, the active pilgrim's being LANTERN_ACTIVE times that (UI-SPEC "The World"), and the
   soft halo about it (brighter by the same factor for the active one). */
const LANTERN_GLOW = 1.5;
const LANTERN_ACTIVE = 1.6;
const HALO_OPACITY = 0.42;
/* How much the landmark forms are scaled down on the road (the footprints scenery.js keeps clear stay as they are). */
const LANDMARK_SCALE = 0.8;
/* The camera is the pure rig of cameraRig.js; the world only feeds it the view's focus and applies its pose. The road's
   direction at the focus is the chord to the space this many spaces ahead (steadier than one stone's tangent). */
const CHORD_SPACES = 3;
const LAST = SPACES.length - 1;
const ROAD = SPACES.map((s) => spaceXZ(s.i));
/* Pilgrims sharing a space stand across the road ahead of its stone, this far apart. */
const SHARE_GAP = 0.5;
const STAND_AHEAD = 0.5;
/* Where the DOM layer hangs its labels: a plate's anchor is this far above its stone (over the tallest jewel), a
   pilgrim's marker anchor this far above its figurine's feet (over the hood). */
const PLATE_ANCHOR_Y = 0.95;
const HEAD_ANCHOR_Y = 1.05;
/* How long a step of a walk takes when the presenter names none, and the gold shortcut ribbons: dim at rest and full
   during a ride, taking RIBBON_EASE_MS to move between the two. */
const STEP_MS = 240;
const RIBBON_HALF = 0.13;
const RIBBON_Y = 0.035;
const RIBBON_REST = 0.3;
const RIBBON_EASE_MS = 200;
/* A directed shot (plan 06.1-16): a settled move that arrives with this much of its time still to run was cut short by a
   tap, and ends the shot at once; one with less left has simply come to its end. Two slow mud ripples spread from a
   trap space over RIPPLE_MS each, the second RIPPLE_GAP after the first (no shake, no red). */
const SKIP_REMAINING_MS = 120;
const RIPPLE_MS = 1100;
const RIPPLE_GAP = 450;
const RIPPLE_COLOR = '#8a7650';

/* The storm (plan 06.1-17, D-06). The lights' own intensities at rest; at the peak of a bolt the hemisphere light gains
   FLASH_HEMI times its own, the key light FLASH_SUN times, the fog and the mist go FLASH_FOG of the way to the flash color (a
   cool white, never red), a flat dome over the sky takes FLASH_SKY of the color as its opacity, and one point light pops
   FLASH_POP (candela, 12 or so world units from the road) near the bolt. The frame never goes to white: the lifts below
   are what the browser check measured as the peak. */
const HEMI_BASE = 2.4;
const SUN_BASE = 2.4;
const FLASH_COLOR = '#dfe8ff';
const FLASH_HEMI = 1.1;
const FLASH_SUN = 0.9;
const FLASH_FOG = 0.5;
const FLASH_SKY = 0.4;
const FLASH_POP = 900;
/* The finale's flood of light: how much more the hemisphere and the key light give at full daylight, and how far from the
   middle the key light stands when it comes over the city. */
const FLOOD_HEMI = 0.35;
const FLOOD_SUN = 0.9;
const FLOOD_REACH = 16;
/* The opacity of the finale's rays at full daylight. */
const FINALE_RAYS = 0.2;
/* The most exposure the finale gives: the light curve's own number runs on past the leader curve and would burn the sky to white. */
const EXPOSURE_CAP = 1.0;
/* Rain: FULL.rain streaks are made once and the tier's budget.rain share of them is drawn (Low draws 60% of High), in a box
   this big that follows the camera, falling this fast. A streak is RAIN_STREAK long, leaning with the wind, and fades into the
   distance; the density the light curve asks for decides how many of them are shown. */
const RAIN_BOX = { x: 34, y: 14, z: 34 };
const RAIN_FALL = 13;
const RAIN_STREAK = { x: -0.07, y: 0.55, z: 0.02 };
const RAIN_COLOR = '#b4c2d8';
const RAIN_OPACITY = 0.5;

/* How long a lost WebGL context is waited on before the world gives up and reports it lost, how many recent frame
   intervals the data-frame-ms readout takes its median over, and how often that readout is refreshed. */
const RESTORE_WAIT_MS = 3000;
const RING_FRAMES = 30;
const READOUT_MS = 500;

/* A flat strip along the points, width 2 * half, facing up. Its uv runs 0 to 1 across and one unit along for each uvLength
   world units of its length (the road's cobbles repeat along it). */
function ribbonGeometry(points, half, y, uvLength = 1) {
  const n = points.length;
  const pos = new Float32Array(n * 6);
  const nor = new Float32Array(n * 6);
  const uv = new Float32Array(n * 4);
  const idx = [];
  let along = 0;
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
    if (i > 0) along += Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z);
    pos.set([p.x + sx * half, y, p.z + sz * half, p.x - sx * half, y, p.z - sz * half], i * 6);
    nor.set([0, 1, 0, 0, 1, 0], i * 6);
    uv.set([0, along / uvLength, 1, along / uvLength], i * 4);
    if (i < n - 1) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/* createWorld(canvas, { tier, signal, size, onSlow, onLost, onReady, onFrameMs }) is async (plan 06.1-30, CR-02: the world is
   built in stages that yield to the browser) and resolves { update(state), resize(width, height),
   setView(view), setLight(daylight, { reduced }), cityVisible(), cityInFrame(), rainDensity(), currentFocus(),
   screenTangent(focus), setResolution(scale), setBusy(flag), dispose() }, or null when the world cannot be made (the renderer or the scene
   throws): onLost is called in that case and nothing is thrown, so the session can fall back to the Classic board. signal is an
   AbortSignal: an abort before the world is ready frees what was built at once and resolves null without calling onLost. size is
   { width, height } in CSS px, the canvas size to build at.
   state = { tier, players: [{ id, position, color }], active, shown, tokenMs, lift, ride, focus }: shown is null or the
   spaces the pilgrims stand on while a move plays, in pilgrim order. The world plays the presenter's beats from these and
   keeps no timeline of its own (plan 06.1-14): a pilgrim whose shown space changes walks stone to stone over tokenMs
   (the last step onto `focus` eases out), flies if `lift` names that pilgrim's id, rides the gold ribbon if `ride` names
   the shortcut it stands on, and every state with shown null (a tap that settled the motion, a new game) or with
   reduced motion places the figurines at once. onMoving(flag) is told when any figurine starts or stops moving.
   The same state carries pulse (the deck is waiting: a ring under the active figurine, the M9 pulse, named waitRing here
   so it is never taken for the trap pulse) and effects, the presenter's celebrations (see the block of effect pools): the
   world draws each where its `at` names, from the moment its id first appears until it leaves the list. effectsNow() and
   figureSpaces() say in words what is being drawn and where the figurines stand, for the wrapper's data-fx and data-at. The camera is not part of the state: setView({ viewport, large, reduced, inset,
   focus, glideMs }) frames the follow shot (cameraRig.js) on the board rectangle inset ({ left, top, width, height } in
   CSS px inside the canvas, which fills the whole screen) and moves the view's focus along the road. A focus is a
   (fractional) space index; it glides there over glideMs (a number of ms, 0 to cut, or absent to take the time from the
   distance), and always cuts when reduced is set or before the first placement. currentFocus() is where the view is now;
   screenTangent(focus) is the road's direction on the board rectangle at that focus and the pixels one space spans there.
   onFocus(index) is told the rounded focus whenever it changes. onFrame({ spaces: { [i]: { x, y, visible } }, heads: [{ id,
   x, y, visible }] }) is called after every drawn frame with where the plate anchors of PLATE_SPACES and the heads of the
   standing figurines landed, in CSS px from the top left of the viewport (the canvas is fixed there); visible is false for
   a point behind the camera or outside the canvas. The same object carries city: { visible, inFrame, x, y }, where the
   Celestial City is in the board rectangle (x, y in CSS px from its top left) when inFrame, and otherwise where its glow
   belongs on the picture's edge, toward the city (the follow shot looks steeply down, so from most of the road the city
   itself is beyond the top of the picture). The camera's yaw leans toward the city by up to 35% of the angle to it.
   setLight(daylight) eases the sky, light, fog and exposure to that daylight (lightCurve.js) over 2 s, or at once when
   reduced is set or no frame has been drawn; rainDensity() is the storm's rain density for the light now. The object is reused between calls, so a caller reads it and keeps
   nothing. dispose is idempotent (StrictMode mounts effects twice
   in development).
   The loop feeds every frame interval to the frame meter (tier.js): on 'resolution' it lowers the pixel ratio, on 'tier'
   it calls onSlow once (the caller steps the tier down, which replaces this world). A lost context is prevented and
   waited on for RESTORE_WAIT_MS; if it does not come back, or the rebuild throws, onLost is called. onReady is called
   once, after the first frame is drawn; onFrameMs gets the median recent frame time a couple of times a second.
   setBusy(true) marks the finale: the meter ignores frames while it is set (a directed shot sets it by itself).
   The storm (plan 06.1-17, D-06): rain streaks around the camera (a few thousand on High, 60% of that on Low, shown in the
   share the light curve's rain density says and never fewer than 35% before the win), mist banks, and seeded lightning
   that is only ever the schedule of lightning.js read through its flasher: no bolt while the daylight asked for is above
   0.40 or setBusy is set (the finale), none and no rain animation under reduced motion (the streak layer stays, still).
   onBolt({ at, distance, second }) is told as each pulse of lightning starts (at is performance.now, distance 0 close to 1
   far, second whether it is a bolt's second pulse); the thunder reads it.
   Directed shots (plan 06.1-16, D-11): update starts them from the same props, a ride the shortcut shot, a flight the flight
   arc, a pulse on a trap space the push-in with the figurine sinking 0.15 wu and two slow mud ripples. onShot(kind) is told
   when the shot playing changes, 'none' when it ends; shotNow() says which one plays and endShot() ends it at once on the
   follow pose for its target (a tap, a key, a drag; the wrapper calls it). startShot(kind, opts) starts one by hand, the
   opening shot (D-21: the road up to the glowing Celestial City, then the follow pose, 2000 ms) only that way. While
   one plays a move of the view waits for its end, a cut ends it, and reduced motion has none.
   The finale (plan 06.1-20, D-08): startFinale({ at }) plays finale.js from the winning token's arrival (the storm breaks, the
   light rises to full daylight, the rays turn, the camera rises toward the city; setBusy is set for good, so there is no
   lightning), onShot('finale') is told while it plays and onFinale(state) is called every frame with finaleState's numbers
   (the owner slides the letterbox bars with state.bars). finishFinale() puts its last frame up at once (a tap, the end of the
   timeline, a world made after it); a pan along the road takes the camera off the finale's view, and the light stays full.
   Neither does anything under reduced motion, which has no timeline. */
export async function createWorld(canvas, options = {}) {
  const { onLost, signal, size } = options;
  /* The world is built in stages with a yield to the browser before and between them (CR-02, stages.js): the pause before
     the first stage lets the effect that called this return at once, so the play screen paints before any of the world
     exists. The promise resolves the world, or null when it could not be made (onLost is called once, nothing is thrown) or
     when `signal` aborted first (onLost is not called: the owner left, or a lower tier's world is taking over). An abort
     frees everything built so far inside the abort event, and the stage in flight touches no GL after it. Each stage
     records a User Timing measure, world:<stage>. */
  let renderer = null;
  let built = null;
  /* What buildWorld has made so far (release frees it), for a stage that throws part way. */
  const ctx = { release: null };
  let freed = false;
  const free = () => {
    if (freed) return;
    freed = true;
    try {
      if (built !== null) built.world.dispose();
      else if (ctx.release !== null) ctx.release();
      else if (renderer !== null) renderer.dispose();
    } catch {
      // nothing left to free
    }
  };
  if (signal && signal.aborted) return null;
  let onAbort = null;
  const aborted = new Promise((resolve) => {
    if (!signal) return;
    onAbort = () => {
      free();
      resolve(false);
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
  const stop = () => {
    if (signal && onAbort !== null) signal.removeEventListener('abort', onAbort);
  };
  const measure = (name, start, end) => {
    try {
      globalThis.performance.measure(`world:${name}`, { start, end });
    } catch {
      // a page without User Timing still builds
    }
  };
  /* The build is a generator (buildWorld yields at the boundaries between its sections), so the one build stage is run many
     times, a few sections at a time (up to SLICE_MS of work), each run in a task of its own with a frame's pause before it:
     after its sections it pushes itself on the end of the list, and when the build is done it pushes the stages that follow.
     It takes the name of the sections that just ran (measure reads the name after the stage ran), so the startup group lists
     world:lights..ground, world:cobble-maps and so on. */
  let sections = null;
  const tail = [
    {
      name: 'env-warm',
      /* the environment map's programs are built in the background; an abort does not wait for them */
      run: () => Promise.race([built.envWarm(), aborted]),
    },
    {
      name: 'env',
      /* the first environment map, now that its programs are linked; the scene's programs come after it because they depend
         on scene.environment being set */
      run: () => built.env(),
    },
    {
      name: 'warm',
      /* the programs are built in the background; an abort does not wait for them */
      run: () => Promise.race([built.warm(), aborted]),
    },
  ];
  const section = {
    name: 'start',
    run: () => {
      const t0 = globalThis.performance.now();
      const labels = [];
      for (;;) {
        if (sections === null) sections = buildWorld(renderer, canvas, options, ctx);
        const step = sections.next();
        if (step.done) {
          built = step.value;
          labels.push('finish');
          stages.push(...tail);
          break;
        }
        labels.push(step.value);
        if (globalThis.performance.now() - t0 >= SLICE_MS) {
          stages.push(section);
          break;
        }
      }
      section.name = labels.length > 1 ? `${labels[0]}..${labels[labels.length - 1]}` : labels[0];
    },
  };
  const stages = [
    {
      name: 'hold',
      /* the first stage waits (an abort ends the wait): see HOLD_MS */
      run: () =>
        new Promise((resolve) => {
          const timer = globalThis.setTimeout(resolve, HOLD_MS);
          aborted.then(() => {
            globalThis.clearTimeout(timer);
            resolve();
          });
        }),
    },
    {
      name: 'renderer',
      run: () => {
        // no canvas anti-aliasing: the scene is drawn into the post chain's own (multisampled, on High) buffer
        renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
      },
    },
    section,
  ];
  try {
    const done = await runStages(stages, { signal, measure });
    if (!done || (signal && signal.aborted)) {
      free();
      return null;
    }
    stop();
    /* The canvas listeners go on last in the build (they are the last thing a failed build would leave), so a context lost
       during the stages was seen by nobody: look now, and tell the owner as a lost world is told (the caller falls back to
       Classic). */
    let lost = false;
    try {
      lost = renderer.getContext().isContextLost() === true;
    } catch {
      lost = true;
    }
    if (lost) {
      free();
      if (typeof onLost === 'function') onLost();
      return null;
    }
    return built.world;
  } catch {
    stop();
    const wasAborted = Boolean(signal && signal.aborted);
    free();
    if (!wasAborted && typeof onLost === 'function') onLost();
    return null;
  }
}

function* buildWorld(renderer, canvas, { tier = 'high', size, signal, onSlow, onLost, onReady, onFrameMs, onFocus, onFrame, onMoving, onShot, onBolt, onFinale, onDrawCalls, onResolution }, ctx) {
  /* Everything that depends on the tier comes from its budget (budgets.js). */
  const budget = budgetFor(tier);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  /* The full pixel ratio for this tier (capped by the budget, lower on a coarse pointer), and the share of it the meter has
     settled on. */
  const coarse = typeof globalThis.matchMedia === 'function' && globalThis.matchMedia('(pointer: coarse)').matches === true;
  const baseRatio = pixelRatioFor(tier, globalThis.devicePixelRatio, coarse);
  let scale = 1;
  /* The canvas size the caller measured (CSS px): the post chain's buffers are first made at it, in the build, and not at
     1 by 1 and then again by the first fit. */
  const sized = (v) => (Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1);
  let width = size ? sized(size.width) : 1;
  let height = size ? sized(size.height) : 1;
  let post = null;
  const applyRatio = () => {
    // a big drawing buffer is drawn a little smaller (the budget's bigScreenScale), then the meter's own share on top
    const ratio = baseRatio * bigScreenScaleFor(tier, width * height * baseRatio * baseRatio) * scale;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    if (post !== null) post.resize(width, height, ratio);
    if (typeof onResolution === 'function') onResolution(scale);
  };
  renderer.setPixelRatio(baseRatio);
  /* One sun shadow: it is drawn into its map every budget.shadowEvery frames (stepShadow), not every one, and the
     renderer never draws it on its own. */
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  /* The draw calls of a frame are counted by the world (the renderer would add them up over the frames). */
  renderer.info.autoReset = false;

  const scene = new Scene();
  scene.background = new Color(BG);
  scene.fog = new FogExp2(FOG, 0.03);

  const camera = new PerspectiveCamera(CAMERA.wide.fov, 1, 0.1, 400);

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
  /* Frees all of it and the renderer, whatever has been made so far: createWorld calls it when a stage throws part way or the
     build is aborted, and dispose calls it. A name that is not declared yet (the build stopped before it) is skipped. */
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    const each = (fn) => {
      try {
        fn();
      } catch {
        // not made yet, or already freed
      }
    };
    each(() => meshes.forEach((m) => m.dispose()));
    each(() => geometries.forEach((g) => g.dispose()));
    each(() => materials.forEach((m) => m.dispose()));
    each(() => textures.forEach((t) => t.dispose()));
    each(() => {
      if (post !== null) post.dispose();
    });
    each(() => depthCache.forEach((m) => m.dispose()));
    each(() => {
      if (envTarget !== null) envTarget.dispose();
    });
    each(() => pmrem.dispose());
    each(() => renderer.dispose());
  };
  ctx.release = release;

  /* One hemisphere and one directional light, enough to read the road and the figurines in the dark. The sun stands at
     sunOffset from its target; the target follows the view (stepShadow) so the one shadow map covers what the camera
     sees, and the offset (the light's direction) is all that lighting reads. */
  const hemi = new HemisphereLight('#9fb0cf', '#3a3a30', HEMI_BASE);
  scene.add(hemi);
  const sun = new DirectionalLight('#c4cee4', SUN_BASE);
  const sunOffset = new Vector3(-6, 14, 8);
  sun.position.copy(sunOffset);
  scene.add(sun, sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(budget.shadowSize, budget.shadowSize);
  sun.shadow.camera.left = -budget.shadowReach;
  sun.shadow.camera.right = budget.shadowReach;
  sun.shadow.camera.top = budget.shadowReach;
  sun.shadow.camera.bottom = -budget.shadowReach;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 70;
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  /* Where the shadow is centered (the point the camera looks at, on the ground) and the same point snapped to the shadow
     map's texel grid, so the shadow does not shimmer as the view moves. */
  const shadowAim = new Vector3();
  const shadowAt = new Vector3();
  const shadowTexel = (2 * budget.shadowReach) / budget.shadowSize;
  let shadowFrame = 0;

  yield 'lights';
  /* The sky (D-05): a Preetham sky dome around the whole road, and the same sky rendered into an environment map that
     lights the figurines and stones. Its sun stands behind the city (the final tangent) at the elevation the light curve
     gives. The map is rebuilt only when daylight has moved by more than ENV_STEP since the last one (T-06.1-21). */
  const sky = new Sky();
  sky.scale.setScalar(SKY_SCALE);
  // drawn after everything else that is opaque: a pixel the land already covers is then thrown away before the sky's shader runs
  sky.renderOrder = LAST_ORDER + 1;
  geo(sky.geometry);
  mat(sky.material);
  sky.name = 'sky';
  scene.add(sky);
  const envSky = new Sky();
  envSky.scale.setScalar(ENV_SKY_SCALE);
  geo(envSky.geometry);
  mat(envSky.material);
  envSky.material.uniforms.showSunDisc.value = 0;
  const envScene = new Scene();
  envScene.add(envSky);
  const pmrem = new PMREMGenerator(renderer);
  let envTarget = null;
  let envAt = Number.NEGATIVE_INFINITY;
  /* The first environment map waits for its programs (CR-02): until the env stage sets envOn, applyLight paints the lights and
     the sky but draws no environment map, because the first fromScene links three programs (the sky's, the GGX
     convolution's and the integration's) in one task, 0.9 s on a phone's GPU. The env-warm stage compiles them in the
     background first. */
  let envOn = false;
  scene.environmentIntensity = ENV_INTENSITY;

  /* The light: the daylight the world shows now (eased toward the one it was last told), and the numbers it gives. */
  const light = lightState(DAYLIGHT_MIN);
  let shownLight = DAYLIGHT_MIN;
  let lightFrom = DAYLIGHT_MIN;
  let lightTo = DAYLIGHT_MIN;
  let lightStart = 0;
  let lightEasing = false;
  const fogColor = new Color();
  const FOG_DARK = new Color(FOG);
  const FOG_LIGHT = new Color(FOG_LIFTED);
  const sunDir = new Vector3();
  const finalTangent = tangentAt(LAST);
  /* Parts that follow the light and are built after it: the mist's color, and the pond's sun. */
  let mistBank = null;
  let waterSurface = null;

  /* Paints a sky's uniforms for a daylight d: storm and mist at the dark end (low rayleigh, thick turbidity, heavy cloud),
     clearing as d rises. */
  const paintSky = (target, d) => {
    const u = target.material.uniforms;
    const t = Math.min(1, Math.max(0, (d - DAYLIGHT_MIN) / DAYLIGHT_SPAN));
    /* Past the top of the leader curve (the finale, plan 06.1-20) the clouds part and the air clears: f is the share of
       the way from the curve's top to full daylight. */
    const f = Math.min(1, Math.max(0, (d - (DAYLIGHT_MIN + DAYLIGHT_SPAN)) / (1 - DAYLIGHT_MIN - DAYLIGHT_SPAN)));
    u.turbidity.value = 14 - 8 * t - 3 * f;
    u.rayleigh.value = 0.25 + 1.4 * t + 0.9 * f;
    u.mieCoefficient.value = 0.006 - 0.003 * t - 0.001 * f;
    u.mieDirectionalG.value = 0.8 - 0.3 * f;
    u.cloudCoverage.value = 0.8 - 0.3 * t - 0.35 * f;
    u.cloudDensity.value = 0.55 - 0.15 * t - 0.2 * f;
    u.sunPosition.value.copy(sunDir);
  };

  /* Puts every light-driven part of the scene where daylight d says. */
  let flooded = false;
  const applyLight = (d) => {
    lightState(d, light);
    const el = (light.sunElevationDeg * Math.PI) / 180;
    sunDir.set(finalTangent.x * Math.cos(el), Math.sin(el), finalTangent.z * Math.cos(el));
    renderer.toneMappingExposure = Math.min(light.exposure, EXPOSURE_CAP);
    scene.fog.density = light.fogDensity;
    fogColor.copy(FOG_DARK).lerp(FOG_LIGHT, light.cloudBrightness);
    scene.fog.color.copy(fogColor);
    if (mistBank !== null) mistBank.color.copy(fogColor);
    if (waterSurface !== null) waterSurface.material.uniforms.sunDirection.value.copy(sunDir);
    /* The finale's flood (plan 06.1-20): past the curve's top the key light climbs toward the city side and strengthens, so
       the light comes over the road from the city. Below the top it is exactly as it always was, and a bolt owns the lights. */
    const flood = Math.min(1, Math.max(0, (d - (DAYLIGHT_MIN + DAYLIGHT_SPAN)) / (1 - DAYLIGHT_MIN - DAYLIGHT_SPAN)));
    if (flood > 0 || flooded) {
      flooded = flood > 0;
      hemi.intensity = HEMI_BASE * (1 + FLOOD_HEMI * flood);
      sun.intensity = SUN_BASE * (1 + FLOOD_SUN * flood);
      sunOffset.set(-6 + (sunDir.x * FLOOD_REACH + 6) * flood, 14 + (sunDir.y * FLOOD_REACH - 14) * flood, 8 + (sunDir.z * FLOOD_REACH - 8) * flood);
      sun.position.copy(shadowAt).add(sunOffset);
    }
    if (post !== null) post.setLook(d);
    paintSky(sky, d);
    if (envOn && Math.abs(d - envAt) > ENV_STEP) {
      envAt = d;
      paintSky(envSky, d);
      const next = pmrem.fromScene(envScene, 0, 0.1, 1000);
      scene.environment = next.texture;
      if (envTarget !== null) envTarget.dispose();
      envTarget = next;
    }
  };
  applyLight(DAYLIGHT_MIN);

  /* Tells the world the daylight to show. It eases there over EASE_MS, or takes it at once when reduced is set or nothing
     has been drawn yet. */
  const setLight = (d, { reduced = false } = {}) => {
    const target = Number.isFinite(d) ? Math.min(1, Math.max(DAYLIGHT_MIN, d)) : DAYLIGHT_MIN;
    if (target === (lightEasing ? lightTo : shownLight)) return;
    if (reduced === true || !ready) {
      lightEasing = false;
      shownLight = target;
      lightTo = target;
      applyLight(target);
      return;
    }
    lightFrom = shownLight;
    lightTo = target;
    lightStart = globalThis.performance.now();
    lightEasing = true;
  };

  /* One step of the light before a frame is drawn: while an ease runs, moves the shown daylight along it. */
  const stepLight = (now) => {
    if (!lightEasing || finale.on) return;
    const t = (now - lightStart) / EASE_MS;
    if (t >= 1) {
      lightEasing = false;
      shownLight = lightTo;
    } else {
      const s = t <= 0 ? 0 : t * t * (3 - 2 * t);
      shownLight = lightFrom + (lightTo - lightFrom) * s;
    }
    applyLight(shownLight);
  };

  yield 'sky';
  /* Textures made in code (textures.js): arrays handed to DataTextures, freed with everything else. */
  const textures = [];
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const dataTexture = (data, w, h, { srgb = false, repeat = false } = {}) => {
    const t = new DataTexture(data, w, h, RGBAFormat, UnsignedByteType);
    t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
    if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
    t.magFilter = LinearFilter;
    t.minFilter = LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = maxAnisotropy;
    t.needsUpdate = true;
    textures.push(t);
    return t;
  };
  /* The clock of the shader parts (the turning runes): seconds, advanced every frame, held still under reduced motion. */
  const uTime = { value: 0 };

  /* The ground, the road and its worn center line. The road is a dark, wet, cobbled ribbon (a color map and a normal map
     made in code, with a lighter, flatter strip worn down the middle) over a muddy verge. */
  const ground = new Mesh(geo(new PlaneGeometry(260, 260).rotateX(-Math.PI / 2)), mat(new MeshLambertMaterial({ color: '#2d3a24' })));
  ground.position.y = -0.05;
  // the wide dark ground takes no shadow (the road, the verge and the stones do): a shadow lookup for every pixel of it costs more than the shade it adds
  ground.renderOrder = LAST_ORDER;
  ground.matrixAutoUpdate = false;
  ground.updateMatrix();
  ground.name = 'ground';
  scene.add(ground);

  const curve = new CatmullRomCurve3(SPACES.map((s) => {
    const p = spaceXZ(s.i);
    return new Vector3(p.x, 0, p.z);
  }), false, 'centripetal');
  const samples = curve.getSpacedPoints(600);
  const verge = new Mesh(geo(ribbonGeometry(samples, ROAD_HALF + 0.45, 0.006)), mat(new MeshLambertMaterial({ color: '#3a2f24', side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -0.5 })));
  verge.matrixAutoUpdate = false;
  verge.receiveShadow = true;
  verge.renderOrder = LAST_ORDER;
  verge.name = 'verge';
  scene.add(verge);
  yield 'ground';
  const cobbles = cobbleMaps();
  yield 'cobble-maps';
  const roadMat = mat(
    new MeshStandardMaterial({
      color: '#d6cab6',
      map: dataTexture(cobbles.color, cobbles.width, cobbles.height, { srgb: true, repeat: true }),
      normalMap: dataTexture(cobbles.normal, cobbles.width, cobbles.height, { repeat: true }),
      normalScale: new Vector2(1.2, 1.2),
      roughness: 0.6,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const road = new Mesh(geo(ribbonGeometry(samples, ROAD_HALF, 0.012, TILE_LENGTH)), roadMat);
  road.matrixAutoUpdate = false;
  road.receiveShadow = true;
  road.name = 'road';
  scene.add(road);

  yield 'road';
  /* The spaces (D-04: all built in code). A plinth in each stone's size is set in the road, a cut jewel on it in exactly the
     space's color, a dark ring in the trap's color about each trap's stone, and a turning ring of runes and a carved
     question mark over each question stone. Every stone takes a turn and a small change of size from a stream of its own,
     so the same game always shows the same road. */
  const dummy = new Object3D();
  const jitter = makeRng((SEEDS.noise ^ 0x57011e5) >>> 0);
  const jewelColor = jewelColors();
  const classes = { normal: [], large: [] };
  SPACES.forEach((s) => classes[stoneClass(s)].push(s.i));
  const plinthMat = mat(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }));
  const stoneTone = new Color();
  for (const [cls, ids] of Object.entries(classes)) {
    const plinths = new InstancedMesh(geo(plinthGeometry(cls)), plinthMat, ids.length);
    ids.forEach((i, n) => {
      const p = spaceXZ(i);
      const k = 0.94 + jitter() * 0.12;
      dummy.position.set(p.x, 0, p.z);
      dummy.rotation.set(0, jitter() * Math.PI * 2, 0);
      dummy.scale.set(k, 1, k);
      dummy.updateMatrix();
      plinths.setMatrixAt(n, dummy.matrix);
      plinths.setColorAt(n, stoneTone.setHSL(0.09, 0.1 + jitter() * 0.06, 0.4 + jitter() * 0.1));
    });
    plinths.instanceMatrix.needsUpdate = true;
    plinths.castShadow = true;
    plinths.receiveShadow = true;
    plinths.matrixAutoUpdate = false;
    plinths.name = `plinths-${cls}`;
    scene.add(plinths);
    meshes.push(plinths);
  }

  yield 'plinths';
  /* One cut jewel per space, on its plinth: one instanced mesh for all of them, each instance in exactly the space's color (the
     instance color, which the material's own white lets through unchanged to the diffuse and, by the patch below, to the
     emissive term; the emissive term, at least 1.2, UI-SPEC, lets the hue read in the darkest light). */
  const jewelGeo = geo(jewelGeometry());
  const jewelMat = mat(new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 1.3, roughness: 0.25, metalness: 0.1, flatShading: true }));
  jewelMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb;');
  };
  const groups = new Map();
  SPACES.forEach((s) => {
    const key = `${stoneClass(s)}:${jewelColor[s.i]}`;
    if (!groups.has(key)) groups.set(key, { cls: stoneClass(s), hex: jewelColor[s.i], ids: [] });
    groups.get(key).ids.push(s.i);
  });
  const jewels = new InstancedMesh(jewelGeo, jewelMat, SPACES.length);
  const jewelHue = new Color();
  let jewelAt = 0;
  for (const { cls, hex, ids } of groups.values()) {
    const size = STONE[cls];
    jewelHue.set(hex);
    for (const i of ids) {
      const p = spaceXZ(i);
      dummy.position.set(p.x, PLINTH_HEIGHT - 0.01, p.z);
      dummy.rotation.set(0, jitter() * Math.PI * 2, 0);
      dummy.scale.set(size.jewelR, size.jewelH, size.jewelR);
      dummy.updateMatrix();
      jewels.setMatrixAt(jewelAt, dummy.matrix);
      jewels.setColorAt(jewelAt, jewelHue);
      jewelAt += 1;
    }
  }
  jewels.instanceMatrix.needsUpdate = true;
  jewels.instanceColor.needsUpdate = true;
  jewels.matrixAutoUpdate = false;
  jewels.name = 'jewels';
  scene.add(jewels);
  meshes.push(jewels);

  yield 'jewels';
  /* The dark ring about each trap's stone, in the trap's own color darkened: one instanced mesh, the color per instance. */
  const trapRingGeo = geo(trapRingGeometry());
  const trapRings = new InstancedMesh(trapRingGeo, mat(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), Object.keys(DOT_IDX).length);
  Object.entries(DOT_IDX).forEach(([at, color], n) => {
    const p = spaceXZ(Number(at));
    dummy.position.set(p.x, TRAP_RING_Y, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trapRings.setMatrixAt(n, dummy.matrix);
    trapRings.setColorAt(n, new Color(CHX[color]).multiplyScalar(0.42));
  });
  trapRings.instanceMatrix.needsUpdate = true;
  trapRings.instanceColor.needsUpdate = true;
  trapRings.matrixAutoUpdate = false;
  trapRings.name = 'trap-rings';
  scene.add(trapRings);
  meshes.push(trapRings);

  yield 'trap-rings';
  /* The question stones: a ring of runes in ACCENT that turns slowly (the shader turns it about its own middle by uTime, so
     it is still under reduced motion), and a carved question mark hovering over the jewel, turned to face back down the road
     where the camera stands. Neither carries a word. */
  const questionAt = SPACES.filter((s) => s.question).map((s) => s.i);
  const accentMat = (turn) => {
    const m = mat(new MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 1.5, roughness: 0.4, metalness: 0.5 }));
    if (turn) {
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = uTime;
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n  float turnAngle = uTime * 0.45;\n  float turnC = cos(turnAngle);\n  float turnS = sin(turnAngle);\n  transformed.xz = mat2(turnC, turnS, -turnS, turnC) * transformed.xz;',
        );
      };
    }
    return m;
  };
  if (questionAt.length > 0) {
    const runes = new InstancedMesh(geo(runeRingGeometry()), accentMat(true), questionAt.length);
    const marks = new InstancedMesh(geo(questionMarkGeometry()), accentMat(false), questionAt.length);
    questionAt.forEach((i, n) => {
      const p = spaceXZ(i);
      const t = tangentAt(i);
      dummy.position.set(p.x, RUNE_Y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      runes.setMatrixAt(n, dummy.matrix);
      dummy.position.set(p.x, MARK_Y, p.z);
      dummy.rotation.set(0, Math.atan2(-t.x, -t.z), 0);
      dummy.scale.set(1.2, 1.2, 1.2);
      dummy.updateMatrix();
      marks.setMatrixAt(n, dummy.matrix);
    });
    runes.instanceMatrix.needsUpdate = true;
    marks.instanceMatrix.needsUpdate = true;
    runes.matrixAutoUpdate = false;
    marks.matrixAutoUpdate = false;
    runes.name = 'runes';
    marks.name = 'marks';
    scene.add(runes, marks);
    meshes.push(runes, marks);
  }

  yield 'question-stones';
  /* One hooded figurine per pilgrim (D-04, D-07): a cloak and hood in the pilgrim's color, an ivory face, a staff with a
     lantern hung from it. The lantern is the emissive warm LANTERN on every figurine, with a soft glow about it; the active
     pilgrim's is LANTERN_ACTIVE times brighter (set in update). */
  const cloakGeo = geo(figurineGeometry());
  const faceGeo = geo(faceGeometry());
  const staffGeo = geo(staffGeometry());
  const lanternGeo = geo(lanternGeometry());
  const faceMat = mat(new MeshStandardMaterial({ color: '#e8dfcf', roughness: 0.45 }));
  const staffMat = mat(new MeshStandardMaterial({ color: '#4a3322', roughness: 0.75 }));
  const dot = softDot(64);
  const glowMap = dataTexture(dot.data, dot.size, dot.size);
  const figures = [];
  const figure = (id) => {
    const fill = PILGRIMS[id % PILGRIMS.length].fill;
    const cloak = mat(new MeshStandardMaterial({ color: fill, roughness: 0.78 }));
    const lantern = mat(new MeshStandardMaterial({ color: LANTERN, emissive: LANTERN, emissiveIntensity: LANTERN_GLOW, roughness: 0.4 }));
    const halo = mat(new SpriteMaterial({ map: glowMap, color: LANTERN, transparent: true, opacity: HALO_OPACITY, depthWrite: false, blending: AdditiveBlending, fog: false }));
    const group = new Group();
    const lamp = new Mesh(lanternGeo, lantern);
    lamp.position.set(LANTERN_AT.x, LANTERN_AT.y, LANTERN_AT.z);
    const glow = new Sprite(halo);
    glow.position.copy(lamp.position);
    glow.scale.set(0.55, 0.55, 1);
    const body = [new Mesh(cloakGeo, cloak), new Mesh(faceGeo, faceMat), new Mesh(staffGeo, staffMat)];
    for (const part of body) part.castShadow = true;
    group.add(...body, lamp, glow);
    group.visible = false;
    scene.add(group);
    /* at is the space the figurine is on (or walking to), rx and rz where it stands on it, ry how it faces there, and anim
       the move it is playing: { active, kind, from, to, path, ease, start, ms } plus the offsets between where it stood and
       where it will stand (ox0, oz0, ox1, oz1). One record per figurine for the whole game: nothing is made per frame. */
    return { group, cloak, lantern, halo, id, placed: false, at: -1, rx: 0, rz: 0, ry: 0, hopStart: 0, hopMs: 0, dropped: false, anim: { active: false, kind: 'steps', from: 0, to: 0, path: null, ease: 'linear', start: 0, ms: 0, ox0: 0, oz0: 0, ox1: 0, oz1: 0 } };
  };

  /* The soft ring on the ground under the active pilgrim, in the pilgrim's cloak color. One mesh for the whole game; it
     follows the active figurine (stepEffects) and takes the color of its cloak (update). */
  const activeRingMat = mat(
    new ShaderMaterial({
      uniforms: { tint: { value: new Color(PILGRIMS[0].fill) } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 tint; varying vec2 vUv;
        void main() {
          float r = length(vUv - 0.5) * 2.0;
          float ring = smoothstep(0.34, 0.5, r) * (1.0 - smoothstep(0.58, 0.88, r));
          float pool = (1.0 - smoothstep(0.0, 0.5, r)) * 0.2;
          gl_FragColor = vec4(tint, clamp(ring * 0.95 + pool, 0.0, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      fog: false,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
  );
  const activeRing = new Mesh(geo(new PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2)), activeRingMat);
  activeRing.visible = false;
  activeRing.name = 'active-ring';
  scene.add(activeRing);

  /* The gold ribbon of each shortcut (48 to 60 and 85 to 97): a strip laid across the ground, dim at rest and full while
     its ride plays (level 0 to 1, moved toward its target a frame at a time). */
  const ribbons = Object.entries(SHORTCUT_IDX).map(([from, to]) => {
    const material = mat(new MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.4, roughness: 0.5, metalness: 0.5, transparent: true, opacity: RIBBON_REST, side: DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    const mesh = new Mesh(geo(ribbonGeometry(ribbonPath(Number(from), Number(to)), RIBBON_HALF, RIBBON_Y)), material);
    mesh.name = `ribbon-${from}`;
    scene.add(mesh);
    return { from: Number(from), material, level: 0, target: 0 };
  });
  const paintRibbon = (r) => {
    r.material.opacity = RIBBON_REST + (1 - RIBBON_REST) * r.level;
    r.material.emissiveIntensity = 0.4 + 1.3 * r.level;
  };

  yield 'figures';
  /* The scenery (plan 06.1-15, D-03, D-04): grass, trees and rocks over the land, the landmarks beside the road and a few
     banks of mist. scenery.js places everything from a constant seed, so every game shows the same land; here each cell of
     the placement becomes instanced meshes built once, each with a bounding sphere so three culls whole cells that are
     out of the picture. Grass is cut into quarter cells and drawn only within GRASS_RANGE of the view's focus. The leaves
     and blades sway in the vertex shader on uTime (still under reduced motion). Nothing is made after this block. */
  const scenery = placeScenery({ tier });
  yield 'scenery-placed';
  const tintRng = makeRng((SEEDS.scenery ^ 0x71a7ed) >>> 0);
  const sway = (m, amount) => {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime;
      shader.uniforms.uSway = { value: amount };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;').replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float swayPhase = 0.0;
        #ifdef USE_INSTANCING
        swayPhase = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.3;
        #endif
        float swayH = max(position.y, 0.0);
        transformed.x += (sin(uTime * 1.9 + swayPhase) + 0.4 * sin(uTime * 4.3 + swayPhase * 2.0)) * uSway * swayH * swayH;
        transformed.z += cos(uTime * 1.4 + swayPhase) * uSway * 0.5 * swayH * swayH;`,
      );
    };
    return m;
  };
  const grassMat = sway(mat(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })), 0.32);
  const oakMat = sway(mat(new MeshLambertMaterial({ vertexColors: true })), 0.03);
  const pineMat = sway(mat(new MeshLambertMaterial({ vertexColors: true })), 0.02);
  const rockMat = mat(new MeshLambertMaterial({ color: '#6f6a60', flatShading: true }));
  const grassGeo = geo(grassBladeGeometry());
  const oakGeo = geo(treeGeometry('oak'));
  const pineGeo = geo(treeGeometry('pine'));
  const rockGeo = geo(rockGeometry(3));
  yield 'scenery-forms';
  const grassGroup = new Group();
  grassGroup.name = 'grass';
  scene.add(grassGroup);
  const tint = new Color();
  /* One instanced mesh for a run of instances (STRIDE numbers each), with a tint from the seeded stream when one is asked for
     and the sphere that bounds it (about the instances' middle, reach being how far one reaches beyond its root), so three
     leaves out the ones the camera and the sun cannot see. The scenery is small (300 trees of 100 to 270 triangles, 90 rocks, a
     blade a triangle), so it is cut into a few large regions of BUCKET cells each and not into the many cells scenery.js places
     it in: a mesh a cell cost more in draw calls than the vertex work it saved (plan 06.1-21). */
  const instancesOf = (geometry, material, data, paint, casts, reach) => {
    const n = data.length / STRIDE;
    const mesh = new InstancedMesh(geometry, material, n);
    let mx = 0;
    let mz = 0;
    for (let i = 0; i < n; i++) {
      const o = i * STRIDE;
      mx += data[o];
      mz += data[o + 2];
      dummy.position.set(data[o], data[o + 1], data[o + 2]);
      dummy.rotation.set(data[o + 3], data[o + 4], data[o + 5]);
      dummy.scale.set(data[o + 6], data[o + 7], data[o + 8]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (paint !== null) mesh.setColorAt(i, paint(tint));
    }
    mx /= n;
    mz /= n;
    let far = 0;
    for (let i = 0; i < n; i++) far = Math.max(far, Math.hypot(data[i * STRIDE] - mx, data[i * STRIDE + 2] - mz));
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.boundingSphere = new Sphere(new Vector3(mx, 1, mz), far + reach);
    mesh.castShadow = casts;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    meshes.push(mesh);
    return mesh;
  };
  const paintGrass = (c) => c.setHSL(0.19 + tintRng() * 0.09, 0.32 + tintRng() * 0.18, 0.17 + tintRng() * 0.11);
  const paintTree = (c) => {
    const s = 0.8 + tintRng() * 0.35;
    return c.setRGB(s * (0.93 + tintRng() * 0.14), s, s * (0.93 + tintRng() * 0.14));
  };
  const regions = new Map();
  for (const cell of scenery.cells) {
    const [cx, cz] = cell.key.split(',').map(Number);
    const key = `${Math.floor(cx / BUCKET)},${Math.floor(cz / BUCKET)}`;
    if (!regions.has(key)) regions.set(key, []);
    regions.get(key).push(cell);
  }
  /* The instance data of one field of the cells of a region, joined. */
  const gather = (cells, field) => {
    let n = 0;
    for (const cell of cells) n += cell[field].length;
    const out = new Float32Array(n);
    let at = 0;
    for (const cell of cells) {
      out.set(cell[field], at);
      at += cell[field].length;
    }
    return out;
  };
  for (const cells of regions.values()) {
    yield 'scenery-region';
    const trees = gather(cells, 'trees');
    const pines = gather(cells, 'pines');
    const rocks = gather(cells, 'rocks');
    const blades = gather(cells, 'grass');
    if (trees.length > 0) scene.add(instancesOf(oakGeo, oakMat, trees, paintTree, TREES_CAST, TREE_REACH));
    if (pines.length > 0) scene.add(instancesOf(pineGeo, pineMat, pines, paintTree, TREES_CAST, TREE_REACH));
    if (rocks.length > 0) scene.add(instancesOf(rockGeo, rockMat, rocks, null, false, ROCK_REACH));
    if (blades.length > 0) grassGroup.add(instancesOf(grassGeo, grassMat, blades, paintGrass, false, GRASS_REACH));
  }

  yield 'scenery';
  /* The landmarks (GFX-01, D-04): a form of its own at each landmark space, set beside the road and turned to face it. The
     slough has its glossy mud, Mount Sinai its glowing tablets and the Sea of Providence its pond (water that reflects the
     sky on High, a flat glossy disc on Low). Only forms: the names are on plates. */
  const landmarkMat = mat(new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }));
  /* The forms of the landmarks that share a material are baked into one geometry at the places they stand (one draw call for
     all of them), the rest are meshes of their own. */
  const landmarkGeos = new Map();
  const landmarkParts = [];
  const placeMatrix = new Matrix4();
  const bake = (geometry, spot, y, size) => {
    dummy.position.set(spot.x, y, spot.z);
    dummy.rotation.set(0, spot.ry, 0);
    dummy.scale.setScalar(size);
    dummy.updateMatrix();
    placeMatrix.copy(dummy.matrix);
    landmarkParts.push(geometry.clone().applyMatrix4(placeMatrix));
  };
  const standAt = (mesh, spot, y = 0, size = 1) => {
    mesh.position.set(spot.x, y, spot.z);
    mesh.rotation.y = spot.ry;
    mesh.scale.setScalar(size);
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    scene.add(mesh);
    return mesh;
  };
  const waterTex = waterNormals();
  const waterMap = dataTexture(waterTex.normal, waterTex.size, waterTex.size, { repeat: true });
  yield 'water-maps';
  for (const spot of landmarkSpots()) {
    yield 'landmark';
    if (!landmarkGeos.has(spot.kind)) landmarkGeos.set(spot.kind, geo(landmarkGeometry(spot.kind)));
    // the forms are made a little large for the road's scale; the slough, the sea and Sinai are already sized to their ground
    bake(landmarkGeos.get(spot.kind), spot, 0, ['slough', 'sea', 'sinai'].includes(spot.kind) ? 1 : LANDMARK_SCALE);
    if (spot.kind === 'slough') {
      const mud = mat(new MeshStandardMaterial({ color: '#241a12', roughness: 0.12, normalMap: waterMap, normalScale: new Vector2(0.25, 0.25), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      const mesh = new Mesh(geo(mudGeometry()), mud);
      standAt(mesh, spot, 0.04);
    } else if (spot.kind === 'sinai') {
      bake(geo(sinaiGeometry()), spot, -0.1, 1);
      const tablets = new Mesh(geo(tabletsGeometry()), mat(new MeshStandardMaterial({ color: '#efe6d2', emissive: '#ffd98a', emissiveIntensity: 5, roughness: 0.6 })));
      standAt(tablets, spot, -0.1);
      const gleam = new Sprite(mat(new SpriteMaterial({ map: glowMap, color: '#ffd98a', transparent: true, opacity: 0.6, depthWrite: false, blending: AdditiveBlending, fog: false })));
      gleam.position.set(spot.x, SINAI_HEIGHT + 0.2, spot.z);
      gleam.scale.set(1.5, 1.5, 1);
      gleam.name = 'gleam';
      scene.add(gleam);
    } else if (spot.kind === 'sea') {
      const surface = geo(pondGeometry());
      let pond;
      if (budget.pond === 'water') {
        pond = new Water(surface, { textureWidth: budget.pondSize, textureHeight: budget.pondSize, waterNormals: waterMap, sunDirection: sunDir.clone(), sunColor: 0xffffff, waterColor: 0x10232c, distortionScale: 1.2, fog: true });
        // the reflection pass draws the scene again: leave the grass out of it
        const reflect = pond.onBeforeRender;
        pond.onBeforeRender = (r, s, c, ...rest) => {
          grassGroup.visible = false;
          reflect.call(pond, r, s, c, ...rest);
          grassGroup.visible = true;
        };
        mat(pond.material);
        waterSurface = pond;
      } else {
        pond = new Mesh(surface, mat(new MeshStandardMaterial({ color: '#10232c', roughness: 0.08, metalness: 0.2 })));
      }
      pond.rotation.x = -Math.PI / 2;
      pond.position.set(spot.x, 0.05, spot.z);
      pond.matrixAutoUpdate = false;
      pond.updateMatrix();
      pond.name = 'pond';
      scene.add(pond);
    }
  }

  const landmarkMerged = mergeGeometries(landmarkParts);
  // forms whose attributes do not match cannot be joined: each is then drawn on its own, as before
  const landmarkWhole = landmarkMerged === null ? landmarkParts : [landmarkMerged];
  if (landmarkMerged !== null) for (const g of landmarkParts) g.dispose();
  for (const g of landmarkWhole) {
    const landmarks = new Mesh(geo(g), landmarkMat);
    landmarks.matrixAutoUpdate = false;
    landmarks.name = 'landmarks';
    scene.add(landmarks);
  }

  /* A few large, soft banks of mist low over the land, in the fog's own color (applyLight keeps them so), drifting a little. */
  mistBank = mat(new SpriteMaterial({ map: glowMap, color: fogColor.clone(), transparent: true, opacity: 0.2, depthWrite: false }));
  const mist = scenery.mist.map((m) => {
    const sprite = new Sprite(mistBank);
    sprite.position.set(m.x, m.y, m.z);
    sprite.scale.set(m.width, m.height, 1);
    scene.add(sprite);
    return { sprite, x: m.x, phase: m.phase };
  });
  /* One step of the scenery before a frame is drawn: the mist drifts and the pond's ripples move, both held still under
     reduced motion (uTime is 0 then). Allocates nothing. */
  const stepScenery = () => {
    for (const m of mist) m.sprite.position.x = m.x + Math.sin(uTime.value * 0.07 + m.phase) * 1.6;
    if (waterSurface !== null) waterSurface.material.uniforms.time.value = uTime.value * 0.6;
  };

  yield 'landmarks';
  /* The Celestial City (GFX-01): procedural walls, a gate toward the road, a ring of towers with lit windows and a keep,
     beyond Glorification along the final tangent, with a gold pillar of light above it. Heights come from a stream of
     their own, so two renders of the same game are identical. The pillar is additive, writes no depth and ignores the fog,
     so it shows through the mist from the first turn. */
  const cityAt = cityXZ();
  const city = new Group();
  city.position.set(cityAt.x, 0, cityAt.z);
  city.name = 'city';
  scene.add(city);
  {
    const rng = makeRng((SEEDS.scenery ^ CITY_SEED) >>> 0);
    const stone = mat(new MeshStandardMaterial({ color: CITY_STONE, roughness: 0.9 }));
    const roof = mat(new MeshStandardMaterial({ color: CITY_ROOF, emissive: CITY_ROOF, emissiveIntensity: 0.5, roughness: 0.5, metalness: 0.2 }));
    const windows = mat(new MeshStandardMaterial({ color: '#2a2012', emissive: CITY_GOLD, emissiveIntensity: 2.4, roughness: 0.6, side: DoubleSide }));
    const wallMat = mat(new MeshStandardMaterial({ color: CITY_STONE, roughness: 0.9, side: DoubleSide }));
    const tube = geo(new CylinderGeometry(1, 1, 1, 24));
    const openTube = geo(new CylinderGeometry(1, 1, 1, 24, 1, true));
    const cone = geo(new ConeGeometry(1, 1, 24));
    const box = geo(new BoxGeometry(1, 1, 1));
    const put = (g, m, x, y, z, sx, sy, sz) => {
      const o = new Mesh(g, m);
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      city.add(o);
      return o;
    };
    // the hill the city stands on, the wall, and the lit band along the wall's foot
    put(tube, stone, 0, 0.6, 0, 8.2, 1.2, 8.2);
    put(openTube, wallMat, 0, 2.7, 0, 6.4, 3, 6.4);
    put(openTube, windows, 0, 3.55, 0, 6.43, 0.22, 6.43);
    // the gate faces the road (the road arrives from +z), with its door lit
    put(box, stone, 0, 2.6, 6.4, 2.6, 2.8, 1.0);
    put(box, windows, 0, 2.2, 6.95, 1.3, 2.0, 0.2);
    put(cone, roof, 0, 4.6, 6.4, 1.6, 1.2, 1.6);
    // a ring of towers around the wall, none in the gate's arc
    const TOWERS = 9;
    for (let k = 0; k < TOWERS; k++) {
      const a = (k / TOWERS) * Math.PI * 2 + 0.35;
      const x = Math.cos(a) * 6.4;
      const z = Math.sin(a) * 6.4;
      if (Math.abs(Math.atan2(z, x) - Math.PI / 2) < 0.45) continue;
      const h = 4 + rng() * 3.2;
      const r = 0.55 + rng() * 0.25;
      put(tube, stone, x, 1.2 + h / 2, z, r, h, r);
      put(openTube, windows, x, 1.2 + h * 0.72, z, r * 1.04, 0.28, r * 1.04);
      put(cone, roof, x, 1.2 + h + 0.8, z, r * 1.45, 1.6, r * 1.45);
    }
    // the keep at the middle, taller than anything else, with a few turrets about it
    put(tube, stone, 0, 1.2 + 5.2, 0, 1.7, 10.4, 1.7);
    put(openTube, windows, 0, 1.2 + 7.4, 0, 1.76, 0.5, 1.76);
    put(cone, roof, 0, 1.2 + 10.4 + 1.6, 0, 2.3, 3.2, 2.3);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.8;
      const h = 6 + rng() * 2;
      put(tube, stone, Math.cos(a) * 3.1, 1.2 + h / 2, Math.sin(a) * 3.1, 0.7, h, 0.7);
      put(cone, roof, Math.cos(a) * 3.1, 1.2 + h + 0.8, Math.sin(a) * 3.1, 1.0, 1.6, 1.0);
    }
    // the pillar of light, brightest at its foot and thinning upward, softest at its rim
    const pillarMat = mat(
      new ShaderMaterial({
        uniforms: { glow: { value: new Color(CITY_GOLD) } },
        vertexShader: `varying vec2 vUv; varying vec3 vNormal; varying vec3 vToEye;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vToEye = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `uniform vec3 glow; varying vec2 vUv; varying vec3 vNormal; varying vec3 vToEye;
          void main() {
            float rim = abs(dot(normalize(vNormal), normalize(vToEye)));
            float fall = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.3);
            gl_FragColor = vec4(glow, 0.55 * fall * pow(rim, 1.6));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        fog: false,
      }),
    );
    const pillar = new Mesh(geo(new CylinderGeometry(1.5, 2.8, PILLAR_HEIGHT, 36, 1, true)), pillarMat);
    pillar.position.set(0, PILLAR_HEIGHT / 2 + 0.6, 0);
    city.add(pillar);
    // none of the city moves: its parts keep their matrices (the rays added later turn and are left as they are)
    for (const o of city.children) {
      o.matrixAutoUpdate = false;
      o.updateMatrix();
    }
  }

  /* The view: the class of screen and Large text the shot is framed for, the board rectangle inside the canvas, and where
     the camera looks. The focus is a fractional space index; shownFocus is where the camera is this frame. A move glides
     from glideFrom to glideTo over glideDur ms from glideStart (performance.now, the clock requestAnimationFrame uses). */
  const view = { viewport: 'wide', large: false, reduced: false, inset: null };
  let shownFocus = 0;
  let glideFrom = 0;
  let glideTo = 0;
  let glideStart = 0;
  let glideDur = 0;
  let gliding = false;
  let placed = false;
  let dirty = true;
  let reported = -1;
  const pA = { x: 0, z: 0 };
  const pB = { x: 0, z: 0 };
  const pC = { x: 0, z: 0 };
  const clampFocus = (f) => (f < 0 ? 0 : f > LAST ? LAST : f);

  /* The road's point at a fractional space index, written into out. */
  const roadAt = (f, out) => {
    const c = clampFocus(f);
    const i = Math.floor(c);
    const j = Math.min(LAST, i + 1);
    const k = c - i;
    out.x = ROAD[i].x + (ROAD[j].x - ROAD[i].x) * k;
    out.z = ROAD[i].z + (ROAD[j].z - ROAD[i].z) * k;
    return out;
  };
  /* The direction the road runs from a focus: toward the point CHORD_SPACES ahead, or, at the very end where nothing is
     ahead, the way the road arrived. */
  const roadDir = (f) => {
    const here = roadAt(f, pA);
    const ahead = roadAt(f + CHORD_SPACES, pB);
    const behind = roadAt(f - CHORD_SPACES, pC);
    return roadDirection(here, ahead, roadDirection(behind, here, { x: 0, z: -1 }));
  };
  /* The follow shot at a focus: the camera's yaw leans toward the Celestial City by CITY_BIAS of the angle from the
     road's direction, so the pilgrim stays on the view axis and the city is never far from the picture. */
  const cityPt = cityPoint();
  const poseAtFocus = (f) => {
    const tangent = roadDir(f);
    const focus = roadAt(f, pA);
    return followPose({ focus, tangent, viewport: view.viewport, large: view.large, cityBias: CITY_BIAS, cityDir: roadDirection(focus, cityPt, tangent) });
  };
  const boardRect = () => view.inset || { left: 0, top: 0, width, height };
  /* Where the city is in the picture this frame (cameraRig.cityMark; set whenever the camera is placed). */
  const cityOut = { inFrame: false, shown: false, x: 0, y: 0, front: false, cx: 0, cy: 0 };

  /* The directed shots (plan 06.1-16, D-11, D-21). A shot is a pure camera pose over its time (cameraRig.shotPose), played
     from the presenter's own props: a ride starts the shortcut shot, a flight the flight shot, a pulse on a trap space the
     push-in. The opening shot (D-21) is started by hand (startShot('opening'), by the wrapper, on the first turn of a game).
     A shot starts on the follow pose the camera has (the opening one on its establishing view) and ends on the follow pose
     for its target, where the view's glide would have ended, so a shot that ends or is cut short hands the camera back with
     no jump. While it plays the view's own glide waits (a move asked for meanwhile is kept and glides when the shot is done,
     and a move to where the shot is going anyway changes nothing), the frame meter ignores the frames, and nothing here
     moves a figurine but the trap's slow sink. Its clock starts once the first frame on its first pose has been drawn, so a
     first frame that takes seconds to draw (programs to build, buffers to send) does not use the shot up. Reduced motion has
     no shots: everything cuts. */
  const shot = { active: false, kind: 'none', start: -1, ms: 0, ctx: null, from: 0, target: 0, travel: 1, t: 0, fig: null, sink: 0, at: 0 };
  let pendingMove = null;
  /* The finale of Glorification (plan 06.1-20, D-08). on while its timeline plays, pose while the camera is on the finale's
     view (while it plays and after it, until a pan moves the view along the road), start the clock's zero (performance.now),
     from the daylight the storm left, rainFrom the rain density then, and rain the density now (-1 follows the light). fs is
     finaleState(now - start). */
  const finale = { on: false, pose: false, start: 0, from: DAYLIGHT_MIN, rainFrom: 0, rain: -1 };
  const fs = { rain: 1, bars: 0, daylight: 0, cameraT: 0, endBlock: 0 };
  const shotOut = { position: { x: 0, y: 0, z: 0 }, lookAt: { x: 0, y: 0, z: 0 }, fov: 0, pitchDeg: 0, distance: 0, tiltDeg: 0 };
  const tellShot = () => {
    if (typeof onShot === 'function') onShot(finale.on ? 'finale' : shot.active ? shot.kind : 'none');
  };
  /* The follow shot's inputs at a focus, as a shot's context reads them: the point on the road, the direction the road runs
     from it and the direction of the city. */
  const placeCtx = (f) => {
    const focus = roadAt(f, { x: 0, z: 0 });
    const tangent = roadDir(f);
    return { focus, tangent, cityDir: roadDirection(focus, cityPt, tangent) };
  };

  /* Puts the camera where the follow shot for shownFocus stands, or where the shot playing has it, with the principal
     point in the board rectangle. */
  const applyPose = () => {
    let pose;
    if (finale.pose) {
      const c = placeCtx(LAST);
      pose = finalePose(fs.cameraT, { focus: c.focus, tangent: c.tangent, cityDir: c.cityDir, viewport: view.viewport, large: view.large, cityBias: CITY_BIAS }, shotOut);
    } else {
      pose = shot.active ? shotPose(shot.kind, shot.t, shot.ctx, shotOut) : poseAtFocus(shownFocus);
    }
    const rect = boardRect();
    const o = viewOffset(rect, width, height);
    camera.fov = pose.fov;
    camera.aspect = rect.width / rect.height;
    camera.setViewOffset(o.fullWidth, o.fullHeight, o.x, o.y, o.width, o.height);
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    camera.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
    shadowAim.set(pose.lookAt.x, 0, pose.lookAt.z);
    cityMark({ pose, aspect: camera.aspect, point: cityPt, out: cityOut });
  };

  let hideRipples = () => {};

  /* One step of the view, before a frame is drawn: advance a glide, and if anything changed place the camera and tell the
     owner when the rounded focus moved. Allocates only while the view is changing. */
  const stepView = (now) => {
    if (gliding) {
      const t = glideDur > 0 ? (now - glideStart) / glideDur : 1;
      if (t >= 1) {
        shownFocus = glideTo;
        gliding = false;
      } else {
        shownFocus = glideFrom + (glideTo - glideFrom) * easeGlide(t);
      }
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    applyPose();
    const r = Math.round(shownFocus);
    if (r !== reported) {
      reported = r;
      if (typeof onFocus === 'function') onFocus(r);
    }
  };

  const moveTo = (target, ms) => {
    /* A move of the view along the road (a pan) takes the camera off the finale's view; asking for the last space, where it
       stands, does not. While the finale plays nothing moves it. */
    if (finale.pose && !finale.on && Math.abs(target - LAST) > 1e-9) {
      finale.pose = false;
      dirty = true;
    }
    const cut = !placed || view.reduced || ms === 0;
    if (shot.active) {
      /* A move to the place the shot is going to anyway (the wrapper re-asks for it when it is resized, and as it first
         lays out) changes nothing: the shot's pose is worked out every frame from the board rectangle as it is. */
      if (Math.abs(target - shot.target) < 1e-9) return;
      if (!cut) {
        pendingMove = { target, ms };
        return;
      }
      closeShot(false);
    }
    if (cut) {
      gliding = false;
      shownFocus = target;
      placed = true;
      dirty = true;
      return;
    }
    const from = shownFocus;
    if (gliding ? Math.abs(target - glideTo) < 1e-9 : Math.abs(target - from) < 1e-9) return;
    const a = roadAt(from, pA);
    const b = roadAt(target, pB);
    glideFrom = from;
    glideTo = target;
    glideStart = globalThis.performance.now();
    glideDur = typeof ms === 'number' && ms > 0 ? ms : glideMs(Math.hypot(b.x - a.x, b.z - a.z) / WORLD_SCALE);
    gliding = true;
  };

  const setView = (v = {}) => {
    if ((v.viewport === 'phone' || v.viewport === 'wide') && v.viewport !== view.viewport) {
      view.viewport = v.viewport;
      dirty = true;
      closeShot(false);
    }
    if (typeof v.large === 'boolean' && v.large !== view.large) {
      view.large = v.large;
      dirty = true;
      closeShot(false);
    }
    if (typeof v.reduced === 'boolean') {
      view.reduced = v.reduced;
      if (v.reduced) {
        closeShot(false);
        // motion turned off while the finale plays: it is over, on its last frame
        if (finale.on) finishFinale();
      }
    }
    const i = v.inset;
    if (i && i.width > 0 && i.height > 0 && [i.left, i.top, i.width, i.height].every(Number.isFinite)) {
      const same = view.inset && view.inset.left === i.left && view.inset.top === i.top && view.inset.width === i.width && view.inset.height === i.height;
      if (!same) {
        view.inset = { left: i.left, top: i.top, width: i.width, height: i.height };
        dirty = true;
      }
    }
    if (typeof v.focus === 'number' && Number.isFinite(v.focus)) moveTo(clampFocus(v.focus), v.glideMs);
  };

  /* Ends the shot playing: the camera is on the follow pose for the shot's target, the figurine is back on its stone and the
     mud is still. A shot that ran its time (natural) then lets the glide that waited start; one that was cut short drops it
     (a tap settles the motion, and the view takes the new target from the props that follow). True when a shot was playing. */
  const closeShot = (natural) => {
    if (!shot.active) return false;
    shot.active = false;
    shot.sink = 0;
    shot.t = 0;
    shownFocus = shot.target;
    gliding = false;
    dirty = true;
    if (shot.fig !== null) {
      shot.fig.dropped = false;
      if (!shot.fig.anim.active) placeRest(shot.fig);
      shot.fig = null;
    }
    hideRipples();
    tellShot();
    const later = pendingMove;
    pendingMove = null;
    if (natural && later !== null) moveTo(later.target, later.ms);
    return true;
  };

  /* Starts a directed shot of `kind` ('shortcut', 'flight', 'trap' or 'opening') from the view where it is now to where its glide was
     going (opts.target when given), over opts.durationMs (shotMs by default; opts.flightMs is the flight's own time).
     opts.travel is the share of the shot in which the pilgrim moves, opts.fig the figurine that sinks and opts.at the trap
     space. False, and nothing changes, under reduced motion, before the first placement and for any other kind. */
  const startShot = (kind, opts = {}) => {
    if (kind !== 'shortcut' && kind !== 'flight' && kind !== 'trap' && kind !== 'opening') return false;
    if (view.reduced || !placed) return false;
    closeShot(false);
    const from = shownFocus;
    const target = typeof opts.target === 'number' && Number.isFinite(opts.target) ? clampFocus(opts.target) : gliding ? glideTo : shownFocus;
    gliding = false;
    shot.kind = kind;
    shot.ms = opts.durationMs > 0 ? opts.durationMs : shotMs(kind, { flightMs: opts.flightMs });
    shot.from = from;
    shot.target = target;
    shot.travel = opts.travel > 0 ? Math.min(1, opts.travel) : 1;
    shot.ctx = { ...placeCtx(from), target: placeCtx(target), viewport: view.viewport, large: view.large, cityBias: CITY_BIAS, travel: shot.travel };
    shot.start = -1;
    shot.t = 0;
    shot.sink = 0;
    shot.at = typeof opts.at === 'number' ? opts.at : -1;
    shot.fig = kind === 'trap' && opts.fig ? opts.fig : null;
    if (kind === 'trap' && shot.at >= 0) for (const m of ripples) m.position.set(ROAD[shot.at].x, RING_Y + 0.03, ROAD[shot.at].z);
    shot.active = true;
    pendingMove = null;
    dirty = true;
    tellShot();
    return true;
  };

  /* One step of the shot playing, before a frame is drawn: its time, where the view's focus is along it (so the grass
     around the pilgrim stays drawn) and, for a trap, how deep the figurine has sunk. */
  const stepShot = (now) => {
    if (!shot.active) return;
    /* Not yet started: the first frame is drawn on the shot's first pose and the clock starts once it is on the screen
       (the frame loop starts it), so a first frame that takes a second or more to draw does not use up the shot. */
    if (shot.start < 0) {
      shot.t = 0;
      dirty = true;
      return;
    }
    const t = (now - shot.start) / shot.ms;
    if (t >= 1) {
      closeShot(true);
      return;
    }
    shot.t = t > 0 ? t : 0;
    const k = Math.min(1, shot.t / shot.travel);
    shownFocus = shot.from + (shot.target - shot.from) * (k * k * (3 - 2 * k));
    shot.sink = shot.kind === 'trap' ? trapSink(shot.t) : 0;
    dirty = true;
  };

  /* The road's direction on the board rectangle at a focus, as the camera shows it from there: { x, y } a unit vector in
     CSS px (y down) from a space toward the next, and pxPerSpace, how many px that step spans. Used to turn a drag on the
     screen into a move along the road. */
  const probe = new PerspectiveCamera(CAMERA.wide.fov, 1, 0.1, 400);
  const probePoint = new Vector3();
  const screenTangent = (f) => {
    const pose = poseAtFocus(clampFocus(f));
    const rect = boardRect();
    probe.fov = pose.fov;
    probe.aspect = rect.width / rect.height;
    probe.updateProjectionMatrix();
    probe.position.set(pose.position.x, pose.position.y, pose.position.z);
    probe.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
    probe.updateMatrixWorld(true);
    const base = Math.min(clampFocus(f), LAST - 1);
    const shot = (index) => {
      const r = roadAt(index, pA);
      probePoint.set(r.x, 0, r.z).project(probe);
      return { x: ((probePoint.x + 1) / 2) * rect.width, y: ((1 - probePoint.y) / 2) * rect.height };
    };
    const a = shot(base);
    const b = shot(base + 1);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    return len > 1e-6 ? { x: dx / len, y: dy / len, pxPerSpace: len } : { x: 0, y: -1, pxPerSpace: 60 };
  };

  yield 'city-and-view';
  /* The celebrations (plan 06.1-14, D-01, UI-SPEC "Motion"). The presenter's effects arrive in state.effects as plain data
     ({ id, kind, at, player?, n?, still? }); an effect starts when its id first appears and is released when it leaves the
     list. Each is drawn where `at` names (a space, never a figurine's place) on its EFFECT_MS schedule from pools built
     here once, so nothing is made while a frame draws. The floater is DOM (PlateLayer.jsx), so it is not drawn here.
     Under reduced motion only still rings and still rays are drawn, static; nothing flies, hops or pulses. */
  const RING_SLOTS = 10;
  const TRAP_SLOTS = 2;
  const BURST_SLOTS = 3;
  const SPARKS = 24;
  const SPARK_GRAVITY = 9;
  const SPARK_AIR_S = 0.5;
  const RING_Y = 0.3;
  const sparkRng = makeRng(SEEDS.sparks);
  const flatRing = geo(new RingGeometry(0.46, 0.56, 48).rotateX(-Math.PI / 2));
  const wideRing = geo(new RingGeometry(0.6, 0.74, 48).rotateX(-Math.PI / 2));
  const glowMaterial = (color) => mat(new MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }));
  const ringSlot = (g, color) => {
    const mesh = new Mesh(g, glowMaterial(color));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, busy: false };
  };
  const pools = {
    ring: Array.from({ length: RING_SLOTS }, () => ringSlot(flatRing, ACCENT)),
    /* The trap pulse (C5) has a pool of its own: a white ring that is never drawn in red. */
    trapPulse: Array.from({ length: TRAP_SLOTS }, () => ringSlot(wideRing, '#ffffff')),
    burst: Array.from({ length: BURST_SLOTS }, () => {
      const positions = new Float32Array(SPARKS * 3);
      const g = geo(new BufferGeometry());
      g.setAttribute('position', new BufferAttribute(positions, 3));
      const points = new Points(g, mat(new PointsMaterial({ color: '#fff0c4', size: 0.14, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false })));
      points.frustumCulled = false;
      points.visible = false;
      scene.add(points);
      return { points, positions, velocity: new Float32Array(SPARKS * 3), ox: 0, oy: 0, oz: 0, busy: false };
    }),
  };
  /* The rays of Glorification (C6): twelve thin gold wedges fanned about the city's gate in a plane that faces the road,
     brightest at the gate and fading outward, turning a little over their 2400 ms. The follow shot looks down at the road,
     so a fan at the gate shows its sideways and upward shafts over the city's foot; one at the keep would be above the picture. */
  const rays = (() => {
    const WEDGES = 12;
    const LEN = 90;
    const HALF = (3 * Math.PI) / 180;
    const pos = new Float32Array(WEDGES * 9);
    const col = new Float32Array(WEDGES * 9);
    const gold = new Color(CITY_GOLD);
    for (let k = 0; k < WEDGES; k++) {
      const a = (k / WEDGES) * Math.PI * 2;
      const o = k * 9;
      pos.set([0, 0, 0, Math.cos(a - HALF) * LEN, Math.sin(a - HALF) * LEN, 0, Math.cos(a + HALF) * LEN, Math.sin(a + HALF) * LEN, 0], o);
      col.set([gold.r, gold.g, gold.b, 0, 0, 0, 0, 0, 0], o);
    }
    const g = geo(new BufferGeometry());
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    const material = mat(new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }));
    const mesh = new Mesh(g, material);
    mesh.position.set(0, 3.2, 7.6);
    mesh.visible = false;
    city.add(mesh);
    return { mesh, material, busy: false };
  })();
  /* The ring under the waiting pilgrim (M9): the Phase 6 deck-waiting pulse, drawn as a gold ring that swells and fades
     over MOTION.pulse while the prop is true, and still under reduced motion. */
  const waitRing = ringSlot(flatRing, ACCENT);
  /* The two slow mud ripples of a trap shot: muddy rings, drawn plainly (never red, never additive), each spreading from the
     trap space over RIPPLE_MS, the second RIPPLE_GAP after the first. */
  const ripples = Array.from({ length: 2 }, () => {
    const mesh = new Mesh(wideRing, mat(new MeshBasicMaterial({ color: RIPPLE_COLOR, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, fog: false })));
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  hideRipples = () => {
    for (const m of ripples) m.visible = false;
  };
  const stepRipples = () => {
    if (shot.kind !== 'trap' || !shot.active) return;
    const spent = shot.t * shot.ms;
    for (let k = 0; k < ripples.length; k++) {
      const local = (spent - k * RIPPLE_GAP) / RIPPLE_MS;
      const m = ripples[k];
      if (local > 0 && local < 1) {
        const r = 0.5 + 1.7 * easeOut(local);
        m.scale.set(r, 1, r);
        m.material.opacity = 0.5 * (1 - local);
        m.visible = true;
      } else {
        m.visible = false;
      }
    }
  };
  let waitOn = false;
  let waitActive = -1;
  /* The trap space a pulse has just started on, until update starts the push-in for it. */
  let trapAt = -1;
  /* Every effect the world has started and not yet released, and by id so an update finds it. */
  const fxLive = new Map();
  const fxActive = [];
  const easeOut = (t) => 1 - (1 - t) * (1 - t);
  const TAU = Math.PI * 2;

  const free = (pool) => pool.find((s) => !s.busy) || null;
  const startEffect = (e, now) => {
    if (!Number.isFinite(e.at) || e.at < 0 || e.at > LAST || e.kind === 'floater') return null;
    const still = e.still === true;
    if (view.reduced && !still) return null;
    const rec = { id: e.id, kind: e.kind, at: e.at, player: e.player, still, start: now, ms: 0, slot: null };
    const where = ROAD[e.at];
    if (e.kind === 'ring' || e.kind === 'ring-small') {
      rec.slot = free(pools.ring);
      rec.ms = still ? FX_MS.still : e.kind === 'ring' ? FX_MS.ring : FX_MS.ringSmall;
      if (rec.slot === null) return null;
      rec.slot.mesh.position.set(where.x, RING_Y, where.z);
    } else if (e.kind === 'pulse') {
      rec.slot = free(pools.trapPulse);
      rec.ms = FX_MS.pulse;
      if (rec.slot === null) return null;
      if (DOT_IDX[e.at] !== undefined) trapAt = e.at;
      rec.slot.mesh.position.set(where.x, RING_Y + 0.02, where.z);
    } else if (e.kind === 'burst') {
      rec.slot = free(pools.burst);
      rec.ms = FX_MS.burst;
      if (rec.slot === null) return null;
      const s = rec.slot;
      s.ox = where.x;
      s.oy = 0.45;
      s.oz = where.z;
      for (let k = 0; k < SPARKS; k++) {
        const a = sparkRng() * TAU;
        const out = 0.8 + sparkRng() * 1.6;
        s.velocity[k * 3] = Math.cos(a) * out;
        s.velocity[k * 3 + 1] = 1.6 + sparkRng() * 2.2;
        s.velocity[k * 3 + 2] = Math.sin(a) * out;
      }
    } else if (e.kind === 'hop') {
      const f = figures.find((x) => x.id === e.player);
      if (!f) return null;
      f.hopStart = now;
      f.hopMs = FX_MS.hop;
      rec.ms = FX_MS.hop;
    } else if (e.kind === 'rays') {
      if (rays.busy) return null;
      rays.busy = true;
      rec.slot = rays;
      rec.ms = still ? 0 : FX_MS.rays;
    } else {
      return null;
    }
    if (rec.slot !== null) rec.slot.busy = true;
    return rec;
  };
  const releaseEffect = (rec) => {
    if (rec.slot !== null) {
      rec.slot.busy = false;
      if (rec.slot.mesh) rec.slot.mesh.visible = false;
      if (rec.slot.points) rec.slot.points.visible = false;
    }
    const k = fxActive.indexOf(rec);
    if (k >= 0) fxActive.splice(k, 1);
  };
  /* Starts the effects that have just appeared in the list and releases the ones that left it. */
  const syncEffects = (list, now) => {
    const ids = new Set();
    for (const e of list) {
      ids.add(e.id);
      if (fxLive.has(e.id)) continue;
      const rec = startEffect(e, now);
      fxLive.set(e.id, rec);
      if (rec !== null) fxActive.push(rec);
    }
    for (const [id, rec] of fxLive) {
      if (ids.has(id)) continue;
      fxLive.delete(id);
      if (rec !== null) releaseEffect(rec);
    }
  };

  /* One step of every running effect before a frame is drawn. */
  const stepEffects = (now) => {
    for (const r of fxActive) {
      const t = effectProgress(now, r.start, r.ms);
      if (r.kind === 'ring' || r.kind === 'ring-small') {
        const m = r.slot.mesh;
        const small = r.kind === 'ring-small';
        const k = r.still ? 1.6 : small ? 0.4 + 0.8 * easeOut(t) : 1 + 1.8 * easeOut(t);
        m.scale.set(k, 1, k);
        m.material.opacity = r.still ? 0.8 : t >= 1 ? 0 : 0.8 * (1 - t);
        m.visible = r.still || t < 1;
      } else if (r.kind === 'pulse') {
        const m = r.slot.mesh;
        m.material.opacity = t >= 1 ? 0 : 0.15 + 0.75 * (0.5 - 0.5 * Math.cos(2 * TAU * t));
        m.visible = t < 1;
      } else if (r.kind === 'burst') {
        const s = r.slot;
        if (t >= 1) {
          s.points.visible = false;
          continue;
        }
        const tt = t * SPARK_AIR_S;
        for (let k = 0; k < SPARKS; k++) {
          s.positions[k * 3] = s.ox + s.velocity[k * 3] * tt;
          s.positions[k * 3 + 1] = Math.max(0.05, s.oy + s.velocity[k * 3 + 1] * tt - 0.5 * SPARK_GRAVITY * tt * tt);
          s.positions[k * 3 + 2] = s.oz + s.velocity[k * 3 + 2] * tt;
        }
        s.points.geometry.attributes.position.needsUpdate = true;
        s.points.material.opacity = 1 - t * t;
        s.points.visible = true;
      } else if (r.kind === 'rays') {
        const s = r.slot;
        if (r.still) {
          s.mesh.rotation.z = 0;
          s.material.opacity = 0.35;
          s.mesh.visible = true;
        } else if (t >= 1) {
          s.mesh.visible = false;
        } else {
          s.mesh.rotation.z = -0.2 + 0.4 * t;
          s.material.opacity = 0.45 * Math.min(1, t / 0.15) * (1 - Math.max(0, (t - 0.7) / 0.3));
          s.mesh.visible = true;
        }
      }
    }
    const lead = figures[waitActive];
    if (lead && lead.group.visible) {
      activeRing.position.set(lead.group.position.x, 0.045, lead.group.position.z);
      activeRing.visible = true;
    } else if (activeRing.visible) {
      activeRing.visible = false;
    }
    if (waitOn) {
      const f = figures[waitActive];
      if (f && f.group.visible) {
        const m = waitRing.mesh;
        m.position.set(f.group.position.x, 0.26, f.group.position.z);
        if (view.reduced) {
          m.scale.set(1.2, 1, 1.2);
          m.material.opacity = 0.6;
        } else {
          const p = (now % MOTION.pulse) / MOTION.pulse;
          const k = 0.9 + 0.55 * p;
          m.scale.set(k, 1, k);
          m.material.opacity = 0.8 * (1 - p);
        }
        m.visible = true;
      } else {
        waitRing.mesh.visible = false;
      }
    } else if (waitRing.mesh.visible) {
      waitRing.mesh.visible = false;
    }
  };

  /* Puts a figurine on the spot it rests at: standing on its stone. */
  const placeRest = (f) => {
    f.group.position.set(f.rx, 0.01, f.rz);
    f.group.rotation.y = f.ry;
  };

  /* One step of every move that is playing, before a frame is drawn: each figurine along its beat (beats.js), a move that
     has run its time putting the figurine on its stone; and the ribbons toward their level. Allocates nothing. */
  const poseOut = { x: 0, y: 0, z: 0, facing: 0 };
  let moving = false;
  let lastMotion = 0;
  /* Records whether any figurine is mid-move and tells the owner when that changes. */
  const setMoving = (flag) => {
    if (flag === moving) return;
    moving = flag;
    if (typeof onMoving === 'function') onMoving(flag);
  };
  const stepMotion = (now) => {
    let playing = false;
    for (const f of figures) {
      const a = f.anim;
      /* A hop (C4) lifts the figurine by HOP_HEIGHT and back over its 300 ms, on whatever it is doing. */
      let up = 0;
      if (f.hopMs > 0) {
        const h = effectProgress(now, f.hopStart, f.hopMs);
        if (h >= 1) {
          f.hopMs = 0;
          if (!a.active) f.group.position.y = 0.01;
        } else {
          up = hopOffset(h);
        }
      }
      if (!a.active) {
        const drop = f === shot.fig ? shot.sink : 0;
        if (up > 0 || drop > 0 || f.dropped) {
          f.group.position.y = 0.01 + up - drop;
          f.dropped = drop > 0;
        }
        continue;
      }
      const t = (now - a.start) / a.ms;
      if (t >= 1) {
        a.active = false;
        placeRest(f);
        continue;
      }
      playing = true;
      const s = t > 0 ? t : 0;
      figurinePose(a, s, poseOut);
      f.group.position.set(poseOut.x + a.ox0 + (a.ox1 - a.ox0) * s, 0.01 + poseOut.y + up, poseOut.z + a.oz0 + (a.oz1 - a.oz0) * s);
      f.group.rotation.y = poseOut.facing;
    }
    setMoving(playing);
    const dt = lastMotion > 0 ? now - lastMotion : 0;
    lastMotion = now;
    for (const r of ribbons) {
      if (r.level === r.target) continue;
      const step = dt / RIBBON_EASE_MS;
      r.level = r.level < r.target ? Math.min(r.target, r.level + step) : Math.max(r.target, r.level - step);
      paintRibbon(r);
    }
  };

  /* Where the pilgrims stand and what they are doing, from the latest state. A pilgrim whose shown space changes while a
     move plays walks there (a flight for the pilgrim `lift` names, a ride along the ribbon of the shortcut `ride` names),
     over tokenMs; everything else, and every state when nothing is shown or motion is reduced, is placed at once, which
     is what a tap that settles the motion and a new game do. */
  const restSpot = { x: 0, z: 0 };
  let wasLifting = false;
  let wasRiding = false;
  const update = (state) => {
    const players = Array.isArray(state.players) ? state.players : [];
    const shown = Array.isArray(state.shown) ? state.shown : null;
    const where = players.map((p, k) => (shown && typeof shown[k] === 'number' ? shown[k] : p.position));
    const count = new Map();
    where.forEach((w) => count.set(w, (count.get(w) || 0) + 1));
    const used = new Map();
    const play = shown !== null && !view.reduced;
    const stepMs = typeof state.tokenMs === 'number' && state.tokenMs > 0 ? state.tokenMs : 0;
    const now = globalThis.performance.now();
    /* A state with nothing shown that arrives while a move still has time to run is a tap that settled it: the shot ends
       with the move, on the final follow pose. A move that is at its end is the presenter finishing, and the shot plays on. */
    if (shot.active && shown === null) {
      for (const f of figures) {
        if (f.anim.active && f.anim.start + f.anim.ms - now > SKIP_REMAINING_MS) {
          closeShot(false);
          break;
        }
      }
    }
    players.forEach((p, k) => {
      while (figures.length <= k) figures.push(figure(figures.length));
      const f = figures[k];
      f.id = p.id;
      const w = where[k];
      const n = count.get(w);
      const slot = used.get(w) || 0;
      used.set(w, slot + 1);
      const at = ROAD[w];
      const t = tangentAt(w);
      const across = (slot - (n - 1) / 2) * SHARE_GAP;
      restSpot.x = at.x + t.x * STAND_AHEAD - t.z * across;
      restSpot.z = at.z + t.z * STAND_AHEAD + t.x * across;
      const a = f.anim;
      if (play && f.placed && w !== f.at && f.at >= 0) {
        const from = f.at;
        const ms = stepMs > 0 ? stepMs : STEP_MS;
        a.active = true;
        a.from = from;
        a.to = w;
        a.start = now;
        a.ms = ms;
        a.ease = 'linear';
        a.path = null;
        if (stepMs > 0 && state.lift === p.id) {
          a.kind = 'lift';
        } else if (stepMs > 0 && typeof state.ride === 'number' && state.ride === from && SHORTCUT_IDX[from] === w) {
          a.kind = 'ride';
          a.path = ribbonPath(from, w);
        } else {
          a.kind = 'steps';
          a.path = walkPath(from, w);
          if (state.focus === w) a.ease = 'out';
        }
        a.ox0 = f.rx - ROAD[from].x;
        a.oz0 = f.rz - ROAD[from].z;
      } else if (!play || !f.placed) {
        a.active = false;
      }
      f.at = w;
      f.rx = restSpot.x;
      f.rz = restSpot.z;
      f.ry = Math.atan2(t.x, t.z);
      if (a.active) {
        a.ox1 = restSpot.x - at.x;
        a.oz1 = restSpot.z - at.z;
      } else {
        placeRest(f);
      }
      f.placed = true;
      f.cloak.color.set(p.color);
      const lit = k === state.active ? LANTERN_ACTIVE : 1;
      f.lantern.emissiveIntensity = LANTERN_GLOW * lit;
      f.halo.opacity = Math.min(1, HALO_OPACITY * lit);
      f.group.visible = true;
    });
    for (let k = players.length; k < figures.length; k++) {
      figures[k].group.visible = false;
      figures[k].anim.active = false;
      figures[k].placed = false;
    }
    setMoving(figures.some((f) => f.anim.active));
    syncEffects(Array.isArray(state.effects) ? state.effects : [], now);
    waitOn = state.pulse === true;
    waitActive = typeof state.active === 'number' ? state.active : -1;
    if (waitActive >= 0 && players[waitActive]) activeRingMat.uniforms.tint.value.set(players[waitActive].color);
    const ridden = typeof state.ride === 'number' ? state.ride : -1;
    for (const r of ribbons) {
      r.target = r.from === ridden && moving ? 1 : 0;
      if (view.reduced) {
        r.level = r.target;
        paintRibbon(r);
      }
    }
    /* The directed shots start with the beats that the presenter's props announce (D-11): a ride (the shortcut shot, which
       starts with the ride's first frame, as the world cannot know a ride 200 ms ahead), a flight (the flight arc, for the
       flight's time plus 200 ms) and a trap space's pulse (the push-in, the figurine sinking). */
    const lifting = typeof state.lift === 'number';
    const riding = typeof state.ride === 'number';
    if (play && stepMs > 0) {
      if (lifting && !wasLifting) startShot('flight', { flightMs: stepMs, travel: stepMs / shotMs('flight', { flightMs: stepMs }) });
      else if (riding && !wasRiding) startShot('shortcut', { travel: stepMs / SHOTS.shortcut.ms });
    }
    wasLifting = lifting;
    wasRiding = riding;
    if (trapAt >= 0) {
      const at = trapAt;
      trapAt = -1;
      const lead = figures[waitActive];
      const fig = lead && lead.group.visible && lead.at === at ? lead : figures.find((f) => f.group.visible && f.at === at) || null;
      startShot('trap', { at, fig });
    }
  };

  /* Where the DOM labels go (plates.js, PlateLayer.jsx): the plate anchors and the figurine heads, projected through the
     camera that drew the frame. Everything is reused, so a frame allocates nothing here. */
  /* The city's mark for the DOM layer: in CSS px from the top left of the board rectangle, and whether it is the city itself
     (inFrame) or its glow at the picture's edge. */
  const cityFrame = { visible: false, inFrame: false, x: 0, y: 0 };
  const frameOut = { spaces: {}, heads: [], city: cityFrame, distance: 0 };
  const focusPt = { x: 0, z: 0 };
  const plateAnchors = PLATE_SPACES.map((i) => {
    const p = spaceXZ(i);
    frameOut.spaces[i] = { x: 0, y: 0, visible: false };
    return { out: frameOut.spaces[i], at: new Vector3(p.x, PLATE_ANCHOR_Y, p.z) };
  });
  const headOut = [];
  const labelPoint = new Vector3();
  /* Writes the CSS px of the point in labelPoint into out, and whether it is in front of the camera and on the canvas. */
  const projectLabel = (out) => {
    labelPoint.applyMatrix4(camera.matrixWorldInverse);
    const front = labelPoint.z < 0;
    labelPoint.applyMatrix4(camera.projectionMatrix);
    out.x = ((labelPoint.x + 1) / 2) * width;
    out.y = ((1 - labelPoint.y) / 2) * height;
    out.visible = front && labelPoint.x >= -1 && labelPoint.x <= 1 && labelPoint.y >= -1 && labelPoint.y <= 1;
  };
  const emitFrame = () => {
    for (const a of plateAnchors) {
      labelPoint.copy(a.at);
      projectLabel(a.out);
    }
    let n = 0;
    for (const f of figures) {
      if (!f.group.visible) continue;
      if (headOut.length <= n) headOut.push({ id: 0, x: 0, y: 0, visible: false });
      const h = headOut[n++];
      h.id = f.id;
      labelPoint.set(f.group.position.x, f.group.position.y + HEAD_ANCHOR_Y, f.group.position.z);
      projectLabel(h);
    }
    frameOut.heads.length = n;
    for (let k = 0; k < n; k++) frameOut.heads[k] = headOut[k];
    cityFrame.visible = cityOut.shown;
    cityFrame.inFrame = cityOut.inFrame;
    const rw = view.inset ? view.inset.width : width;
    const rh = view.inset ? view.inset.height : height;
    cityFrame.x = ((cityOut.x + 1) / 2) * rw;
    cityFrame.y = ((1 - cityOut.y) / 2) * rh;
    /* A test hook for Large text (D-12): how far the eye is from the road point the view is on, in world units. */
    roadAt(shownFocus, focusPt);
    frameOut.distance = Math.hypot(camera.position.x - focusPt.x, camera.position.y, camera.position.z - focusPt.z);
    onFrame(frameOut);
  };

  /* The canvas fills the screen; the view re-frames on the board rectangle at the next frame. */
  const resize = (w, h) => {
    const nw = Math.max(1, Math.floor(w));
    const nh = Math.max(1, Math.floor(h));
    /* the size the world was built at (or last asked for) needs nothing done to the renderer */
    if (nw === width && nh === height) return;
    width = nw;
    height = nh;
    applyRatio();
    dirty = true;
  };

  yield 'effects';
  /* The storm (plan 06.1-17, D-06): rain streaks around the camera, and lightning from the seeded schedule of lightning.js.
     Nothing here is random in the frame: the rain's places are made once from the weather stream, and a bolt's level
     comes from the flasher, which walks a schedule made ahead of time and is gated by the light curve (no bolt once the
     daylight is above 0.40, none in the finale) and by reduced motion (no bolt at all). Rain is one LineSegments drawn
     with a vertex shader that falls on uTime, so under reduced motion (uTime 0) it is a still layer; how many streaks show
     is the light curve's rain density, which never reaches 0 before the win. A bolt lifts the hemisphere and key lights,
     the fog and mist color and a dome over the sky toward a cool white, and pops one point light near the bolt. */
  const rainCount = FULL.rain;
  const rainDrawn = countsFor(tier).rain;
  const rainRng = makeRng((SEEDS.weather ^ 0x7a1e5) >>> 0);
  const rainBase = new Float32Array(rainCount * 6);
  const rainEnd = new Float32Array(rainCount * 2);
  const rainSeed = new Float32Array(rainCount * 2);
  for (let i = 0; i < rainCount; i++) {
    const x = rainRng();
    const y = rainRng();
    const z = rainRng();
    const s = rainRng();
    rainBase.set([x, y, z, x, y, z], i * 6);
    rainEnd[i * 2] = 0;
    rainEnd[i * 2 + 1] = 1;
    rainSeed[i * 2] = s;
    rainSeed[i * 2 + 1] = s;
  }
  const rainGeometry = geo(new BufferGeometry());
  rainGeometry.setAttribute('position', new BufferAttribute(rainBase, 3));
  rainGeometry.setAttribute('aEnd', new BufferAttribute(rainEnd, 1));
  rainGeometry.setAttribute('aSeed', new BufferAttribute(rainSeed, 1));
  const rainUniforms = {
    uTime,
    uCenter: { value: new Vector3() },
    uBox: { value: new Vector3(RAIN_BOX.x, RAIN_BOX.y, RAIN_BOX.z) },
    uDensity: { value: 1 },
    uFall: { value: RAIN_FALL },
    uStreak: { value: new Vector3(RAIN_STREAK.x, RAIN_STREAK.y, RAIN_STREAK.z) },
    uColor: { value: new Color(RAIN_COLOR) },
    uOpacity: { value: RAIN_OPACITY },
  };
  const rainMaterial = mat(
    new ShaderMaterial({
      uniforms: rainUniforms,
      vertexShader: `uniform float uTime; uniform vec3 uCenter; uniform vec3 uBox; uniform float uDensity; uniform float uFall; uniform vec3 uStreak;
        attribute float aEnd; attribute float aSeed; varying float vAlpha;
        void main() {
          vec3 p;
          p.xz = uCenter.xz + (fract(position.xz - uCenter.xz / uBox.xz + 0.5) - 0.5) * uBox.xz;
          p.y = fract(position.y - uTime * uFall / uBox.y) * uBox.y;
          p += uStreak * aEnd;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float depth = -mv.z;
          float shown = step(aSeed, uDensity);
          vAlpha = shown * (1.0 - smoothstep(10.0, 26.0, depth)) * smoothstep(0.4, 1.6, depth) * mix(1.0, 0.2, aEnd);
          gl_Position = projectionMatrix * mv;
          if (shown < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vAlpha;
        void main() {
          if (vAlpha < 0.01) discard;
          gl_FragColor = vec4(uColor, vAlpha * uOpacity);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  );
  const rain = new LineSegments(rainGeometry, rainMaterial);
  // the tier draws the first rainDrawn of the streaks (two vertices each): a draw range, so nothing is made after this
  rainGeometry.setDrawRange(0, rainDrawn * 2);
  rain.frustumCulled = false;
  rain.name = 'rain';
  scene.add(rain);

  /* The flash: a flat dome over the sky (drawn only behind everything else) and one point light, both off at rest. */
  const flashColor = new Color(FLASH_COLOR);
  const flashDome = new Mesh(
    geo(new SphereGeometry(250, 16, 8)),
    mat(new MeshBasicMaterial({ color: flashColor, transparent: true, opacity: 0, depthWrite: false, side: BackSide, fog: false, toneMapped: false })),
  );
  // drawn (at no opacity) for its first frames so its shader is built with the rest, then hidden until a bolt
  let domeWarm = 2;
  flashDome.renderOrder = -1;
  flashDome.name = 'flash-dome';
  scene.add(flashDome);
  const pop = new PointLight(FLASH_COLOR, 0, 0, 2);
  scene.add(pop);
  const rainTone = new Color();
  const aim = new Vector3();
  const flasher = createFlasher(boltSchedule(SEEDS.weather, STORM_LOOP_MS), STORM_LOOP_MS);
  let storm = 0;
  let stormAt = 0;
  /* A pulse starts: tell the owner (the thunder, the flash count), and put the point light near the bolt (nearer for a
     close bolt, to a side that depends on its distance). Allocates only the event object, a few times a minute. */
  const pulseStarts = (bolt, second) => {
    camera.getWorldDirection(aim);
    const reach = 5 + 9 * bolt.distance;
    const side = (bolt.distance - 0.5) * 14;
    pop.position.set(camera.position.x + aim.x * reach - aim.z * side, 9, camera.position.z + aim.z * reach + aim.x * side);
    if (typeof onBolt === 'function') onBolt({ at: globalThis.performance.now(), distance: bolt.distance, second });
  };

  /* One step of the storm before a frame is drawn: the rain follows the camera and the light curve; a bolt, if one is
     sounding, lifts the lights, fog and sky by its level. When the level is 0 and was already 0 nothing is touched. */
  const stepStorm = (now) => {
    const dt = stormAt > 0 ? now - stormAt : 0;
    stormAt = now;
    camera.getWorldDirection(aim);
    rainUniforms.uCenter.value.set(camera.position.x + aim.x * 9, 0, camera.position.z + aim.z * 9);
    rainUniforms.uDensity.value = finale.rain >= 0 ? finale.rain : light.rain;
    // the rain takes the fog's tone, lightened (darker rain would vanish into the dark road, white rain would glare)
    rainTone.copy(fogColor).lerp(flashColor, 0.55);
    rainUniforms.uColor.value.copy(rainTone);
    if (mistBank !== null) mistBank.opacity = 0.12 + 0.08 * light.rain;
    const allowed = boltsAllowed(Math.max(shownLight, lightEasing ? lightTo : shownLight), busy);
    const level = flasher.step(dt, allowed, view.reduced, pulseStarts);
    if (level === 0 && storm === 0) {
      if (domeWarm > 0 && --domeWarm === 0) flashDome.visible = false;
      return;
    }
    storm = level;
    hemi.intensity = HEMI_BASE * (1 + FLASH_HEMI * level);
    sun.intensity = SUN_BASE * (1 + FLASH_SUN * level);
    scene.fog.color.copy(fogColor).lerp(flashColor, FLASH_FOG * level);
    if (mistBank !== null) mistBank.color.copy(scene.fog.color);
    flashDome.material.opacity = FLASH_SKY * level;
    flashDome.visible = level > 0;
    pop.intensity = FLASH_POP * level;
  };

  /* One step of the sun's shadow, before a frame is drawn: every budget.shadowEvery frames the map is drawn again, centered on
     the point the camera looks at and snapped to the map's texel grid (so a moving view does not make the shadow shimmer);
     in between the map stays as it was, with the matrices it was drawn with. */
  const stepShadow = () => {
    shadowFrame += 1;
    if (shadowFrame % budget.shadowEvery !== 0 && shadowFrame > 1) return;
    snapToTexel(shadowAim, sunOffset, shadowTexel, shadowAt);
    sun.target.position.copy(shadowAt);
    sun.position.copy(shadowAt).add(sunOffset);
    sun.target.updateMatrixWorld();
    renderer.shadowMap.needsUpdate = true;
  };

  /* The world's own frame loop. It draws nothing while the page is hidden or the context is lost, allocates nothing per
     frame while the view is at rest, and feeds each interval between frames to the meter. The interval of the first frame, of a frame after the
     page was hidden and of the first after a restore is not measured. */
  yield 'storm';
  /* The post chain (post.js): the scene is drawn into it and it draws the canvas. */
  post = createPost(renderer, scene, camera, budget);
  post.setLook(shownLight);
  applyRatio();
  yield 'post';

  const meter = createMeterState();
  const ring = new Float64Array(RING_FRAMES);
  /* the draw calls of the last frames (data-draw-calls is their median) */
  const drawCalls = new Float64Array(RING_FRAMES);
  let drawAt = 0;
  let drawCount = 0;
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
      const r = meterStep(meter, interval, { hidden, busy: busy || moving || shot.active });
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
        if (typeof onDrawCalls === 'function' && drawCount > 0) onDrawCalls(rollingMedian(drawCalls, drawCount));
      }
    }
    try {
      uTime.value = view.reduced ? 0 : now / 1000;
      stepLight(now);
      stepFinale(now);
      stepStorm(now);
      stepShot(now);
      stepMotion(now);
      stepScenery();
      stepEffects(now);
      stepRipples();
      stepView(now);
      stepShadow();
      renderer.info.reset();
      post.setTime(uTime.value);
      post.render(interval > 0 && interval < OUTLIER_MS ? interval / 1000 : 1 / 60);
      drawCalls[drawAt] = renderer.info.render.calls;
      drawAt = (drawAt + 1) % RING_FRAMES;
      if (drawCount < RING_FRAMES) drawCount += 1;
      if (shot.active && shot.start < 0) shot.start = globalThis.performance.now();
    } catch {
      fail();
      return;
    }
    if (!ready) {
      ready = true;
      if (typeof onReady === 'function') onReady();
    }
    /* Outside the try above: a fault in the DOM layer is an error the page reports, not a reason to drop the world. */
    if (typeof onFrame === 'function') emitFrame();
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
      post.render(1 / 60);
    } catch {
      fail();
    }
  };
  /* Every shader program the frames draw with is built now, in the background, and not the first time a frame needs it: a
     frame that shows the landmarks, the pond or the city for the first time would otherwise stall for as long as they take
     to compile (a second or more on a modest GPU), which the opening shot (D-21, plan 06.1-16), the first thing that shows
     the whole road, cannot afford. Three jobs, each in the variant the frame draws with (06.1-REVIEW CR-01 and WR-01):
     the scene, compiled into the scene buffer (post.sceneRT) and not the canvas, because a program's cache key holds the
     bound target's output color space and tone mapping, and the canvas has tone mapping where the scene buffer has none (the
     parts hidden at rest are in it: compile walks hidden objects too); the sun's shadow pass, whose depth programs compile
     builds only when the casters draw with their depth variants (asShadowPass); and the post chain's full-screen materials,
     which belong to no scene. The frames wait for the programs to report ready, or for WARM_LIMIT_MS, so a driver without
     parallel compile still shows the road and one that cannot compile ahead leaves the first frames to do it, as before. */
  yield 'frame-loop';
  /* The first figurine is made now, hidden as every figurine is at rest, and not with the first state: the pilgrims are made
     by update() and so would not exist when the programs are built, and their casters are the one non-instanced shadow
     program (their cloaks, faces and staffs); update() reuses it as the first pilgrim's. */
  if (figures.length === 0) figures.push(figure(0));
  /* The listeners go on last: a build that throws before here has nothing on the canvas to take off. */
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);
  const depthCache = new Map();
  let started = false;
  const startFrames = () => {
    if (started) return;
    started = true;
    if (disposed || failed) return;
    raf = globalThis.requestAnimationFrame(frame);
  };
  /* The environment map's own programs, compiled in the background before the first environment map is drawn (CR-02, stage
     env-warm): the sky's, and the two a PMREM from a scene links (warmup.js pmremMaterials). Each of the three jobs is issued
     in a task of its own. They are compiled into the scene buffer's variant, which is what the fromScene draws into too
     (a render target: the working color space, no tone mapping). */
  const envWarm = () => {
    try {
      const quads = materialJobs(pmremMaterials(pmrem), { target: post.sceneRT });
      const done = () => quads.dispose();
      return warmPrograms(renderer, [{ object: envScene, camera, target: post.sceneRT }, ...quads.jobs], { pause: yieldToMain, signal, ahead: WARM_AHEAD, slice: SLICE_MS }).then(done, done);
    } catch {
      /* the first environment map links what it needs itself */
      return Promise.resolve();
    }
  };
  /* The first environment map (stage env): from here applyLight draws it whenever daylight has moved ENV_STEP. */
  const env = () => {
    envOn = true;
    envAt = Number.NEGATIVE_INFINITY;
    applyLight(shownLight);
  };
  /* The warm-up is the world's last stage (createWorld, CR-02): it runs after the build, in a task of its own, and the promise
     settles when the programs report ready (or WARM_LIMIT_MS passes) and the frames have been started. */
  /* One job still links all of its programs in one task (WebGLRenderer.js:1519-1521, WebGLProgram.js:820), so the scene's job
     and the shadow pass's job are cut into one job per direct child of the scene (warmup.js sceneParts), each compiled
     against the scene as target scene (its lights, fog and environment, so the program keys are the ones the whole scene's
     job would have built) and issued in a task of its own (warmPrograms pause). Each part's compile records a User Timing
     measure, world:warm-<part> (and world:warm-<part>-shadow for its depth programs). */
  const timedJob = (name, job) => {
    const inner = job.around;
    return {
      ...job,
      around: (fn) => {
        const t0 = globalThis.performance.now();
        try {
          return typeof inner === 'function' ? inner(fn) : fn();
        } finally {
          try {
            globalThis.performance.measure(`world:warm-${name}`, { start: t0, end: globalThis.performance.now() });
          } catch {
            // a page without User Timing still warms
          }
        }
      },
    };
  };
  const warm = () => {
    try {
      const quads = materialJobs(post.materials);
      const parts = sceneParts(scene);
      const sceneJobs = parts.map(({ name, object }) => timedJob(name, { object, camera, target: post.sceneRT, targetScene: scene }));
      const shadowJobs = parts.filter((part) => part.casts).map(({ name, object }) => timedJob(`${name}-shadow`, shadowPassJob(scene, sun.shadow.camera, post.sceneRT, depthCache, object)));
      return warmPrograms(renderer, [...sceneJobs, ...shadowJobs, ...quads.jobs], { pause: yieldToMain, signal, ahead: WARM_AHEAD, slice: SLICE_MS }).then(
        () => {
          quads.dispose();
          startFrames();
        },
        () => {
          quads.dispose();
          startFrames();
        },
      );
    } catch {
      /* the first frames compile what they draw */
      startFrames();
      return Promise.resolve();
    }
  };

  const setResolution = (value) => {
    scale = Math.max(0.25, Math.min(1, Number(value) || 1));
    applyRatio();
  };
  const setBusy = (flag) => {
    busy = flag === true;
  };

  /* The finale of Glorification (plan 06.1-20, D-08): finale.js says what to show at each time after the arrival and this
     applies it, once a frame, before the storm and the view are stepped. The storm breaks (rain thinning to nothing, lightning
     shut off by busy), the light rises from where the storm left it to full daylight (sun, sky, fog and exposure through
     applyLight), the rays of Glorification turn behind the city once the presenter's own rays are done, the camera rises
     (cameraRig.finalePose) and the owner is told the state each frame, for the letterbox bars. The meter ignores the frames
     (busy), and goes on ignoring them after: nothing on the end screen is worth a tier step. The clock is performance.now,
     so a slow frame never stretches the finale; the owner's own timer ends the wait for the end block. */
  const finaleFrame = () => {
    const d = finale.from + (1 - finale.from) * fs.daylight;
    shownLight = d;
    lightTo = d;
    lightEasing = false;
    applyLight(d);
    finale.rain = finale.rainFrom * fs.rain;
    if (!rays.busy) {
      rays.mesh.visible = fs.daylight > 0;
      rays.mesh.rotation.z = -0.2 + 0.5 * Math.min(1, (globalThis.performance.now() - finale.start) / FINALE.totalMs);
      rays.material.opacity = FINALE_RAYS * fs.daylight * fs.daylight;
    }
    dirty = true;
    if (typeof onFinale === 'function') onFinale(fs);
  };
  const stepFinale = (now) => {
    if (!finale.on) return;
    const t = now - finale.start;
    if (t >= FINALE.totalMs) {
      finishFinale();
      return;
    }
    finaleState(t, fs);
    finaleFrame();
  };
  /* Starts the finale at the arrival: at (a performance.now time, now by default; the wrapper passes the arrival it kept when a
     lower tier's new world takes over). False, and nothing changes, under reduced motion, before the first placement and while
     one is playing or has played. */
  const startFinale = (opts = {}) => {
    if (view.reduced || !placed || finale.on || finale.pose) return false;
    closeShot(false);
    const at = typeof opts.at === 'number' && Number.isFinite(opts.at) ? opts.at : globalThis.performance.now();
    if (gliding) {
      shownFocus = glideTo;
      gliding = false;
    }
    lightEasing = false;
    finale.from = lightTo;
    finale.rainFrom = light.rain;
    finale.start = at;
    finale.on = true;
    finale.pose = true;
    busy = true;
    finaleState(Math.max(0, globalThis.performance.now() - at), fs);
    finaleFrame();
    tellShot();
    return true;
  };
  /* Puts the finale's last frame on the screen at once: daylight 1, no rain, the camera on its last view, the bars all the way
     in. The end of the timeline, a tap and a world that is made after the finale (a tier step) all come here. */
  const finishFinale = () => {
    if (view.reduced && !finale.on) return false;
    const was = finale.on;
    finale.on = false;
    finale.pose = true;
    finale.from = DAYLIGHT_MIN;
    finale.rainFrom = 0;
    busy = true;
    finaleState(FINALE.totalMs, fs);
    finaleFrame();
    if (was) tellShot();
    return true;
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    globalThis.cancelAnimationFrame(raf);
    globalThis.clearTimeout(restoreTimer);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    release();
  };

  const rainDensity = () => (finale.rain >= 0 ? finale.rain : light.rain);
  /* True when the Celestial City is marked in the picture: the city itself when it stands in the board rectangle, else
     its glow at the picture's edge toward it. cityInFrame is true only for the city itself (the pillar's foot inside the
     rectangle and in front of the camera). */
  const cityVisible = () => cityOut.shown;
  const cityInFrame = () => cityOut.inFrame;
  const currentFocus = () => shownFocus;
  /* What the world is drawing, as words for the page to read (a test hook, data-fx on the wrapper): "kind@space" for each
     effect started and not yet released, and "wait" for the ring under the waiting pilgrim. */
  const effectsNow = () => {
    const words = fxActive.map((r) => `${r.kind}@${r.at}`);
    if (waitOn && figures[waitActive] && figures[waitActive].group.visible) words.push('wait');
    return words.join(' ');
  };
  /* Where every figurine stands or is walking to, as "id:space" words (data-at on the wrapper). */
  const figureSpaces = () => figures.filter((f) => f.group.visible).map((f) => `${f.id}:${f.at}`).join(' ');

  /* The kind of the directed shot playing ('shortcut', 'flight', 'trap') or 'none'. */
  const shotNow = () => (finale.on ? 'finale' : shot.active ? shot.kind : 'none');
  /* Ends the shot playing at once, on the follow pose for its target (a tap, a key, a drag). True when one was playing. */
  const endShot = () => closeShot(false);

  return {
    world: { update, resize, setView, setLight, rainDensity, cityVisible, cityInFrame, currentFocus, screenTangent, setResolution, setBusy, startShot, endShot, shotNow, startFinale, finishFinale, effectsNow, figureSpaces, dispose },
    envWarm,
    env,
    warm,
  };
}
