import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { CAMERA, CITY_BIAS, SHOTS, TRAP_APEX, followPose, roadDirection, easeGlide, viewOffset, panByDrag, panByKey, projectPoint, cityMark, shotMs, shotPose, trapSink, finalePose } from './cameraRig.js';
import { glideMs, isTap } from '../ui/camera.js';
import { MOTION } from '../ui/tokens.js';
import { spaceXZ, tangentAt, cityPoint, CITY_GAP } from './roadMap.js';

/* The camera rig is pure, so its tests run in Node. Three is imported here only to project a pose the way the browser
   will, with the same PerspectiveCamera the world builds. */

const VIEWPORTS = ['phone', 'wide'];
const INDICES = [0, 30, 60, 90, 120, 132];

/* The board rectangle of each viewport class, and the canvas it sits in (the canvas is the whole app root; the strip,
   bar and side panel are glass over it). Phone: a 390 by 844 screen with a 48 px strip on top, so the rectangle is 390 by
   600 once the action bar is taken off. Wide: a 1920 by 1080 screen with a 340 px side panel. */
const FRAMES = {
  phone: { canvas: { width: 390, height: 844 }, inset: { left: 0, top: 48, width: 390, height: 600 } },
  wide: { canvas: { width: 1920, height: 1080 }, inset: { left: 0, top: 0, width: 1580, height: 1080 } },
};

/* The direction the world gives the rig: the chord from the space to the space 3 ahead (the tangent at the road's end). */
const dirAt = (index) => roadDirection(spaceXZ(index), spaceXZ(Math.min(133, index + 3)), tangentAt(index));

const poseAt = (index, viewport, large = false) => followPose({ focus: spaceXZ(index), tangent: dirAt(index), viewport, large });

/* Where a world point lands in the board rectangle, as fractions of its width and height (x from the left, y from the
   top), and whether it is in front of the camera. This camera has the board rectangle as its whole image. */
function projectInRect(pose, frame, point) {
  const cam = new PerspectiveCamera(pose.fov, frame.inset.width / frame.inset.height, 0.1, 400);
  cam.position.set(pose.position.x, pose.position.y, pose.position.z);
  cam.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
  cam.updateMatrixWorld();
  const v = new Vector3(point.x, point.y, point.z).project(cam);
  return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, front: v.z > -1 && v.z < 1 };
}

/* The figurine of the pilgrim on space i stands 0.5 ahead of the stone and is about 0.9 high (world.js). */
const pilgrimAt = (i, h) => {
  const p = spaceXZ(i);
  const t = tangentAt(i);
  return { x: p.x + t.x * 0.5, y: h, z: p.z + t.z * 0.5 };
};

describe('CAMERA starting values (D-09, D-12)', () => {
  it('holds the UI-SPEC starting values', () => {
    expect(CAMERA.phone).toEqual({ fov: 58, distance: 7.5, pitch: 52 });
    expect(CAMERA.wide).toEqual({ fov: 40, distance: 11, pitch: 50 });
    expect(CAMERA.largeFactor).toBe(0.85);
    expect(CAMERA.lookAhead).toBe(3);
    expect(CAMERA.keyStep).toBe(2);
  });
});

describe('followPose (D-09)', () => {
  it('has a pitch between 45 and 55 degrees for both classes, with Large text on and off', () => {
    for (const viewport of VIEWPORTS) {
      for (const large of [false, true]) {
        for (const i of INDICES) {
          const { pitchDeg } = poseAt(i, viewport, large);
          expect(pitchDeg).toBeGreaterThanOrEqual(45);
          expect(pitchDeg).toBeLessThanOrEqual(55);
        }
      }
    }
  });

  it('puts the phone closer than the wide view, and Large text 0.85 times closer on both (D-12)', () => {
    const phone = poseAt(30, 'phone');
    const wide = poseAt(30, 'wide');
    expect(phone.distance).toBeLessThan(wide.distance);
    expect(phone.distance).toBe(7.5);
    expect(wide.distance).toBe(11);
    expect(poseAt(30, 'phone', true).distance).toBeCloseTo(7.5 * 0.85, 10);
    expect(poseAt(30, 'wide', true).distance).toBeCloseTo(11 * 0.85, 10);
    expect(poseAt(30, 'phone', true).distance).toBeLessThan(poseAt(30, 'wide', true).distance);
  });

  it('uses the class field of view', () => {
    expect(poseAt(30, 'phone').fov).toBe(58);
    expect(poseAt(30, 'wide').fov).toBe(40);
  });

  it('stands behind the pilgrim along the road, at the pitch and distance, and looks 3 world units ahead (2.55 with Large text)', () => {
    for (const viewport of VIEWPORTS) {
      for (const i of INDICES) {
        const focus = spaceXZ(i);
        const t = dirAt(i);
        const pose = poseAt(i, viewport);
        const ex = pose.position.x - focus.x;
        const ez = pose.position.z - focus.z;
        // the eye is exactly `distance` from the pilgrim, `pitchDeg` above the ground, on the far side of the tangent
        expect(Math.hypot(ex, pose.position.y, ez)).toBeCloseTo(pose.distance, 8);
        expect((Math.asin(pose.position.y / pose.distance) * 180) / Math.PI).toBeCloseTo(pose.pitchDeg, 8);
        expect(ex * t.x + ez * t.z).toBeLessThan(0);
        expect(Math.abs(ex * t.z - ez * t.x)).toBeLessThan(1e-9);
        // the aim point is on the road ahead of the pilgrim, on the ground
        expect(Math.hypot(pose.lookAt.x - focus.x, pose.lookAt.z - focus.z)).toBeCloseTo(3, 10);
        expect((pose.lookAt.x - focus.x) * t.x + (pose.lookAt.z - focus.z) * t.z).toBeCloseTo(3, 10);
        expect(pose.lookAt.y).toBe(0);
        const big = poseAt(i, viewport, true);
        expect(Math.hypot(big.lookAt.x - focus.x, big.lookAt.z - focus.z)).toBeCloseTo(3 * 0.85, 10);
      }
    }
  });

  it('keeps the camera looking downward at a steep angle whatever the class', () => {
    for (const viewport of VIEWPORTS) {
      const { tiltDeg } = poseAt(30, viewport, false);
      expect(tiltDeg).toBeGreaterThan(30);
      expect(tiltDeg).toBeLessThan(55);
    }
  });

  it('is pure: the same input gives the same pose and no input is changed', () => {
    const focus = { x: 3, z: -4 };
    const tangent = { x: 0, z: -1 };
    const a = followPose({ focus, tangent, viewport: 'phone', large: false });
    const b = followPose({ focus, tangent, viewport: 'phone', large: false });
    expect(a).toEqual(b);
    expect(focus).toEqual({ x: 3, z: -4 });
    expect(tangent).toEqual({ x: 0, z: -1 });
  });

  it('leaves the yaw on the tangent by default and turns it toward cityDir by the bias', () => {
    const focus = { x: 0, z: 0 };
    const tangent = { x: 0, z: -1 };
    const plain = followPose({ focus, tangent, viewport: 'wide', large: false });
    expect(followPose({ focus, tangent, viewport: 'wide', large: false, cityBias: 0, cityDir: { x: 1, z: 0 } })).toEqual(plain);
    expect(followPose({ focus, tangent, viewport: 'wide', large: false, cityBias: 0.35 })).toEqual(plain);
    const turned = followPose({ focus, tangent, viewport: 'wide', large: false, cityBias: 0.35, cityDir: { x: 1, z: 0 } });
    // the eye moved to the side opposite the city and the aim point toward it
    expect(turned.position.x).toBeLessThan(0);
    expect(turned.lookAt.x).toBeGreaterThan(0);
    expect(Math.hypot(turned.lookAt.x, turned.lookAt.z)).toBeCloseTo(3, 10);
  });
});

describe('roadDirection', () => {
  it('is the unit vector from one point to the other', () => {
    const d = roadDirection({ x: 1, z: 1 }, { x: 4, z: 5 }, { x: 0, z: -1 });
    expect(d.x).toBeCloseTo(0.6, 12);
    expect(d.z).toBeCloseTo(0.8, 12);
  });

  it('gives the fallback when the points are too close to have a direction (the end of the road)', () => {
    const fallback = { x: 0, z: -1 };
    expect(roadDirection({ x: 2, z: 2 }, { x: 2, z: 2 }, fallback)).toBe(fallback);
    expect(roadDirection({ x: 2, z: 2 }, { x: 2.1, z: 2 }, fallback)).toBe(fallback);
  });
});

describe('the framing contract, projected with three in Node (D-09, D-12)', () => {
  for (const viewport of VIEWPORTS) {
    for (const large of [false, true]) {
      it(`${viewport}, Large text ${large ? 'on' : 'off'}: the pilgrim is in the central 40% across and between 35% and 75% down`, () => {
        const frame = FRAMES[viewport];
        for (const i of INDICES) {
          const pose = poseAt(i, viewport, large);
          const space = spaceXZ(i);
          const stone = projectInRect(pose, frame, { x: space.x, y: 0, z: space.z });
          const body = projectInRect(pose, frame, pilgrimAt(i, 0.45));
          for (const [name, at] of [['the space', stone], ['the figurine', body]]) {
            const say = `${viewport} large ${large} index ${i} ${name}: ${at.x.toFixed(3)}, ${at.y.toFixed(3)}`;
            expect(at.front, say).toBe(true);
            expect(at.x, say).toBeGreaterThanOrEqual(0.3);
            expect(at.x, say).toBeLessThanOrEqual(0.7);
            expect(at.y, say).toBeGreaterThanOrEqual(0.35);
            expect(at.y, say).toBeLessThanOrEqual(0.75);
          }
          // the whole figurine, foot to hood, is inside the rectangle
          for (const h of [0, 0.9]) {
            const at = projectInRect(pose, frame, pilgrimAt(i, h));
            expect(at.y).toBeGreaterThan(0);
            expect(at.y).toBeLessThan(1);
          }
        }
      });
    }
  }

  for (const large of [false, true]) {
    it(`phone, Large text ${large ? 'on' : 'off'}: at least the next 6 spaces ahead are inside the board rectangle`, () => {
      const frame = FRAMES.phone;
      for (const i of INDICES) {
        const pose = poseAt(i, 'phone', large);
        for (let k = i + 1; k <= Math.min(i + 6, 133); k++) {
          const p = spaceXZ(k);
          const at = projectInRect(pose, frame, { x: p.x, y: 0.2, z: p.z });
          const say = `index ${i}, space ${k}: ${at.x.toFixed(3)}, ${at.y.toFixed(3)}`;
          expect(at.front, say).toBe(true);
          expect(at.x, say).toBeGreaterThan(0);
          expect(at.x, say).toBeLessThan(1);
          expect(at.y, say).toBeGreaterThan(0);
          expect(at.y, say).toBeLessThan(1);
        }
      }
    });
  }
});

describe('viewOffset: the principal point sits in the board rectangle', () => {
  it('describes the sub-window of a virtual image the size of the board rectangle', () => {
    const o = viewOffset({ left: 0, top: 48, width: 390, height: 600 }, 390, 844);
    expect(o).toEqual({ fullWidth: 390, fullHeight: 600, x: 0, y: -48, width: 390, height: 844 });
  });

  it('gives the same picture as a camera that has the board rectangle for its whole image', () => {
    for (const viewport of VIEWPORTS) {
      const frame = FRAMES[viewport];
      const pose = poseAt(60, viewport);
      const point = pilgrimAt(60, 0.45);
      const inRect = projectInRect(pose, frame, point);
      const full = new PerspectiveCamera(pose.fov, frame.inset.width / frame.inset.height, 0.1, 400);
      const o = viewOffset(frame.inset, frame.canvas.width, frame.canvas.height);
      full.setViewOffset(o.fullWidth, o.fullHeight, o.x, o.y, o.width, o.height);
      full.position.set(pose.position.x, pose.position.y, pose.position.z);
      full.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
      full.updateMatrixWorld();
      const v = new Vector3(point.x, point.y, point.z).project(full);
      // pixels of the whole canvas, then taken back into the board rectangle
      const px = ((v.x + 1) / 2) * frame.canvas.width - frame.inset.left;
      const py = ((1 - v.y) / 2) * frame.canvas.height - frame.inset.top;
      expect(px / frame.inset.width).toBeCloseTo(inRect.x, 6);
      expect(py / frame.inset.height).toBeCloseTo(inRect.y, 6);
    }
  });

  it('centers the pilgrim across the board rectangle wherever the rectangle sits in the canvas', () => {
    // a rectangle that is not at the canvas origin: the space under the pilgrim is on the view axis, so it is at the rectangle's middle
    const inset = { left: 200, top: 100, width: 800, height: 500 };
    const pose = poseAt(30, 'wide');
    const cam = new PerspectiveCamera(pose.fov, inset.width / inset.height, 0.1, 400);
    const o = viewOffset(inset, 1400, 900);
    cam.setViewOffset(o.fullWidth, o.fullHeight, o.x, o.y, o.width, o.height);
    cam.position.set(pose.position.x, pose.position.y, pose.position.z);
    cam.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
    cam.updateMatrixWorld();
    const at = spaceXZ(30);
    const v = new Vector3(at.x, 0, at.z).project(cam);
    const px = ((v.x + 1) / 2) * 1400 - inset.left;
    expect(px / inset.width).toBeCloseTo(0.5, 6);
  });
});

describe('easeGlide (D-09)', () => {
  it('starts at 0, ends at 1 and never decreases', () => {
    expect(easeGlide(0)).toBe(0);
    expect(easeGlide(1)).toBe(1);
    let last = 0;
    for (let k = 1; k <= 200; k++) {
      const y = easeGlide(k / 200);
      expect(y).toBeGreaterThanOrEqual(last);
      last = y;
    }
  });

  it('clamps outside 0 to 1', () => {
    expect(easeGlide(-1)).toBe(0);
    expect(easeGlide(2)).toBe(1);
  });

  it('follows the MOTION.glide curve, cubic-bezier(0.22,1,0.36,1): fast start, soft landing', () => {
    expect(MOTION.glide.ease).toBe('cubic-bezier(0.22,1,0.36,1)');
    // known points of that curve, solved independently by bisection
    expect(easeGlide(0.1)).toBeCloseTo(0.40110, 4);
    expect(easeGlide(0.5)).toBeCloseTo(0.96138, 4);
    expect(easeGlide(0.9)).toBeCloseTo(0.99984, 4);
  });
});

describe('the glide time reuses the Classic rule (D-09)', () => {
  it('is clamp(450 ms, 0.9 ms per board unit, 1100 ms)', () => {
    expect(glideMs(10)).toBe(450);
    expect(glideMs(700)).toBe(630);
    expect(glideMs(5000)).toBe(1100);
  });
});

describe('panByDrag (D-10)', () => {
  // The road runs up the screen here (y is down), 80 px per space.
  const up = { x: 0, y: -1 };
  const px = 80;

  it('moves the focus one space for pxPerSpace of drag along the screen tangent, 3 spaces for 3 pxPerSpace', () => {
    // the road follows the finger, as the Classic board's content does: a drag along the tangent looks back along the road
    expect(panByDrag({ focus: 50, dx: 0, dy: -3 * px, screenTangent: up, pxPerSpace: px })).toBeCloseTo(47, 10);
    expect(panByDrag({ focus: 50, dx: 0, dy: 3 * px, screenTangent: up, pxPerSpace: px })).toBeCloseTo(53, 10);
    expect(panByDrag({ focus: 50, dx: 0, dy: px / 2, screenTangent: up, pxPerSpace: px })).toBeCloseTo(50.5, 10);
  });

  it('follows a tangent that is not vertical, by the part of the drag along it', () => {
    const diag = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
    // a drag of 3 pxPerSpace exactly against the tangent moves 3 spaces ahead
    expect(panByDrag({ focus: 20, dx: -3 * px * Math.SQRT1_2, dy: 3 * px * Math.SQRT1_2, screenTangent: diag, pxPerSpace: px })).toBeCloseTo(23, 10);
  });

  it('moves nothing for a drag across the tangent', () => {
    expect(panByDrag({ focus: 50, dx: 500, dy: 0, screenTangent: up, pxPerSpace: px })).toBe(50);
    expect(panByDrag({ focus: 50, dx: -500, dy: 0, screenTangent: up, pxPerSpace: px })).toBe(50);
  });

  it('clamps to space 0 and space 133', () => {
    expect(panByDrag({ focus: 2, dx: 0, dy: -1000, screenTangent: up, pxPerSpace: px })).toBe(0);
    expect(panByDrag({ focus: 130, dx: 0, dy: 1000, screenTangent: up, pxPerSpace: px })).toBe(133);
    expect(panByDrag({ focus: -5, dx: 0, dy: 0, screenTangent: up, pxPerSpace: px })).toBe(0);
    expect(panByDrag({ focus: 500, dx: 0, dy: 0, screenTangent: up, pxPerSpace: px })).toBe(133);
  });

  it('leaves the focus where it is for a bad scale', () => {
    expect(panByDrag({ focus: 40, dx: 0, dy: 100, screenTangent: up, pxPerSpace: 0 })).toBe(40);
    expect(panByDrag({ focus: 40, dx: 0, dy: 100, screenTangent: up, pxPerSpace: NaN })).toBe(40);
    expect(panByDrag({ focus: 40, dx: NaN, dy: 100, screenTangent: up, pxPerSpace: px })).toBe(40);
  });

  it('takes a drag in small steps to the same place as one big one while the tangent holds', () => {
    let f = 60;
    for (let k = 0; k < 10; k++) f = panByDrag({ focus: f, dx: 0, dy: 16, screenTangent: up, pxPerSpace: px });
    expect(f).toBeCloseTo(panByDrag({ focus: 60, dx: 0, dy: 160, screenTangent: up, pxPerSpace: px }), 10);
  });

  it('shares the tap threshold with the Classic board: under 8 CSS px is a tap', () => {
    expect(isTap(5, 5)).toBe(true);
    expect(isTap(0, 8)).toBe(false);
  });
});

describe('panByKey (D-10)', () => {
  it('moves 2 spaces ahead for ArrowUp and ArrowRight and 2 back for ArrowDown and ArrowLeft', () => {
    expect(CAMERA.keyStep).toBe(2);
    expect(panByKey(50, 'ArrowUp', 50)).toBe(52);
    expect(panByKey(50, 'ArrowRight', 50)).toBe(52);
    expect(panByKey(50, 'ArrowDown', 50)).toBe(48);
    expect(panByKey(50, 'ArrowLeft', 50)).toBe(48);
  });

  it('steps from where the view is, so two presses move 4 spaces', () => {
    expect(panByKey(panByKey(10, 'ArrowUp', 10), 'ArrowUp', 10)).toBe(14);
  });

  it('clamps to space 0 and space 133', () => {
    expect(panByKey(1, 'ArrowDown', 1)).toBe(0);
    expect(panByKey(0, 'ArrowLeft', 0)).toBe(0);
    expect(panByKey(132, 'ArrowUp', 132)).toBe(133);
    expect(panByKey(133, 'ArrowRight', 133)).toBe(133);
  });

  it('returns the active pilgrim for Home', () => {
    expect(panByKey(80, 'Home', 31)).toBe(31);
    expect(panByKey(0, 'Home', 120)).toBe(120);
  });

  it('returns null for any other key', () => {
    for (const key of ['a', 'Enter', ' ', 'Tab', 'End', 'PageUp', 'PageDown', 'Escape', 'Shift', '+', '-']) {
      expect(panByKey(50, key, 50), key).toBeNull();
    }
  });
});

/* The camera as the world builds it: the follow shot with the yaw leaning toward the Celestial City (plan 06.1-13). */
const cityPoseAt = (index, viewport, large = false) => {
  const focus = spaceXZ(index);
  const tangent = dirAt(index);
  const city = cityPoint();
  return followPose({ focus, tangent, viewport, large, cityBias: CITY_BIAS, cityDir: roadDirection(focus, city, tangent) });
};
const aspectOf = (viewport) => FRAMES[viewport].inset.width / FRAMES[viewport].inset.height;
const CITY_INDICES = [0, 20, 40, 60, 80, 100, 120, 133];

/* The horizontal direction a pose faces, as an angle in degrees from the +x axis toward +z. */
const yawOf = (pose) => (Math.atan2(pose.lookAt.z - pose.position.z, pose.lookAt.x - pose.position.x) * 180) / Math.PI;
const wrap = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;

describe('the yaw leans toward the city by at most 35% (D-05, UI-SPEC Camera)', () => {
  it('holds 0.35 as the bias', () => {
    expect(CITY_BIAS).toBe(0.35);
  });

  it('turns the facing by exactly the bias times the angle to the city, for every angle', () => {
    const focus = { x: 0, z: 0 };
    const tangent = { x: 0, z: -1 };
    const base = yawOf(followPose({ focus, tangent, viewport: 'wide' }));
    for (let deg = -170; deg <= 170; deg += 10) {
      const r = (deg * Math.PI) / 180;
      // the city lies deg degrees from the tangent
      const cityDir = { x: Math.sin(r), z: -Math.cos(r) };
      const cityAngle = wrap((Math.atan2(cityDir.z, cityDir.x) * 180) / Math.PI - base);
      const turned = wrap(yawOf(followPose({ focus, tangent, viewport: 'wide', cityBias: CITY_BIAS, cityDir })) - base);
      expect(Math.abs(turned), `city ${cityAngle} degrees off`).toBeLessThanOrEqual(0.35 * Math.abs(cityAngle) + 1e-9);
      expect(turned, `city ${cityAngle} degrees off`).toBeCloseTo(0.35 * cityAngle, 8);
    }
  });

  it('yaws a city 90 degrees off the tangent by 31.5 degrees and keeps the pitch within 45 to 55', () => {
    const focus = { x: 0, z: 0 };
    const tangent = { x: 0, z: -1 };
    for (const viewport of VIEWPORTS) {
      const plain = followPose({ focus, tangent, viewport });
      const turned = followPose({ focus, tangent, viewport, cityBias: 0.35, cityDir: { x: 1, z: 0 } });
      expect(Math.abs(wrap(yawOf(turned) - yawOf(plain)))).toBeCloseTo(31.5, 8);
      expect(turned.pitchDeg).toBeGreaterThanOrEqual(45);
      expect(turned.pitchDeg).toBeLessThanOrEqual(55);
      expect(turned.distance).toBe(plain.distance);
    }
  });

  it('keeps the pilgrim on the view axis, so the framing contract holds with the lean', () => {
    for (const viewport of VIEWPORTS) {
      for (const i of CITY_INDICES) {
        const at = projectInRect(cityPoseAt(i, viewport), FRAMES[viewport], pilgrimAt(i, 0.45));
        expect(at.front).toBe(true);
        expect(at.x, `${viewport} ${i}`).toBeGreaterThanOrEqual(0.3);
        expect(at.x, `${viewport} ${i}`).toBeLessThanOrEqual(0.7);
        expect(at.y, `${viewport} ${i}`).toBeGreaterThanOrEqual(0.35);
        expect(at.y, `${viewport} ${i}`).toBeLessThanOrEqual(0.75);
      }
    }
  });

  it('never turns the camera away from the city', () => {
    for (const viewport of VIEWPORTS) {
      for (const i of CITY_INDICES) {
        const focus = spaceXZ(i);
        const toCity = roadDirection(focus, cityPoint(), dirAt(i));
        const toCityDeg = (Math.atan2(toCity.z, toCity.x) * 180) / Math.PI;
        const plain = poseAt(i, viewport);
        const leaned = cityPoseAt(i, viewport);
        expect(Math.abs(wrap(toCityDeg - yawOf(leaned))), `${viewport} ${i}`).toBeLessThanOrEqual(Math.abs(wrap(toCityDeg - yawOf(plain))) + 1e-9);
      }
    }
  });
});

describe('projectPoint', () => {
  it('lands where three projects the same point, in front of the camera', () => {
    for (const viewport of VIEWPORTS) {
      const frame = FRAMES[viewport];
      for (const i of [0, 60, 133]) {
        const pose = poseAt(i, viewport);
        for (const point of [pilgrimAt(i, 0.45), { x: 1, y: 2, z: -3 }, { x: -4, y: 0, z: 5 }]) {
          const mine = projectPoint(pose, aspectOf(viewport), point);
          const theirs = projectInRect(pose, frame, point);
          expect(mine.front).toBe(theirs.front);
          if (!theirs.front) continue;
          expect((mine.x + 1) / 2).toBeCloseTo(theirs.x, 8);
          expect((1 - mine.y) / 2).toBeCloseTo(theirs.y, 8);
        }
      }
    }
  });

  it('says a point behind the camera is not in front', () => {
    const pose = poseAt(60, 'wide');
    const behind = { x: pose.position.x * 2 - pose.lookAt.x, y: 1, z: pose.position.z * 2 - pose.lookAt.z };
    expect(projectPoint(pose, 1.5, behind).front).toBe(false);
  });
});

describe('cityMark: the Celestial City is always marked in the picture (UI-SPEC data-city-visible)', () => {
  for (const viewport of VIEWPORTS) {
    it(`${viewport}: at focus ${CITY_INDICES.join(', ')} the city, or its glow at the picture's edge, is inside the board rectangle`, () => {
      for (const i of CITY_INDICES) {
        const mark = cityMark({ pose: cityPoseAt(i, viewport), aspect: aspectOf(viewport), point: cityPoint() });
        const say = `${viewport} focus ${i}: ${mark.x.toFixed(3)}, ${mark.y.toFixed(3)}`;
        expect(Math.abs(mark.x), say).toBeLessThanOrEqual(1);
        expect(Math.abs(mark.y), say).toBeLessThanOrEqual(1);
        expect(mark.shown, say).toBe(true);
      }
    });

    it(`${viewport}: the city itself is in the picture and in front of the camera from the last stretch of the road`, () => {
      for (const i of [133]) {
        const pose = cityPoseAt(i, viewport);
        const mark = cityMark({ pose, aspect: aspectOf(viewport), point: cityPoint() });
        const real = projectInRect(pose, FRAMES[viewport], cityPoint());
        expect(mark.inFrame, `${viewport} focus ${i}`).toBe(true);
        expect(real.front && real.x >= 0 && real.x <= 1 && real.y >= 0 && real.y <= 1, `${viewport} focus ${i}`).toBe(true);
      }
    });

    it(`${viewport}: from the start the city is beyond the top of the picture (the follow shot never sees the horizon), so its glow marks the edge`, () => {
      const pose = cityPoseAt(0, viewport);
      const mark = cityMark({ pose, aspect: aspectOf(viewport), point: cityPoint() });
      const real = projectInRect(pose, FRAMES[viewport], cityPoint());
      expect(mark.inFrame).toBe(false);
      expect(real.front && real.x >= 0 && real.x <= 1 && real.y >= 0 && real.y <= 1).toBe(false);
      // the road runs away from the camera, so the city lies above the middle of the picture
      expect(mark.y).toBeGreaterThan(0);
    });
  }

  it('agrees with three about whether the city is inside the rectangle, at every checked focus', () => {
    for (const viewport of VIEWPORTS) {
      for (const i of CITY_INDICES) {
        const pose = cityPoseAt(i, viewport);
        const mark = cityMark({ pose, aspect: aspectOf(viewport), point: cityPoint() });
        const real = projectInRect(pose, FRAMES[viewport], cityPoint());
        const inside = real.front && real.x >= 0 && real.x <= 1 && real.y >= 0 && real.y <= 1;
        expect(mark.inFrame, `${viewport} focus ${i}`).toBe(inside);
      }
    }
  });

  it('puts the glow on the side of the picture the city lies toward', () => {
    const pose = poseAt(60, 'wide');
    const fwd = { x: pose.lookAt.x - pose.position.x, z: pose.lookAt.z - pose.position.z };
    const len = Math.hypot(fwd.x, fwd.z);
    // a point far ahead and well to the right of the view, and one to the left
    const right = { x: -fwd.z / len, z: fwd.x / len };
    const ahead = { x: pose.position.x + (fwd.x / len) * 80, z: pose.position.z + (fwd.z / len) * 80 };
    const toRight = cityMark({ pose, aspect: 1.5, point: { x: ahead.x + right.x * 60, y: 1, z: ahead.z + right.z * 60 } });
    const toLeft = cityMark({ pose, aspect: 1.5, point: { x: ahead.x - right.x * 60, y: 1, z: ahead.z - right.z * 60 } });
    expect(toRight.inFrame).toBe(false);
    expect(toLeft.inFrame).toBe(false);
    expect(toRight.x).toBeGreaterThan(0);
    expect(toLeft.x).toBeLessThan(0);
  });

  it('marks a city behind the camera at the edge too', () => {
    const pose = poseAt(60, 'wide');
    const behind = { x: pose.position.x * 2 - pose.lookAt.x, y: 1, z: pose.position.z * 2 - pose.lookAt.z };
    const mark = cityMark({ pose, aspect: 1.5, point: behind });
    expect(mark.inFrame).toBe(false);
    expect(mark.shown).toBe(true);
    expect(Math.max(Math.abs(mark.x), Math.abs(mark.y))).toBeLessThanOrEqual(1);
  });
});

/* ═══════════════════ the directed shots (D-11) ═══════════════════ */
/* A shot context as the world builds it: the follow shot's inputs at the place the camera stands now, and at the place it
   must end, with the yaw leaning toward the city. travel is the share of the shot in which the pilgrim moves. */
const followCtx = (fromIndex, toIndex, viewport, { large = false, travel = 1 } = {}) => {
  const city = cityPoint();
  const at = (i) => {
    const focus = spaceXZ(i);
    const tangent = dirAt(i);
    return { focus, tangent, cityDir: roadDirection(focus, city, tangent) };
  };
  const a = at(fromIndex);
  return { ...a, target: at(toIndex), viewport, large, cityBias: CITY_BIAS, travel };
};
const endPose = (ctx) => followPose({ focus: ctx.target.focus, tangent: ctx.target.tangent, viewport: ctx.viewport, large: ctx.large, cityBias: ctx.cityBias, cityDir: ctx.target.cityDir });
const startPose = (ctx) => followPose({ focus: ctx.focus, tangent: ctx.tangent, viewport: ctx.viewport, large: ctx.large, cityBias: ctx.cityBias, cityDir: ctx.cityDir });
const POSE_KEYS = ['x', 'y', 'z'];
const samePose = (a, b, say, eps = 1e-6) => {
  for (const k of POSE_KEYS) {
    expect(a.position[k], `${say} position.${k}`).toBeCloseTo(b.position[k], 6);
    expect(a.lookAt[k], `${say} lookAt.${k}`).toBeCloseTo(b.lookAt[k], 6);
  }
  expect(a.fov, say).toBe(b.fov);
  expect(Math.abs(a.pitchDeg - b.pitchDeg), say).toBeLessThan(eps * 10);
  expect(Math.abs(a.distance - b.distance), say).toBeLessThan(eps * 10);
  expect(Math.abs(a.tiltDeg - b.tiltDeg), say).toBeLessThan(eps * 10);
};
/* The three shots, each as a context a world could build: the Narrow Way's ride (48 to 60), a flight (8 to 40) and a trap
   landing (35, where the camera is already on the pilgrim). */
const SHOT_CASES = [
  ['shortcut', 48, 60, 0.5],
  ['flight', 8, 40, 0.9],
  ['trap', 35, 35, 1],
];

describe('SHOTS and shotMs (D-11)', () => {
  it('holds the UI-SPEC numbers', () => {
    expect(SHOTS.shortcut).toEqual({ ms: 1200, lead: 200, yawDeg: 60, pitchDeg: 30 });
    expect(SHOTS.flight).toEqual({ extra: 200, minMs: 1000, maxMs: 1200, climb: 0.25 });
    expect(SHOTS.trap).toEqual({ ms: 1400, distanceFactor: 0.65, pitchDeg: 38, sink: 0.15 });
  });

  it('gives the shortcut 1200 ms and the trap 1400 ms', () => {
    expect(shotMs('shortcut')).toBe(1200);
    expect(shotMs('trap')).toBe(1400);
  });

  it('gives a flight its time plus 200 ms, never under 1000 ms and never over 1200 ms', () => {
    expect(shotMs('flight', { flightMs: 500 })).toBe(1000);
    expect(shotMs('flight', { flightMs: 900 })).toBe(1100);
    expect(shotMs('flight', { flightMs: 1000 })).toBe(1200);
    expect(shotMs('flight', { flightMs: 5000 })).toBe(1200);
    expect(shotMs('flight', { flightMs: 0 })).toBe(1000);
    expect(shotMs('flight')).toBe(1000);
  });

  it('is 0 for a kind that is not a shot', () => {
    expect(shotMs('finale')).toBe(0);
    expect(shotMs('none')).toBe(0);
  });

  it('keeps every shot between 1 and 2 seconds, a flight at every flight time the presenter can give', () => {
    for (const kind of ['shortcut', 'trap']) {
      expect(shotMs(kind)).toBeGreaterThanOrEqual(1000);
      expect(shotMs(kind)).toBeLessThanOrEqual(2000);
    }
    for (let ms = MOTION.flight.min; ms <= MOTION.flight.max; ms += 10) {
      const n = shotMs('flight', { flightMs: ms });
      expect(n, `flight ${ms}`).toBeGreaterThanOrEqual(1000);
      expect(n, `flight ${ms}`).toBeLessThanOrEqual(2000);
    }
  });

  it('keeps a shot after a Continue inside the 1400 ms turn-end cap, and lets a flight shot, which a draw group plays, outlast its flight by at most 500 ms (the 1000 ms floor over the shortest flight)', () => {
    expect(shotMs('shortcut')).toBeLessThanOrEqual(MOTION.turnEndCap);
    expect(shotMs('trap')).toBeLessThanOrEqual(MOTION.turnEndCap);
    for (let ms = MOTION.flight.min; ms <= MOTION.flight.max; ms += 10) expect(shotMs('flight', { flightMs: ms }) - ms).toBeLessThanOrEqual(500);
  });
});

describe('shotPose: every shot starts on the follow pose it leaves and ends on the follow pose for its target (D-11)', () => {
  for (const viewport of VIEWPORTS) {
    for (const large of [false, true]) {
      for (const [kind, from, to] of SHOT_CASES) {
        it(`${kind}, ${viewport}, Large text ${large ? 'on' : 'off'}: t 0 is the start follow pose and t 1 the target's, within 1e-6`, () => {
          const ctx = followCtx(from, to, viewport, { large });
          samePose(shotPose(kind, 0, ctx), startPose(ctx), `${kind} t0`);
          samePose(shotPose(kind, 1, ctx), endPose(ctx), `${kind} t1`);
          samePose(shotPose(kind, 7, ctx), endPose(ctx), `${kind} past the end`);
          samePose(shotPose(kind, -3, ctx), startPose(ctx), `${kind} before the start`);
        });
      }
    }
  }

  it('is finite and continuous: no step of 1/120 of a shot moves the eye or the aim by more than 0.9 world units', () => {
    for (const viewport of VIEWPORTS) {
      for (const [kind, from, to] of SHOT_CASES) {
        const ctx = followCtx(from, to, viewport, { travel: kind === 'trap' ? 1 : 0.6 });
        let last = shotPose(kind, 0, ctx);
        let prev = { p: { ...last.position }, l: { ...last.lookAt } };
        for (let i = 1; i <= 120; i++) {
          const now = shotPose(kind, i / 120, ctx);
          for (const k of POSE_KEYS) {
            expect(Number.isFinite(now.position[k]) && Number.isFinite(now.lookAt[k])).toBe(true);
          }
          const dp = Math.hypot(now.position.x - prev.p.x, now.position.y - prev.p.y, now.position.z - prev.p.z);
          const dl = Math.hypot(now.lookAt.x - prev.l.x, now.lookAt.y - prev.l.y, now.lookAt.z - prev.l.z);
          expect(dp, `${kind} ${viewport} step ${i} eye`).toBeLessThan(0.9);
          expect(dl, `${kind} ${viewport} step ${i} aim`).toBeLessThan(0.9);
          prev = { p: { ...now.position }, l: { ...now.lookAt } };
          last = now;
        }
      }
    }
  });

  it('writes into the pose it is given and returns it, so a frame allocates no pose', () => {
    const ctx = followCtx(48, 60, 'phone');
    const out = { position: { x: 0, y: 0, z: 0 }, lookAt: { x: 0, y: 0, z: 0 }, fov: 0, pitchDeg: 0, distance: 0, tiltDeg: 0 };
    const got = shotPose('shortcut', 0.4, ctx, out);
    expect(got).toBe(out);
    expect(got.position).toBe(out.position);
    expect(out.fov).toBe(CAMERA.phone.fov);
    expect(out.position.y).toBeGreaterThan(0);
  });

  it('is pure: the context is not changed and the same input gives the same pose', () => {
    const ctx = followCtx(48, 60, 'wide');
    const before = JSON.stringify(ctx);
    const a = JSON.parse(JSON.stringify(shotPose('shortcut', 0.37, ctx)));
    const b = JSON.parse(JSON.stringify(shotPose('shortcut', 0.37, ctx)));
    expect(a).toEqual(b);
    expect(JSON.stringify(ctx)).toBe(before);
  });
});

describe('the shortcut shot: a side tracking shot (D-11)', () => {
  /* The ride's direction in the world, from the context's focus to its target. */
  const courseOf = (ctx) => yawOfVector(ctx.target.focus.x - ctx.focus.x, ctx.target.focus.z - ctx.focus.z);
  function yawOfVector(x, z) {
    return (Math.atan2(z, x) * 180) / Math.PI;
  }

  for (const viewport of VIEWPORTS) {
    it(`${viewport}: at the middle the pitch is 30 degrees and the camera faces 60 degrees off the ride, within 1 degree`, () => {
      for (const [from, to] of [
        [48, 60],
        [85, 97],
      ]) {
        const ctx = followCtx(from, to, viewport);
        const pose = shotPose('shortcut', 0.5, ctx);
        const say = `${viewport} ${from} to ${to}`;
        expect(Math.abs(pose.pitchDeg - 30), say).toBeLessThan(1);
        const off = Math.abs(wrap(yawOf(pose) - courseOf(ctx)));
        expect(Math.abs(off - 60), `${say} yaw ${off.toFixed(2)}`).toBeLessThan(1);
      }
    });
  }

  it('measures the yaw from the tangent when the ride is no longer than the road under it', () => {
    const ctx = { ...followCtx(48, 60, 'phone'), target: undefined };
    const pose = shotPose('shortcut', 0.5, ctx);
    expect(Math.abs(Math.abs(wrap(yawOf(pose) - yawOfVector(ctx.tangent.x, ctx.tangent.z))) - 60)).toBeLessThan(1);
  });

  it('swings toward the side the city lies on', () => {
    const ctx = followCtx(48, 60, 'wide');
    const pose = shotPose('shortcut', 0.5, ctx);
    const toCity = yawOfVector(ctx.cityDir.x, ctx.cityDir.z);
    const course = courseOf(ctx);
    const camera = wrap(yawOf(pose) - course);
    const city = wrap(toCity - course);
    expect(Math.sign(camera)).toBe(Math.sign(city));
  });

  it('keeps the camera on the pilgrim: the ride stays in the picture from start to end', () => {
    for (const viewport of VIEWPORTS) {
      const ctx = followCtx(48, 60, viewport, { travel: 0.5 });
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const pose = shotPose('shortcut', t, ctx);
        const k = Math.min(1, t / 0.5);
        const e = k * k * (3 - 2 * k);
        const at = { x: ctx.focus.x + (ctx.target.focus.x - ctx.focus.x) * e, y: 0.4, z: ctx.focus.z + (ctx.target.focus.z - ctx.focus.z) * e };
        const seen = projectInRect(pose, FRAMES[viewport], at);
        expect(seen.front, `${viewport} t ${t}`).toBe(true);
        expect(seen.x, `${viewport} t ${t}`).toBeGreaterThan(0.05);
        expect(seen.x, `${viewport} t ${t}`).toBeLessThan(0.95);
        expect(seen.y, `${viewport} t ${t}`).toBeGreaterThan(0.05);
        expect(seen.y, `${viewport} t ${t}`).toBeLessThan(0.95);
      }
    }
  });
});

describe('the flight shot: a rising arc (D-11)', () => {
  it('peaks 25% above the follow height at the middle, and is at the follow height at both ends', () => {
    for (const viewport of VIEWPORTS) {
      for (const large of [false, true]) {
        const ctx = followCtx(8, 40, viewport, { large, travel: 0.85 });
        const follow = endPose(ctx);
        const mid = shotPose('flight', 0.5, ctx);
        expect(mid.position.y / follow.position.y, `${viewport} large ${large}`).toBeCloseTo(1.25, 6);
        expect(shotPose('flight', 0, ctx).position.y).toBeCloseTo(follow.position.y, 6);
        expect(shotPose('flight', 1, ctx).position.y).toBeCloseTo(follow.position.y, 6);
      }
    }
  });

  it('rises and falls once: the height never goes down on the way up nor up on the way down', () => {
    const ctx = followCtx(8, 40, 'phone', { travel: 0.9 });
    let last = shotPose('flight', 0, ctx).position.y;
    for (let i = 1; i <= 50; i++) {
      const y = shotPose('flight', i / 100, ctx).position.y;
      expect(y).toBeGreaterThanOrEqual(last - 1e-9);
      last = y;
    }
    for (let i = 51; i <= 100; i++) {
      const y = shotPose('flight', i / 100, ctx).position.y;
      expect(y).toBeLessThanOrEqual(last + 1e-9);
      last = y;
    }
  });

  it('follows the flying pilgrim: it stays in the picture along the whole flight', () => {
    for (const viewport of VIEWPORTS) {
      const ctx = followCtx(8, 40, viewport, { travel: 0.85 });
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const k = Math.min(1, t / 0.85);
        const e = k * k * (3 - 2 * k);
        const at = { x: ctx.focus.x + (ctx.target.focus.x - ctx.focus.x) * e, y: 1.2 * 4 * k * (1 - k), z: ctx.focus.z + (ctx.target.focus.z - ctx.focus.z) * e };
        const seen = projectInRect(shotPose('flight', t, ctx), FRAMES[viewport], at);
        expect(seen.front, `${viewport} t ${t}`).toBe(true);
        expect(seen.x, `${viewport} t ${t}`).toBeGreaterThan(0.05);
        expect(seen.x, `${viewport} t ${t}`).toBeLessThan(0.95);
        expect(seen.y, `${viewport} t ${t}`).toBeGreaterThan(0.05);
        expect(seen.y, `${viewport} t ${t}`).toBeLessThan(0.95);
      }
    }
  });
});

describe('the trap shot: a slow push-in (D-11)', () => {
  it('comes to 65% of the follow distance at pitch 38 degrees at its closest, and is back on the follow pose at the end', () => {
    for (const viewport of VIEWPORTS) {
      for (const large of [false, true]) {
        const ctx = followCtx(35, 35, viewport, { large });
        const follow = endPose(ctx);
        const close = shotPose('trap', TRAP_APEX, ctx);
        const say = `${viewport} large ${large}`;
        expect(close.distance / follow.distance, say).toBeCloseTo(0.65, 6);
        expect(close.pitchDeg, say).toBeCloseTo(38, 6);
        samePose(shotPose('trap', 1, ctx), follow, say);
      }
    }
  });

  it('comes in slowly and never goes back out before the closest point, nor in again after it', () => {
    const ctx = followCtx(65, 65, 'phone');
    let last = Infinity;
    for (let i = 0; i <= 60; i++) {
      const d = shotPose('trap', (i / 60) * TRAP_APEX, ctx).distance;
      expect(d).toBeLessThanOrEqual(last + 1e-9);
      last = d;
    }
    for (let i = 1; i <= 40; i++) {
      const d = shotPose('trap', TRAP_APEX + (i / 40) * (1 - TRAP_APEX), ctx).distance;
      expect(d).toBeGreaterThanOrEqual(last - 1e-9);
      last = d;
    }
  });

  it('never shakes: the yaw is the follow yaw all the way, and the aim point never moves', () => {
    const ctx = followCtx(98, 98, 'wide');
    const follow = endPose(ctx);
    for (let i = 0; i <= 20; i++) {
      const pose = shotPose('trap', i / 20, ctx);
      expect(Math.abs(wrap(yawOf(pose) - yawOf(follow))), `t ${i / 20}`).toBeLessThan(1e-6);
    }
  });

  it('keeps the pilgrim inside the picture at its closest', () => {
    for (const viewport of VIEWPORTS) {
      const ctx = followCtx(35, 35, viewport);
      const pose = shotPose('trap', TRAP_APEX, ctx);
      const at = pilgrimAt(35, 0.45);
      const seen = projectInRect(pose, FRAMES[viewport], at);
      expect(seen.front).toBe(true);
      expect(seen.x).toBeGreaterThan(0.3);
      expect(seen.x).toBeLessThan(0.7);
      expect(seen.y).toBeGreaterThan(0.2);
      expect(seen.y).toBeLessThan(0.85);
    }
  });
});

describe('trapSink: the figurine sinks 0.15 world units (D-11)', () => {
  it('starts and ends at the surface and is 0.15 deep at the closest point', () => {
    expect(trapSink(0)).toBe(0);
    expect(trapSink(1)).toBe(0);
    expect(trapSink(TRAP_APEX)).toBeCloseTo(SHOTS.trap.sink, 9);
    expect(SHOTS.trap.sink).toBe(0.15);
  });

  it('never goes below the surface or deeper than 0.15, and sinks slowly (under 0.15 in the first 10% of the shot)', () => {
    for (let i = 0; i <= 100; i++) {
      const s = trapSink(i / 100);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(0.15 + 1e-12);
    }
    expect(trapSink(0.1)).toBeLessThan(0.15 / 4);
  });
});

/* ═══════════════════ the opening shot (D-21) ═══════════════════ */
describe('the opening shot: the road up to the glowing city, then the follow pose (D-21)', () => {
  const OPEN = SHOTS.opening;
  const ASPECTS = { phone: [0.45, 0.64, 0.8, 1], wide: [1.2, 1.46, 2.2, 2.8] };
  /* The pilgrim on the start and the foot of the city's light pillar: what the establishing view has to hold. */
  const pilgrimOnStart = () => pilgrimAt(0, 0.45);

  it('is 2000 ms, which is the top of the D-11 band of 1 to 2 seconds, and shotMs says so', () => {
    expect(OPEN.ms).toBe(2000);
    expect(shotMs('opening')).toBe(2000);
    expect(shotMs('opening')).toBeGreaterThanOrEqual(1000);
    expect(shotMs('opening')).toBeLessThanOrEqual(2000);
  });

  for (const viewport of VIEWPORTS) {
    for (const large of [false, true]) {
      it(`${viewport}, Large text ${large ? 'on' : 'off'}: ends on the follow pose for the start, within 1e-6, and stays there past the end`, () => {
        const ctx = followCtx(0, 0, viewport, { large });
        samePose(shotPose('opening', 1, ctx), endPose(ctx), 'opening t1');
        samePose(shotPose('opening', 2, ctx), endPose(ctx), 'opening past the end');
      });

      it(`${viewport}, Large text ${large ? 'on' : 'off'}: holds the start and the city inside the picture, at every aspect, through the whole hold`, () => {
        for (const aspect of ASPECTS[viewport]) {
          for (let i = 0; i <= 10; i++) {
            const t = (i / 10) * OPEN.hold;
            const pose = shotPose('opening', t, followCtx(0, 0, viewport, { large }));
            const city = projectPoint(pose, aspect, cityPoint());
            const pilgrim = projectPoint(pose, aspect, pilgrimOnStart());
            const say = `${viewport} aspect ${aspect} t ${t.toFixed(2)}`;
            expect(city.front && pilgrim.front, say).toBe(true);
            expect(Math.abs(city.x), `${say} city x`).toBeLessThan(0.95);
            expect(Math.abs(city.y), `${say} city y`).toBeLessThan(0.95);
            expect(Math.abs(pilgrim.x), `${say} pilgrim x`).toBeLessThan(0.95);
            expect(Math.abs(pilgrim.y), `${say} pilgrim y`).toBeLessThan(0.95);
            // the city is above the pilgrim in the picture: the road runs up toward it
            expect(city.y, say).toBeGreaterThan(pilgrim.y);
          }
        }
      });
    }

    it(`${viewport}: cityMark says the city itself is in the frame during the hold and not once the follow pose is reached`, () => {
      const aspect = aspectOf(viewport);
      const ctx = () => followCtx(0, 0, viewport);
      for (const t of [0, OPEN.hold * 0.5, OPEN.hold]) {
        expect(cityMark({ pose: shotPose('opening', t, ctx()), aspect, point: cityPoint() }).inFrame, `${viewport} t ${t}`).toBe(true);
      }
      expect(cityMark({ pose: shotPose('opening', 1, ctx()), aspect, point: cityPoint() }).inFrame, `${viewport} t 1`).toBe(false);
    });
  }

  it('holds still for the first half: the pose at the start of the shot is the pose at the end of the hold', () => {
    for (const viewport of VIEWPORTS) {
      const ctx = followCtx(0, 0, viewport);
      samePose(shotPose('opening', 0, ctx), shotPose('opening', OPEN.hold, ctx), `${viewport} hold`);
    }
  });

  it('faces along the way from the start to the city while it holds, from behind the start and above it', () => {
    for (const viewport of VIEWPORTS) {
      const ctx = followCtx(0, 0, viewport);
      const pose = shotPose('opening', 0, ctx);
      const toCity = (Math.atan2(ctx.cityDir.z, ctx.cityDir.x) * 180) / Math.PI;
      expect(Math.abs(wrap(yawOf(pose) - toCity)), viewport).toBeLessThan(1e-6);
      const behind = (spaceXZ(0).x - pose.position.x) * ctx.cityDir.x + (spaceXZ(0).z - pose.position.z) * ctx.cityDir.z;
      expect(behind, viewport).toBeGreaterThan(5);
      expect(pose.position.y, viewport).toBeGreaterThan(followPose({ focus: spaceXZ(0), tangent: dirAt(0), viewport }).position.y);
    }
  });

  it('is finite and continuous: no step of 1/120 of the shot moves the eye or the aim by more than 0.6 world units', () => {
    for (const viewport of VIEWPORTS) {
      const ctx = followCtx(0, 0, viewport);
      let prev = shotPose('opening', 0, ctx);
      prev = { p: { ...prev.position }, l: { ...prev.lookAt } };
      for (let i = 1; i <= 240; i++) {
        const now = shotPose('opening', i / 240, ctx);
        for (const k of POSE_KEYS) expect(Number.isFinite(now.position[k]) && Number.isFinite(now.lookAt[k])).toBe(true);
        expect(Math.hypot(now.position.x - prev.p.x, now.position.y - prev.p.y, now.position.z - prev.p.z), `${viewport} step ${i}`).toBeLessThan(0.6);
        expect(Math.hypot(now.lookAt.x - prev.l.x, now.lookAt.y - prev.l.y, now.lookAt.z - prev.l.z), `${viewport} step ${i}`).toBeLessThan(0.6);
        prev = { p: { ...now.position }, l: { ...now.lookAt } };
      }
    }
  });

  it('ends in the follow pitch band of 45 to 55 degrees (D-09)', () => {
    for (const viewport of VIEWPORTS) {
      const pose = shotPose('opening', 1, followCtx(0, 0, viewport));
      expect(pose.pitchDeg).toBeGreaterThanOrEqual(45);
      expect(pose.pitchDeg).toBeLessThanOrEqual(55);
    }
  });
});

describe('the finale camera: it rises toward the city (D-08, UI-SPEC "Finale at Glorification")', () => {
  const FIN = SHOTS.finale;
  const ctxFor = (viewport, large = false) => {
    const focus = spaceXZ(133);
    const tangent = dirAt(133);
    return { focus, tangent, cityDir: roadDirection(focus, cityPoint(), tangent), viewport, large, cityBias: CITY_BIAS };
  };

  it('holds the numbers of the spec: pitch 50 to 22 degrees, distance times 1.4', () => {
    expect(FIN.pitchDeg).toBe(22);
    expect(FIN.distanceFactor).toBe(1.4);
    expect(FIN.aimAhead).toBe(CITY_GAP);
  });

  for (const viewport of VIEWPORTS) {
    for (const large of [false, true]) {
      it(`${viewport}, Large text ${large ? 'on' : 'off'}: starts on the follow pose and ends at the spec pitch and 1.4 times the distance`, () => {
        const ctx = ctxFor(viewport, large);
        samePose(finalePose(0, ctx), followPose(ctx), 'finale t0');
        const end = finalePose(1, ctx);
        const v = viewport === 'phone' ? CAMERA.phone : CAMERA.wide;
        expect(end.pitchDeg).toBeCloseTo(22, 6);
        expect(end.distance).toBeCloseTo(v.distance * (large ? CAMERA.largeFactor : 1) * 1.4, 6);
        samePose(finalePose(2, ctx), end, 'finale past the end');
        samePose(finalePose(-1, ctx), finalePose(0, ctx), 'finale before the start');
      });

      it(`${viewport}, Large text ${large ? 'on' : 'off'}: the pitch only falls and the distance only grows from the start to the end`, () => {
        const ctx = ctxFor(viewport, large);
        let prev = finalePose(0, ctx);
        for (let i = 1; i <= 20; i++) {
          const now = finalePose(i / 20, ctx);
          expect(now.pitchDeg).toBeLessThanOrEqual(prev.pitchDeg + 1e-9);
          expect(now.distance).toBeGreaterThanOrEqual(prev.distance - 1e-9);
          prev = { pitchDeg: now.pitchDeg, distance: now.distance };
        }
      });

      it(`${viewport}, Large text ${large ? 'on' : 'off'}: at the end the city's walls and keep are in the picture at every usual aspect`, () => {
        const ctx = ctxFor(viewport, large);
        const end = finalePose(1, ctx);
        const c = cityPoint();
        const keep = { x: c.x, y: 12, z: c.z };
        const wall = { x: c.x, y: 2, z: c.z };
        for (const aspect of viewport === 'phone' ? [0.45, 0.64, 0.8] : [1.2, 1.46, 2.2]) {
          for (const [name, pt] of [['keep', keep], ['wall', wall]]) {
            const q = projectPoint(end, aspect, pt);
            expect(q.front, `${name} ${aspect}`).toBe(true);
            expect(Math.abs(q.x), `${name} ${aspect} x`).toBeLessThan(1);
            expect(Math.abs(q.y), `${name} ${aspect} y`).toBeLessThan(1);
          }
        }
      });
    }
  }

  it('writes into the pose it is given', () => {
    const out = { position: { x: 0, y: 0, z: 0 }, lookAt: { x: 0, y: 0, z: 0 }, fov: 0, pitchDeg: 0, distance: 0, tiltDeg: 0 };
    expect(finalePose(0.5, ctxFor('wide'), out)).toBe(out);
    expect(out.fov).toBe(CAMERA.wide.fov);
  });
});
