<script setup lang="ts">
/**
 * 04 — PROJECTION. Trajectory, future state, prediction field.
 *
 * The rule this primitive enforces, and the reason it is a shared primitive
 * rather than a chart option: THE FUTURE NEVER LOOKS AS SOLID AS THE PAST.
 * Measured history is a solid stroke; the projection is dashed and sits inside
 * an uncertainty band that WIDENS with distance. A forecast drawn at the same
 * weight as a reading is a claim SVARA should not make visually.
 *
 * It extends the hatched-forecast idea already in the instrument charts, so the
 * two read as the same system rather than two takes on the same idea.
 *
 *   <SvProjection :series="[...]" :horizon="4" />
 *   <SvProjection :series="[...]" :spread="0.5" />   wider uncertainty
 */
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  /** Measured history, oldest first. Real values — not decoration. */
  series: number[]
  /** How many steps forward to project. */
  horizon?: number
  /** How fast uncertainty grows, 0 → 1. */
  spread?: number
  label?: string
}>(), { horizon: 4, spread: 0.32 })

const W = 200, H = 80, PAD = 4

/** Unique per instance — two Projections on one page would otherwise share a
 *  pattern id, and the second would paint with the first's hatch. */
const hatchId = `gproj-hatch-${useId()}`

const view = computed(() => {
  const s = props.series.length ? props.series : [0.3, 0.42, 0.38, 0.55, 0.6, 0.72]
  const total = s.length + props.horizon - 1
  const min = Math.min(...s), max = Math.max(...s)
  const range = (max - min) || 1

  const X = (i: number) => PAD + (i / (total - 1 || 1)) * (W - PAD * 2)
  const Y = (v: number) => H - PAD - ((v - min) / range) * (H - PAD * 2)

  const measured = s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')

  // Trajectory from the last two readings — a projection with an actual basis.
  const last = s[s.length - 1]!
  const prev = s[s.length - 2] ?? last
  const slope = last - prev

  const centre: string[] = []
  const upper: string[] = []
  const lower: string[] = []
  for (let k = 0; k <= props.horizon; k++) {
    const i = s.length - 1 + k
    const v = last + slope * k
    // Uncertainty widens with the square root of distance — the honest shape
    // for a random walk, and visibly a cone rather than a wedge.
    const band = props.spread * range * Math.sqrt(k) * 0.9
    centre.push(`${k ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`)
    upper.push(`${k ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v + band).toFixed(1)}`)
    lower.unshift(`L${X(i).toFixed(1)} ${Y(v - band).toFixed(1)}`)
  }
  return {
    measured,
    centre: centre.join(' '),
    cone: `${upper.join(' ')} ${lower.join(' ')} Z`,
    handoffX: X(s.length - 1).toFixed(1),
    handoffY: Y(last).toFixed(1),
  }
})
</script>

<template>
  <svg
    class="gproj" :viewBox="`0 0 ${W} ${H}`" fill="none"
    :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <defs>
      <pattern :id="hatchId" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width="0.6" opacity="0.35" />
      </pattern>
    </defs>

    <!-- The uncertainty field. Hatched, never filled solid: a prediction is not
         a measurement, and the material says so. -->
    <path :d="view.cone" :fill="`url(#${hatchId})`" class="gproj__cone" />
    <path :d="view.centre" class="gproj__future" />
    <path :d="view.measured" class="gproj__measured" />

    <!-- The handoff: the exact point where knowledge stops and inference begins. -->
    <circle :cx="view.handoffX" :cy="view.handoffY" r="2.6" class="gproj__handoff" />
  </svg>
</template>

<style scoped>
.gproj { display: block; width: 100%; height: auto; color: var(--sv-g-measured, currentColor); }

.gproj__measured {
  stroke: currentColor; stroke-width: 1.6; fill: none;
  stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke;
}
.gproj__future {
  stroke: var(--sv-g-emphasis, #1b3bff); stroke-width: 1.2; fill: none;
  stroke-dasharray: 4 4; opacity: 0.85; vector-effect: non-scaling-stroke;
}
.gproj__cone { color: var(--sv-g-emphasis, #1b3bff); opacity: 0.5; stroke: none; }
.gproj__handoff { fill: currentColor; }
</style>
