/**
 * 05 — MATERIALIZATION. Abstract intelligence becoming a tangible decision.
 *
 * WHAT IT MEANS. At progress 0 the field is diffuse — scattered, unresolved,
 * an inference not yet made. As progress rises the same points converge onto a
 * definite form and harden. The point is that NOTHING IS ADDED: the resolved
 * object is made of exactly the particles that were already there, because the
 * claim is that the decision was always latent in the data.
 *
 * That constraint is what separates this from a generic particle assemble: the
 * count never changes, only the certainty of each point's position. Each point
 * keeps its own settling rate, so the form resolves unevenly the way a real
 * inference firms up — edges first, interior last.
 */
import * as THREE from 'three'
import type { GrammarScene } from '../stage'
import { STATE_GAIN, smoother } from '../tokens'

const COUNT = 2600

const VERT = /* glsl */`
attribute vec3 aTarget;
attribute vec3 aScatter;
attribute float aRate;     // this point's own settling rate
uniform float uProgress;
uniform float uTime;
uniform float uGain;
uniform float uSize;
varying float vSolid;

void main() {
  // Each point resolves over its own window, so the form firms up unevenly.
  float local = clamp((uProgress - aRate * 0.45) / 0.55, 0.0, 1.0);
  local = local * local * local * (local * (local * 6.0 - 15.0) + 10.0);
  vSolid = local;

  // Unresolved points drift; resolved ones are still. Drift decays with local,
  // so stillness IS the signal that the decision has been made.
  vec3 drift = vec3(
    sin(uTime * 0.7 + aScatter.x * 9.0),
    cos(uTime * 0.6 + aScatter.y * 8.0),
    sin(uTime * 0.5 + aScatter.z * 7.0)
  ) * 0.045 * (1.0 - local);

  vec3 pos = mix(aScatter, aTarget, local) + drift;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.55 + 0.45 * local) * uGain / -mv.z;
}`

const FRAG = /* glsl */`
precision mediump float;
uniform vec3 uDiffuse;
uniform vec3 uSolid;
varying float vSolid;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = dot(d, d);
  if (r > 0.25) discard;
  // Unresolved points are soft; resolved points have a hard edge. The material
  // itself changes state, not just the position.
  float edge = mix(smoothstep(0.25, 0.02, r), step(r, 0.24), vSolid);
  gl_FragColor = vec4(mix(uDiffuse, uSolid, vSolid), edge * (0.35 + 0.65 * vSolid));
}`

export interface MaterializationOptions {
  /** The resolved form. 'node' = a decision point, 'bar' = a committed action. */
  form?: 'node' | 'bar'
  diffuse?: THREE.ColorRepresentation
  solid?: THREE.ColorRepresentation
}

export function createMaterialization(opts: MaterializationOptions = {}): GrammarScene {
  const { form = 'node' } = opts
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20)
  camera.position.z = 3.4

  const target = new Float32Array(COUNT * 3)
  const scatter = new Float32Array(COUNT * 3)
  const rate = new Float32Array(COUNT)

  for (let i = 0; i < COUNT; i++) {
    const o = i * 3
    // Diffuse: a wide, shallow cloud — unresolved but bounded. Intelligence is
    // never formless here, only uncertain.
    scatter[o] = (Math.random() - 0.5) * 3.2
    scatter[o + 1] = (Math.random() - 0.5) * 2.0
    scatter[o + 2] = (Math.random() - 0.5) * 1.4

    if (form === 'bar') {
      // A committed action: a solid horizontal bar. Written rather than
      // compound-assigned so the index is not read back through a possibly-
      // undefined lookup under the repo's strict index checks.
      scatter[o + 1] = (Math.random() - 0.5) * 2.4
      target[o] = (Math.random() - 0.5) * 1.9
      target[o + 1] = (Math.random() - 0.5) * 0.17
      target[o + 2] = (Math.random() - 0.5) * 0.17
    }
    else {
      // A decision point: a dense sphere shell — a single answer.
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      const rr = 0.52 * (0.86 + Math.random() * 0.14)
      target[o] = rr * Math.sin(ph) * Math.cos(th)
      target[o + 1] = rr * Math.sin(ph) * Math.sin(th)
      target[o + 2] = rr * Math.cos(ph)
    }
    rate[i] = Math.random()
  }

  const geometry = new THREE.BufferGeometry()
  // `position` is required by three's shader plumbing; the vertex shader uses
  // aScatter/aTarget and ignores it.
  geometry.setAttribute('position', new THREE.BufferAttribute(scatter, 3))
  geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))
  geometry.setAttribute('aTarget', new THREE.BufferAttribute(target, 3))
  geometry.setAttribute('aRate', new THREE.BufferAttribute(rate, 1))

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uGain: { value: STATE_GAIN.idle },
    uSize: { value: 34 },
    uDiffuse: { value: new THREE.Color(opts.diffuse ?? 0x7d8ba8) },
    uSolid: { value: new THREE.Color(opts.solid ?? 0x1b3bff) },
  }

  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, depthWrite: false,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  scene.add(points)

  let easedGain = STATE_GAIN.idle

  return {
    scene, camera,
    update(input, dt) {
      uniforms.uTime.value += Math.min(dt, 0.05)
      uniforms.uProgress.value = smoother(input.progress)
      easedGain += (STATE_GAIN[input.state] - easedGain) * 0.05
      uniforms.uGain.value = easedGain
      // A slow yaw only while unresolved — a made decision stops turning.
      points.rotation.y += dt * 0.22 * (1 - input.progress)
      points.rotation.x = input.pointer.y * 0.12
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
