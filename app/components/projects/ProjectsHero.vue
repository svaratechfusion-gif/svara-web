<script setup lang="ts">
/**
 * PROJECTS — the hero. Not the homepage's figure: this page's subject is built
 * work, so its visual is an INTERFACE — the WebGL lattice in lib/projects/field.ts
 * — read by a cursor lens and dispersed by scroll.
 *
 * The title is the hero's one large move. Each letter rises into place on load,
 * then, as the page scrolls away, the letters displace — alternately lifted and
 * dropped, tracking opening — so the word comes apart in the same direction the
 * lattice disperses behind it. The letters are spans for motion only: the h1
 * carries the word as one accessible name.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '~~/lib/gsap'
import { projectsHero, projectChapters, pad2 } from '~~/lib/content/projects-page'
import { createProjectsField, type ProjectsField } from '~~/lib/projects/field'
import { MQ, trackVelocity } from '~~/lib/projects/motion'

const letters = projectsHero.title.toUpperCase().split('')
const count = pad2(projectChapters.length)
const kinds = [...new Set(projectChapters.map(c => c.project.category))].join(' · ')

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const entered = ref(false)

let field: ProjectsField | null = null
let io: IntersectionObserver | null = null
let killVelocity: (() => void) | null = null
let mm: gsap.MatchMedia | null = null

// ── THE OBJECT — the torus recording, scrubbed by the hero's own scroll ──
// At rest it faces camera behind the title and breathes; scrolling out of the
// hero fractures it, bursts it and draws the pieces back into a cluster — the
// work being opened for inspection, in the same beat the lattice disperses.
/** Seconds in the recording: the front-facing ring → the reassembled cluster. */
const OBJECT_FROM = 4.0
const OBJECT_TO = 8.8
/** Seconds of slow back-and-forth turn while the hero sits still. */
const OBJECT_IDLE = 0.22
/** The arc completes by this share of the hero's scroll — while it is still on screen. */
const OBJECT_ARC_END = 0.55
const objectTimeAt = (p: number): number => OBJECT_FROM + (OBJECT_TO - OBJECT_FROM) * Math.min(1, p / OBJECT_ARC_END)
let objectVideo: HTMLVideoElement | null = null
let objectUrl: string | null = null
let objectAbort: AbortController | null = null

/**
 * Fetched whole, as a blob, AFTER the page is up: seeking inside a fully
 * buffered blob is instant, where range requests mid-scrub stutter. Phones get
 * the 480p cut (1.2MB), wider screens 720p (3.1MB). Save-Data skips it — the
 * lattice alone is the hero then.
 */
async function loadObject(): Promise<void> {
  if (!field) return
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (conn?.saveData) return
  const src = window.innerWidth < 768 ? '/videos/projects/torus-480.mp4' : '/videos/projects/torus-720.mp4'
  objectAbort = new AbortController()
  try {
    const res = await fetch(src, { signal: objectAbort.signal })
    if (!res.ok) return
    const blob = await res.blob()
    objectUrl = URL.createObjectURL(blob)
  }
  catch {
    return // aborted or offline: the hero stands on the lattice
  }
  const v = document.createElement('video')
  v.muted = true
  v.playsInline = true
  v.preload = 'auto'
  v.setAttribute('aria-hidden', 'true')
  objectVideo = v
  field?.attachObject(v)
  v.src = objectUrl
  v.load()
}

function onPointer(e: PointerEvent): void {
  const r = canvas.value?.getBoundingClientRect()
  if (!r) return
  field?.setPointer(e.clientX - r.left, e.clientY - r.top)
}
function onLeave(): void { field?.setPointer(null) }

onMounted(() => {
  requestAnimationFrame(() => { entered.value = true })
  const reduced = window.matchMedia(MQ.still).matches

  if (canvas.value) {
    try {
      field = createProjectsField(canvas.value, { reduced })
    } catch {
      field = null // no WebGL: the CSS ground underneath is the hero's backdrop
    }
  }
  // the object starts where the hero rests (no ScrollTrigger under reduced motion,
  // so this is also the one still frame those visitors get)
  field?.setObjectTime(objectTimeAt(0), OBJECT_IDLE)
  const idle = (cb: () => void): void => {
    const ric = (window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (ric) ric(cb, { timeout: 1500 })
    else setTimeout(cb, 600)
  }
  // after `load` AND idle: the 1-3MB clip must never compete with the page's
  // own first paint (in production it otherwise started before `load` fired)
  const afterLoad = (cb: () => void): void => {
    if (document.readyState === 'complete') cb()
    else window.addEventListener('load', cb, { once: true })
  }
  afterLoad(() => idle(() => { void loadObject() }))
  if (field && root.value) {
    io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) field?.start(); else field?.stop() })
    io.observe(root.value)
    root.value.addEventListener('pointermove', onPointer)
    root.value.addEventListener('pointerleave', onLeave)
    killVelocity = trackVelocity(v => field?.setVelocity(v))
  }

  // hero scroll progress → the field disperses, the word displaces
  // scoped to the hero, so the selector strings below cannot reach anything else.
  // Displacement rides the letter MASKS: the letters own their CSS entrance.
  mm = gsap.matchMedia(root.value ?? undefined)
  mm.add({ motion: '(prefers-reduced-motion: no-preference)' }, () => {
    ScrollTrigger.create({
      trigger: root.value,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        field?.setScroll(self.progress)
        // the breath fades out as the scrub takes over
        field?.setObjectTime(objectTimeAt(self.progress), OBJECT_IDLE * (1 - Math.min(1, self.progress * 6)))
      },
    })
    gsap.to('.pjh__mask', {
      yPercent: i => (i % 2 === 0 ? -1 : 1) * (18 + (i % 3) * 10),
      opacity: 0.15,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.to('.pjh__word', {
      letterSpacing: '0.04em',
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.to('.pjh__foot', {
      yPercent: -40,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: '60% top', scrub: true },
    })
  })
})

onBeforeUnmount(() => {
  io?.disconnect()
  killVelocity?.()
  mm?.revert()
  root.value?.removeEventListener('pointermove', onPointer)
  root.value?.removeEventListener('pointerleave', onLeave)
  field?.dispose()
  objectAbort?.abort()
  if (objectVideo) { objectVideo.removeAttribute('src'); objectVideo.load() }
  if (objectUrl) URL.revokeObjectURL(objectUrl)
})
</script>

<template>
  <section ref="root" class="pjh" :class="{ 'is-in': entered }" aria-labelledby="pjh-title">
    <canvas ref="canvas" class="pjh__field" aria-hidden="true" />
    <div class="pjh__inner">
      <p class="pjh__eyebrow">
        <span>{{ projectsHero.eyebrow }}</span>
        <span class="pjh__meta">{{ count }} — {{ kinds }}</span>
      </p>
      <!-- data-no-scramble: the letters have their own masked entrance -->
      <h1 id="pjh-title" class="pjh__title" :aria-label="projectsHero.title" data-no-scramble>
        <span class="pjh__word" aria-hidden="true">
          <span v-for="(ch, i) in letters" :key="i" class="pjh__mask">
            <span class="pjh__ch" :style="{ '--i': i }">{{ ch }}</span>
          </span>
        </span>
      </h1>
      <div class="pjh__foot">
        <p class="pjh__statement">{{ projectsHero.statement }}</p>
        <p class="pjh__sub">{{ projectsHero.sub }}</p>
        <a class="pjh__cue" href="#index">
          <span>Enter the index</span>
          <span class="pjh__cue-line" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
</template>
