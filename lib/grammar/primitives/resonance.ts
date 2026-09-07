/**
 * 01 — RESONANCE. The primary SVARA signature.
 *
 * A controlled circular surface that reacts to scroll, pointer and state.
 *
 * WHAT IT MEANS. This is the system listening. Concentric rings hold a precise,
 * measured rest state; scroll advances their phase, the pointer displaces the
 * surface locally, and `state` sets how strongly it answers. It should read as
 * an instrument responding to a real input — not as an ambient blob, which is
 * the failure mode every "AI website" hero shares.
 *
 * WHY A FRAGMENT SHADER ON ONE QUAD. The rings are a distance field: computing
 * them per-pixel is a handful of instructions and costs the same whether the
 * primitive is 200px or full-bleed. A geometric ring mesh would need hundreds of
 * segments to stay smooth at the emphasis weight and would alias on the thin
 * rings, which is exactly where this design lives.
 */
import * as THREE from 'three'
import type { GrammarScene } from '../stage'
import { STATE_GAIN, TIMING } from '../tokens'

const VERT = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

const FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uTime;      // seconds
uniform float uProgress;  // 0 -> 1 across the element's span
uniform float uGain;      // state emphasis
uniform vec2  uPointer;   // -1 -> 1
uniform float uAspect;
uniform vec3  uInk;
uniform vec3  uAccent;

/** One ring band: a soft line at radius r, thinner as |d| grows. */
float ring(float d, float w) {
  return smoothstep(w, 0.0, abs(d));
}

void main() {
  // Square the space so the surface stays circular in any rectangle.
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.0;

  // The pointer displaces the field rather than moving a cursor: the whole
  // surface leans, the way a real membrane would.
  vec2 lean = uPointer * 0.16;
  float r = length(p - lean);

  // RINGS. Phase advances with scroll, so the surface reads as being driven by
  // the reader rather than by a clock. The clock only breathes it.
  float phase = uProgress * 6.2831 * 2.0 + uTime * 0.55;
  float rings = 0.0;
  const int COUNT = 7;
  for (int i = 0; i < COUNT; i++) {
    float fi = float(i);
    // Rings are unevenly spaced — even spacing reads as decoration, uneven
    // spacing reads as a measurement scale.
    float base = 0.16 + fi * 0.115 + sin(fi * 1.7) * 0.012;
    float travel = sin(phase - fi * 0.42) * 0.022 * uGain;
    float w = mix(0.0075, 0.0028, fi / float(COUNT));   // outer rings finer
    rings += ring(r - (base + travel), w) * (1.0 - fi / float(COUNT + 2));
  }

  // The measured core: a filled disc that grows with progress, so the primitive
  // states how far through its span the reader is without a progress bar.
  float core = smoothstep(0.075, 0.055, r) * (0.35 + 0.65 * uProgress);

  // Four cardinal ticks — the detail that makes it an instrument.
  float a = atan(p.y - lean.y, p.x - lean.x);
  float ticks = 0.0;
  for (int i = 0; i < 4; i++) {
    float ta = float(i) * 1.5708;
    float da = abs(mod(a - ta + 3.14159, 6.28318) - 3.14159);
    ticks += smoothstep(0.035, 0.0, da) * ring(r - 0.905, 0.02);
  }

  float edge = 1.0 - smoothstep(0.92, 1.08, r);   // fade at the rim
  float field = (rings * 0.85 + ticks * 0.9) * edge * uGain;

  vec3 col = mix(uInk, uAccent, smoothstep(0.0, 0.9, uProgress) * 0.7);
  float alpha = clamp(field + core * 0.9, 0.0, 1.0);
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col, alpha);
}`

export interface ResonanceOptions {
  /** Base ink. Defaults to a neutral that reads on either ground. */
  ink?: THREE.ColorRepresentation
  accent?: THREE.ColorRepresentation
}

export function createResonance(opts: ResonanceOptions = {}): GrammarScene {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10)
  camera.position.z = 1

  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uGain: { value: STATE_GAIN.idle },
    uPointer: { value: new THREE.Vector2() },
    uAspect: { value: 1 },
    uInk: { value: new THREE.Color(opts.ink ?? 0x8ea2c8) },
    uAccent: { value: new THREE.Color(opts.accent ?? 0x1b3bff) },
  }

  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, depthWrite: false, depthTest: false,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  scene.add(quad)

  // Eased so a fast scroll does not snap the surface — it settles, like a
  // physical membrane. This is the one place the primitive has memory.
  let easedPointer = new THREE.Vector2()
  let easedGain = STATE_GAIN.idle

  return {
    scene, camera,
    update(input, dt) {
      uniforms.uTime.value += Math.min(dt, 0.05)
      uniforms.uProgress.value = input.progress
      uniforms.uAspect.value = camera.aspect

      easedPointer.x += (input.pointer.x - easedPointer.x) * 0.06
      easedPointer.y += (input.pointer.y - easedPointer.y) * 0.06
      uniforms.uPointer.value.copy(easedPointer)

      const target = STATE_GAIN[input.state]
      easedGain += (target - easedGain) * Math.min(dt / (TIMING.resonance * 0.06), 1)
      uniforms.uGain.value = easedGain
    },
    dispose() {
      quad.geometry.dispose()
      material.dispose()
    },
  }
}
