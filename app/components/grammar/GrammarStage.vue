<script setup lang="ts">
/**
 * THE STAGE — mount once per page that uses any WebGL primitive.
 *
 * One fixed, full-viewport canvas behind the page content. Every WebGL
 * primitive on the page paints into its own rectangle of THIS canvas via the
 * scissor, so a page using Resonance, Materialization and Lattice together
 * opens ONE context rather than three.
 *
 * If it is absent, or WebGL is unavailable, every primitive falls back to its
 * own static SVG. Nothing on the page depends on this existing.
 */
import { onBeforeUnmount, ref, onMounted } from 'vue'
import { activeStage, createGrammarStage } from '~~/lib/grammar/stage'

const canvasEl = ref<HTMLCanvasElement | null>(null)
const live = ref(false)

onMounted(() => {
  if (!canvasEl.value) return
  const s = createGrammarStage(canvasEl.value)
  if (!s) return // no WebGL — every primitive keeps its static fallback
  activeStage.value = s
  live.value = true
})

onBeforeUnmount(() => {
  activeStage.value?.dispose()
  activeStage.value = null
})
</script>

<template>
  <div class="gstage" :class="{ 'is-live': live }" aria-hidden="true">
    <canvas ref="canvasEl" class="gstage__canvas" />
  </div>
</template>

<style scoped>
/* Behind the page, never interactive. `pointer-events: none` matters: the
   canvas spans the viewport and would otherwise eat every click. */
.gstage {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 600ms var(--ease-out, cubic-bezier(0.33, 1, 0.68, 1));
}
.gstage.is-live { opacity: 1; }
.gstage__canvas { display: block; width: 100%; height: 100%; }

@media (prefers-reduced-motion: reduce) {
  .gstage { transition: none; }
}
</style>
