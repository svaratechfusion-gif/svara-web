<script setup lang="ts">
/**
 * One brand, hung as an exhibition rather than a card.
 *
 * DESKTOP (≥1200; motion from 1024). Two columns. The meta — index, the name set
 * large, discipline, one line, the way into the full case study — holds still
 * (sticky) while the brand's pages travel past beside it: first the opening
 * page, oversized, entering FROM DEPTH (scrubbed: it grows from 84% and comes
 * forward through a closing inset while it rises), then the system in order,
 * hung asymmetrically, each page drifting at its own depth. As the brand ends,
 * its type dissolves (opacity + blur, scrubbed) while the page atmosphere has
 * already begun turning into the next brand's world. Alternate brands mirror.
 *
 * A brand after the first opens with a PASS: its named palette, drawn in as
 * hairlines, emerging while the previous brand's world dissolves into this one.
 *
 * PHONE / TABLET, or reduced motion: one editorial column in reading order —
 * index and name, the opening page, discipline and line, then the system —
 * every page full width, revealed by the shared RevealBox recipes. Nothing pins
 * and nothing scrubs.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '~~/lib/gsap'
import { MQ } from '~~/lib/projects/motion'
import type { BrandingWork } from '~~/lib/content/branding-work'
import RevealBox from '~/components/home/director/RevealBox.vue'
import BrandingVisual from './BrandingVisual.vue'

defineProps<{ work: BrandingWork, total: number, flip?: boolean }>()

/** Delay, in ms, before the details follow the name in. Each block observes
 *  ITSELF: on phones the meta wrapper is `display: contents`, which has no box
 *  for an IntersectionObserver to see. */
const STEP = 280
/** Per-page drift through its passage, in px at depth 1. */
const DRIFT = 70
/** Depth of each page in the sequence — alternating, so the wall has layers. */
const DEPTHS = [0.6, 1.2, 0.4, 1]

const root = ref<HTMLElement | null>(null)
let mm: gsap.MatchMedia | null = null

const pad = (n: number): string => String(n).padStart(2, '0')
const SIZES_LEAD = '(min-width: 1200px) 66vw, 100vw'
const SIZES_SEQ = '(min-width: 1200px) 46vw, 100vw'

function rich(): void {
  const el = root.value!
  // the opening page comes forward from depth
  gsap.fromTo('.dxbr__lead', { scale: 0.84, yPercent: 10, opacity: 0.15, clipPath: 'inset(8% 6% 8% 6% round 6px)' }, {
    scale: 1, yPercent: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none',
    scrollTrigger: { trigger: '.dxbr__lead', start: 'top 100%', end: 'top 30%', scrub: 0.6 },
  })
  // each page of the system drifts at its own depth
  el.querySelectorAll<HTMLElement>('.dxbr__seq .dxbr__visual').forEach((v, i) => {
    const d = DEPTHS[i % DEPTHS.length]!
    gsap.fromTo(v, { y: DRIFT * d }, {
      y: -DRIFT * d, ease: 'none',
      scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    })
  })
  // as the brand ends, its type dissolves and its last pages lift away
  gsap.to('.dxbr__meta-in', {
    opacity: 0, y: -36, filter: 'blur(8px)', ease: 'none',
    scrollTrigger: { trigger: el, start: 'bottom 80%', end: 'bottom 30%', scrub: 0.6 },
  })
  gsap.to('.dxbr__seq', {
    opacity: 0, ease: 'none',
    scrollTrigger: { trigger: el, start: 'bottom 55%', end: 'bottom 5%', scrub: 0.6 },
  })
  // the next brand's palette draws in, swatch by swatch
  if (el.querySelector('.dxbr__swatch')) {
    gsap.fromTo('.dxbr__swatch-bar', { scaleX: 0 }, {
      scaleX: 1, ease: 'none', stagger: 0.08,
      scrollTrigger: { trigger: '.dxbr__pass', start: 'top 85%', end: 'center 45%', scrub: 0.6 },
    })
    gsap.fromTo('.dxbr__swatch-name, .dxbr__pass-label', { opacity: 0 }, {
      opacity: 1, ease: 'none', stagger: 0.05,
      scrollTrigger: { trigger: '.dxbr__pass', start: 'top 70%', end: 'center 45%', scrub: 0.6 },
    })
  }
}

onMounted(() => {
  if (!root.value) return
  mm = gsap.matchMedia(root.value)
  mm.add(MQ.rich, rich)
})
onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <article
    :id="`branding-work-${work.id}`" ref="root"
    class="dxbr__project" :class="{ 'is-flip': flip }"
    :style="{ '--br-accent': work.atmosphere.accent }"
    :aria-labelledby="`dxbr-${work.id}`"
  >
    <div v-if="work.palette" class="dxbr__pass" aria-hidden="true">
      <p class="dxbr__pass-label">{{ work.number }} · {{ work.name }} — palette</p>
      <ul class="dxbr__palette">
        <li v-for="c in work.palette" :key="c.hex" class="dxbr__swatch">
          <span class="dxbr__swatch-bar" :style="{ background: c.hex }" />
          <span class="dxbr__swatch-name">{{ c.name }}</span>
        </li>
      </ul>
    </div>

    <div class="dxbr__body">
      <div class="dxbr__meta">
        <div class="dxbr__meta-in">
          <RevealBox variant="blur" class="dxbr__head">
            <p class="dxbr__kicker">
              <span class="dxbr__index">{{ work.number }}<span class="dxbr__index-of"> / {{ pad(total) }}</span></span>
              <span class="dxbr__rule" aria-hidden="true" />
              <span>Branding</span>
            </p>
            <h3 :id="`dxbr-${work.id}`" class="dxbr__name" data-no-scramble>{{ work.name }}</h3>
          </RevealBox>
          <RevealBox variant="blur" :delay="STEP" class="dxbr__details">
            <p class="dxbr__category">{{ work.category }}</p>
            <p class="dxbr__desc">{{ work.description }}</p>
            <NuxtLink :to="work.href" class="dxbr__link">
              <span>View the identity system</span>
              <span class="dxbr__link-arrow" aria-hidden="true">→</span>
            </NuxtLink>
          </RevealBox>
        </div>
      </div>

      <div class="dxbr__lead-wrap">
        <BrandingVisual class="dxbr__lead" :slug="work.slug" :visual="work.lead" :sizes="SIZES_LEAD" />
      </div>

      <div class="dxbr__seq">
        <BrandingVisual
          v-for="(v, i) in work.visuals" :key="v.slide"
          :slug="work.slug" :visual="v" :sizes="SIZES_SEQ" :index="pad(i + 1)"
          :class="`dxbr__visual--${i + 1}`"
        />
      </div>
    </div>
  </article>
</template>
