<script setup lang="ts">
/**
 * Read any page of the document at full size. A native <dialog> (modal focus
 * trap, Escape, inert page behind it — for free), the page contained edge to
 * edge, arrow keys / swipe / two quiet controls to move, and pinch-zoom left to
 * the browser. On a phone in landscape the page fills the screen.
 */
import { ref, watch, onBeforeUnmount } from 'vue'
import { slideSrc, slideSrcset, type BrandingProject } from '~~/lib/content/branding-projects'

const props = defineProps<{ project: BrandingProject }>()
const index = defineModel<number | null>('index', { required: true })

const dialog = ref<HTMLDialogElement | null>(null)
const pad = (n: number): string => String(n).padStart(2, '0')
const n = props.project.slides.length

watch(index, (i) => {
  const d = dialog.value
  if (!d) return
  if (i !== null && !d.open) d.showModal()
  else if (i === null && d.open) d.close()
})

function move(dir: number): void {
  if (index.value === null) return
  index.value = Math.max(0, Math.min(n - 1, index.value + dir))
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'ArrowRight') { e.preventDefault(); move(1) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1) }
}
let sx = 0
function onDown(e: PointerEvent): void { sx = e.clientX }
function onUp(e: PointerEvent): void {
  const dx = e.clientX - sx
  if (Math.abs(dx) > 50 && e.pointerType !== 'mouse') move(dx < 0 ? 1 : -1)
}

onBeforeUnmount(() => { if (dialog.value?.open) dialog.value.close() })
</script>

<template>
  <dialog
    ref="dialog" class="pjbr-viewer"
    :aria-label="`${project.client} brand identity — slide viewer`"
    @close="index = null" @keydown="onKey"
  >
    <template v-if="index !== null">
      <p class="pjbr-viewer__meta">
        <span>{{ pad(index + 1) }} / {{ pad(n) }}</span>
        <span>{{ project.chapters[project.slides[index]!.chapter]!.name }}</span>
      </p>
      <div class="pjbr-viewer__frame" @pointerdown="onDown" @pointerup="onUp">
        <img
          :key="index"
          class="pjbr-viewer__img"
          :srcset="slideSrcset(project.slug, project.slides[index]!.n)"
          sizes="100vw"
          :src="slideSrc(project.slug, project.slides[index]!.n, 2400)"
          :alt="project.slides[index]!.title"
          width="3200" height="1800" decoding="async"
        >
      </div>
      <div class="pjbr-viewer__controls">
        <button type="button" class="pjbr-viewer__ctl" :disabled="index === 0" aria-label="Previous slide" @click="move(-1)">←</button>
        <button type="button" class="pjbr-viewer__ctl" :disabled="index === n - 1" aria-label="Next slide" @click="move(1)">→</button>
        <button type="button" class="pjbr-viewer__ctl pjbr-viewer__close" aria-label="Close viewer" @click="index = null">Close</button>
      </div>
    </template>
  </dialog>
</template>
