<script setup lang="ts">
/**
 * 01 — RESONANCE. The primary SVARA signature.
 *
 * Use it once per page, at the moment the page states what it is. It is the
 * loudest thing in the grammar; a page with two Resonances has no signature.
 *
 *   <SvResonance />                     in-flow, scroll-driven
 *   <SvResonance :fixed="0.5" />        held — a still instrument
 *   <SvResonance mode="pin" />          inside a tall pinned section
 *
 * The static SVG under the canvas is not a placeholder — it is the reduced
 * motion and no-WebGL rendering, and it says the same thing: a measured
 * circular scale. It stays in the DOM so the still frame is always correct.
 */
import { ref, computed } from 'vue'
import { createResonance } from '~~/lib/grammar/primitives/resonance'
import { useGrammarInput, useGrammarSlot } from '~/composables/useGrammar'

const props = withDefaults(defineProps<{
  mode?: 'cross' | 'pin'
  fixed?: number
  /** Accessible description. Decorative by default. */
  label?: string
}>(), { mode: 'cross' })

const el = ref<HTMLElement | null>(null)
const input = useGrammarInput(el, { mode: props.mode, fixed: props.fixed })
const { isLive } = useGrammarSlot(el, createResonance, input)

/** The still frame's ring radii — the same uneven scale the shader draws. */
const rings = computed(() => [16, 27.5, 39, 50.5, 62, 73.5, 85].map((r, i) => ({
  r, o: (1 - i / 9).toFixed(2),
})))
</script>

<template>
  <div
    ref="el" class="gres" :class="{ 'is-gl': isLive }"
    :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
  >
    <svg class="gres__still" viewBox="0 0 200 200" fill="none" focusable="false">
      <g transform="translate(100 100)">
        <circle v-for="ring in rings" :key="ring.r" :r="ring.r" :opacity="ring.o" />
        <circle r="7" class="gres__core" />
        <g class="gres__ticks">
          <line x1="88" y1="0" x2="95" y2="0" /><line x1="-88" y1="0" x2="-95" y2="0" />
          <line x1="0" y1="88" x2="0" y2="95" /><line x1="0" y1="-88" x2="0" y2="-95" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.gres { position: relative; width: 100%; aspect-ratio: 1; }

/* The still frame. Hidden only once the stage is actually painting — a lost
   context or no WebGL leaves this visible, which is the correct fallback. */
.gres__still {
  position: absolute; inset: 0; width: 100%; height: 100%;
  stroke: currentColor; stroke-width: 0.75; color: var(--sv-g-measured, currentColor);
  transition: opacity 400ms linear;
}
.gres__core { fill: var(--sv-g-emphasis, #1b3bff); stroke: none; }
.gres__ticks { stroke-width: 1.25; opacity: 0.8; }

/* Dismissed only when the shared stage is live — no WebGL, or a lost context,
   leaves the measured scale on screen, which is the correct fallback. */
.gres.is-gl .gres__still { opacity: 0; }

/* Reduced motion keeps the still frame AND the stage renders one static pass
   (lib/gl/engine drives it with reducedMotion: 'still'), so the reader gets a
   complete composition either way. */
@media (prefers-reduced-motion: reduce) {
  .gres.is-gl .gres__still { opacity: 1; }
}
</style>
