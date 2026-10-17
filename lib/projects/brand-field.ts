/**
 * THE BRAND FIELD — the Branding archive's one WebGL element.
 *
 * Each brand on the wall brings its own graphic language, drawn live behind its
 * pages. Two languages exist, both taken from the brands' own documents:
 *
 *   CONTOUR     SVARA Farms' Field Line — "thin organic contours drawn from
 *               moringa branches, field boundaries, wind paths…": a drifting
 *               topographic map, every sixth line a gold hairline, a sparse
 *               drift of particles like pollen in light.
 *   TRAJECTORY  AIM HIGH's Trajectory — "one gesture, endless compositions":
 *               a generative family of rising hairline curves in navy, ONE
 *               drawn in red-orange (the precision signal) and one, thinner,
 *               in purple (the rare accent). No particles: the document asks
 *               for intelligence, not spectacle.
 *
 * The two are weighted, never switched: the caller passes each style's weight
 * every scroll frame (from where each brand's world sits in the viewport), so
 * one language dissolves while the next draws itself in. A style at weight 0
 * costs nothing — its branch is skipped.
 *
 * WHY IT IS CHEAP. One fullscreen triangle, one fragment shader, no textures,
 * DPR capped at 1.25, driven by the shared gsap.ticker only while started, and a
 * single still frame under reduced motion.
 */
import { gsap } from '~~/lib/gsap'
import type { Rgb } from '~~/lib/content/branding-projects'

const MAX_DPR = 1.25
/** Rising curves in the trajectory family; the accent and rare lines are among them. */
const TRAJ_LINES = 14

const VERT = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = /* glsl */ `
#extension GL_OES_standard_derivatives : enable
precision mediump float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;
uniform float uLens;
// per style: x = weight, y = flow (story progress), z = reveal
uniform vec3 uCon;
uniform vec3 uTra;
uniform vec3 uConLine; uniform vec3 uConAcc; uniform vec3 uConRare;
uniform vec3 uTraLine; uniform vec3 uTraAcc; uniform vec3 uTraRare;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

// premultiplied colour + alpha
vec4 contour(vec2 px, float lens, float r, float vignette) {
  vec2 uv = px / max(uRes.x, uRes.y);
  vec2 q = uv * 2.6 + vec2(uCon.y * 1.6, uTime * 0.012);
  float h = fbm(q + fbm(q * 0.6 + uTime * 0.008) * 0.9) + lens * 0.06;
  float v = h * 18.0;
  float fw = max(fwidth(v), 1e-4);
  float major = 1.0 - step(0.5, mod(floor(v + 0.5), 6.0));
  float line = 1.0 - min(abs(fract(v - 0.5) - 0.5) / (fw * mix(1.0, 1.25, major)), 1.0);
  float reveal = smoothstep(0.0, 0.08, uCon.z * 0.95 - r);
  float aLine = line * mix(0.11, 0.26, major) * (0.55 + 0.45 * vignette) * reveal;
  vec3 col = mix(uConLine, uConAcc, major) * aLine;
  vec2 g = px / 46.0 + vec2(0.0, uTime * 0.18 + uCon.y * 3.0);
  vec2 cell = floor(g);
  float pick = step(0.86, hash(cell));
  vec2 c = vec2(hash(cell + 3.1), hash(cell + 7.7));
  float pd = length(fract(g) - c);
  float part = pick * (1.0 - smoothstep(0.0, 0.05, pd)) * reveal * 0.55 * (0.4 + 0.6 * vignette);
  col += uConRare * part;
  return vec4(col, clamp(aLine + part, 0.0, 1.0));
}

vec4 trajectory(vec2 px, vec2 lensOff) {
  float u = px.x / uRes.x;
  float vy = 1.0 - px.y / uRes.y;
  float k = uRes.y / uRes.x;
  // lines draw themselves left → right during the reveal
  float drawn = smoothstep(0.0, 0.06, uTra.z * 1.12 - u);
  vec3 col = vec3(0.0);
  float a = 0.0;
  for (int i = 0; i < ${TRAJ_LINES}; i++) {
    float fi = float(i);
    float p = fi * 1.731;
    float o = -0.62 + fi * 0.083;
    float t = uTime * 0.05 + uTra.y * 1.4;
    // one gesture: a long rise, bent by two slow waves
    float y = o + 0.62 * pow(u, 1.25) + 0.045 * sin(u * 3.1 + t + p) + 0.02 * sin(u * 7.3 - t * 0.8 + p * 2.0);
    float dy = 0.62 * 1.25 * pow(max(u, 1e-3), 0.25) + 0.045 * 3.1 * cos(u * 3.1 + t + p) + 0.02 * 7.3 * cos(u * 7.3 - t * 0.8 + p * 2.0);
    y += lensOff.y * exp(-pow((u - lensOff.x) * 4.0, 2.0));
    float slope = dy * k;
    float d = abs(vy - y) * uRes.y / sqrt(1.0 + slope * slope);
    bool isAcc = i == 8;
    bool isRare = i == 11;
    float w = isAcc ? 0.9 : (isRare ? 0.45 : 0.55);
    float aa = 1.0 - smoothstep(w - 0.6, w + 0.6, d);
    float alpha = isAcc ? 0.72 : (isRare ? 0.42 : 0.16);
    vec3 ink = isAcc ? uTraAcc : (isRare ? uTraRare : uTraLine);
    float la = aa * alpha * drawn;
    col = col * (1.0 - la) + ink * la;
    a = a + la * (1.0 - a);
  }
  return vec4(col, a);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float d = length(px - uMouse);
  float lens = exp(-(d * d) / (2.0 * 220.0 * 220.0)) * uLens;
  float r = length((px - uRes * 0.5) / max(uRes.x, uRes.y));
  float vignette = 1.0 - smoothstep(0.35, 0.85, r);

  vec4 o = vec4(0.0);
  if (uCon.x > 0.001) o += contour(px, lens, r, vignette) * uCon.x;
  if (uTra.x > 0.001) {
    // the lens lifts the trajectory family under the cursor
    vec2 lensOff = vec2(uMouse.x / uRes.x, 0.035 * uLens);
    o += trajectory(px, lensOff) * uTra.x;
  }
  gl_FragColor = o;
}
`

export type FieldStyle = 'contour' | 'trajectory'

export interface FieldInks { line: Rgb, accent: Rgb, rare: Rgb }

export interface BrandField {
  start: () => void
  stop: () => void
  /** Each style's weight (0–1), story progress and reveal. */
  setStyle: (style: FieldStyle, weight: number, flow: number, reveal: number) => void
  setInks: (style: FieldStyle, inks: FieldInks) => void
  setPointer: (x: number | null, y?: number) => void
  dispose: () => void
}

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)
  if (!s) throw new Error('shader')
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
  return s
}

const rgb01 = (c: Rgb): [number, number, number] => [c[0] / 255, c[1] / 255, c[2] / 255]

interface StyleState { w: number, flow: number, reveal: number }

export function createBrandField(canvas: HTMLCanvasElement, opts: { reduced: boolean }): BrandField | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return null

  const prog = gl.createProgram()!
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const u = (n: string) => gl.getUniformLocation(prog, n)
  const loc = {
    res: u('uRes'), dpr: u('uDpr'), time: u('uTime'), mouse: u('uMouse'), lens: u('uLens'),
    con: u('uCon'), tra: u('uTra'),
    inks: {
      contour: [u('uConLine'), u('uConAcc'), u('uConRare')],
      trajectory: [u('uTraLine'), u('uTraAcc'), u('uTraRare')],
    },
  }
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  let w = 1
  let h = 1
  let dpr = 1
  let time = 0
  let running = false
  let lost = false
  const pointer = { tx: -9999, ty: -9999, tl: 0, x: -9999, y: -9999, l: 0 }
  const target: Record<FieldStyle, StyleState> = {
    contour: { w: 0, flow: 0, reveal: opts.reduced ? 1 : 0 },
    trajectory: { w: 0, flow: 0, reveal: opts.reduced ? 1 : 0 },
  }
  const cur: Record<FieldStyle, StyleState> = { contour: { ...target.contour }, trajectory: { ...target.trajectory } }

  function layout(): void {
    const r = canvas.getBoundingClientRect()
    w = Math.max(1, r.width)
    h = Math.max(1, r.height)
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl!.viewport(0, 0, canvas.width, canvas.height)
  }

  function draw(): void {
    if (lost) return
    gl!.uniform2f(loc.res, w, h)
    gl!.uniform1f(loc.dpr, dpr)
    gl!.uniform1f(loc.time, time)
    gl!.uniform2f(loc.mouse, pointer.x, pointer.y)
    gl!.uniform1f(loc.lens, pointer.l)
    // weights are applied immediately (they ARE the scroll position); flow and
    // reveal ease, so the field glides rather than steps
    gl!.uniform3f(loc.con, target.contour.w, cur.contour.flow, cur.contour.reveal)
    gl!.uniform3f(loc.tra, target.trajectory.w, cur.trajectory.flow, cur.trajectory.reveal)
    gl!.clear(gl!.COLOR_BUFFER_BIT)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }

  function ease(k: number): void {
    for (const s of ['contour', 'trajectory'] as const) {
      cur[s].flow += (target[s].flow - cur[s].flow) * k
      cur[s].reveal += (target[s].reveal - cur[s].reveal) * k
    }
    if (pointer.x < -9000) { pointer.x = pointer.tx; pointer.y = pointer.ty }
    pointer.x += (pointer.tx - pointer.x) * k
    pointer.y += (pointer.ty - pointer.y) * k
    pointer.l += (pointer.tl - pointer.l) * k
  }

  function tick(_t: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000
    time += dt
    ease(1 - Math.exp(-dt * 4))
    draw()
  }

  const ro = new ResizeObserver(() => { layout(); draw() })
  ro.observe(canvas)
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; field.stop() })
  layout()
  draw()

  const field: BrandField = {
    start() {
      if (running || lost || opts.reduced) return
      running = true
      gsap.ticker.add(tick)
    },
    stop() {
      if (!running) return
      running = false
      gsap.ticker.remove(tick)
    },
    setStyle(style, weight, flow, reveal) {
      const t = target[style]
      t.w = weight
      t.flow = flow
      t.reveal = opts.reduced ? 1 : reveal
      if (!running) { cur[style].flow = t.flow; cur[style].reveal = t.reveal; draw() }
    },
    setInks(style, inks) {
      const [l, a, r] = loc.inks[style]
      gl!.uniform3fv(l!, rgb01(inks.line))
      gl!.uniform3fv(a!, rgb01(inks.accent))
      gl!.uniform3fv(r!, rgb01(inks.rare))
      draw()
    },
    setPointer(x, y) {
      if (x === null) { pointer.tl = 0; return }
      pointer.tx = x
      pointer.ty = y ?? 0
      pointer.tl = 1
    },
    dispose() {
      field.stop()
      ro.disconnect()
      gl!.deleteBuffer(buf)
      gl!.deleteProgram(prog)
    },
  }
  return field
}
