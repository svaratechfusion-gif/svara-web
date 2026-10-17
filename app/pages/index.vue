<script setup lang="ts">
// HOME (/) — THE SVARA INTELLIGENCE CANVAS, art-directed from the Creative
// Director reference.
//
// WHAT SURVIVED THE REDESIGN. Exactly one thing, deliberately: the particle
// humanoid. Its scene, shaders, geometry and ORIGINAL palette (blue key, red
// rim) are untouched, and so is its journey — one fixed canvas behind the whole
// page, one ScrollTrigger scrubbing the eleven camera chapters through
// setProgress(). Everything the user sees around it is new.
//
// WHAT REPLACED THE REST. The reference's system, ported whole: the adaptive rem
// grid, the glyph-scramble headings, mask and blur reveals, the glass-card
// recipe, film grain and the screen-blended closing panel. The site's own type
// (Space Mono) and its shared header and footer are kept. Copy comes from the Content Bible
// (lib/content/home.ts) through lib/content/home-view.ts — verbatim.
//
// The reference's lava-lamp WebGL backdrop is intentionally NOT ported: the
// humanoid is this page's light source, and a second raymarched field behind it
// would fight both its silhouette and the colour we were told to keep.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ScrollTrigger } from '~~/lib/gsap'
import { useCardSpotlight } from '~/composables/useCardSpotlight'
import GlobalNavigation from '~/components/navigation/GlobalNavigation.vue'
import EvolveCanvasLayer from '~/components/home/evolve/EvolveCanvasLayer.vue'
import DirectorGlow from '~/components/home/director/DirectorGlow.vue'
import DirectorGrain from '~/components/home/director/DirectorGrain.vue'
import DirectorHero from '~/components/home/director/DirectorHero.vue'
import SecProblem from '~/components/home/director/SecProblem.vue'
import SecEcosystem from '~/components/home/director/SecEcosystem.vue'
import SecPlatforms from '~/components/home/director/SecPlatforms.vue'
import SecDivisions from '~/components/home/director/SecDivisions.vue'
import SecIndustries from '~/components/home/director/SecIndustries.vue'
import SecWhy from '~/components/home/director/SecWhy.vue'
import SecVision from '~/components/home/director/SecVision.vue'
import SecWork from '~/components/home/director/SecWork.vue'
import SecBranding from '~/components/home/director/SecBranding.vue'
import SecContact from '~/components/home/director/SecContact.vue'
import Footer from '~/components/footer/Footer.vue'
import { homeSeo } from '~~/lib/content/home'
import { heldProgress } from '~~/lib/scroll-hold'

definePageMeta({ layout: 'evolve' })

useHead({
  htmlAttrs: { class: 'evolve-home' },
})
// SOCIAL PREVIEW. og:image, its dimensions/type and twitter:image come from the
// public/og-image.jpg file convention that nuxt-seo-utils scans for — there is
// deliberately no second source for them here.
//
// The page <title> is the long, keyword-bearing SEO string. A social card is not
// a SERP: platforms truncate around 60-88 characters, so the card gets a short
// title of its own. The DESCRIPTION is deliberately not overridden — og and
// twitter both inherit the page description, which keeps one source for it.
const SOCIAL_TITLE = 'SVARA — The Operating System for AI-driven Enterprises'
const SOCIAL_IMAGE_ALT = 'SVARA TechFusion — AI-driven enterprise intelligence'

useSeoMeta({
  title: homeSeo.title,
  description: homeSeo.description,
  ogTitle: SOCIAL_TITLE,
  ogImageAlt: SOCIAL_IMAGE_ALT,
  twitterTitle: SOCIAL_TITLE,
  twitterDescription: homeSeo.description,
})

// ── the humanoid's journey ──
// One ScrollTrigger over the whole page, scrubbed, piping progress straight into
// the scene. Imperative on purpose: a reactive write here would re-render the
// page on every scroll frame.
//
// THE HOLD. The eleven chapters are spread evenly over page progress, so any
// section added to the page would drag every later chapter earlier. Projects
// (#work) and Branding (#branding-work) are therefore taken OUT of the journey:
// while they scroll past, the camera holds where the Vision left it, and the
// progress either side of them is exactly what it was before they existed.
const canvasRef = ref<InstanceType<typeof EvolveCanvasLayer> | null>(null)
const pageRef = ref<HTMLElement | null>(null)
const lifting = ref(false)
let st: ScrollTrigger | null = null
let heldResize: ResizeObserver | null = null
/** The consecutive sections the camera holds through, first to last. */
const HELD = ['work', 'branding-work']
/** The scroll span (px from the trigger start) the camera holds through. */
let hold = { from: 0, length: 0 }

function heldSections(): HTMLElement[] {
  return HELD.map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
}

function measureHold(start: number): void {
  const held = heldSections()
  if (!held.length) { hold = { from: 0, length: 0 }; return }
  // From the moment the first one's top enters at the bottom of the viewport,
  // for exactly their combined height — the extra scroll they add to the page.
  const top = held[0]!.getBoundingClientRect().top + window.scrollY
  const bottom = held[held.length - 1]!.getBoundingClientRect().bottom + window.scrollY
  hold = { from: top - window.innerHeight - start, length: bottom - top }
}

// one delegated pointer light for every glass panel on the page
useCardSpotlight(pageRef)

onMounted(() => {
  canvasRef.value?.setProgress(0)
  requestAnimationFrame(() => requestAnimationFrame(() => { lifting.value = true }))

  st = ScrollTrigger.create({
    trigger: '.dx',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onRefresh: self => measureHold(self.start),
    onUpdate: (self) => {
      const p = heldProgress(self.scroll() - self.start, self.end - self.start, hold.from, hold.length)
      canvasRef.value?.setProgress(p)
      // The veil: none through the hero, then up to half, so the head reads as
      // atmosphere behind copy instead of competing with it. A custom property
      // rather than reactive state — this runs on every scroll frame.
      const veil = Math.min(1, Math.max(0, (p - 0.05) / 0.1)) * 0.5
      document.documentElement.style.setProperty('--dx-veil', veil.toFixed(3))
    },
  })
  ScrollTrigger.refresh()

  // The section's height settles after mount (web font, container-sized type),
  // and ScrollTrigger does not watch element sizes — so a stale height would
  // leave the hold, and every chapter after it, slightly off. Re-measure on any
  // change; the first callback only reports the initial size.
  const held = heldSections()
  if (held.length) {
    const total = (): number => held.reduce((a, el) => a + el.offsetHeight, 0)
    let lastHeight = total()
    heldResize = new ResizeObserver(() => {
      if (total() === lastHeight) return
      lastHeight = total()
      ScrollTrigger.refresh()
    })
    held.forEach(el => heldResize!.observe(el))
  }
})

onBeforeUnmount(() => {
  st?.kill()
  heldResize?.disconnect()
})
</script>

<template>
  <div ref="pageRef" class="dx">
    <!-- ONE isolated stage holds the background layers AND the narrative, so the
         closing panel can blend against the humanoid. See styles/home-director.css. -->
    <div class="dx__stage">
      <!-- the ember, behind the head so the model's own colour is untouched -->
      <DirectorGlow />

      <!-- the blueprint lattice the model floats in -->
      <div class="dx__grid" aria-hidden="true" />

      <!-- the persistent particle humanoid — never unmounts -->
      <EvolveCanvasLayer ref="canvasRef" :lifted="lifting" />

      <!-- the scroll veil, then film grain -->
      <div class="dx__veil" aria-hidden="true" />
      <DirectorGrain />

      <!-- the narrative, scrolling through the canvas -->
      <DirectorHero />
      <SecProblem />
      <SecEcosystem />
      <SecPlatforms />
      <SecDivisions />
      <SecIndustries />
      <SecWhy />
      <SecVision />
      <SecWork />
      <SecBranding />
      <SecContact />
      <Footer />
    </div>

    <!-- viewport chrome, above the stage -->
    <GlobalNavigation />
  </div>
</template>
