<script setup lang="ts">
/**
 * The Branding archive's atmosphere: ONE fixed layer that becomes whichever
 * brand is on stage. Each brand world contributes its own ground (AIM HIGH's
 * ivory daylight, SVARA Farms' forest) and its own field language
 * (lib/projects/brand-field.ts); the parent passes every world's weight each
 * scroll frame, so one world dissolves into the next and the studio's navy
 * returns at the end. Nothing here ever SWITCHES — it is all a gradient in scroll.
 *
 * Grounds stack in world order; layer i shows at wᵢ / (w₀ + … + wᵢ), which
 * makes the stack an exact convex mix of the worlds, and the whole layer's
 * opacity is the worlds' total, so it rises out of — and sinks back into — the
 * Projects page's navy.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createBrandField, type BrandField } from '~~/lib/projects/brand-field'
import type { BrandWorld } from '~~/lib/content/branding-projects'

/** Only what the atmosphere draws — so the homepage teaser can pass its own grounds. */
export interface AtmosphereWorld { ground: string, field: Pick<BrandWorld['field'], 'style' | 'line' | 'accent' | 'rare'> }

const props = withDefaults(defineProps<{
  worlds: readonly AtmosphereWorld[]
  /** false: grounds only, no WebGL (phones, where the page already runs a scene). */
  live?: boolean
}>(), { live: true })

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
// v-for template refs carry no order guarantee, so the grounds are read in DOM order
let grounds: HTMLElement[] = []
let field: BrandField | null = null
const flow = props.worlds.map(() => 0)
const reveal = props.worlds.map(() => 0)
let weights = props.worlds.map(() => 0)

function onPointer(e: PointerEvent): void { field?.setPointer(e.clientX, e.clientY) }

function pushField(): void {
  if (!field) return
  for (const style of ['contour', 'trajectory'] as const) {
    // the world with the most weight in a style leads its flow and reveal
    let w = 0
    let lead = -1
    props.worlds.forEach((wd, i) => {
      if (wd.field.style !== style) return
      w += weights[i]!
      if (lead < 0 || weights[i]! > weights[lead]!) lead = i
    })
    field.setStyle(style, Math.min(1, w), lead >= 0 ? flow[lead]! : 0, lead >= 0 ? reveal[lead]! : 0)
  }
}

function setWeights(next: number[]): void {
  weights = next
  const total = Math.min(1, next.reduce((a, b) => a + b, 0))
  if (root.value) root.value.style.opacity = total.toFixed(3)
  let acc = 0
  next.forEach((w, i) => {
    acc += w
    const el = grounds[i]
    if (el) el.style.opacity = (i === 0 ? 1 : acc > 0 ? w / acc : 0).toFixed(3)
  })
  pushField()
}

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  grounds = root.value ? [...root.value.querySelectorAll<HTMLElement>('.pjbr-atmos__ground')] : []
  if (canvas.value && props.live) {
    try { field = createBrandField(canvas.value, { reduced }) }
    catch { field = null } // no WebGL: each world's ground alone carries it
  }
  props.worlds.forEach(w => field?.setInks(w.field.style, w.field))
  if (field && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', onPointer, { passive: true })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointer)
  field?.dispose()
})

defineExpose({
  setWeights,
  /** The parent starts the field only while some world is visible. */
  run: (on: boolean) => { if (on) field?.start(); else field?.stop() },
  setFlow: (i: number, v: number) => { flow[i] = v; pushField() },
  setReveal: (i: number, v: number) => { reveal[i] = v; pushField() },
})
</script>

<template>
  <div ref="root" class="pjbr-atmos" aria-hidden="true">
    <span
      v-for="(w, i) in worlds" :key="i"
      class="pjbr-atmos__ground" :style="{ background: w.ground }"
    />
    <canvas v-if="live" ref="canvas" class="pjbr-atmos__field" />
    <span class="pjbr-atmos__grain" />
  </div>
</template>
