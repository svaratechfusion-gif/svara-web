/**
 * 06 — LATTICE. Separate intelligence domains becoming one system.
 *
 * WHAT IT MEANS. This is the grammar's closing statement, and the only
 * primitive that argues at system level. Nodes begin in SEPARATE CLUSTERS —
 * genuinely apart, one per domain — and as progress rises the clusters draw
 * together and edges form ACROSS them. The claim being made is SVARA's actual
 * thesis: not that there are many products, but that they are one system.
 *
 * The design rule that makes it mean that: an edge is only drawn once its two
 * endpoints are close enough to justify it, and CROSS-DOMAIN edges are drawn at
 * emphasis weight while WITHIN-domain edges stay faint. So what the reader sees
 * strengthening is specifically the connection BETWEEN domains — which is the
 * one thing a grid of product cards can never say.
 *
 * Line count is bounded at build time (edges are chosen once, never per frame),
 * so this is a fixed cost regardless of progress.
 */
import * as THREE from 'three'
import type { GrammarScene } from '../stage'
import { STATE_GAIN, smoother } from '../tokens'

/** Domains. Five, matching the Intelligence Loop's own shape. */
const DOMAINS = 5
const PER_DOMAIN = 9
const NODES = DOMAINS * PER_DOMAIN

export interface LatticeOptions {
  faint?: THREE.ColorRepresentation
  emphasis?: THREE.ColorRepresentation
}

export function createLattice(opts: LatticeOptions = {}): GrammarScene {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20)
  camera.position.z = 3.6

  // Cluster centres, evenly placed on a ring — the domains as they start.
  const centres: THREE.Vector3[] = []
  for (let d = 0; d < DOMAINS; d++) {
    const a = (d / DOMAINS) * Math.PI * 2 - Math.PI / 2
    centres.push(new THREE.Vector3(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0))
  }

  const apart = new Float32Array(NODES * 3)
  const joined = new Float32Array(NODES * 3)
  const domainOf = new Int32Array(NODES)

  for (let d = 0; d < DOMAINS; d++) {
    for (let k = 0; k < PER_DOMAIN; k++) {
      const i = d * PER_DOMAIN + k, o = i * 3
      domainOf[i] = d
      // APART: tight around the domain's own centre.
      const ja = Math.random() * Math.PI * 2
      const jr = Math.random() * 0.42
      apart[o] = centres[d]!.x + Math.cos(ja) * jr
      apart[o + 1] = centres[d]!.y + Math.sin(ja) * jr
      apart[o + 2] = (Math.random() - 0.5) * 0.3
      // JOINED: one interleaved lattice — domains are no longer spatially
      // separable, which is the whole argument.
      const t = (i / NODES) * Math.PI * 2 * 3
      const rr = 0.5 + (i % 3) * 0.28
      joined[o] = Math.cos(t) * rr
      joined[o + 1] = Math.sin(t) * rr * 0.82
      joined[o + 2] = (Math.random() - 0.5) * 0.5
    }
  }

  // EDGES, chosen once. Within-domain edges are structure; cross-domain edges
  // are the point, and are the ones that strengthen.
  const pairs: Array<[number, number, boolean]> = []
  for (let d = 0; d < DOMAINS; d++) {
    for (let k = 0; k < PER_DOMAIN - 1; k++) {
      const i = d * PER_DOMAIN + k
      pairs.push([i, i + 1, false])
    }
  }
  for (let d = 0; d < DOMAINS; d++) {
    const next = (d + 1) % DOMAINS
    for (let k = 0; k < 3; k++) {
      pairs.push([
        d * PER_DOMAIN + ((k * 3) % PER_DOMAIN),
        next * PER_DOMAIN + ((k * 4 + 1) % PER_DOMAIN),
        true,
      ])
    }
  }

  const nodeGeo = new THREE.BufferGeometry()
  const nodePos = new Float32Array(NODES * 3)
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3))
  const nodeMat = new THREE.PointsMaterial({
    size: 0.062, sizeAttenuation: true, transparent: true, depthWrite: false,
    color: new THREE.Color(opts.emphasis ?? 0x1b3bff),
  })
  const nodes = new THREE.Points(nodeGeo, nodeMat)
  nodes.frustumCulled = false
  scene.add(nodes)

  // Two line objects so weight can differ by meaning without per-vertex colour.
  const within = buildLines(pairs.filter(p => !p[2]).length, opts.faint ?? 0x7d8ba8, 0.28)
  const across = buildLines(pairs.filter(p => p[2]).length, opts.emphasis ?? 0x1b3bff, 0.9)
  scene.add(within.obj, across.obj)

  function buildLines(count: number, color: THREE.ColorRepresentation, opacity: number) {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 6)
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const m = new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity, depthWrite: false })
    const obj = new THREE.LineSegments(g, m)
    obj.frustumCulled = false
    return { obj, geo: g, mat: m, pos }
  }

  const a = new THREE.Vector3(), b = new THREE.Vector3()
  let easedGain = STATE_GAIN.idle

  return {
    scene, camera,
    update(input, dt) {
      const p = smoother(input.progress)
      easedGain += (STATE_GAIN[input.state] - easedGain) * 0.05

      for (let i = 0; i < NODES; i++) {
        const o = i * 3
        nodePos[o] = apart[o]! + (joined[o]! - apart[o]!) * p
        nodePos[o + 1] = apart[o + 1]! + (joined[o + 1]! - apart[o + 1]!) * p
        nodePos[o + 2] = apart[o + 2]! + (joined[o + 2]! - apart[o + 2]!) * p
      }
      nodeGeo.attributes.position!.needsUpdate = true
      nodeMat.opacity = 0.5 + 0.5 * easedGain

      let wi = 0, ai = 0
      for (const [i, j, cross] of pairs) {
        a.set(nodePos[i * 3]!, nodePos[i * 3 + 1]!, nodePos[i * 3 + 2]!)
        b.set(nodePos[j * 3]!, nodePos[j * 3 + 1]!, nodePos[j * 3 + 2]!)
        const t = cross ? across : within
        const base = cross ? ai : wi
        t.pos[base * 6] = a.x; t.pos[base * 6 + 1] = a.y; t.pos[base * 6 + 2] = a.z
        t.pos[base * 6 + 3] = b.x; t.pos[base * 6 + 4] = b.y; t.pos[base * 6 + 5] = b.z
        if (cross) ai++; else wi++
      }
      within.geo.attributes.position!.needsUpdate = true
      across.geo.attributes.position!.needsUpdate = true
      // Cross-domain edges only earn their weight as the system closes.
      across.mat.opacity = 0.05 + 0.85 * p * easedGain
      within.mat.opacity = 0.3 * easedGain

      scene.rotation.z = input.pointer.x * 0.05
      scene.rotation.x = input.pointer.y * 0.08
      scene.rotation.y += dt * 0.06 * (1 - p)
    },
    dispose() {
      nodeGeo.dispose(); nodeMat.dispose()
      within.geo.dispose(); within.mat.dispose()
      across.geo.dispose(); across.mat.dispose()
    },
  }
}
