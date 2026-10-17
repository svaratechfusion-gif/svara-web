<script setup lang="ts">
/**
 * The chapter's detail moment — what SVARA delivered, in the fewest true words.
 *
 * The scope lines are the motion here: they start displaced, alternately left
 * and right and nearly transparent, and settle into a single left edge as the
 * section passes — read one after another rather than appearing as a block.
 * Under reduced motion they are simply set. The spec list beneath restates the
 * facts plainly, so nothing depends on the animation to be read.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '~~/lib/gsap'
import type { ProjectChapter } from '~~/lib/content/projects-page'

const props = defineProps<{ chapter: ProjectChapter }>()

const root = ref<HTMLElement | null>(null)
let mm: gsap.MatchMedia | null = null

const spec = [
  { k: 'Client', v: props.chapter.project.client },
  { k: 'Discipline', v: props.chapter.project.category },
  { k: 'Scope', v: props.chapter.scope.join(' · ') },
  { k: 'Studio', v: 'SVARA TechFusion' },
]

onMounted(() => {
  if (!root.value) return
  mm = gsap.matchMedia(root.value)
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo('.pjn__line', {
      // less travel on narrow screens, where 14% of a line is most of a word
      xPercent: i => (i % 2 === 0 ? -1 : 1) * (window.innerWidth < 1024 ? 6 : 14),
      opacity: 0.08,
    }, {
      xPercent: 0,
      opacity: 1,
      ease: 'none',
      stagger: 0.18,
      scrollTrigger: { trigger: '.pjn__scope', start: 'top 88%', end: 'bottom 52%', scrub: true },
    })
    gsap.fromTo('.pjn__rest', { y: 28, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.pjn__rest', start: 'top 92%', end: 'top 62%', scrub: true },
    })
  })
})

onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <div ref="root" class="pjn">
    <p class="pjn__label">
      <span class="pjn__label-n">{{ String(chapter.n).padStart(2, '0') }}</span>
      <span>{{ chapter.project.category }}</span>
    </p>
    <p class="pjn__scope">
      <span v-for="s in chapter.scope" :key="s" class="pjn__line">{{ `${s} ` }}</span>
    </p>
    <!-- the description now leads the chapter itself; the detail moment keeps
         only the scope and the plain facts, so nothing is said twice -->
    <div class="pjn__rest">
      <dl class="pjn__spec">
        <div v-for="row in spec" :key="row.k" class="pjn__row">
          <dt>{{ row.k }}</dt>
          <dd>{{ row.v }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>
