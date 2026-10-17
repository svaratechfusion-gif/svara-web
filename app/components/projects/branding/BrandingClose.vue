<script setup lang="ts">
/**
 * The document's own last page, spoken once more in the brand's own type —
 * then its world dissolves into the next (or back into the studio's navy).
 * Lines rise into place once.
 */
import { ref } from 'vue'
import { useInViewOnce } from '~/composables/useInViewOnce'
import type { BrandingProject } from '~~/lib/content/branding-projects'

defineProps<{ project: BrandingProject }>()
const root = ref<HTMLElement | null>(null)
const { inView } = useInViewOnce(root, 0.4)
</script>

<template>
  <div ref="root" class="pjbr-close" :class="{ 'is-in': inView }">
    <p class="pjbr-close__line pjbr-display">{{ project.closing.line }}</p>
    <p class="pjbr-close__sub">{{ project.closing.sub }}</p>
    <p class="pjbr-close__credit">{{ project.client }} · {{ project.category }} · SVARA TechFusion</p>
  </div>
</template>
