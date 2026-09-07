<script setup lang="ts">
/**
 * 02 — SIGNAL. Traces, pulses, measurement, direction.
 *
 * The grammar's smallest unit and the one meant to be used MANY times — beside
 * a stat, along a section rule, under a heading. It is SVG with a CSS-animated
 * dash, so a page can carry forty of them for the cost of forty paths and zero
 * JavaScript per frame. This is the primitive that keeps the grammar off the
 * GPU where the GPU would be absurd.
 *
 * WHAT IT MEANS. A measurement travelling somewhere. `direction` is real
 * information — a signal going out (a query) reads differently from one coming
 * back (a result), and the arrowhead and travel direction both follow it.
 *
 *   <SvSignal />                          a plain trace
 *   <SvSignal shape="pulse" />            a heartbeat — liveness
 *   <SvSignal direction="in" />           a result returning
 *   <SvSignal :measured="false" />        an inferred signal, drawn weaker
 */
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  /** 'trace' a level line, 'pulse' a measured beat, 'step' a state change. */
  shape?: 'trace' | 'pulse' | 'step'
  direction?: 'out' | 'in'
  /** Measured signals are solid; inferred ones are drawn at reduced weight. */
  measured?: boolean
  label?: string
}>(), { shape: 'trace', direction: 'out', measured: true })

/** One viewBox, three readings of it. Kept at 120×24 so it sits on a text line. */
const path = computed(() => ({
  trace: 'M2 12 H118',
  pulse: 'M2 12 H38 l6 -8 l7 16 l6 -8 H118',
  step: 'M2 18 H52 V6 H118',
}[props.shape]))
</script>

<template>
  <svg
    class="gsig" :class="[`gsig--${direction}`, { 'is-inferred': !measured }]"
    viewBox="0 0 120 24" fill="none" preserveAspectRatio="none"
    :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <path class="gsig__bed" :d="path" />
    <path class="gsig__live" :d="path" />
    <path class="gsig__head" d="M0 12 l-5 -4 v8 z" />
  </svg>
</template>

<style scoped>
.gsig {
  display: inline-block; width: 100%; height: 1.5em; overflow: visible;
  color: var(--sv-g-measured, currentColor);
}

/* The bed is the channel the signal travels along — always present, so the
   element reads as a route even before anything moves through it. */
.gsig__bed {
  stroke: currentColor; stroke-width: 1; opacity: 0.22;
  vector-effect: non-scaling-stroke;
}

/* The travelling pulse. A dash pattern long enough that only one segment is on
   screen at a time, animated on stroke-dashoffset — a compositor-friendly
   property, and the only thing here that moves. */
.gsig__live {
  stroke: var(--sv-g-emphasis, #1b3bff); stroke-width: 1.5;
  stroke-linecap: round; vector-effect: non-scaling-stroke;
  stroke-dasharray: 26 210; stroke-dashoffset: 236;
  animation: gsig-travel 2.4s linear infinite;
}
.gsig--in .gsig__live { animation-direction: reverse; }

.gsig__head {
  fill: var(--sv-g-emphasis, #1b3bff);
  transform: translateX(120px);
  opacity: 0.9;
}
.gsig--in .gsig__head { transform: translateX(5px) scaleX(-1); }

/* Inferred signals are visibly weaker than measured ones — the grammar never
   lets a prediction look like a reading. */
.gsig.is-inferred .gsig__live { stroke-dasharray: 4 6; opacity: 0.55; animation-duration: 3.4s; }
.gsig.is-inferred .gsig__head { opacity: 0.45; }

@keyframes gsig-travel { to { stroke-dashoffset: 0; } }

/* Reduced motion: the trace still reads as a route with a signal on it — the
   information survives, only the travel stops. */
@media (prefers-reduced-motion: reduce) {
  .gsig__live { animation: none; stroke-dasharray: none; opacity: 0.85; }
}
</style>
