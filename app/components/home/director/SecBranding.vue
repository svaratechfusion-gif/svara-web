<script setup lang="ts">
/**
 * 09 · BRANDING — the homepage's second proof, straight after Projects.
 * Projects shows what SVARA engineers (web development); this shows what it
 * designs: identity, typography, form, colour, art direction. A teaser only —
 * each brand's strongest pages, linking to its full case study on /projects.
 * Content in lib/content/branding-work.ts.
 *
 * THE ATMOSPHERE. Each brand brings its own world, drawn from its own document,
 * over the page: AIM HIGH's navy acrylic with its trajectory lines (ivory, one
 * red-orange, one purple), then SVARA Farms' forest with its Field Line. It is
 * the SAME fixed layer and field the /projects archive uses (BrandingAtmosphere
 * + lib/projects/brand-field.ts — one fragment shader, no new 3D scene), slotted
 * between the humanoid and the copy, and its weights come from the shared
 * world-weights maths, so AIM HIGH's world dissolves into SVARA Farms' and the
 * page's own navy returns after the last brand. The WebGL field only runs on
 * desktop while a brand is on stage; phones get the grounds alone.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ScrollTrigger } from '~~/lib/gsap'
import { MQ } from '~~/lib/projects/motion'
import { worldWeights } from '~~/lib/projects/world-weights'
import { brandingSection, brandingWork } from '~~/lib/content/branding-work'
import ScrambleHeading from '~/components/home/director/ScrambleHeading.vue'
import RevealBox from '~/components/home/director/RevealBox.vue'
import BrandingAtmosphere from '~/components/projects/branding/BrandingAtmosphere.vue'
import BrandingProject from '~/components/home/director/branding/BrandingProject.vue'

const worlds = brandingWork.map(w => w.atmosphere)

const root = ref<HTMLElement | null>(null)
const headRef = ref<HTMLElement | null>(null)
const atmos = ref<InstanceType<typeof BrandingAtmosphere> | null>(null)
/** The WebGL field only on the rich tier; decided on the client. */
const live = ref(false)

let st: ScrollTrigger | null = null
let blocks: HTMLElement[] = []
let running = false

function update(): void {
  if (!blocks.length) return
  const { weights, envelope } = worldWeights(blocks, window.innerHeight)
  atmos.value?.setWeights(weights)
  // each brand's field draws itself in as its world arrives, and drifts with
  // the visitor's passage through it (on /projects the slide track drives these)
  const vh = window.innerHeight
  blocks.forEach((b, i) => {
    const r = b.getBoundingClientRect()
    atmos.value?.setReveal(i, Math.min(1, weights[i]! * 1.4))
    atmos.value?.setFlow(i, Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh))))
  })
  const on = envelope > 0.01
  if (on !== running) { running = on; atmos.value?.run(on) }
}

// NO SHIFT FROM THE HEADING — same lock as Projects: the scramble types the
// heading out, so its final height is held before the typing starts.
function lockHead(): void {
  const el = headRef.value
  if (!el) return
  el.style.minHeight = ''
  el.style.minHeight = `${el.offsetHeight}px`
}

onMounted(() => {
  live.value = window.matchMedia(MQ.rich).matches
  lockHead()
  void document.fonts?.ready.then(lockHead)
  window.addEventListener('resize', lockHead, { passive: true })

  blocks = root.value ? [...root.value.querySelectorAll<HTMLElement>('.dxbr__project')] : []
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
  window.removeEventListener('resize', lockHead)
  st?.kill()
  atmos.value?.run(false)
})
</script>

<template>
  <section id="branding-work" ref="root" class="dx-section dx-section--ruled dxbr" aria-labelledby="dxbr-h">
    <!-- keyed on `live`: mounts once the tier is known, with or without its field -->
    <ClientOnly>
      <BrandingAtmosphere :key="String(live)" ref="atmos" class="dxbr__atmos" :worlds="worlds" :live="live" />
    </ClientOnly>

    <div class="dx-head">
      <div ref="headRef" class="dx-head__left">
        <ScrambleHeading id="dxbr-h" :faded="brandingSection.heading.faded" :bold="brandingSection.heading.bold" />
      </div>
      <RevealBox variant="blur" class="dx-head__right">
        <p class="dx-body-sm">{{ brandingSection.intro }}</p>
      </RevealBox>
    </div>

    <BrandingProject
      v-for="(w, i) in brandingWork" :key="w.id"
      :work="w" :total="brandingWork.length" :flip="i % 2 === 1"
    />

    <RevealBox variant="blur" class="dxbr__end">
      <NuxtLink :to="brandingSection.cta.href" class="dxbr__link dxbr__link--end">
        <span>{{ brandingSection.cta.label }}</span>
        <span class="dxbr__link-arrow" aria-hidden="true">→</span>
      </NuxtLink>
    </RevealBox>
  </section>
</template>
