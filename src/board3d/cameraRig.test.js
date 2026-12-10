import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { CAMERA, CITY_BIAS, followPose, roadDirection, easeGlide, viewOffset, panByDrag, panByKey, projectPoint, cityMark } from './cameraRig.js';
import { glideMs, isTap } from '../ui/camera.js';
import { MOTION } from '../ui/tokens.js';
import { spaceXZ, tangentAt, cityPoint } from './roadMap.js';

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
