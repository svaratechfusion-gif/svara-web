<script setup lang="ts">
/**
 * Orientation, not a dashboard: the chapter you are in (top-left, one line of
 * small caps) and a single hairline that fills as you travel the document
 * (bottom), with the page number at each end. Two quiet text controls step
 * between chapters for keyboard and pointer users who would rather not scroll.
 */
import { computed } from 'vue'
import type { BrandingChapter } from '~~/lib/content/branding-projects'

const props = defineProps<{
  /** The brand on stage — the section the chapter belongs to. */
  section: string
  chapter: BrandingChapter
  chapters: number
  slide: number
  slides: number
  /** 0 → 1 across the whole document. */
  progress: number
  visible: boolean
}>()
defineEmits<{ prev: [], next: [] }>()

const pad = (n: number): string => String(n).padStart(2, '0')
const fill = computed(() => `scaleX(${Math.min(1, Math.max(0, props.progress))})`)
</script>

<template>
  <div class="pjbr-prog" :class="{ 'is-visible': visible }">
    <p class="pjbr-prog__chapter">
      <span class="pjbr-prog__section">{{ section }}</span>
      <span class="pjbr-prog__n">{{ pad(chapter.n) }} / {{ pad(chapters) }}</span>
      <span class="pjbr-prog__name">{{ chapter.name }}</span>
    </p>
    <!-- chapter changes are announced once, politely -->
    <span class="pjbr-sr" aria-live="polite">Chapter {{ chapter.n }} of {{ chapters }}: {{ chapter.name }}</span>

    <div class="pjbr-prog__bar">
      <button type="button" class="pjbr-prog__step" :disabled="chapter.n === 1" @click="$emit('prev')">
        <span aria-hidden="true">←</span><span class="pjbr-sr">Previous chapter</span>
      </button>
      <span class="pjbr-prog__count" aria-hidden="true">{{ pad(slide) }}</span>
      <span class="pjbr-prog__line" aria-hidden="true"><span class="pjbr-prog__fill" :style="{ transform: fill }" /></span>
      <span class="pjbr-prog__count" aria-hidden="true">{{ pad(slides) }}</span>
      <button type="button" class="pjbr-prog__step" :disabled="chapter.n === chapters" @click="$emit('next')">
        <span aria-hidden="true">→</span><span class="pjbr-sr">Next chapter</span>
      </button>
    </div>
  </div>
</template>
