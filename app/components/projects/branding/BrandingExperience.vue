<script setup lang="ts">
/**
 * BRANDING — the second dimension of /projects: an archive of SVARA
 * TechFusion's identity work, one brand WORLD after another.
 *
 *   threshold  "Where technology becomes identity." — still in the studio's navy
 *   index      BRANDING, the promise, and the archive's contents, each brand's
 *              name already set in its own typeface
 *   worlds     per brand: intro → the document as a horizontal exhibition
 *              (the shared BrandingTrack engine) → its closing line. Each world
 *              block carries the brand's own palette, type and field as CSS
 *              variables, so the SAME engine renders a different world.
 *
 * THE ATMOSPHERE is one fixed layer (BrandingAtmosphere). Every scroll frame each
 * world gets a weight from where its block sits in the viewport — rising as its
 * top climbs the viewport, falling as its foot leaves — so AIM HIGH's daylight
 * dissolves into SVARA Farms' forest, and the studio's navy returns only after
 * the last world.
 * Its WebGL field runs only while some world has weight.
 */
import { ref, onMounted, onBeforeUnmount, type CSSProperties } from 'vue'
import { ScrollTrigger } from '~~/lib/gsap'
import { worldWeights } from '~~/lib/projects/world-weights'
import { brandingProjects, type BrandWorld } from '~~/lib/content/branding-projects'
import BrandingAtmosphere from './BrandingAtmosphere.vue'
import BrandingIndex from './BrandingIndex.vue'
import BrandingIntro from './BrandingIntro.vue'
import BrandingTrack from './BrandingTrack.vue'
import BrandingClose from './BrandingClose.vue'
import BrandingViewer from './BrandingViewer.vue'

const projects = brandingProjects
const worlds = projects.map(p => p.world)

// each brand's own display face, for this section only
useHead({
  link: [...new Set(worlds.map(w => w.fontHref))].map(href => ({ rel: 'stylesheet', href })),
})

/** Above this share of light-world weight, the fixed site chrome inverts. */
const LIGHT_CHROME_AT = 0.5
const LIGHT_CLASS = 'pjbr-light'

const root = ref<HTMLElement | null>(null)
const atmos = ref<InstanceType<typeof BrandingAtmosphere> | null>(null)
const viewing = ref<(number | null)[]>(projects.map(() => null))

let st: ScrollTrigger | null = null
let running = false
let blocks: HTMLElement[] = []

function worldVars(w: BrandWorld): CSSProperties {
  return {
    '--w-ink': w.ink,
    '--w-ink-dim': w.inkDim,
    '--w-ink-faint': w.inkFaint,
    '--w-line': w.line,
    '--w-accent': w.accent,
    '--w-label': w.label,
    '--w-surface': w.surface,
    '--w-shadow': w.slideShadow,
    '--w-display': w.display.family,
    '--w-display-weight': String(w.display.weight),
    '--w-display-tracking': w.display.tracking,
    '--w-display-transform': w.display.transform,
  } as CSSProperties
}

function update(): void {
  if (!blocks.length) return
  const { weights: w, envelope } = worldWeights(blocks, window.innerHeight)
  atmos.value?.setWeights(w)
  const on = envelope > 0.01
  if (on !== running) { running = on; atmos.value?.run(on) }
  const light = w.reduce((a, v, i) => a + (worlds[i]!.tone === 'light' ? v : 0), 0)
  document.documentElement.classList.toggle(LIGHT_CLASS, light > LIGHT_CHROME_AT)
}

onMounted(() => {
  blocks = root.value ? [...root.value.querySelectorAll<HTMLElement>('.pjbr-world')] : []
  st = ScrollTrigger.create({
    trigger: root.value,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: update,
    onToggle: (self) => { if (!self.isActive) update() },
  })
  update()
})
onBeforeUnmount(() => {
  st?.kill()
  atmos.value?.run(false)
  document.documentElement.classList.remove(LIGHT_CLASS)
})
</script>

<template>
  <section id="branding" ref="root" class="pjbr" aria-labelledby="pjbr-title">
    <BrandingAtmosphere ref="atmos" :worlds="worlds" />

    <BrandingIndex :projects="projects" />

    <article
      v-for="(p, i) in projects" :id="`branding-${p.slug}`" :key="p.slug"
      class="pjbr-world" :class="`pjbr-world--${p.world.tone}`"
      :style="worldVars(p.world)" :aria-labelledby="`pjbr-client-${p.slug}`"
    >
      <BrandingIntro :project="p" :index="i + 1" :total="projects.length" />
      <BrandingTrack
        :project="p"
        @progress="atmos?.setFlow(i, $event)"
        @reveal="atmos?.setReveal(i, $event)"
        @open="viewing[i] = $event"
      />
      <BrandingClose :project="p" />
      <BrandingViewer :index="viewing[i] ?? null" :project="p" @update:index="viewing[i] = $event" />
    </article>
  </section>
</template>
