<script setup lang="ts">
/**
 * THE INDEX — the table of contents, set as the page's first interaction.
 *
 * Desktop (fine pointer): rows are large type; hovering or focusing one dims the
 * rest, slides it forward, and brings up a still of that project in a preview
 * that trails the cursor with a little velocity lean. The page atmosphere also
 * tints toward the project's tone — the first thread connecting the index to the
 * chapter it opens. Stills are the small `-thumb` frames, fetched on first intent.
 *
 * Touch: no hover to discover, so every row simply shows its still inline.
 * Every row is a real link to its chapter anchor; scrolling goes through Lenis
 * when it is running, so the jump glides like the rest of the page.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '~~/lib/gsap'
import { projectChapters, projectsIndexCopy, pad2, type ChapterTone } from '~~/lib/content/projects-page'

const emit = defineEmits<{ tone: [tone: ChapterTone | null] }>()

const root = ref<HTMLElement | null>(null)
const preview = ref<HTMLElement | null>(null)
const active = ref<number | null>(null)
/** Which stills have been requested — none until the first hover or focus. */
const seen = ref<boolean[]>(projectChapters.map(() => false))
const canHover = ref(false)

let toX: ((v: number) => void) | null = null
let toY: ((v: number) => void) | null = null
let toR: ((v: number) => void) | null = null
let lastX = 0

function activate(i: number | null): void {
  active.value = i
  if (i !== null && !seen.value[i]) seen.value = seen.value.map((s, k) => s || k === i)
  emit('tone', i === null ? null : projectChapters[i]!.tone)
}

/** Entering from nothing: place the preview AT the cursor before it fades in,
 *  rather than letting it glide in from wherever it last was (or 0,0). */
function enter(e: PointerEvent, i: number): void {
  if (active.value === null && preview.value && root.value) {
    const r = root.value.getBoundingClientRect()
    gsap.set(preview.value, { x: e.clientX - r.left, y: e.clientY - r.top, rotation: 0 })
    lastX = e.clientX
  }
  activate(i)
}

function onMove(e: PointerEvent): void {
  if (!toX || !root.value) return
  const r = root.value.getBoundingClientRect()
  toX(e.clientX - r.left)
  toY!(e.clientY - r.top)
  // lean into the direction of travel, a few degrees at most
  toR!(Math.max(-6, Math.min(6, (e.clientX - lastX) * 0.35)))
  lastX = e.clientX
}

function go(e: MouseEvent, anchor: string): void {
  const target = document.getElementById(anchor)
  const lenis = useNuxtApp().$lenis as { scrollTo?: (t: HTMLElement, o?: object) => void } | undefined
  if (!target || !lenis?.scrollTo) return
  e.preventDefault()
  lenis.scrollTo(target, { duration: 1.6 })
  history.replaceState(null, '', `#${anchor}`)
}

onMounted(() => {
  canHover.value = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!canHover.value || !preview.value) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const o = { duration: reduced ? 0 : 0.65, ease: 'power3.out' }
  toX = gsap.quickTo(preview.value, 'x', o)
  toY = gsap.quickTo(preview.value, 'y', o)
  toR = gsap.quickTo(preview.value, 'rotation', { duration: reduced ? 0 : 0.9, ease: 'power3.out' })
  root.value?.addEventListener('pointermove', onMove)
})

onBeforeUnmount(() => root.value?.removeEventListener('pointermove', onMove))
</script>

<template>
  <section id="index" ref="root" class="pji" :class="{ 'has-active': active !== null, 'can-hover': canHover }" aria-labelledby="pji-h">
    <div class="pji__head">
      <h2 id="pji-h" class="pji__label">{{ projectsIndexCopy.label }}</h2>
      <p class="pji__hint">{{ pad2(projectChapters.length) }} — {{ projectsIndexCopy.hint }}</p>
    </div>

    <ol class="pji__list" @pointerleave="activate(null)">
      <li v-for="(c, i) in projectChapters" :key="c.anchor" class="pji__item">
        <a
          class="pji__row" :class="{ 'is-active': active === i }"
          :href="`#${c.anchor}`"
          :aria-label="`${pad2(c.n)} — ${c.project.client}, ${c.project.category}`"
          @pointerenter="enter($event, i)" @focus="activate(i)" @blur="activate(null)"
          @click="go($event, c.anchor)"
        >
          <span class="pji__n">{{ pad2(c.n) }}</span>
          <span class="pji__name">{{ c.project.client }}</span>
          <span class="pji__kind">{{ c.project.category }}</span>
          <!-- touch only: hidden by a hover media query (not v-if), and a
               display:none lazy image is never fetched -->
          <img
            class="pji__thumb" :src="c.thumb" alt=""
            loading="lazy" decoding="async" width="640" height="416"
          >
          <span class="pji__go" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
          </span>
        </a>
      </li>
    </ol>

    <div v-if="canHover" ref="preview" class="pji__preview" :class="{ 'is-on': active !== null }" aria-hidden="true">
      <template v-for="(c, i) in projectChapters" :key="c.anchor">
        <img
          v-if="seen[i]" class="pji__still" :class="{ 'is-active': active === i }"
          :src="c.thumb" alt="" decoding="async" width="640" height="416"
        >
      </template>
    </div>
  </section>
</template>
