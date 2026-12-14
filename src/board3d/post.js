/* The post chain of the 3D road (D-03, GFX-02). The scene is drawn into one HDR buffer; High then blurs its bright parts
   through a few small buffers (bloom) and one full-screen pass over the buffer puts the whole picture on the canvas: the bloom
   added in, ACES tone mapping and the sRGB encode (the renderer's own settings), and a grade (a vignette, a split tone,
   a slight change of saturation and contrast, and film grain). The grain is a hash of the pixel's position and the time the
   world passes in (no random call anywhere), so it is the same on every run and holds still when the world's clock does
   (reduced motion). Low has no bloom: the scene buffer and the one final pass.
   Why not three's composer and UnrealBloomPass: on the yardstick GPU (an Intel HD 4600) every full-screen pass over a
   full-size float buffer costs milliseconds, and the composer's chain (bloom blended back over the whole buffer, a separate
   output pass, a separate grade pass) spent more than the 33 ms of a frame at 1080p. Here the bloom lives at a quarter, an
   eighth and a sixteenth of the buffer's size and is added in the one pass that has to run anyway.
   This module imports three.js, so it is reached only through world.js, in the lazy chunk. */
import { HalfFloatType, LinearFilter, RawShaderMaterial, RGBFormat, UnsignedInt101111Type, Vector2, Vector3, WebGLRenderTarget } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

/* Bloom: the luminance, in the scene's linear light, above which a pixel blooms (threshold) and how much each of the levels
   adds back (strength per level, the finest first). The jewels, the lanterns, the windows of the city and the tablets of Sinai
   are emissive and pass it; the lit road and the sky do not. */
export const BLOOM = { threshold: 0.85, weights: [0.32, 0.26, 0.2] };

/* The grade at the two ends of the light: the gloom of the first turn and the glory of the win. The world gives the
   daylight (0 to 1, lightCurve.js) and the grade eases between them. tintLow colors the shadows and tintHigh the lights; vig
   is how hard the corners fall away, sat the saturation and grain the amplitude of the film grain. */
export const GRADE = {
  gloom: { tintLow: [0.94, 0.98, 1.06], tintHigh: [1.0, 0.98, 0.95], vig: 1.0, sat: 0.9, grain: 0.028 },
  glory: { tintLow: [0.98, 1.0, 1.04], tintHigh: [1.06, 1.01, 0.93], vig: 0.35, sat: 1.12, grain: 0.02 },
};

const VERT = `precision highp float;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  attribute vec3 position;
  attribute vec2 uv;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

/* The bright part of the scene, taken at a quarter of its size: four bilinear taps (each of four texels) cover a 4 by 4 block;
   what is under the threshold is dropped and the rest keeps its color. */
const BRIGHT_FRAG = `precision highp float;
  uniform sampler2D tSrc;
  uniform vec2 uTexel;
  uniform float uThreshold;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb
      + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
      + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb
      + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
    c *= 0.25;
    float peak = max(c.r, max(c.g, c.b));
    c *= max(peak - uThreshold, 0.0) / max(peak, 0.0001);
    gl_FragColor = vec4(c, 1.0);
  }`;

/* A plain halving: four bilinear taps. */
const DOWN_FRAG = `precision highp float;
  uniform sampler2D tSrc;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb
      + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
      + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb
      + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
    gl_FragColor = vec4(c * 0.25, 1.0);
  }`;

/* A 9-tap gaussian along one axis, in five taps (the linear sampling trick). uStep is the texel size along that axis. */
const BLUR_FRAG = `precision highp float;
  uniform sampler2D tSrc;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tSrc, vUv).rgb * 0.227027027;
    c += texture2D(tSrc, vUv + uStep * 1.3846153846).rgb * 0.3162162162;
    c += texture2D(tSrc, vUv - uStep * 1.3846153846).rgb * 0.3162162162;
    c += texture2D(tSrc, vUv + uStep * 3.2307692308).rgb * 0.0702702703;
    c += texture2D(tSrc, vUv - uStep * 3.2307692308).rgb * 0.0702702703;
    gl_FragColor = vec4(c, 1.0);
  }`;

/* The one pass over the whole picture: scene plus bloom, tone mapping, the sRGB encode and the grade. BLOOM_LEVELS (0 to 3)
   says how many bloom buffers are read. */
const FINAL_FRAG = `precision highp float;
  uniform sampler2D tScene;
  uniform sampler2D tBloom1;
  uniform sampler2D tBloom2;
  uniform sampler2D tBloom3;
  uniform vec3 uBloomWeights;
  uniform float uTime;
  uniform vec3 uTintLow;
  uniform vec3 uTintHigh;
  uniform float uSat;
  uniform float uVig;
  uniform float uGrain;
  #include <tonemapping_pars_fragment>
  #include <colorspace_pars_fragment>
  varying vec2 vUv;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }
  void main() {
    vec3 c = texture2D(tScene, vUv).rgb;
    #if BLOOM_LEVELS > 0
      c += texture2D(tBloom1, vUv).rgb * uBloomWeights.x;
    #endif
    #if BLOOM_LEVELS > 1
      c += texture2D(tBloom2, vUv).rgb * uBloomWeights.y;
    #endif
    #if BLOOM_LEVELS > 2
      c += texture2D(tBloom3, vUv).rgb * uBloomWeights.z;
    #endif
    c = ACESFilmicToneMapping(c);
    c = sRGBTransferOETF(vec4(c, 1.0)).rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, uSat);
    c = (c - 0.5) * 1.06 + 0.5;
    c *= mix(uTintLow, uTintHigh, smoothstep(0.1, 0.8, l));
    vec2 d = vUv - 0.5;
    float r = dot(d, d);
    c *= 1.0 - uVig * 0.55 * smoothstep(0.05, 0.55, r * 1.7);
    c += (hash(vUv * vec2(1013.0, 797.0) + fract(uTime * 0.37)) - 0.5) * uGrain;
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  }`;

const lerp = (a, b, k) => a + (b - a) * k;

const target = (type, samples = 0, depth = false) => {
  // the packed float type has no alpha: the scene's buffer is then three channels of 11, 11 and 10 bits
  const format = type === UnsignedInt101111Type ? RGBFormat : undefined;
  const t = new WebGLRenderTarget(4, 4, { type, ...(format !== undefined ? { format } : {}), samples, depthBuffer: depth, minFilter: LinearFilter, magFilter: LinearFilter });
  t.texture.generateMipmaps = false;
  return t;
};

/* createPost(renderer, scene, camera, budget) returns { render(dt), resize(width, height, pixelRatio), setLook(daylight),
   setTime(seconds), dispose(), sceneRT, materials }. budget is a TIER_BUDGETS entry. resize takes CSS px and the pixel ratio the renderer draws at
   (the buffers are that many times larger). setLook eases the grade by the daylight; setTime is the grain's clock. render(dt)
   draws the whole frame to the canvas, replacing renderer.render. materials is the RawShaderMaterials the chain draws with
   (finalMat always; the bright, down and blur materials only when there is bloom), for the warm-up to link before the first
   frame (warmup.js, WR-01). */
export function createPost(renderer, scene, camera, budget) {
  const samples = Math.max(0, Math.min(budget.msaa | 0, renderer.capabilities.maxSamples | 0));
  const levels = budget.bloom === true ? Math.max(1, Math.min(3, budget.bloomMips | 0 || 3)) : 0;
  const hdrType = budget.hdr === 'packed' ? UnsignedInt101111Type : HalfFloatType;
  const sceneRT = target(hdrType, samples, true);
  sceneRT.texture.name = 'post.scene';
  /* the bloom's buffers: for each level two (blurred along one axis and then the other), a quarter, an eighth and a sixteenth
     of the scene buffer across */
  const bloomA = [];
  const bloomB = [];
  for (let i = 0; i < levels; i++) {
    bloomA.push(target(HalfFloatType));
    bloomB.push(target(HalfFloatType));
  }

  const make = (fragmentShader, uniforms, defines = {}) => new RawShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false });
  const brightMat = make(BRIGHT_FRAG, { tSrc: { value: null }, uTexel: { value: new Vector2() }, uThreshold: { value: BLOOM.threshold } });
  const downMat = make(DOWN_FRAG, { tSrc: { value: null }, uTexel: { value: new Vector2() } });
  const blurMat = make(BLUR_FRAG, { tSrc: { value: null }, uStep: { value: new Vector2() } });
  const finalMat = make(
    FINAL_FRAG,
    {
      tScene: { value: sceneRT.texture },
      tBloom1: { value: levels > 0 ? bloomA[0].texture : null },
      tBloom2: { value: levels > 1 ? bloomA[1].texture : null },
      tBloom3: { value: levels > 2 ? bloomA[2].texture : null },
      uBloomWeights: { value: new Vector3(...BLOOM.weights) },
      toneMappingExposure: { value: 1 },
      uTime: { value: 0 },
      uTintLow: { value: new Vector3(1, 1, 1) },
      uTintHigh: { value: new Vector3(1, 1, 1) },
      uSat: { value: 1 },
      uVig: { value: 1 },
      uGrain: { value: 0 },
    },
    { BLOOM_LEVELS: levels, SRGB_TRANSFER: '', ACES_FILMIC_TONE_MAPPING: '' },
  );
  const u = finalMat.uniforms;
  const quad = new FullScreenQuad(brightMat);

  const sizes = { w: 4, h: 4 };
  const pass = (material, from, to) => {
    material.uniforms.tSrc.value = from.texture;
    quad.material = material;
    renderer.setRenderTarget(to);
    quad.render(renderer);
  };
  /* Sizes the buffers: css px times the pixel ratio for the scene, a quarter of that and then each half of the last for the
     bloom. */
  const resize = (width, height, pixelRatio = 1) => {
    sizes.w = Math.max(2, Math.round(width * pixelRatio));
    sizes.h = Math.max(2, Math.round(height * pixelRatio));
    sceneRT.setSize(sizes.w, sizes.h);
    let w = sizes.w;
    let h = sizes.h;
    for (let i = 0; i < levels; i++) {
      w = Math.max(2, Math.round(w / (i === 0 ? 4 : 2)));
      h = Math.max(2, Math.round(h / (i === 0 ? 4 : 2)));
      bloomA[i].setSize(w, h);
      bloomB[i].setSize(w, h);
    }
  };

  /* The grade at a daylight: eased between the gloom and the glory. Writes numbers into the uniforms; allocates nothing. */
  const setLook = (daylight) => {
    const k = Math.min(1, Math.max(0, Number.isFinite(daylight) ? daylight : 0));
    const a = GRADE.gloom;
    const b = GRADE.glory;
    u.uTintLow.value.set(lerp(a.tintLow[0], b.tintLow[0], k), lerp(a.tintLow[1], b.tintLow[1], k), lerp(a.tintLow[2], b.tintLow[2], k));
    u.uTintHigh.value.set(lerp(a.tintHigh[0], b.tintHigh[0], k), lerp(a.tintHigh[1], b.tintHigh[1], k), lerp(a.tintHigh[2], b.tintHigh[2], k));
    u.uSat.value = lerp(a.sat, b.sat, k);
    u.uVig.value = lerp(a.vig, b.vig, k);
    u.uGrain.value = lerp(a.grain, b.grain, k);
  };
  setLook(0);

  const setTime = (seconds) => {
    u.uTime.value = seconds;
  };

  /* One frame: the scene into its buffer, the bloom chain, and the final pass to the canvas. dt is unused (nothing here
     animates by it) and kept so the call reads like a composer's. */
  const render = () => {
    renderer.setRenderTarget(sceneRT);
    renderer.render(scene, camera);
    if (levels > 0) {
      brightMat.uniforms.uTexel.value.set(1 / sizes.w, 1 / sizes.h);
      pass(brightMat, sceneRT, bloomA[0]);
      for (let i = 0; i < levels; i++) {
        const t = bloomA[i];
        const w = t.width;
        const h = t.height;
        blurMat.uniforms.uStep.value.set(1 / w, 0);
        pass(blurMat, bloomA[i], bloomB[i]);
        blurMat.uniforms.uStep.value.set(0, 1 / h);
        pass(blurMat, bloomB[i], bloomA[i]);
        if (i + 1 < levels) {
          downMat.uniforms.uTexel.value.set(1 / w, 1 / h);
          pass(downMat, bloomA[i], bloomA[i + 1]);
        }
      }
    }
    u.toneMappingExposure.value = renderer.toneMappingExposure;
    quad.material = finalMat;
    renderer.setRenderTarget(null);
    quad.render(renderer);
  };

  const dispose = () => {
    sceneRT.dispose();
    for (const t of bloomA) t.dispose();
    for (const t of bloomB) t.dispose();
    for (const m of [brightMat, downMat, blurMat, finalMat]) m.dispose();
    quad.dispose();
  };

  const materials = levels > 0 ? [brightMat, downMat, blurMat, finalMat] : [finalMat];

  return { render, resize, setLook, setTime, dispose, sceneRT, materials };
}
