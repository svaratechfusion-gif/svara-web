<script setup lang="ts">
/**
 * One page of the brand document, presented as an artboard.
 *
 * The box is the page's exact 16:9 and is filled with the page's own average
 * colour until the image arrives — so nothing shifts, and a not-yet-loaded slide
 * reads as paper or forest rather than a grey hole. The image is the unedited
 * page (object-fit: contain inside an identical ratio: never cropped, never
 * stretched) chosen from four widths by `sizes`.
 */
import { ref } from 'vue'
import { slideSrc, slideSrcset, type BrandingSlide } from '~~/lib/content/branding-projects'

const props = defineProps<{
  slug: string
  slide: BrandingSlide
  total: number
  chapterName: string
  /** Render the image now (the track decides which slides are near enough). */
  load: boolean
  /** The slide on stage — the only one in the tab order. */
  current: boolean
}>()
defineEmits<{ open: [] }>()

const loaded = ref(false)
const pad = (n: number): string => String(n).padStart(2, '0')
const label = `View slide ${pad(props.slide.n)} of ${props.total}, ${props.chapterName}: ${props.slide.title} — full screen`
</script>

<template>
  <figure class="pjbr-slide" :class="{ 'is-current': current }" :style="{ '--tone': slide.tone }" :data-i="slide.n - 1">
    <div class="pjbr-slide__art">
      <img
        v-if="load"
        class="pjbr-slide__img" :class="{ 'is-loaded': loaded }"
        :srcset="slideSrcset(slug, slide.n)"
        sizes="(min-width: 1024px) 74vw, 92vw"
        :src="slideSrc(slug, slide.n, 1600)"
        :alt="slide.title"
        width="3200" height="1800"
        decoding="async"
        draggable="false"
        @load="loaded = true"
      >
      <button
        type="button" class="pjbr-slide__open"
        :tabindex="current ? 0 : -1" :aria-label="label"
        @click="$emit('open')"
      />
    </div>
  </figure>
</template>
