<script setup lang="ts">
/**
 * THE CLOSE — the journey ends on a question, not a "Contact us".
 *
 * The page's lattice returns here as a still horizon line of points, and the
 * question rises through masks as the section arrives: the same vocabulary the
 * hero opened with, closed. Then the division's own outcome line, and two real
 * next steps.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '~~/lib/gsap'
import { projectsCta } from '~~/lib/content/projects-page'

const root = ref<HTMLElement | null>(null)
let mm: gsap.MatchMedia | null = null

onMounted(() => {
  if (!root.value) return
  mm = gsap.matchMedia(root.value)
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo('.pjk__line-in', { yPercent: 105 }, {
      yPercent: 0, ease: 'none', stagger: 0.25,
      scrollTrigger: { trigger: '.pjk__title', start: 'top 92%', end: 'top 55%', scrub: true },
    })
    gsap.fromTo('.pjk__horizon', { scaleX: 0.2, opacity: 0 }, {
      scaleX: 1, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top 85%', end: 'top 35%', scrub: true },
    })
    gsap.fromTo('.pjk__after', { y: 24, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.pjk__after', start: 'top 95%', end: 'top 70%', scrub: true },
    })
  })
})

onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <section ref="root" class="pjk" aria-labelledby="pjk-h">
    <span class="pjk__horizon" aria-hidden="true" />
    <!-- data-no-scramble: the lines rise through masks instead -->
    <h2 id="pjk-h" class="pjk__title" data-no-scramble>
      <span v-for="line in projectsCta.title" :key="line" class="pjk__line">
        <span class="pjk__line-in">{{ `${line} ` }}</span>
      </span>
    </h2>
    <div class="pjk__after">
      <p class="pjk__sub">{{ projectsCta.line }}</p>
      <div class="pjk__actions">
        <NuxtLink class="pjk__btn pjk__btn--primary" :to="projectsCta.primary.to">
          <span>{{ projectsCta.primary.label }}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
        </NuxtLink>
        <NuxtLink class="pjk__btn" :to="projectsCta.secondary.to">{{ projectsCta.secondary.label }}</NuxtLink>
      </div>
    </div>
  </section>
</template>
