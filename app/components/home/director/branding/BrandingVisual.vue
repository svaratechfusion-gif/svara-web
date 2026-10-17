<script setup lang="ts">
/**
 * One page of a brand document, hung on the homepage wall.
 *
 * The frame is the page's exact 16:9, so the image is never cropped or
 * stretched (contain inside an identical ratio) and nothing shifts when it
 * arrives — until then the frame holds a quiet tone of the dark page. The
 * <img> itself is only rendered once the frame is within a screen and a half
 * of the viewport (an IntersectionObserver, not native lazy-loading, which
 * this page's fixed-stage composition has defeated before), then picks one of
 * three widths by `sizes`.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { slideSrc, slideSrcset, type BrandingVisual } from '~~/lib/content/branding-work'

const props = defineProps<{
  slug: string
  visual: BrandingVisual
  /** `sizes` for the srcset — how wide this frame is drawn. */
  sizes: string
  /** Caption index, e.g. "02". Omitted: no caption. */
  index?: string
}>()

/** How far ahead of the viewport an image starts loading. */
const ARM_MARGIN = '150% 0px'

const root = ref<HTMLElement | null>(null)
const armed = ref(false)
const loaded = ref(false)
let io: IntersectionObserver | null = null

onMounted(() => {
  if (!root.value || !('IntersectionObserver' in window)) { armed.value = true; return }
  io = new IntersectionObserver(([e]) => {
    if (!e?.isIntersecting) return
    armed.value = true
    io?.disconnect()
  }, { rootMargin: ARM_MARGIN })
  io.observe(root.value)
})
onBeforeUnmount(() => io?.disconnect())

// the homepage never needs the 3200px master
const srcset = slideSrcset(props.slug, props.visual.slide).split(', ').filter(s => !s.endsWith(' 3200w')).join(', ')
</script>

<template>
  <figure ref="root" class="dxbr__visual">
    <div class="dxbr__art">
      <img
        v-if="armed"
        class="dxbr__img" :class="{ 'is-loaded': loaded }"
        :srcset="srcset" :sizes="sizes"
        :src="slideSrc(slug, visual.slide, 1600)"
        :alt="visual.alt"
        width="3200" height="1800" decoding="async" draggable="false"
        @load="loaded = true"
      >
    </div>
    <figcaption v-if="index" class="dxbr__caption">
      <span class="dxbr__caption-n">{{ index }}</span>
      <span class="dxbr__caption-rule" aria-hidden="true" />
      <span>{{ visual.label }}</span>
    </figcaption>
  </figure>
</template>
