<script setup lang="ts">
/**
 * The archive's door, still in the studio's own voice and navy: a breath
 * ("Where technology becomes identity."), then BRANDING, the promise, and the
 * contents. Each brand is listed in ITS OWN typeface — the first hint that every
 * case study beyond this point is a different world — and each entry jumps
 * straight to that world.
 */
import { ref } from 'vue'
import { useInViewOnce } from '~/composables/useInViewOnce'
import { brandingSection, type BrandingProject } from '~~/lib/content/branding-projects'

defineProps<{ projects: readonly BrandingProject[] }>()

const root = ref<HTMLElement | null>(null)
const { inView } = useInViewOnce(root, 0.3)
const pad = (n: number): string => String(n).padStart(2, '0')

function go(e: MouseEvent, slug: string): void {
  const el = document.getElementById(`branding-${slug}`)
  const lenis = useNuxtApp().$lenis as { scrollTo?: (t: HTMLElement, o?: object) => void } | undefined
  if (!el || !lenis?.scrollTo) return // plain anchor navigation still works
  e.preventDefault()
  lenis.scrollTo(el, { duration: 1.6 })
}
</script>

<template>
  <div class="pjbr-door">
    <div class="pjbr-threshold">
      <p class="pjbr-threshold__label">{{ brandingSection.label }}</p>
      <p class="pjbr-threshold__line">{{ brandingSection.threshold }}</p>
    </div>

    <header ref="root" class="pjbr-index" :class="{ 'is-in': inView }">
      <p class="pjbr-index__label">{{ brandingSection.disciplines.join(' / ') }}</p>
      <h2 id="pjbr-title" class="pjbr-index__title" data-no-scramble>{{ brandingSection.label }}</h2>
      <p class="pjbr-index__headline">{{ brandingSection.headline }}</p>
      <p class="pjbr-index__support">{{ brandingSection.supporting }}</p>

      <ol class="pjbr-index__list" aria-label="Branding case studies">
        <li v-for="(p, i) in projects" :key="p.slug">
          <a
            class="pjbr-index__entry" :href="`#branding-${p.slug}`"
            :style="{ '--w-display': p.world.display.family, '--w-display-weight': p.world.display.weight, '--w-display-tracking': p.world.display.tracking, '--w-display-transform': p.world.display.transform, '--w-accent': p.world.accent }"
            @click="go($event, p.slug)"
          >
            <span class="pjbr-index__n">{{ pad(i + 1) }}</span>
            <span class="pjbr-index__client pjbr-display">{{ p.client }}</span>
            <span class="pjbr-index__meta">{{ p.category }} · {{ p.year }}</span>
          </a>
        </li>
      </ol>
    </header>
  </div>
</template>
