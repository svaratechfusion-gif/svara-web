/**
 * THE PROJECTS FIELD — the /projects hero's one WebGL element.
 *
 * WHAT IT IS. A lattice of points laid out like the pixels of a screen, with
 * information waves travelling through it: an interface being read. The cursor
 * is a lens that parts the lattice, scroll velocity shears it, and scrolling out
 * of the hero lifts and disperses it. It suggests interfaces and motion — not a
 * brain, not a machine, not a stock 3D object.
 *
 * WHY IT IS CHEAP.
 *  · ONE draw call of GL_POINTS, a static buffer uploaded once per resize; all
 *    motion is in the vertex shader. No textures, no post-processing.
 *  · Driven by the site's single gsap.ticker (no rAF of its own), and only while
 *    the hero is on screen — the caller starts/stops it from an observer.
 *  · DPR capped at 1.5, point count capped, WebGL1 so it runs everywhere.
 *  · Reduced motion: one still frame is drawn and the loop never starts.
 *  · Context loss stops the loop and leaves the CSS ground underneath.
 */
import { gsap } from '~~/lib/gsap'
import { createObjectLayer, type ObjectLayer, type ObjectPlacement } from '~~/lib/projects/object-layer'

const MAX_DPR = 1.5
const MAX_POINTS = 12000

const VERT = /* glsl */ `
attribute vec2 aBase;
attribute float aSeed;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;
uniform float uLens;
uniform float uScroll;
uniform float uVel;
uniform vec2 uObjC;   // the torus, so the lattice can yield around it
uniform vec2 uObjR;
uniform float uObjK;
varying float vAlpha;
varying float vHeat;

void main() {
  vec2 p = aBase;

  // the information wave — two travelling sines, so the lattice breathes
  float w = sin(p.x * 0.0075 + uTime * 0.55 + aSeed * 0.6) * cos(p.y * 0.0105 - uTime * 0.38);
  // a slow diagonal scan band, like a refresh passing across a display
  float band = sin((p.y + p.x * 0.42) * 0.0105 - uTime * 0.85);
  float lit = smoothstep(0.72, 1.0, band);

  p.y += w * 5.0;
  // velocity shear: fast scrolling drags the lattice, deeper points further
  p.y += uVel * (10.0 + aSeed * 22.0);

  // cursor lens: points part around the pointer and brighten
  vec2 d = p - uMouse;
  float dist = length(d);
  float lens = exp(-(dist * dist) / (2.0 * 150.0 * 150.0)) * uLens;
  p += (d / max(dist, 0.001)) * lens * 28.0;

  // leaving the hero: the lattice lifts and disperses, each point at its own rate
  p.y -= uScroll * (40.0 + aSeed * 220.0);

  vec2 clip = (p / uRes) * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);

  // edge vignette so the field never ends in a hard rectangle
  vec2 e = smoothstep(vec2(0.0), vec2(0.18), aBase / uRes) * smoothstep(vec2(0.0), vec2(0.18), 1.0 - aBase / uRes);
  float vignette = e.x * e.y;

  float depth = 0.5 + 0.5 * w;
  vHeat = clamp(lit * 0.8 + lens * 1.2, 0.0, 1.0);
  // over the object the lattice thins to a whisper — it frames the form, never
  // dithers across it
  float onObj = 1.0 - smoothstep(0.7, 1.15, length((p - uObjC) / uObjR));
  vAlpha = (0.10 + 0.16 * depth + 0.42 * lit + 0.55 * lens) * vignette * (1.0 - uScroll * 0.9) * (1.0 - onObj * uObjK);
  gl_PointSize = (1.15 + depth * 0.9 + lens * 2.2 + lit * 0.6) * uDpr;
}
`

const FRAG = /* glsl */ `
precision mediump float;
varying float vAlpha;
varying float vHeat;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = dot(c, c);
  if (r > 0.25) discard;
  float soft = 1.0 - smoothstep(0.08, 0.25, r);
  // restrained blue → near-white where the scan band or the lens lights it
  vec3 cool = vec3(0.36, 0.52, 1.0);
  vec3 hot = vec3(0.86, 0.91, 1.0);
  gl_FragColor = vec4(mix(cool, hot, vHeat) * soft * vAlpha, soft * vAlpha);
}
`

export interface ProjectsField {
  start: () => void
  stop: () => void
  /** Pointer in CSS px relative to the canvas; `null` when it leaves. */
  setPointer: (x: number | null, y?: number) => void
  /** Hero scroll progress, 0 → 1. */
  setScroll: (p: number) => void
  /** Normalised scroll velocity, roughly -1 → 1. */
  setVelocity: (v: number) => void
  /** Give the field the torus recording to grade and draw (lib/projects/object-layer.ts). */
  attachObject: (video: HTMLVideoElement) => void
  /** Where in the recording to be, seconds; `idle` adds a slow breath around it. */
  setObjectTime: (t: number, idle?: number) => void
  /** Rolling average CPU cost of one frame, ms — for profiling. */
  frameCost: () => number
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

export function createProjectsField(canvas: HTMLCanvasElement, opts: { reduced: boolean }): ProjectsField | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl) return null

  const prog = gl.createProgram()!
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const loc = {
    base: gl.getAttribLocation(prog, 'aBase'),
    seed: gl.getAttribLocation(prog, 'aSeed'),
    res: gl.getUniformLocation(prog, 'uRes'),
    dpr: gl.getUniformLocation(prog, 'uDpr'),
    time: gl.getUniformLocation(prog, 'uTime'),
    mouse: gl.getUniformLocation(prog, 'uMouse'),
    lens: gl.getUniformLocation(prog, 'uLens'),
    scroll: gl.getUniformLocation(prog, 'uScroll'),
    vel: gl.getUniformLocation(prog, 'uVel'),
    objC: gl.getUniformLocation(prog, 'uObjC'),
    objR: gl.getUniformLocation(prog, 'uObjR'),
    objK: gl.getUniformLocation(prog, 'uObjK'),
  }
  const baseBuf = gl.createBuffer()
  const seedBuf = gl.createBuffer()

  gl.disable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  let count = 0
  let w = 0
  let h = 0
  let dpr = 1
  let time = 0
  let running = false
  let lost = false
  // eased inputs — the shader sees smoothed values, never raw jumps
  const target = { mx: -9999, my: -9999, lens: 0, scroll: 0, vel: 0 }
  const cur = { mx: -9999, my: -9999, lens: 0, scroll: 0, vel: 0 }
  let cost = 0

  // ── the torus ──
  let video: HTMLVideoElement | null = null
  let object: ObjectLayer | null = null
  /** where the scrub is going, where it is (eased), and the idle breath around it */
  const obj = { target: 0, at: 0, idle: 0, opacity: 0 }
  /** Seconds the eased time must differ from the shown frame before seeking (½ frame @24fps). */
  const SEEK_EPS = 1 / 48

  /** Where the object sits: beside the title on wide screens, above it on phones. */
  function placement(): ObjectPlacement {
    const narrow = w < 768
    // sized so the ring is a presence beside the title, not a backdrop behind
    // it — the project reels further down stay the page's visual heroes
    // capped by WIDTH too: on a portrait tablet the height term alone made the
    // ring larger than the screen and cut it at the right edge
    const scale = narrow ? (w * 1.32) / 1280 : Math.min(Math.max(w / 1280, h / 720) * 0.68, (w * 0.85) / 1280)
    // HOLD: as the hero scrolls away the object trails it at 60% speed, so the
    // fracture → burst → cluster plays on screen instead of above the fold
    const hold = cur.scroll * h * 0.4
    return {
      cx: w * (narrow ? 0.5 : 0.68),
      cy: h * (narrow ? 0.3 : 0.36) + hold,
      scale,
      mx: 640 * scale * 0.95,
      my: 360 * scale * 0.95,
    }
  }

  function layout(): void {
    const rect = canvas.getBoundingClientRect()
    w = Math.max(1, rect.width)
    h = Math.max(1, rect.height)
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl!.viewport(0, 0, canvas.width, canvas.height)

    // spacing scales with the viewport so phones get a calmer, sparser field
    let gap = w < 768 ? 20 : 15
    while ((Math.ceil(w / gap) + 1) * (Math.ceil(h / gap) + 1) > MAX_POINTS) gap += 1
    const cols = Math.ceil(w / gap) + 1
    const rows = Math.ceil(h / gap) + 1
    count = cols * rows
    const base = new Float32Array(count * 2)
    const seed = new Float32Array(count)
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        base[i * 2] = c * gap
        base[i * 2 + 1] = r * gap
        // deterministic hash — the same lattice on every load
        const s = Math.sin(c * 127.1 + r * 311.7) * 43758.5453
        seed[i] = s - Math.floor(s)
        i++
      }
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, baseBuf)
    gl!.bufferData(gl!.ARRAY_BUFFER, base, gl!.STATIC_DRAW)
    gl!.enableVertexAttribArray(loc.base)
    gl!.vertexAttribPointer(loc.base, 2, gl!.FLOAT, false, 0, 0)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, seedBuf)
    gl!.bufferData(gl!.ARRAY_BUFFER, seed, gl!.STATIC_DRAW)
    gl!.enableVertexAttribArray(loc.seed)
    gl!.vertexAttribPointer(loc.seed, 1, gl!.FLOAT, false, 0, 0)
  }

  function draw(): void {
    if (lost) return
    const t0 = performance.now()
    gl!.clear(gl!.COLOR_BUFFER_BIT)
    const place = placement()
    // 1 · the object, graded into the page palette
    object?.draw({ w, h, dpr, mouse: [cur.mx, cur.my], lens: cur.lens, opacity: obj.opacity, place })
    // 2 · the lattice over it (re-bind: the object layer uses its own program + buffer)
    gl!.useProgram(prog)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, baseBuf)
    gl!.enableVertexAttribArray(loc.base)
    gl!.vertexAttribPointer(loc.base, 2, gl!.FLOAT, false, 0, 0)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, seedBuf)
    gl!.enableVertexAttribArray(loc.seed)
    gl!.vertexAttribPointer(loc.seed, 1, gl!.FLOAT, false, 0, 0)
    const r = 300 * place.scale
    gl!.uniform2f(loc.objC, place.cx, place.cy)
    gl!.uniform2f(loc.objR, r, r)
    gl!.uniform1f(loc.objK, obj.opacity * 0.75)
    gl!.uniform2f(loc.res, w, h)
    gl!.uniform1f(loc.dpr, dpr)
    gl!.uniform1f(loc.time, time)
    gl!.uniform2f(loc.mouse, cur.mx, cur.my)
    gl!.uniform1f(loc.lens, cur.lens)
    gl!.uniform1f(loc.scroll, cur.scroll)
    gl!.uniform1f(loc.vel, cur.vel)
    gl!.drawArrays(gl!.POINTS, 0, count)
    cost = cost * 0.9 + (performance.now() - t0) * 0.1
  }

  function tick(_t: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000
    time += dt
    const k = 1 - Math.exp(-dt * 6)
    // the pointer position snaps once it has never been set, then glides
    if (cur.mx < -9000) { cur.mx = target.mx; cur.my = target.my }
    cur.mx += (target.mx - cur.mx) * k
    cur.my += (target.my - cur.my) * k
    cur.lens += (target.lens - cur.lens) * k
    cur.scroll += (target.scroll - cur.scroll) * k
    cur.vel += (target.vel - cur.vel) * (1 - Math.exp(-dt * 4))
    target.vel *= Math.exp(-dt * 3) // velocity decays when scrolling stops
    stepObject(dt)
    draw()
  }

  /**
   * The scrub, eased: the shown time chases the scroll target instead of
   * snapping to it (the difference between a slideshow and a camera move), and
   * a seek is only issued when the previous one has landed — every frame of the
   * recording is a keyframe, so each seek decodes one frame and nothing more.
   */
  function stepObject(dt: number): void {
    if (!video || !object || !video.duration) return
    const goal = Math.min(video.duration - 0.05, Math.max(0, obj.target + Math.sin(time * 0.55) * obj.idle))
    obj.at += (goal - obj.at) * (1 - Math.exp(-dt * 7))
    if (Math.abs(obj.at - video.currentTime) > SEEK_EPS && video.readyState >= 2 && !video.seeking) {
      try { video.currentTime = obj.at } catch { /* a seek before metadata — the next tick retries */ }
    }
    if (object.hasFrame()) obj.opacity += (1 - obj.opacity) * (1 - Math.exp(-dt * 2.2))
  }

  const ro = new ResizeObserver(() => { layout(); if (!running) draw() })
  ro.observe(canvas)
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; field.stop() })

  layout()
  draw()

  const field: ProjectsField = {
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
    setPointer(x, y) {
      if (x === null) { target.lens = 0; return }
      target.mx = x
      target.my = y ?? 0
      target.lens = 1
    },
    setScroll(p) { target.scroll = Math.min(1, Math.max(0, p)); if (!running) { cur.scroll = target.scroll; draw() } },
    setVelocity(v) { target.vel = Math.max(-1, Math.min(1, v)) },
    attachObject(v) {
      if (lost || object) return
      video = v
      object = createObjectLayer(gl!, v)
      const frame = (): void => {
        object?.invalidate()
        // the loop is not running under reduced motion: show the one still frame
        if (!running) { obj.opacity = 1; draw() }
      }
      v.addEventListener('seeked', frame)
      v.addEventListener('loadeddata', () => {
        obj.at = obj.target
        try { v.currentTime = obj.target } catch { /* retried by the loop */ }
        frame()
      })
    },
    setObjectTime(t, idle = 0) {
      obj.target = t
      obj.idle = opts.reduced ? 0 : idle
      if (!running && video && video.readyState >= 1) {
        obj.at = t
        try { video.currentTime = t } catch { /* not seekable yet */ }
      }
    },
    frameCost: () => cost,
    dispose() {
      field.stop()
      object?.dispose()
      ro.disconnect()
      gl!.deleteBuffer(baseBuf)
      gl!.deleteBuffer(seedBuf)
      gl!.deleteProgram(prog)
    },
  }
  return field
}
