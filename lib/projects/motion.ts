/**
 * /projects MOTION SYSTEM — the shared rules every section follows.
 *
 * THREE TIERS, decided once, by media query, through gsap.matchMedia so a
 * resize across a boundary tears one tier down and builds the other cleanly:
 *
 *  · RICH     ≥1024px, motion allowed — pinned chapters, scrubbed media
 *             expansion, displaced typography, cursor + velocity response.
 *  · FLOW     <1024px, motion allowed — NO pinning (pins on touch are where
 *             scroll experiences break), but scrubbed transforms and masked
 *             reveals tied to each element's own passage through the viewport.
 *  · STILL    prefers-reduced-motion — the finished composition, no scrub, no
 *             pin, no autoplay (the video layer enforces its own half of that).
 *
 * Every timeline animates transform / opacity / clip-path only.
 */
import { ScrollTrigger } from '~~/lib/gsap'

export const MQ = {
  rich: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  flow: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
  still: '(prefers-reduced-motion: reduce)',
} as const

/** Pixels-per-second of scroll treated as "full speed" for velocity effects. */
const VELOCITY_FULL = 2600

/**
 * Smoothed, normalised scroll velocity (-1 → 1), reported every scroll frame
 * and decayed back to 0 once scrolling stops. One ScrollTrigger, no rAF.
 */
export function trackVelocity(onChange: (v: number) => void): () => void {
  let decay: ReturnType<typeof setTimeout> | null = null
  const st = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const v = Math.max(-1, Math.min(1, self.getVelocity() / VELOCITY_FULL))
      onChange(v)
      if (decay) clearTimeout(decay)
      decay = setTimeout(() => onChange(0), 140)
    },
  })
  return () => {
    if (decay) clearTimeout(decay)
    st.kill()
  }
}
