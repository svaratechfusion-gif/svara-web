<script setup lang="ts">
/**
 * The doorway into ONE brand world. By the time it is read, the atmosphere has
 * already become this brand's ground, and everything here speaks in the brand's
 * own type (its display face via --w-display) and colour (--w-ink, --w-accent):
 * the case-study number, the client set large, the document's own opening
 * statement, and its foundation line between two accent hairlines.
 */
import { ref } from 'vue'
import { useInViewOnce } from '~/composables/useInViewOnce'
import type { BrandingProject } from '~~/lib/content/branding-projects'

const props = defineProps<{ project: BrandingProject, index: number, total: number }>()
const root = ref<HTMLElement | null>(null)
const { inView } = useInViewOnce(root, 0.35)
const pad = (n: number): string => String(n).padStart(2, '0')
const meta = `Branding · ${pad(props.index)} / ${pad(props.total)}`
</script>

<template>
  <header ref="root" class="pjbr-intro" :class="{ 'is-in': inView }">
    <p class="pjbr-intro__meta">{{ meta }}</p>
    <p class="pjbr-intro__n pjbr-display" aria-hidden="true">{{ pad(index) }}</p>
    <h3 :id="`pjbr-client-${project.slug}`" class="pjbr-intro__client pjbr-display" data-no-scramble>{{ project.client }}</h3>
    <p class="pjbr-intro__category">{{ project.category }} · {{ project.year }}</p>
    <p class="pjbr-intro__statement pjbr-display">{{ project.statement }}</p>
    <p class="pjbr-intro__motto">{{ project.motto }}</p>
    <p class="pjbr-intro__label">{{ project.disciplines.join(' / ') }}</p>
  </header>
</template>
