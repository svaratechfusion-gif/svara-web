/**
 * THE GRAMMAR STAGE — one WebGL context for every WebGL primitive on a page.
 *
 * This is the scissored-viewport technique already proven in
 * app/utils/views/multiview.ts (ten live product visuals through one context),
 * promoted out of the homepage carousel and into the grammar so that any page
 * can use Resonance, Materialization and Lattice together and still open
 * exactly ONE context.
 *
 * That constraint is the whole reason the stage exists. Phase 2 measured three
 * live contexts on nearly every route and four on /contact; a grammar that
 * added one per primitive would have made that considerably worse. Here, each
 * primitive registers a DOM element, and the stage paints into that element's
 * rectangle by moving the scissor — no extra canvas, no extra context.
 *
 * Lifecycle, DPR and visibility are the P0 engine's (lib/gl/engine.ts): the
 * stage does not open its own renderer or run its own rAF.
 */
import * as THREE from 'three'
import { shallowRef } from 'vue'
import { createManagedRenderer, driveScene, type SceneDriver } from '~~/lib/gl/engine'
import type { GrammarInput } from './tokens'

/**
 * What a WebGL primitive provides. Deliberately the same shape as the existing
 * `ViewScene` in app/utils/views/three-kit.ts, so the two systems stay legible
 * as one idea rather than two.
 */
export interface GrammarScene {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  /** Called before each paint with this primitive's own inputs. */
  update?: (input: GrammarInput, dt: number) => void
  dispose?: () => void
}

interface Slot {
  el: HTMLElement
  scene: GrammarScene
  /** Bounds the scissor — for a primitive inside a scroller. */
  clip: HTMLElement | null
  input: GrammarInput
}

export interface GrammarStage {
  /** Track `el` and paint `scene` into its rectangle. Returns an unregister fn. */
  mount: (el: HTMLElement, scene: GrammarScene, clip?: HTMLElement | null) => () => void
  /** Feed a registered element its inputs. Cheap — call from a scroll handler. */
  set: (el: HTMLElement, input: Partial<GrammarInput>) => void
  dispose: () => void
}

/**
 * Returns null when WebGL is unavailable. Callers MUST treat that as "leave the
 * static fallback alone" — every WebGL primitive in this grammar renders a
 * meaningful SVG or CSS still frame without it.
 */
export function createGrammarStage(canvas: HTMLCanvasElement): GrammarStage | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = createManagedRenderer({ canvas, alpha: true, antialias: true })
  }
  catch { return null }
  if (!renderer.getContext()) return null

  renderer.setScissorTest(true)
  renderer.autoClear = false

  const slots: Slot[] = []
  const host = canvas.parentElement as HTMLElement
  let driver: SceneDriver | null = null

  function size(): void {
    const w = host.clientWidth, h = host.clientHeight
    if (w && h) renderer.setSize(w, h, false)
  }
  size()
  const ro = new ResizeObserver(size)
  ro.observe(host)

  function paint(dt: number): void {
    const vw = host.clientWidth, vh = host.clientHeight
    if (!vw || !vh) return
    renderer.clear()

    for (const slot of slots) {
      const r = slot.el.getBoundingClientRect()
      // Skip anything off-screen entirely — the scissor would be empty anyway,
      // and this keeps a page with twenty primitives paying for the visible few.
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue

      let left = r.left, top = r.top, right = r.right, bottom = r.bottom
      // Intersect with the clip element, so a primitive inside a horizontal
      // scroller cannot bleed past the strip's edge.
      if (slot.clip) {
        const c = slot.clip.getBoundingClientRect()
        left = Math.max(left, c.left); right = Math.min(right, c.right)
        top = Math.max(top, c.top); bottom = Math.min(bottom, c.bottom)
      }
      const w = right - left, h = bottom - top
      if (w <= 0 || h <= 0) continue

      slot.scene.update?.(slot.input, dt)

      const cam = slot.scene.camera
      const aspect = (r.right - r.left) / (r.bottom - r.top)
      if (cam.aspect !== aspect) { cam.aspect = aspect; cam.updateProjectionMatrix() }

      // WebGL's origin is bottom-left; the DOM's is top-left.
      renderer.setViewport(r.left, vh - r.bottom, r.right - r.left, r.bottom - r.top)
      renderer.setScissor(left, vh - bottom, w, h)
      renderer.render(slot.scene.scene, cam)
    }
  }

  driver = driveScene({ element: host, frame: paint, reducedMotion: 'still' })

  return {
    mount(el, scene, clip = null) {
      const slot: Slot = {
        el, scene, clip,
        input: { progress: 0, pointer: { x: 0, y: 0 }, state: 'idle' },
      }
      slots.push(slot)
      return () => {
        const i = slots.indexOf(slot)
        if (i >= 0) slots.splice(i, 1)
        scene.dispose?.()
      }
    },
    set(el, input) {
      const slot = slots.find(s => s.el === el)
      if (!slot) return
      if (input.progress !== undefined) slot.input.progress = input.progress
      if (input.pointer) slot.input.pointer = input.pointer
      if (input.state) slot.input.state = input.state
    },
    dispose() {
      driver?.dispose()
      ro.disconnect()
      for (const s of slots) s.scene.dispose?.()
      slots.length = 0
      renderer.dispose()
    },
  }
}

/**
 * THE ACTIVE STAGE — a module singleton rather than provide/inject.
 *
 * inject() only reaches a component's own descendants, and GrammarStage is a
 * SIBLING of the primitives it serves (a page mounts the stage once, then uses
 * primitives wherever the layout needs them). Requiring every primitive to be
 * nested inside the stage would force pages to wrap their whole content in it,
 * which is exactly the kind of structural tax that stops a design system being
 * used.
 *
 * Safe as module state because it is CLIENT-ONLY: it is written in onMounted and
 * cleared in onBeforeUnmount, so it is always null during SSR and can never leak
 * between requests. One stage per page is the contract — mounting two replaces
 * the first, which is also the behaviour you want if a layout and a page both
 * try to provide one.
 */
export const activeStage = shallowRef<GrammarStage | null>(null)
