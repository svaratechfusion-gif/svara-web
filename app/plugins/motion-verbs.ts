/**
 * v-verb — the classified replacement for v-reveal.
 *
 *   v-verb:reveal                      introduce information
 *   v-verb:connect                     draw a relationship
 *   v-verb:transform="isOpen"          show a state change
 *   v-verb:track                       publish scroll progression
 *   v-verb:focus                       isolate the active child of a group
 *   v-verb:respond                     react to the pointer
 *   v-verb:converge                    many children becoming one system
 *
 * Options pass through the value where a verb takes them, e.g.
 *   v-verb:reveal="{ delay: 0.1 }"
 *
 * NAMED `verb`, NOT `motion`, DELIBERATELY. motion-v (v2.3.0, used in 30 files
 * here) already owns `v-motion`; registering a second one would collide with a
 * library in active use, and its types were the thing that caught it. `verb` is
 * also the more honest name: the argument IS the verb, and the verb is the point.
 *
 * WHAT THIS DIRECTIVE WILL NOT DO. It will not let a verb be omitted. A bare
 * `v-verb` warns in dev and does nothing, because "some motion" is the habit
 * that produced 191 identical fades.
 *
 * SSR: getSSRProps returns nothing, so markup is complete for crawlers and the
 * browser animates afterwards. Reduced motion: every verb resolves to its
 * finished state immediately — content is never withheld pending an animation.
 */
import { VERBS, VERB_STAGGER, isMotionVerb, type MotionVerb } from '~~/lib/motion/verbs'

interface MotionOptions {
  delay?: number
  /** reveal/converge: distance travelled, px. */
  y?: number
  /** focus: selector for the children to dim. */
  items?: string
  /** respond: how far the element leans, px. */
  lean?: number
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('verb', {
    getSSRProps: () => ({}),

    async mounted(el: HTMLElement, binding) {
      const verb = binding.arg
      if (!isMotionVerb(verb)) {
        if (import.meta.dev) {
          console.warn(
            '[v-verb] needs a verb — v-verb:reveal, :connect, :transform, :track, :focus, :respond or :converge.',
            el,
          )
        }
        return
      }

      const opts: MotionOptions = (binding.value ?? {}) as MotionOptions
      const spec = VERBS[verb]
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      // Reduced motion: land on the finished state and stop. Nothing is hidden.
      if (reduced) { finish(el, verb); return }

      const { gsap, ScrollTrigger } = await import('~~/lib/gsap')

      switch (verb) {
        // ── INTRODUCE ───────────────────────────────────────────────────────
        case 'reveal': {
          const y = opts.y ?? 24
          gsap.set(el, { opacity: 0, y })
          ScrollTrigger.create({
            trigger: el, start: 'top 88%', once: true,
            onEnter: () => gsap.to(el, {
              opacity: 1, y: 0,
              duration: spec.duration, ease: spec.ease, delay: opts.delay ?? 0,
            }),
          })
          break
        }

        // ── DRAW A RELATIONSHIP ─────────────────────────────────────────────
        // A relationship forms; it does not fade in. On an SVG path this draws
        // the stroke; on anything else it grows from the leading edge.
        case 'connect': {
          const path = el as unknown as SVGPathElement
          const drawable = typeof path.getTotalLength === 'function'
          if (drawable) {
            const len = path.getTotalLength()
            gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 })
          }
          else {
            gsap.set(el, { transformOrigin: '0% 50%', scaleX: 0, opacity: 1 })
          }
          ScrollTrigger.create({
            trigger: el, start: 'top 90%', once: true,
            onEnter: () => gsap.to(el, {
              ...(drawable ? { strokeDashoffset: 0 } : { scaleX: 1 }),
              duration: spec.duration, ease: spec.ease, delay: opts.delay ?? 0,
            }),
          })
          break
        }

        // ── STATE CHANGE ────────────────────────────────────────────────────
        // Nothing on mount: transform needs a BEFORE the reader actually saw.
        // The updated() hook below does the work when the bound value changes.
        case 'transform':
          el.dataset.motionState = String(binding.value)
          el.style.transition = `transform ${spec.duration}s, opacity ${spec.duration}s`
          break

        // ── PROGRESSION ─────────────────────────────────────────────────────
        // Publishes 0 -> 1 as --motion-track. Consumers decide what to do with
        // it, which keeps this verb from imposing a look.
        case 'track': {
          ScrollTrigger.create({
            trigger: el, start: 'top bottom', end: 'bottom top', scrub: true,
            onUpdate: (self) => el.style.setProperty('--motion-track', self.progress.toFixed(4)),
          })
          break
        }

        // ── ISOLATE ─────────────────────────────────────────────────────────
        // Acts on the GROUP: the element this sits on is the container, and its
        // children dim except the one nearest the middle of the viewport.
        case 'focus': {
          const items = Array.from(el.querySelectorAll<HTMLElement>(opts.items ?? ':scope > *'))
          if (items.length < 2) {
            if (import.meta.dev) console.warn('[v-verb:focus] needs a group — nothing to isolate from.', el)
            return
          }
          for (const it of items) it.style.transition = `opacity ${spec.duration}s, filter ${spec.duration}s`
          ScrollTrigger.create({
            trigger: el, start: 'top bottom', end: 'bottom top', scrub: true,
            onUpdate: () => {
              const mid = window.innerHeight / 2
              let best = 0, bestD = Infinity
              items.forEach((it, i) => {
                const r = it.getBoundingClientRect()
                const d = Math.abs(r.top + r.height / 2 - mid)
                if (d < bestD) { bestD = d; best = i }
              })
              items.forEach((it, i) => {
                it.style.opacity = i === best ? '1' : '0.38'
              })
            },
          })
          break
        }

        // ── REACT TO THE READER ─────────────────────────────────────────────
        case 'respond': {
          if (!window.matchMedia('(pointer: fine)').matches) return // dead weight on touch
          const lean = opts.lean ?? 6
          el.style.transition = `transform ${spec.duration}s ${VERBS.respond.ease === 'power3.out' ? 'cubic-bezier(0.16,1,0.3,1)' : 'ease-out'}`
          const onMove = (e: PointerEvent) => {
            const r = el.getBoundingClientRect()
            const x = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2
            const y = ((e.clientY - r.top) / (r.height || 1) - 0.5) * 2
            el.style.transform = `translate3d(${(x * lean).toFixed(2)}px, ${(y * lean).toFixed(2)}px, 0)`
          }
          const onLeave = () => { el.style.transform = '' }
          el.addEventListener('pointermove', onMove, { passive: true })
          el.addEventListener('pointerleave', onLeave, { passive: true })
          cleanups.set(el, () => {
            el.removeEventListener('pointermove', onMove)
            el.removeEventListener('pointerleave', onLeave)
          })
          break
        }

        // ── MANY BECOMING ONE ───────────────────────────────────────────────
        // Children start spread and settle together — the movement itself is
        // the claim that they belong to one system.
        case 'converge': {
          const kids = Array.from(el.children) as HTMLElement[]
          if (kids.length < 2) {
            if (import.meta.dev) console.warn('[v-verb:converge] needs several children to converge.', el)
            return
          }
          const spread = opts.y ?? 34
          kids.forEach((k, i) => {
            const dir = i - (kids.length - 1) / 2
            gsap.set(k, { opacity: 0, x: dir * spread * 0.5, y: Math.abs(dir) * spread * 0.35 })
          })
          ScrollTrigger.create({
            trigger: el, start: 'top 82%', once: true,
            onEnter: () => gsap.to(kids, {
              opacity: 1, x: 0, y: 0,
              duration: spec.duration, ease: spec.ease,
              stagger: { each: VERB_STAGGER.converge ?? 0.15, from: 'edges' },
              delay: opts.delay ?? 0,
            }),
          })
          break
        }
      }
    },

    updated(el: HTMLElement, binding) {
      // Only transform reacts to its bound value changing.
      if (binding.arg !== 'transform') return
      if (binding.value === binding.oldValue) return
      el.dataset.motionState = String(binding.value)
    },

    beforeUnmount(el: HTMLElement) {
      cleanups.get(el)?.()
      cleanups.delete(el)
    },
  })
})

/** Pointer listeners that must come off on unmount. */
const cleanups = new WeakMap<HTMLElement, () => void>()

/** The finished state of each verb, for reduced motion. */
function finish(el: HTMLElement, verb: MotionVerb): void {
  el.style.opacity = '1'
  el.style.transform = 'none'
  if (verb === 'connect') el.style.strokeDashoffset = '0'
  if (verb === 'track') el.style.setProperty('--motion-track', '1')
}
