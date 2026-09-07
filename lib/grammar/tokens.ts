/**
 * THE SVARA VISUAL GRAMMAR — shared vocabulary.
 *
 * Six primitives, one language. The point of a grammar is that the same small
 * set of inputs produces different sentences: every primitive below takes
 * PROGRESS, POINTER and STATE, and differs only in what it says with them. That
 * is what gives the site consistency without making every page look identical.
 *
 *   01 RESONANCE       a controlled circular surface that reacts        [webgl]
 *   02 SIGNAL          traces, pulses, measurement, direction            [svg]
 *   03 RELATIONSHIP    lines that carry affinity, not just connection    [svg]
 *   04 PROJECTION      trajectory and uncertainty — the future state     [svg]
 *   05 MATERIALIZATION the abstract resolving into the tangible        [webgl]
 *   06 LATTICE         separate domains becoming one system            [webgl]
 *
 * WHY THREE OF THEM ARE NOT WEBGL. Signal, Relationship and Projection are
 * small, numerous, and often sit inside running text. They must stay crisp at
 * any zoom, survive `prefers-reduced-motion` as static diagrams, and cost
 * nothing when a page uses forty of them — which is SVG, not a GPU context.
 * The three that ARE WebGL share a single scissored context (see stage.ts), so
 * a page using all six opens exactly one.
 *
 * Nothing here animates. These are values.
 */
import { duration, ease } from '~~/lib/animation/motion'

/** The canonical id of each primitive. Numbers are the grammar's own order. */
export const PRIMITIVES = {
  resonance: '01',
  signal: '02',
  relationship: '03',
  projection: '04',
  materialization: '05',
  lattice: '06',
} as const

export type PrimitiveName = keyof typeof PRIMITIVES

/**
 * The three inputs every primitive accepts.
 *
 * `progress` is the important one: it is always 0 → 1 across the primitive's own
 * span, never a raw scroll value, so a primitive behaves identically whether it
 * is driven by scroll, by a timeline, or held at a fixed value in a static page.
 */
export interface GrammarInput {
  /** 0 → 1 across this element's span. Held at a fixed value = a still frame. */
  progress: number
  /** −1 → 1 on each axis, viewport-relative. Zero on touch. */
  pointer: { x: number, y: number }
  /** Coarse mode. Primitives read this for emphasis, never for layout. */
  state: GrammarState
}

/**
 * IDLE      the system is present but nothing is being asked of it
 * ACTIVE    the reader is engaged with this section
 * RESOLVED  the idea has landed — the state a CTA sits in
 */
export type GrammarState = 'idle' | 'active' | 'resolved'

/** Emphasis multiplier per state. One curve, so every primitive agrees. */
export const STATE_GAIN: Record<GrammarState, number> = {
  idle: 0.55,
  active: 1,
  resolved: 0.8,
}

/**
 * The grammar's measure. Every primitive is laid out against this unit so a
 * Signal beside a Lattice reads as the same system at two scales.
 */
export const UNIT = 8

/** Line weights, in grammar units. Weight carries meaning, not decoration. */
export const STROKE = {
  /** background structure — grid, axis, inactive relationship */
  faint: 0.5,
  /** a normal trace or connection */
  base: 1,
  /** the one relationship or trace being argued */
  emphasis: 1.75,
} as const

/**
 * Timing. Borrowed wholesale from lib/animation/motion.ts rather than redefined
 * — a second easing vocabulary is how a design system stops being one.
 */
export const TIMING = {
  /** a pulse travelling the length of a Signal */
  signal: 2.4,
  /** one full Resonance cycle */
  resonance: 5.6,
  /** Materialization from diffuse to solid */
  materialize: duration.hero,
  /** Lattice assembling */
  assemble: 1.8,
  ease,
} as const

/**
 * Semantic colour. Deliberately NOT a palette: primitives inherit `currentColor`
 * and these tokens describe ROLE, so the grammar works on the dark home ground
 * and the light ecosystem ground without a per-page override.
 */
export const ROLE = {
  /** what is known and measured */
  measured: 'var(--sv-g-measured, currentColor)',
  /** what is inferred — always visually weaker than measured */
  inferred: 'var(--sv-g-inferred, color-mix(in oklab, currentColor 45%, transparent))',
  /** the single thing being argued in this view */
  emphasis: 'var(--sv-g-emphasis, var(--dx-accent, #1b3bff))',
} as const

/** Clamp helper — primitives take untrusted progress from scroll math. */
export function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n
}

/** Smootherstep: eases in AND out, so motion holds at each end of a span. */
export function smoother(t: number): number {
  t = clamp01(t)
  return t * t * t * (t * (t * 6 - 15) + 10)
}
