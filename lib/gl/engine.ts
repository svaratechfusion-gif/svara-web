/**
 * THE CANONICAL WEBGL ENGINE.
 *
 * Every WebGL experience on the site goes through here, so that four things are
 * true by construction rather than by remembering:
 *
 *   1. DPR IS CAPPED.        A phone reports devicePixelRatio 3. Rendering a
 *                            full-screen scene at 3x is nine times the fragment
 *                            work of 1x for a difference almost nobody can see
 *                            on a soft gradient or a point cloud.
 *   2. OFFSCREEN IS FREE.    A scene that is not on screen, or is in a hidden
 *                            tab, must cost nothing. Not "less" — nothing.
 *   3. ONE TICK SOURCE.      The site drives Lenis and every scroll effect from
 *                            a single gsap.ticker (app/plugins/lenis.client.ts).
 *                            A scene with its own rAF competes with that for the
 *                            same vsync.
 *   4. REDUCED MOTION IS A   Not "slower motion" — a still frame. The scene is
 *      REAL MODE.            drawn once so the composition is intact, then it
 *                            stops.
 *
 * WHY A WATCHDOG (see driveScene). lib/clarix/scene.ts previously documented,
 * with evidence, that registering on gsap.ticker left its callback un-invoked on
 * that route, and it went back to a private rAF rather than risk a scene that
 * silently stops painting. That is a fair engineering call and the reason the
 * rule was never universal. Rather than ask every scene to make that call again,
 * this driver takes the shared ticker AND proves it is running: if no frame
 * arrives shortly after start, it falls back to its own rAF and says so in dev.
 * Scenes get the shared tick when it works and never a black canvas when it
 * doesn't.
 */
import * as THREE from 'three'
import { gsap } from '~~/lib/gsap'

export type GlTier = 'mobile' | 'tablet' | 'desktop'

/** Matches the breakpoints the CSS composes at, so tiers and layout agree. */
export function glTier(): GlTier {
  if (typeof window === 'undefined') return 'desktop'
  const w = window.innerWidth
  if (w <= 767) return 'mobile'
  if (w <= 1279 || window.matchMedia('(pointer: coarse)').matches) return 'tablet'
  return 'desktop'
}

/**
 * The pixel ratio a scene may render at.
 *
 * `quality` lets a layer opt DOWN: a soft full-screen gradient carries no detail
 * that survives a higher ratio, so it renders at a fraction of the scene that
 * sits on top of it and no one can tell.
 */
export function dprCap(quality: 'full' | 'soft' = 'full'): number {
  if (typeof window === 'undefined') return 1
  const device = window.devicePixelRatio || 1
  const ceiling = { mobile: 1.5, tablet: 1.75, desktop: 2 }[glTier()]
  return Math.min(device, quality === 'soft' ? Math.min(ceiling, 1.25) : ceiling)
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export interface ManagedRendererOptions extends THREE.WebGLRendererParameters {
  /** 'soft' halves the ratio for layers with no fine detail. Default 'full'. */
  quality?: 'full' | 'soft'
}

/**
 * A WebGLRenderer with the pixel ratio already capped. Use this instead of
 * `new THREE.WebGLRenderer(...)` followed by a hand-written setPixelRatio, which
 * is where uncapped ratios keep coming from.
 */
export function createManagedRenderer(opts: ManagedRendererOptions = {}): THREE.WebGLRenderer {
  const { quality = 'full', ...params } = opts
  const renderer = new THREE.WebGLRenderer(params)
  renderer.setPixelRatio(dprCap(quality))
  return renderer
}

export interface SceneDriverOptions {
  /** Watched by an IntersectionObserver — the scene runs only while it is near the viewport. */
  element: HTMLElement
  /** Per-frame work. `dt` is clamped, so a backgrounded tab cannot hand back one huge delta. */
  frame: (dt: number) => void
  /** Minimum ms between frames. 0 = uncapped. Defaults to 30fps on mobile. */
  frameBudget?: number
  /** Margin around the viewport that still counts as visible. */
  rootMargin?: string
  /**
   * Reduced motion. 'still' draws one frame and stops (the default, and what
   * almost every scene wants). 'run' keeps animating — only for scenes whose
   * motion IS the content and which have no meaningful still frame.
   */
  reducedMotion?: 'still' | 'run'
}

export interface SceneDriver {
  /** True while frames are actually being issued. */
  readonly running: boolean
  stop(): void
  dispose(): void
}

const WATCHDOG_MS = 400

/**
 * Runs `frame` on the shared ticker, only while `element` is near the viewport
 * and the tab is visible.
 */
export function driveScene(opts: SceneDriverOptions): SceneDriver {
  const {
    element, frame,
    frameBudget = glTier() === 'mobile' ? 1000 / 30 : 0,
    rootMargin = '15% 0px',
    reducedMotion = 'still',
  } = opts

  const still = prefersReducedMotion() && reducedMotion === 'still'
  let onScreen = false
  let running = false
  let disposed = false
  let last = performance.now()
  let lastRenderAt = 0
  let ownRaf = 0
  let usingOwnRaf = false
  let framesSeen = 0

  const tick = () => {
    if (disposed || !onScreen || document.hidden) return
    const now = performance.now()
    if (frameBudget > 0 && now - lastRenderAt < frameBudget) return
    lastRenderAt = now
    framesSeen++
    // Clamp: returning to a backgrounded tab otherwise hands back one enormous
    // delta and teleports every animation to a random phase.
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    frame(dt)
  }

  const tickerFn = () => tick()
  const rafLoop = () => { if (!disposed) { ownRaf = requestAnimationFrame(rafLoop); tick() } }

  function start(): void {
    if (running || disposed) return
    running = true
    last = performance.now()
    framesSeen = 0
    gsap.ticker.add(tickerFn)
    // Prove the shared ticker is actually delivering frames on this route.
    window.setTimeout(() => {
      if (disposed || !running || usingOwnRaf) return
      if (framesSeen === 0 && onScreen && !document.hidden) {
        usingOwnRaf = true
        gsap.ticker.remove(tickerFn)
        ownRaf = requestAnimationFrame(rafLoop)
        if (import.meta.dev) {
          console.warn('[gl/engine] shared ticker delivered no frames; falling back to a private rAF for', element)
        }
      }
    }, WATCHDOG_MS)
  }

  function stop(): void {
    if (!running) return
    running = false
    gsap.ticker.remove(tickerFn)
    if (ownRaf) { cancelAnimationFrame(ownRaf); ownRaf = 0 }
    usingOwnRaf = false
  }

  // Reduced motion: one frame so the composition is correct, then nothing.
  if (still) {
    frame(0)
    return {
      get running() { return false },
      stop() {},
      dispose() { disposed = true },
    }
  }

  const io = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting
    if (onScreen) start()
    else stop()
  }, { rootMargin })
  io.observe(element)

  const onVisibility = () => {
    if (document.hidden) stop()
    else if (onScreen) start()
  }
  document.addEventListener('visibilitychange', onVisibility)

  return {
    get running() { return running },
    stop,
    dispose() {
      disposed = true
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
