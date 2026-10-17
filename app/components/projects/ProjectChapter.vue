<script setup lang="ts">
/**
 * ONE PROJECT CHAPTER — rendered from data, choreographed by its `reveal`.
 *
 *  EXPAND  the website is "opened for inspection": the reel starts at half size
 *          on the right beside large editorial type, then — pinned, scrubbed —
 *          travels to centre and grows until it nearly fills the viewport, while
 *          the type steps aside and a caption settles under it.
 *  RISE    the chapter opens on the client's name, set huge and alone; then the
 *          reel rises up through a mask with a slow counter-zoom inside it while
 *          the name scales down into a header band ABOVE the reel. The name is
 *          sized from its own length and the reel is placed from the band, so
 *          the two never overlap and the name is never clipped, in any state.
 *
 * Both are the same component and the same media; only the timeline differs, so
 * a new project gets a full chapter from one data entry. Under 1024px neither
 * pins — the reel scrubs on its own passage through the viewport instead — and
 * under reduced motion the finished composition is simply there.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '~~/lib/gsap'
import { pad2, type ProjectChapter } from '~~/lib/content/projects-page'
import { MQ, trackVelocity } from '~~/lib/projects/motion'
import { useInViewOnce } from '~/composables/useInViewOnce'
import ProjectMedia from '~/components/projects/ProjectMedia.vue'
import ProjectNarrative from '~/components/projects/ProjectNarrative.vue'

const props = defineProps<{ chapter: ProjectChapter, total: number }>()
const emit = defineEmits<{ active: [n: number] }>()

/** Scroll distance (in viewport heights) a pinned chapter holds for. */
const PIN_LENGTH = { expand: 1.5, rise: 1.3 } as const
/** Scroll velocity → vertical drift of the reel, px at full speed. */
const DRIFT = 16
/** RISE: the scale the opening name settles to as the header band. Also fed to
 *  the CSS as --pj-name-end, which places the reel under that band. */
const NAME_END = 0.5

/** Inputs the RISE layout computes from: the name's glyph count, so its size
 *  comes from the text it actually has to fit, and the band scale. */
const riseVars = {
  '--pj-chars': String(props.chapter.project.client.length),
  '--pj-name-end': String(NAME_END),
}

const root = ref<HTMLElement | null>(null)
const stageEl = ref<HTMLElement | null>(null)
/** The meta block reveals once, in reading order, when the stage arrives. Only
 *  transform + opacity, no masks — so a title can never be clipped mid-reveal.
 *  `armed` keeps SSR / no-JS output fully visible: nothing hides before mount. */
const armed = ref(false)
const { inView } = useInViewOnce(stageEl, 0.2)
let mm: gsap.MatchMedia | null = null
let killVelocity: (() => void) | null = null
let activeTrigger: ScrollTrigger | null = null

function richExpand(stage: HTMLElement): void {
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${window.innerHeight * PIN_LENGTH.expand}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })
  tl.fromTo('.pjc__box', { scale: 0.5, x: () => window.innerWidth * 0.2 }, { scale: 1, x: 0, duration: 0.85, ease: 'power1.inOut' }, 0)
    // steps aside within its own gutter (≥76px on desktop): sliding further
    // carried the title's glyphs past the viewport edge mid-fade
    .to('.pjc__meta', { x: -40, opacity: 0, duration: 0.45 }, 0.05)
    .fromTo('.pjc__caption', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25 }, 0.72)
}

function richRise(stage: HTMLElement): void {
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${window.innerHeight * PIN_LENGTH.rise}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })
  // The name and the reel share ONE duration and ease, so the name's shrinking
  // bottom edge always stays above the reel's rising top edge — no overlap at
  // any scroll position, forwards or back.
  const REVEAL = { duration: 0.62, ease: 'power2.inOut' }
  // sides AND bottom start CLOSED: the counter-zoom pushes the reel down and out
  // of its box, and any open edge would let a sliver of it show before the
  // reveal. They open (negative) only as the zoom settles, to give back the shadow
  tl.fromTo('.pjc__box', { clipPath: 'inset(100% 0% 0% 0% round 16px)' }, { clipPath: 'inset(-12% -12% -12% -12% round 16px)', ...REVEAL }, 0)
    .fromTo('.pjc__box .pjm', { scale: 1.16, yPercent: 8 }, { scale: 1, yPercent: 0, ...REVEAL }, 0)
    .fromTo('.pjc__backname', { scale: 1, opacity: 1 }, { scale: NAME_END, opacity: 0.22, ...REVEAL }, 0)
    .fromTo('.pjc__meta', { x: 48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0.4)
}

function flow(): void {
  // no pin: the reel answers its own passage through the viewport
  if (props.chapter.reveal === 'expand') {
    gsap.fromTo('.pjc__box', { scale: 0.84, opacity: 0.4 }, {
      scale: 1, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.pjc__box', start: 'top 98%', end: 'top 40%', scrub: true },
    })
  } else {
    gsap.fromTo('.pjc__box', { clipPath: 'inset(40% 0% 0% 0% round 14px)' }, {
      clipPath: 'inset(-12% -12% -12% -12% round 14px)', ease: 'none',
      scrollTrigger: { trigger: '.pjc__box', start: 'top 98%', end: 'top 45%', scrub: true },
    })
    gsap.fromTo('.pjc__box .pjm', { scale: 1.12 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.pjc__box', start: 'top 98%', end: 'top 45%', scrub: true },
    })
  }
}

onMounted(() => {
  armed.value = true
  const el = root.value
  if (!el) return
  const stage = el.querySelector<HTMLElement>('.pjc__stage')!

  mm = gsap.matchMedia(el)
  mm.add(MQ.rich, () => {
    if (props.chapter.reveal === 'expand') richExpand(stage)
    else richRise(stage)
  })
  mm.add(MQ.flow, flow)

  // velocity drift on its own layer, between the scrubbed box and the tilt
  if (!window.matchMedia(MQ.still).matches) {
    const drift = el.querySelector<HTMLElement>('.pjc__drift')
    if (drift) {
      const toY = gsap.quickTo(drift, 'y', { duration: 0.7, ease: 'power3.out' })
      killVelocity = trackVelocity(v => toY(v * DRIFT))
    }
  }

  // tell the page which chapter is on stage (atmosphere tone + rail)
  activeTrigger = ScrollTrigger.create({
    trigger: el,
    start: 'top 55%',
    end: 'bottom 45%',
    onToggle: self => { if (self.isActive) emit('active', props.chapter.n) },
  })
})

onBeforeUnmount(() => {
  mm?.revert()
  killVelocity?.()
  activeTrigger?.kill()
})
</script>

<template>
  <section
    :id="chapter.anchor" ref="root"
    class="pjc" :class="[`pjc--${chapter.reveal}`, { 'is-armed': armed, 'is-in': inView }]"
    :style="chapter.reveal === 'rise' ? riseVars : undefined"
    :aria-labelledby="`${chapter.anchor}-h`"
  >
    <div ref="stageEl" class="pjc__stage">
      <p v-if="chapter.reveal === 'rise'" class="pjc__backname" aria-hidden="true">{{ chapter.project.client }}</p>

      <header class="pjc__meta">
        <p class="pjc__kicker">
          <span class="pjc__n">{{ pad2(chapter.n) }}</span>
          <span class="pjc__of"> / {{ pad2(total) }}</span>
          <span class="pjc__rule" aria-hidden="true" />
          <span class="pjc__kind">{{ chapter.project.category }}</span>
        </p>
        <!-- data-no-scramble: the site-wide glyph scramble read as broken type
             on a title this size; the meta block has its own reveal instead -->
        <h2 :id="`${chapter.anchor}-h`" class="pjc__client" data-no-scramble>{{ chapter.project.client }}</h2>
        <span class="pjc__divider" aria-hidden="true" />
        <p class="pjc__tagline">{{ chapter.project.tagline }}</p>
        <p class="pjc__summary">{{ chapter.summary }}</p>
      </header>

      <div class="pjc__box">
        <div class="pjc__drift">
          <ProjectMedia :video="chapter.project.video" />
        </div>
      </div>

      <p v-if="chapter.reveal === 'expand'" class="pjc__caption" aria-hidden="true">
        <span>{{ pad2(chapter.n) }}</span>
        <span>{{ chapter.project.client }}</span>
        <span>{{ chapter.project.category }}</span>
      </p>
    </div>

    <ProjectNarrative :chapter="chapter" />
  </section>
</template>
