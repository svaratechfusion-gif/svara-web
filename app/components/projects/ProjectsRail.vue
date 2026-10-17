<script setup lang="ts">
/**
 * The page's progress rail (≥1024px): a hairline down the left edge that fills
 * with the journey, and one tick per project that lights while its chapter is on
 * stage. It appears once the index has passed and steps away for the close, so
 * it never competes with the hero or the CTA. Ticks are real links — the same
 * anchors the index uses — so the rail doubles as quiet navigation.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '~~/lib/gsap'
import { projectChapters, pad2 } from '~~/lib/content/projects-page'

defineProps<{ active: number }>()

const root = ref<HTMLElement | null>(null)
const shown = ref(false)
const triggers: ScrollTrigger[] = []
let tween: gsap.core.Tween | null = null

onMounted(() => {
  const first = document.getElementById(projectChapters[0]!.anchor)
  // the rail belongs to the web chapters: it steps away where Branding begins
  const close = document.querySelector('#branding') ?? document.querySelector('.pjb')
  if (!root.value || !first || !close) return
  triggers.push(ScrollTrigger.create({
    trigger: first,
    start: 'top 60%',
    endTrigger: close,
    end: 'top 60%',
    onToggle: (self) => { shown.value = self.isActive },
  }))
  tween = gsap.fromTo(root.value.querySelector('.pjr__fill'), { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: first, start: 'top 60%', endTrigger: close, end: 'top 60%', scrub: true },
  })
})

onBeforeUnmount(() => { triggers.forEach(t => t.kill()); tween?.scrollTrigger?.kill(); tween?.kill() })
</script>

<template>
  <nav ref="root" class="pjr" :class="{ 'is-shown': shown }" aria-label="Projects on this page">
    <span class="pjr__line" aria-hidden="true"><span class="pjr__fill" /></span>
    <ol class="pjr__ticks">
      <li v-for="c in projectChapters" :key="c.anchor">
        <a :href="`#${c.anchor}`" :aria-label="`Project ${pad2(c.n)}: ${c.project.client}`" class="pjr__tick" :class="{ 'is-active': active === c.n }" :aria-current="active === c.n ? 'step' : undefined">
          <span class="pjr__n">{{ pad2(c.n) }}</span>
          <span class="pjr__name">{{ c.project.client }}</span>
        </a>
      </li>
    </ol>
  </nav>
</template>
