/**
 * THE PROJECTS OBJECT — the torus, graded into the page.
 *
 * WHAT IT IS. A scroll-scrubbed, frame-accurate recording of a clay torus that
 * fractures, bursts and reassembles (public/videos/projects/torus-*.mp4, all-intra
 * so any frame decodes on its own). It is a VIDEO, so it has no materials or
 * lights to retune — its "material pass" happens here, per pixel, in the same
 * WebGL context as the hero lattice (lib/projects/field.ts). One renderer, one
 * loop, one draw order: object first, lattice over it.
 *
 * THE GRADE. The source is white clay in a white studio: object and room are
 * both bright, so no plain colour map can separate them. The form, however, is
 * written in its SHADING — the underside, the inner wall, the fracture seams are
 * darker than the room. So the luminance is inverted, then mapped through a ramp
 * built only from colours /projects already paints:
 *
 *   room / lit faces  → #01020b  the page ground (.pj --pj-bg) — the studio vanishes
 *   soft form shading → #0a1430 → #1c2c62   deep navy body, slightly lighter planes
 *   creases, rims     → #5c85ff  the lattice's cool blue — the structural edges
 *   seams, contacts   → #dbe8ff  the lattice's lit ice — small, architectural light
 *   peaks             → #ffffff  only the very brightest points
 *
 * so the object is a dark navy body with blue edges and a few ice-white seams of
 * "light", exactly the hierarchy of the lattice it sits in. A soft elliptical
 * falloff around the object removes the studio's vignette, and the cursor lens
 * the lattice already has warms the seams it passes over — the light reveals the
 * geometry rather than glowing on top of it. Output is premultiplied alpha with
 * the ground at ~0, so the page atmosphere shows through the room, not a box.
 */

const VERT = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = /* glsl */ `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;        // canvas, CSS px
uniform float uDpr;
uniform vec2 uVideo;      // video, px
uniform vec2 uCenter;     // where the object's centre lands, CSS px
uniform vec2 uAnchor;     // the object's centre within the video, 0..1
uniform float uScale;     // video px → CSS px
uniform vec2 uMask;       // falloff radii, CSS px
uniform vec2 uMouse;
uniform float uLens;
uniform float uOpacity;

// the page's own colours, darkest to lightest (see the header)
vec3 ramp(float s) {
  vec3 c0 = vec3(0.004, 0.008, 0.043);   // #01020b ground
  vec3 c1 = vec3(0.039, 0.078, 0.188);   // #0a1430 deep navy
  vec3 c2 = vec3(0.110, 0.173, 0.384);   // #1c2c62 navy body
  vec3 c3 = vec3(0.361, 0.522, 1.000);   // #5c85ff structural blue (the lattice's cool point)
  vec3 c4 = vec3(0.859, 0.910, 1.000);   // #dbe8ff ice
  vec3 c5 = vec3(1.0);
  // the top of the ramp is deliberately NARROW: broad shadows (a cluster's
  // interior) must stay navy-blue, and only the darkest few percent — the
  // cores of the seams — reach ice. Light stays small and architectural.
  if (s < 0.30) return mix(c0, c1, s / 0.30);
  if (s < 0.62) return mix(c1, c2, (s - 0.30) / 0.32);
  if (s < 0.88) return mix(c2, c3, (s - 0.62) / 0.26);
  if (s < 0.98) return mix(c3, c4, (s - 0.88) / 0.10);
  return mix(c4, c5, (s - 0.98) / 0.02);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 vpx = (px - uCenter) / uScale + uAnchor * uVideo;
  vec2 uv = vpx / uVideo;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;

  float luma = texture2D(uTex, uv).r;
  // invert, then stretch: the room sits at ~0.05-0.2 inverted and drops out;
  // the form's shading (0.25-0.45) becomes the body; seams climb to ice
  // A long, low curve: the form's broad shading lands in the NAVY stops and only
  // the deepest creases and seams climb to blue and ice. (The first pass mapped
  // the whole body to the structural blue and read as a glowing iris.)
  float s = clamp((1.0 - luma - 0.10) / 0.52, 0.0, 1.0);
  s = pow(s, 1.35);
  // a soft shoulder: the fracture's gaps are the darkest, WIDEST regions of the
  // source, so unshouldered they flood to white. Above 0.86 the curve flattens —
  // the deepest gap tops out at pale ice, and pure white never covers an area.
  s = s < 0.86 ? s : 0.86 + (s - 0.86) * 0.65;

  // the lattice's lens, on the object: a gentle lift of the form it passes over
  float d = length(px - uMouse);
  s = clamp(s + exp(-(d * d) / (2.0 * 170.0 * 170.0)) * uLens * 0.12 * step(0.05, s), 0.0, 1.0);

  // soft elliptical falloff — kills the studio vignette at the frame edges
  vec2 e = (px - uCenter) / uMask;
  float mask = 1.0 - smoothstep(0.58, 0.96, length(e));

  vec3 col = ramp(s);
  // a soft floor at the canvas's bottom edge: the object may approach it while
  // held, but it fades into the page there — never a hard horizontal cut
  float floorFade = smoothstep(0.0, 90.0, uRes.y - px.y);
  // the recording's own rectangle must never show: every edge of the source
  // frame fades to nothing (on a portrait phone the ellipse alone reached it)
  // (the top fades deeper: the studio's darker ceiling would otherwise invert
  // into a soft bright band — only burst fragments ever pass through it)
  vec2 fe = smoothstep(vec2(0.0), vec2(0.08, 0.28), uv) * smoothstep(vec2(0.0), vec2(0.08, 0.12), 1.0 - uv);
  float a = smoothstep(0.04, 0.26, s) * mask * floorFade * fe.x * fe.y * uOpacity;
  gl_FragColor = vec4(col * a, a);
}
`

export interface ObjectPlacement {
  /** Object centre on the canvas, CSS px. */
  cx: number
  cy: number
  /** Video px → CSS px. */
  scale: number
  /** Falloff radii, CSS px. */
  mx: number
  my: number
}

export interface ObjectLayer {
  /** Mark that the video has a new frame to upload. */
  invalidate: () => void
  draw: (p: {
    w: number
    h: number
    dpr: number
    mouse: [number, number]
    lens: number
    opacity: number
    place: ObjectPlacement
  }) => void
  /** True once at least one frame has reached the GPU. */
  hasFrame: () => boolean
  dispose: () => void
}

/** Where the object's centre sits within the recording (front view, 0..1). */
const ANCHOR: [number, number] = [0.5, 0.45]

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)
  if (!s) throw new Error('shader')
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
  return s
}

export function createObjectLayer(gl: WebGLRenderingContext, video: HTMLVideoElement): ObjectLayer {
  const prog = gl.createProgram()!
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('object program')

  const u = (n: string) => gl.getUniformLocation(prog, n)
  const loc = {
    pos: gl.getAttribLocation(prog, 'aPos'),
    tex: u('uTex'), res: u('uRes'), dpr: u('uDpr'), video: u('uVideo'), center: u('uCenter'),
    anchor: u('uAnchor'), scale: u('uScale'), mask: u('uMask'), mouse: u('uMouse'), lens: u('uLens'), opacity: u('uOpacity'),
  }

  // one oversized triangle covers the viewport
  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  let dirty = false
  let uploaded = false

  return {
    invalidate() { dirty = true },
    hasFrame: () => uploaded,
    draw({ w, h, dpr, mouse, lens, opacity, place }) {
      if (dirty && video.readyState >= 2 && video.videoWidth) {
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, video)
        dirty = false
        uploaded = true
      }
      if (!uploaded || opacity <= 0.001) return
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.enableVertexAttribArray(loc.pos)
      gl.vertexAttribPointer(loc.pos, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(loc.tex, 0)
      gl.uniform2f(loc.res, w, h)
      gl.uniform1f(loc.dpr, dpr)
      gl.uniform2f(loc.video, video.videoWidth, video.videoHeight)
      gl.uniform2f(loc.center, place.cx, place.cy)
      gl.uniform2f(loc.anchor, ANCHOR[0], ANCHOR[1])
      gl.uniform1f(loc.scale, place.scale)
      gl.uniform2f(loc.mask, place.mx, place.my)
      gl.uniform2f(loc.mouse, mouse[0], mouse[1])
      gl.uniform1f(loc.lens, lens)
      gl.uniform1f(loc.opacity, opacity)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.disableVertexAttribArray(loc.pos)
    },
    dispose() {
      gl.deleteTexture(tex)
      gl.deleteBuffer(quad)
      gl.deleteProgram(prog)
    },
  }
}
