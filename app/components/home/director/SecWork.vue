<script setup lang="ts">
/**
 * 08 · PROJECTS — proof of execution, between the vision and the close.
 * The page has said what SVARA builds; here it shows two things it has shipped,
 * both web development. The recordings are the imagery — no mockups, no
 * metrics. Branding work has its own section straight after (SecBranding).
 * Content and media live in lib/content/selected-work.ts.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { workSection, workProjects } from '~~/lib/content/selected-work'
import ScrambleHeading from '~/components/home/director/ScrambleHeading.vue'
import RevealBox from '~/components/home/director/RevealBox.vue'
import WorkProject from '~/components/home/director/WorkProject.vue'

// NO SHIFT FROM THE HEADING. The shared scramble types the heading out, so its
// box grows line by line and would push both spreads down as it plays. The
// server-rendered text already occupies its final height (hidden, not removed),
// so that height is locked before the typing starts — measured once the web
// font is in, and again on resize, so the lock always matches the real layout.
const headRef = ref<HTMLElement | null>(null)
function lockHead(): void {
  const el = headRef.value
  if (!el) return
  el.style.minHeight = ''
  el.style.minHeight = `${el.offsetHeight}px`
}
onMounted(() => {
  lockHead()
  void document.fonts?.ready.then(lockHead)
  window.addEventListener('resize', lockHead, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('resize', lockHead))
</script>

<template>
  <section id="work" class="dx-section dx-section--ruled dxwk" aria-labelledby="dxwk-h">
    <div class="dx-head">
      <div ref="headRef" class="dx-head__left">
        <ScrambleHeading id="dxwk-h" :faded="workSection.heading.faded" :bold="workSection.heading.bold" />
      </div>
      <RevealBox variant="blur" class="dx-head__right">
        <p class="dx-body-sm">{{ workSection.intro }}</p>
      </RevealBox>
    </div>

    <WorkProject
      v-for="(project, i) in workProjects" :key="project.slug"
      :project="project" :index="i + 1" :total="workProjects.length" :flip="i % 2 === 1"
    />
  </section>
</template>
