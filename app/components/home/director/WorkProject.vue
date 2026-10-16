<script setup lang="ts">
/**
 * One case study, set as a spread: the editorial index and discipline, the
 * client as the dominant line, two short lines of copy, and the recording.
 * Alternate projects mirror the composition (`flip`), so the run reads as
 * chapters of one story rather than a stack of identical cards.
 *
 * ONE trigger for the whole spread. Every part reveals off the same moment in a
 * fixed order — index → client → copy → recording — instead of each element
 * waking up on its own as it happens to cross the viewport.
 */
import { ref } from 'vue'
import type { WorkProject } from '~~/lib/content/selected-work'
import { useInViewOnce } from '~/composables/useInViewOnce'
import RevealBox from '~/components/home/director/RevealBox.vue'
import WorkVideo from '~/components/home/director/WorkVideo.vue'

defineProps<{ project: WorkProject, index: number, total: number, flip?: boolean }>()

/** Stagger, in ms, between the steps of the sequence. */
const STEP = 140
/** Share of the spread that must be visible before it plays. */
const TRIGGER = 0.15

const root = ref<HTMLElement | null>(null)
const { inView } = useInViewOnce(root, TRIGGER)

const pad = (n: number): string => String(n).padStart(2, '0')
</script>

<template>
  <article
    ref="root"
    class="dxwk__project" :class="{ 'is-flip': flip }"
    :aria-labelledby="`dxwk-${project.slug}`"
  >
    <header class="dxwk__meta">
      <RevealBox variant="blur" :active="inView" class="dxwk__kicker">
        <span class="dxwk__index">
          <span class="dxwk__index-n">{{ pad(index) }}</span>
          <span class="dxwk__index-of"> / {{ pad(total) }}</span>
        </span>
        <span class="dxwk__rule" aria-hidden="true" />
        <span class="dxwk__category">{{ project.category }}</span>
      </RevealBox>
      <RevealBox variant="blur" :active="inView" :delay="STEP">
        <h3 :id="`dxwk-${project.slug}`" class="dxwk__client">{{ project.client }}</h3>
      </RevealBox>
      <RevealBox variant="blur" :active="inView" :delay="STEP * 2" class="dxwk__copy">
        <p class="dxwk__tagline">{{ project.tagline }}</p>
        <p class="dxwk__desc">{{ project.description }}</p>
      </RevealBox>
    </header>

    <RevealBox variant="panel" :active="inView" :delay="STEP * 3" class="dxwk__stage">
      <WorkVideo :video="project.video" />
    </RevealBox>
  </article>
</template>
