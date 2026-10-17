<script setup lang="ts">
/**
 * THE EXHIBITION WALL — the brand document as a horizontal story.
 *
 * RICH (≥1024px, motion allowed). The stage pins; vertical scroll is converted
 * into the wall's horizontal travel through ONE scrubbed tween on a proxy value,
 * so Lenis's smoothing and GSAP's scrub are the only interpolation — nothing
 * here competes with the site's scroll system. Each frame every slide near the
 * centre gets its depth from its distance to the centre:
 *
 *   current     scale 1, full opacity, square to the viewer
 *   ±1          ~7% smaller, ~50% opacity, turned a few degrees toward centre,
 *               dropped a few px — a wall curving gently around you
 *   further     quieter still
 *
 * The first part of the pin is the REVEAL: the wall waits while slide 01 opens
 * out of the brand's own ground through a soft mask, the brand's field drawing
 * itself in behind it (the parent passes `reveal` to the atmosphere), and only
 * then does travel begin.
 *
 * The engine knows nothing about any one brand: it is given a project, and its
 * world (palette, type, field) arrives through CSS variables and the atmosphere.
 *
 * FLOW (<1024px, or reduced motion). The same markup is a native horizontal
 * scroll-snap row: swipe, trackpad, shift-wheel and arrow keys all work with no
 * scroll-jacking, and the chapter indicator follows the scroll position.
 *
 * LOADING. Only the slides around the one on stage carry an <img> at all
 * (current −1 … +2), and the window then grows ahead of the visitor a slide at a
 * time while the wall is on screen — never a whole document at once.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '~~/lib/gsap'
import { MQ } from '~~/lib/projects/motion'
import type { BrandingProject } from '~~/lib/content/branding-projects'
import BrandingSlide from './BrandingSlide.vue'
import BrandingProgress from './BrandingProgress.vue'

const props = defineProps<{ project: BrandingProject }>()
const emit = defineEmits<{ progress: [t: number], reveal: [r: number], open: [i: number], active: [on: boolean] }>()

/** Viewport-heights of scroll the reveal holds before the wall moves. */
const REVEAL_VH = 0.9
/** Scroll px per px of horizontal travel — the wall's "weight". */
const SCROLL_PER_PX = 0.85
/** Slides ahead of the current one that are always loaded. */
const AHEAD = 2
/** While on screen, the load window grows one slide ahead this often. */
const PRELOAD_MS = 900
/** …but never further than this beyond the current slide. */
const PRELOAD_CAP = 6

const n = props.project.slides.length
const stage = ref<HTMLElement | null>(null)
const rail = ref<HTMLElement | null>(null)
const current = ref(0)
const progress = ref(0)
const revealed = ref(false)
const loadUpTo = ref(-1)
const nearby = ref(false)

const chapter = computed(() => props.project.chapters[props.project.slides[current.value]!.chapter]!)
const shouldLoad = (i: number): boolean => nearby.value && i >= current.value - 1 && i <= loadUpTo.value

let mm: gsap.MatchMedia | null = null
let st: ScrollTrigger | null = null
let step = 1
let revealFrac = 0
let preload: ReturnType<typeof setInterval> | null = null
let near: IntersectionObserver | null = null
let flowScroll: (() => void) | null = null

function setCurrent(i: number): void {
  const c = Math.max(0, Math.min(n - 1, i))
  if (c !== current.value) current.value = c
  if (loadUpTo.value < c + AHEAD) loadUpTo.value = Math.min(n - 1, c + AHEAD)
}

function slideEls(): HTMLElement[] {
  return rail.value ? [...rail.value.querySelectorAll<HTMLElement>('.pjbr-slide')] : []
}
function measure(): void {
  const els = slideEls()
  step = els.length > 1 ? els[1]!.offsetLeft - els[0]!.offsetLeft : 1
}

// ── RICH: pinned wall ──
function richRender(p: number, els: HTMLElement[]): void {
  const r = revealFrac > 0 ? Math.min(1, p / revealFrac) : 1
  const t = Math.min(1, Math.max(0, (p - revealFrac) / (1 - revealFrac)))
  const pos = t * (n - 1)
  rail.value!.style.transform = `translate3d(${-pos * step}px, 0, 0)`
  // the wall's other slides only join once slide 01 has opened
  const othersIn = Math.min(1, Math.max(0, (r - 0.55) / 0.45))
  for (let i = 0; i < els.length; i++) {
    const el = els[i]!
    const d = i - pos
    const ad = Math.abs(d)
    if (ad > 3.2 && el.dataset.far === '1') continue
    el.dataset.far = ad > 3.2 ? '1' : '0'
    const sc = 1 - 0.075 * Math.min(ad, 1) - 0.025 * Math.min(Math.max(ad - 1, 0), 1)
    let op = Math.max(0.22, 1 - 0.5 * Math.min(ad, 1) - 0.22 * Math.min(Math.max(ad - 1, 0), 1))
    const rot = Math.max(-1.4, Math.min(1.4, d)) * -3.2
    const y = Math.min(ad, 1.5) * 10
    if (i === 0 && r < 1) {
      // the reveal: slide 01 opens out of the brand's ground
      const e = 1 - (1 - r) ** 3
      el.style.clipPath = `inset(${(1 - e) * 44}% ${(1 - e) * 44}% round 4px)`
      el.style.transform = `scale(${1.05 - 0.05 * e})`
      el.style.opacity = String(Math.min(1, r * 1.6))
      continue
    }
    if (i === 0) el.style.clipPath = ''
    if (i > 0) op *= othersIn
    el.style.transform = `translate3d(0, ${y}px, 0) perspective(1800px) rotateY(${rot}deg) scale(${sc})`
    el.style.opacity = op.toFixed(3)
  }
  setCurrent(Math.round(pos))
  progress.value = t
  revealed.value = r >= 0.98
  emit('progress', t)
  emit('reveal', r)
}

function setupRich(): () => void {
  measure()
  const els = slideEls()
  const travel = (n - 1) * step * SCROLL_PER_PX
  const revealPx = window.innerHeight * REVEAL_VH
  revealFrac = revealPx / (revealPx + travel)
  const proxy = { p: 0 }
  const tween = gsap.to(proxy, {
    p: 1,
    ease: 'none',
    onUpdate: () => richRender(proxy.p, els),
    scrollTrigger: {
      trigger: stage.value,
      start: 'top top',
      end: () => `+=${window.innerHeight * REVEAL_VH + (n - 1) * step * SCROLL_PER_PX}`,
      pin: true,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: () => { measure(); const tr = (n - 1) * step * SCROLL_PER_PX; const rp = window.innerHeight * REVEAL_VH; revealFrac = rp / (rp + tr) },
      onToggle: self => emit('active', self.isActive),
    },
  })
  st = tween.scrollTrigger ?? null
  richRender(0, els)
  // SETTLE: when scrolling stops mid-travel the wall glides to the nearest slide,
  // so a page of the document is never left half on, half off the stage.
  const settle = (): void => {
    if (!st?.isActive) return
    const span = st.end - st.start
    const p = (window.scrollY - st.start) / span
    if (p <= revealFrac) return
    const pos = ((p - revealFrac) / (1 - revealFrac)) * (n - 1)
    const target = Math.round(pos)
    if (Math.abs(pos - target) < 0.02) return
    goToSlide(target, 0.7)
  }
  ScrollTrigger.addEventListener('scrollEnd', settle)
  return () => {
    ScrollTrigger.removeEventListener('scrollEnd', settle)
    tween.scrollTrigger?.kill()
    tween.kill()
    st = null
    rail.value?.style.removeProperty('transform')
    els.forEach((el) => { el.style.removeProperty('transform'); el.style.removeProperty('opacity'); el.style.removeProperty('clip-path'); delete el.dataset.far })
  }
}

// ── FLOW: native swipe row ──
function setupFlow(): () => void {
  measure()
  revealed.value = true
  emit('reveal', 1)
  const r = rail.value!
  flowScroll = () => {
    const pos = r.scrollLeft / step
    setCurrent(Math.round(pos))
    progress.value = n > 1 ? pos / (n - 1) : 0
    emit('progress', progress.value)
  }
  r.addEventListener('scroll', flowScroll, { passive: true })
  const active = ScrollTrigger.create({ trigger: stage.value, start: 'top 70%', end: 'bottom 30%', onToggle: self => emit('active', self.isActive) })
  return () => {
    if (flowScroll) r.removeEventListener('scroll', flowScroll)
    active.kill()
  }
}

// ── navigation (chapter steps, keyboard) ──
function goToSlide(i: number, duration = 1.3): void {
  const idx = Math.max(0, Math.min(n - 1, i))
  if (st) {
    const f = revealFrac + (idx / (n - 1)) * (1 - revealFrac)
    const y = st.start + f * (st.end - st.start) + 2
    const lenis = useNuxtApp().$lenis as { scrollTo?: (t: number, o?: object) => void } | undefined
    if (lenis?.scrollTo) lenis.scrollTo(y, { duration })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
  else rail.value?.scrollTo({ left: idx * step, behavior: window.matchMedia(MQ.still).matches ? 'auto' : 'smooth' })
}
function firstSlideOf(chapterIdx: number): number {
  return props.project.slides.findIndex(s => s.chapter === chapterIdx)
}
function stepChapter(dir: 1 | -1): void {
  const ci = props.project.slides[current.value]!.chapter + dir
  if (ci < 0 || ci >= props.project.chapters.length) return
  goToSlide(firstSlideOf(ci))
}
function onKey(e: KeyboardEvent): void {
  if (!st?.isActive || e.altKey || e.ctrlKey || e.metaKey) return
  const t = e.target as HTMLElement | null
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
  if (e.key === 'ArrowRight') { e.preventDefault(); stepChapter(1) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); stepChapter(-1) }
}

onMounted(() => {
  // start loading only as the wall approaches; then keep a window ahead of the visitor
  near = new IntersectionObserver(([e]) => {
    if (!e?.isIntersecting) { if (preload) { clearInterval(preload); preload = null } return }
    nearby.value = true
    if (loadUpTo.value < AHEAD) loadUpTo.value = AHEAD
    preload ??= setInterval(() => {
      if (loadUpTo.value < Math.min(n - 1, current.value + PRELOAD_CAP)) loadUpTo.value++
    }, PRELOAD_MS)
  }, { rootMargin: '120% 0px' })
  if (stage.value) near.observe(stage.value)

  mm = gsap.matchMedia(stage.value ?? undefined)
  mm.add(MQ.rich, setupRich)
  mm.add('(max-width: 1023.98px), (prefers-reduced-motion: reduce)', setupFlow)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  mm?.revert()
  near?.disconnect()
  if (preload) clearInterval(preload)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div
    ref="stage" class="pjbr-stage"
    role="region" :aria-label="`${project.client} — ${project.category}, ${n} slides`"
    aria-roledescription="presentation"
  >
    <BrandingProgress
      :section="project.client" :chapter="chapter" :chapters="project.chapters.length"
      :slide="current + 1" :slides="n" :progress="progress" :visible="revealed"
      @prev="stepChapter(-1)" @next="stepChapter(1)"
    />
    <div ref="rail" class="pjbr-rail">
      <BrandingSlide
        v-for="(s, i) in project.slides" :key="s.n"
        :slug="project.slug" :slide="s" :total="n"
        :chapter-name="project.chapters[s.chapter]!.name"
        :load="shouldLoad(i)" :current="i === current"
        @open="emit('open', i)"
      />
    </div>
    <p class="pjbr-hint">Swipe or scroll sideways · select a slide to view it full screen</p>
  </div>
</template>
