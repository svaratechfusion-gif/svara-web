<script setup lang="ts">
/**
 * BETWEEN TWO CHAPTERS. The page does not cut from one project to the next — it
 * turns the page: the project number rolls over like an odometer (only the
 * digits that change move), the next client's name rises through a mask, and
 * the atmosphere behind the page has already begun shifting toward the next
 * project's tone (the page listens to `active`).
 *
 * Generic over any pair, so N projects get N-1 transitions from the data alone.
 * Decorative: the next chapter carries the real heading, so this is hidden from
 * assistive tech rather than announcing every project twice.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '~~/lib/gsap'
import { pad2, type ProjectChapter } from '~~/lib/content/projects-page'
import { MQ } from '~~/lib/projects/motion'

const props = defineProps<{ from: ProjectChapter, to: ProjectChapter }>()
const emit = defineEmits<{ active: [n: number] }>()

/** Each digit position: the digit it leaves and the one it arrives at. */
const columns = computed(() => {
  const a = pad2(props.from.n)
  const b = pad2(props.to.n)
  return a.split('').map((d, i) => ({ from: d, to: b[i]!, rolls: d !== b[i] }))
})

const root = ref<HTMLElement | null>(null)
let mm: gsap.MatchMedia | null = null
let handoff: ScrollTrigger | null = null

function timeline(pin: boolean): void {
  const stage = root.value!.querySelector<HTMLElement>('.pjt__stage')!
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: pin
      ? { trigger: stage, start: 'top top', end: () => `+=${window.innerHeight * 0.9}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
      // unpinned: finish while the stage is still centred, never mid-way off it
      : { trigger: stage, start: 'top 85%', end: 'center 55%', scrub: true },
  })
  tl.fromTo('.pjt__label', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2 }, 0)
    .to('.pjt__stack.is-rolling', { yPercent: -50, duration: 0.4, ease: 'power2.inOut' }, 0.15)
    // NOT a mask reveal: a mask hides glyphs at every in-between scroll position,
    // and on an unpinned (phone) scrub the name spent most of its time on screen
    // half-hidden. A rise + fade never clips a letter in any state.
    .fromTo('.pjt__next-in', { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0.45)
    .fromTo('.pjt__kind', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.65)
    .to('.pjt__num', { scale: pin ? 0.86 : 1, opacity: pin ? 0.5 : 1, duration: 0.3 }, 0.7)
}

onMounted(() => {
  if (!root.value) return
  mm = gsap.matchMedia(root.value)
  mm.add(MQ.rich, () => timeline(true))
  mm.add(MQ.flow, () => timeline(false))
  mm.add(MQ.still, () => { gsap.set('.pjt__stack.is-rolling', { yPercent: -50 }) })

  // the atmosphere hands over halfway through the turn
  handoff = ScrollTrigger.create({
    trigger: root.value,
    start: 'center 60%',
    onEnter: () => emit('active', props.to.n),
    onLeaveBack: () => emit('active', props.from.n),
  })
})

onBeforeUnmount(() => { mm?.revert(); handoff?.kill() })
</script>

<template>
  <div ref="root" class="pjt" aria-hidden="true">
    <div class="pjt__stage">
      <p class="pjt__label">Next project</p>
      <p class="pjt__num">
        <span v-for="(c, i) in columns" :key="i" class="pjt__digit">
          <span class="pjt__stack" :class="{ 'is-rolling': c.rolls }">
            <span>{{ c.from }}</span>
            <span>{{ c.to }}</span>
          </span>
        </span>
      </p>
      <p class="pjt__next"><span class="pjt__next-in">{{ to.project.client }}</span></p>
      <p class="pjt__kind">{{ to.project.category }}</p>
    </div>
  </div>
</template>
