/**
 * THE GRAMMAR'S SHARED INPUT.
 *
 * Every primitive — WebGL or SVG — reads its progress, pointer and state from
 * here, which is what makes the six a language rather than six components that
 * happen to sit on the same site.
 *
 * PROGRESS IS ALWAYS 0 → 1 ACROSS THE ELEMENT'S OWN SPAN, never a raw scroll
 * offset. A primitive therefore behaves identically whether it is 200px tall in
 * a paragraph or pinned across three viewports, and a caller can drive it from
 * something other than scroll (a timeline, a hover, a fixed value) without the
 * primitive knowing the difference.
 *
 * Reads happen on the site's single shared ticker and are gated by an
 * IntersectionObserver, so an off-screen primitive costs nothing — the same
 * contract lib/gl/engine.ts enforces for WebGL.
 */
import { computed, onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue'
import { activeStage, type GrammarScene } from '~~/lib/grammar/stage'
import { useTicker } from '~/composables/useTicker'
import { clamp01, type GrammarState } from '~~/lib/grammar/tokens'

export interface GrammarInputOptions {
  /**
   * How progress is measured across the element.
   * 'cross'  0 when the top enters the viewport, 1 when the bottom leaves.
   *          For a normal in-flow primitive.
   * 'pin'    0 at the top of the element, 1 at its bottom, relative to the
   *          viewport height. For tall/pinned sections.
   */
  mode?: 'cross' | 'pin'
  /** Hold progress at a fixed value instead of reading scroll. */
  fixed?: number
  /** Follow the pointer. Off on coarse pointers regardless. */
  pointer?: boolean
}

export function useGrammarInput(
  el: Ref<HTMLElement | null>,
  opts: GrammarInputOptions = {},
) {
  const { mode = 'cross', fixed, pointer: wantPointer = true } = opts

  const progress = ref(fixed ?? 0)
  const state = ref<GrammarState>('idle')
  const pointer = shallowRef({ x: 0, y: 0 })
  const onScreen = ref(false)

  const fine = typeof window !== 'undefined'
    && window.matchMedia('(pointer: fine)').matches
  const usePointer = wantPointer && fine

  let io: IntersectionObserver | null = null
  const target = { x: 0, y: 0 }

  function onMove(e: PointerEvent): void {
    const node = el.value
    if (!node) return
    const r = node.getBoundingClientRect()
    // Relative to the element's own centre, not the viewport: two primitives
    // side by side lean toward the pointer independently, which reads as two
    // instruments responding rather than one page-wide parallax.
    target.x = clamp01(((e.clientX - r.left) / (r.width || 1))) * 2 - 1
    target.y = -(clamp01((e.clientY - r.top) / (r.height || 1)) * 2 - 1)
  }

  watch(el, (node) => {
    io?.disconnect()
    if (!node) return
    io = new IntersectionObserver(([entry]) => {
      onScreen.value = !!entry?.isIntersecting
      // ACTIVE means the reader is engaged with this section, which is a
      // stronger claim than "technically on screen" — hence the ratio.
      state.value = !entry?.isIntersecting
        ? 'idle'
        : entry.intersectionRatio > 0.55 ? 'active' : 'idle'
    }, { threshold: [0, 0.15, 0.55, 0.9], rootMargin: '10% 0px' })
    io.observe(node)
  }, { immediate: true })

  if (usePointer && typeof window !== 'undefined') {
    window.addEventListener('pointermove', onMove, { passive: true })
  }

  useTicker(() => {
    if (!onScreen.value) return
    const node = el.value
    if (!node) return

    if (fixed === undefined) {
      const r = node.getBoundingClientRect()
      const vh = window.innerHeight || 1
      progress.value = mode === 'pin'
        ? clamp01(-r.top / Math.max(r.height - vh, 1))
        : clamp01((vh - r.top) / (vh + r.height))
    }

    if (usePointer) {
      const p = pointer.value
      // Eased here rather than in each primitive, so every primitive in the
      // grammar settles at the same rate.
      pointer.value = { x: p.x + (target.x - p.x) * 0.08, y: p.y + (target.y - p.y) * 0.08 }
    }
  })

  onBeforeUnmount(() => {
    io?.disconnect()
    if (usePointer) window.removeEventListener('pointermove', onMove)
  })

  /** Call to declare the idea landed — a CTA sets this. */
  function resolve(): void { state.value = 'resolved' }

  return { progress, pointer, state, onScreen, resolve }
}

/**
 * The WebGL primitives' shared wiring: register the element with the page's
 * GrammarStage, feed it inputs, unregister on unmount. Extracted so Resonance,
 * Materialization and Lattice cannot drift apart in how they attach — a grammar
 * whose members each mount slightly differently is three components again.
 *
 * `isLive` is what each primitive uses to dismiss its static SVG. When no stage
 * is mounted, or WebGL is unavailable, it stays false and the still frame is
 * what the reader sees.
 */
export function useGrammarSlot(
  el: Ref<HTMLElement | null>,
  makeScene: () => GrammarScene,
  input: { progress: Ref<number>, pointer: Ref<{ x: number, y: number }>, state: Ref<GrammarState> },
) {
  let unmount: (() => void) | null = null

  watch([activeStage, el], ([s, node]) => {
    if (unmount || !s || !node) return
    unmount = s.mount(node as HTMLElement, makeScene())
  }, { immediate: true })

  watch([input.progress, input.pointer, input.state], () => {
    const s = activeStage.value, node = el.value
    if (!s || !node) return
    s.set(node, { progress: input.progress.value, pointer: input.pointer.value, state: input.state.value })
  })

  onBeforeUnmount(() => { unmount?.(); unmount = null })

  return { isLive: computed(() => !!activeStage.value) }
}
