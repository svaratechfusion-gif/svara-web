// v-reveal — DEPRECATED ALIAS for `v-verb:reveal`.
//
// This directive is the one the Phase 2 audit found at 191 call sites, doing
// the same fade-up everywhere. It is kept, working and unchanged in behaviour,
// because breaking 191 call sites in one commit to prove a point would be
// reckless — and because those 191 uses are not all wrong. Most of them ARE
// introducing information, which is exactly what `reveal` means.
//
// So the migration is a classification, not a rewrite. `v-reveal` now formally
// means `v-verb:reveal` and shares its timing from the verb table, and the
// work is to find the sites that were never reveals — the connectors, the
// progressions, the state changes — and give them the verb they needed.
//
// New code should use `v-verb:<verb>`. See lib/motion/verbs.ts.
//
// Universal plugin: SSR renders elements as-is (getSSRProps no-op) so
// markup is complete for crawlers; the browser then animates on scroll.
// Respects prefers-reduced-motion (elements simply stay visible).

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    getSSRProps: () => ({}), // SSR: render untouched

    async mounted(el: HTMLElement, binding: { value?: { delay?: number, y?: number } }) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const [{ gsap, ScrollTrigger }, { VERBS }] = await Promise.all([
        import('~~/lib/gsap'),
        import('~~/lib/motion/verbs'),
      ])
      // Timing comes from the verb table, so the alias and the verb cannot drift.
      const spec = VERBS.reveal
      const { delay = 0, y = 24 } = binding.value ?? {}
      gsap.set(el, { opacity: 0, y })
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: spec.duration, ease: spec.ease, delay })
        },
      })
    },
  })
})
