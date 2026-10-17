<script setup lang="ts">
/**
 * A project reel. The player itself is the homepage's WorkVideo — same lazy
 * arming, poster, 1080p/720p sources, muted preview, one-at-a-time arbiter and
 * "Watch with sound" hand-off — so the two pages can never disagree about how a
 * recording behaves. This wrapper adds only what a showcase needs around it:
 *
 *  · RESPONSE — a few pixels of travel and a degree of tilt toward the cursor
 *    (fine pointers only), on its own layer so it never fights the scroll-driven
 *    transform the chapter applies to the box outside it.
 *  · STATE — a hairline progress track and a two-word status under the reel,
 *    outside the picture, visible only while it plays.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '~~/lib/gsap'
import type { WorkVideoSource } from '~~/lib/content/selected-work'
import WorkVideo from '~/components/home/director/WorkVideo.vue'

defineProps<{ video: WorkVideoSource }>()

const MAX_SHIFT = 8
const MAX_TILT = 1.6

const root = ref<HTMLElement | null>(null)
const tilt = ref<HTMLElement | null>(null)
const player = ref<InstanceType<typeof WorkVideo> | null>(null)
const progress = ref(0)
const playing = ref(false)
const withSound = computed(() => !!player.value?.engaged)

let detach: (() => void) | null = null

function bindPlayer(): void {
  const v = player.value?.video
  if (!v) return
  const sync = (): void => {
    progress.value = v.duration ? v.currentTime / v.duration : 0
    playing.value = !v.paused
  }
  const events = ['timeupdate', 'play', 'pause', 'seeked', 'ended'] as const
  events.forEach(e => v.addEventListener(e, sync))
  detach = () => events.forEach(e => v.removeEventListener(e, sync))
}

let moveX: ((v: number) => void) | null = null
let moveY: ((v: number) => void) | null = null
let rotX: ((v: number) => void) | null = null
let rotY: ((v: number) => void) | null = null

function onPointer(e: PointerEvent): void {
  if (!root.value || !moveX) return
  const r = root.value.getBoundingClientRect()
  const nx = (e.clientX - r.left) / r.width - 0.5
  const ny = (e.clientY - r.top) / r.height - 0.5
  moveX(nx * MAX_SHIFT * 2)
  moveY!(ny * MAX_SHIFT * 2)
  rotY!(nx * MAX_TILT * 2)
  rotX!(-ny * MAX_TILT * 2)
}
function onLeave(): void { moveX?.(0); moveY?.(0); rotX?.(0); rotY?.(0) }

onMounted(() => {
  bindPlayer()
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!fine || reduced || !tilt.value) return
  const o = { duration: 0.9, ease: 'power3.out' }
  moveX = gsap.quickTo(tilt.value, 'x', o)
  moveY = gsap.quickTo(tilt.value, 'y', o)
  rotX = gsap.quickTo(tilt.value, 'rotationX', o)
  rotY = gsap.quickTo(tilt.value, 'rotationY', o)
  root.value?.addEventListener('pointermove', onPointer)
  root.value?.addEventListener('pointerleave', onLeave)
})

onBeforeUnmount(() => {
  detach?.()
  root.value?.removeEventListener('pointermove', onPointer)
  root.value?.removeEventListener('pointerleave', onLeave)
})
</script>

<template>
  <div ref="root" class="pjm" :class="{ 'is-playing': playing }">
    <div ref="tilt" class="pjm__tilt">
      <WorkVideo ref="player" :video="video" />
    </div>
    <div class="pjm__state" aria-hidden="true">
      <span class="pjm__dot" :class="{ 'is-sound': withSound }" />
      <span class="pjm__word">{{ withSound ? 'Sound on' : 'Muted preview' }}</span>
      <span class="pjm__track"><span class="pjm__fill" :style="{ transform: `scaleX(${progress})` }" /></span>
    </div>
  </div>
</template>
