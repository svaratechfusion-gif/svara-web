<script setup lang="ts">
/**
 * 06 — LATTICE. Separate intelligence domains becoming one system.
 *
 * The grammar's closing statement. Use it ONCE per page, at the end — it is the
 * only primitive that argues at system level, and a page that says "and it is
 * all one system" twice has said it zero times.
 *
 * This is the intended replacement for a CTA band that arrives as a new object:
 * put it behind the closing section so the call to action lands as the
 * conclusion of the page's visual argument rather than after it.
 *
 *   <SvLattice mode="pin" />
 */
import { ref } from 'vue'
import { createLattice } from '~~/lib/grammar/primitives/lattice'
import { useGrammarInput, useGrammarSlot } from '~/composables/useGrammar'

const props = withDefaults(defineProps<{
  mode?: 'cross' | 'pin'
  fixed?: number
  label?: string
}>(), { mode: 'cross' })

const el = ref<HTMLElement | null>(null)
const input = useGrammarInput(el, { mode: props.mode, fixed: props.fixed })
const { isLive } = useGrammarSlot(el, createLattice, input)

/** Five domains on a ring — the still frame's own geometry. */
const DOMAINS = 5
const centres = Array.from({ length: DOMAINS }, (_, d) => {
  const a = (d / DOMAINS) * Math.PI * 2 - Math.PI / 2
  return { x: 100 + Math.cos(a) * 52, y: 100 + Math.sin(a) * 52 }
})
/** Cross-domain edges — the ones the animated version strengthens. */
const across = centres.map((c, i) => ({ from: c, to: centres[(i + 1) % DOMAINS]! }))
</script>

<template>
  <div
    ref="el" class="glat" :class="{ 'is-gl': isLive }"
    :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
  >
    <svg class="glat__still" viewBox="0 0 200 200" fill="none" focusable="false">
      <g class="glat__across">
        <line v-for="(e, i) in across" :key="i" :x1="e.from.x" :y1="e.from.y" :x2="e.to.x" :y2="e.to.y" />
      </g>
      <g class="glat__nodes">
        <circle v-for="(c, i) in centres" :key="i" :cx="c.x" :cy="c.y" r="4.5" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.glat { position: relative; width: 100%; aspect-ratio: 1; }
.glat__still {
  position: absolute; inset: 0; width: 100%; height: 100%;
  transition: opacity 400ms linear;
}
/* Cross-domain edges carry the emphasis weight even in the still frame — the
   relationship between domains is the claim, not the domains themselves. */
.glat__across { stroke: var(--sv-g-emphasis, #1b3bff); stroke-width: 1.25; opacity: 0.55; }
.glat__nodes circle { fill: var(--sv-g-emphasis, #1b3bff); }
.glat.is-gl .glat__still { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .glat.is-gl .glat__still { opacity: 1; } }
</style>
