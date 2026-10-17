<script setup lang="ts">
/**
 * A portfolio recording, presented — not a video embed.
 *
 * LOADING. Nothing but the box is in the page until the player is within
 * ARM_MARGIN of the viewport: no <source>, no poster (an <img> rendered on
 * arming, not the `poster` attribute, which browsers fetch eagerly). The box
 * is sized from the source aspect ratio, so arriving media never shifts layout.
 *
 * PREVIEW. Muted and looping — the only autoplay browsers allow — and only
 * when the arbiter in lib/work-playback.ts picks it (one recording at a time). Never under reduced motion or Save-Data:
 * those visitors get the poster and an explicit play control.
 *
 * ENGAGED. Clicking the recording restarts it from the top with sound and
 * hands over to the browser's native controls.
 */
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import type { WorkVideoSource } from '~~/lib/content/selected-work'
import { PLAY_THRESHOLD, arbitrate, registerPlayer, unregisterPlayer, type PlaybackPlayer } from '~~/lib/work-playback'

const props = defineProps<{ video: WorkVideoSource }>()

/** Start fetching media this far before the player scrolls into view. */
const ARM_MARGIN = '600px 0px'
const RATIO_STEPS = [0, 0.15, PLAY_THRESHOLD, 0.6, 0.85, 1]

const root = ref<HTMLElement | null>(null)
const el = ref<HTMLVideoElement | null>(null)
const armed = ref(false)
/** First frame has painted — from here the video, not the poster, is on top. */
const started = ref(false)
const engaged = ref(false)
const failed = ref(false)
/** False under reduced motion / Save-Data, or once the browser refuses autoplay. */
const canPreview = ref(true)

let armObserver: IntersectionObserver | null = null
let viewObserver: IntersectionObserver | null = null

async function arm(): Promise<void> {
  if (armed.value) return
  armed.value = true
  await nextTick()
  el.value?.load()
}

async function preview(): Promise<void> {
  const v = el.value
  if (!v || !armed.value || engaged.value || !canPreview.value || !v.paused) return
  v.muted = true
  try {
    await v.play()
  } catch {
    // Low-power mode, a data-saver, or an autoplay policy said no. The poster
    // stays up and the play control becomes the way in.
    canPreview.value = false
  }
}

const player: PlaybackPlayer = {
  ratio: 0,
  isEngaged: () => engaged.value,
  isPlaying: () => !!el.value && !el.value.paused,
  preview: () => { void preview() },
  pause: () => { el.value?.pause() },
}

async function engage(): Promise<void> {
  await arm()
  const v = el.value
  if (!v) return
  engaged.value = true
  v.loop = false
  v.muted = false
  v.currentTime = 0
  try {
    await v.play()
  } catch {
    // Unmuted play still refused: leave the native controls to the visitor.
  }
  v.focus({ preventScroll: true })
}

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  if (reduced || saveData) canPreview.value = false
  if (!root.value) return
  registerPlayer(player)

  armObserver = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    armObserver?.disconnect()
    void arm().then(arbitrate)
  }, { rootMargin: ARM_MARGIN })
  armObserver.observe(root.value)

  viewObserver = new IntersectionObserver(([entry]) => {
    player.ratio = entry?.isIntersecting ? entry.intersectionRatio : 0
    arbitrate()
  }, { threshold: RATIO_STEPS })
  viewObserver.observe(root.value)
})

// For wrappers that decorate the player (the /projects progress line) — read
// only; playback decisions stay with the arbiter.
defineExpose({ video: el, engaged })

onBeforeUnmount(() => {
  armObserver?.disconnect()
  viewObserver?.disconnect()
  el.value?.pause()
  unregisterPlayer(player)
})
</script>

<template>
  <div
    ref="root"
    class="dxwk__screen"
    :class="{ 'is-started': started, 'is-engaged': engaged, 'is-failed': failed }"
    :style="{ aspectRatio: String(video.aspect) }"
  >
    <!-- Rendered only once armed. Native `loading="lazy"` was not enough here —
         both posters were still requested on first paint of a 24,000px page — so
         the same 600px trigger that attaches the video attaches its poster. -->
    <img
      v-if="armed"
      class="dxwk__poster" alt="" decoding="async" :src="video.poster"
    >
    <video
      ref="el"
      class="dxwk__video"
      :aria-label="video.title"
      :controls="engaged"
      :loop="!engaged"
      muted playsinline preload="none"
      tabindex="-1"
      @playing="started = true"
      @play="engaged && arbitrate()"
      @error="failed = true"
    >
      <template v-if="armed">
        <source :src="video.srcMobile" type="video/mp4" media="(max-width: 767px)">
        <source :src="video.src" type="video/mp4">
      </template>
    </video>

    <!-- The whole recording is the control until the visitor takes over; then it
         steps aside so the native controls receive every click. -->
    <button
      v-if="!engaged && !failed"
      type="button"
      class="dxwk__play"
      :class="{ 'is-primary': !canPreview }"
      :aria-label="`Play ${props.video.title}, with sound`"
      @click="engage"
    >
      <span class="dxwk__play-mark" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="12" height="12"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
        <span class="dxwk__play-text">{{ canPreview ? 'Watch with sound' : 'Play' }}</span>
      </span>
    </button>
    <p v-if="failed" class="dxwk__fail">This recording could not be loaded.</p>
  </div>
</template>
