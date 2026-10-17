<script setup lang="ts">
/**
 * FROM THE WORK BACK TO THE CAPABILITY — not a services grid.
 *
 * Left: the three-step line, held in place (CSS sticky, no JS pin) while the
 * right column scrolls; each step lights as its share of the column passes, so
 * the statement is read in time with the list instead of all at once.
 * Right: the Digital Engineering division's own capabilities set as ONE system —
 * a single bus line that draws itself down the column, with each capability a
 * node that lights as the line reaches it. The same hairline language as the
 * page's progress rail, so it reads as the journey continuing.
 *
 * Copy is the division's, verbatim (lib/content/divisions.ts).
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '~~/lib/gsap'
import { capabilityBridge, pad2 } from '~~/lib/content/projects-page'

const root = ref<HTMLElement | null>(null)
const lit = ref(0)
const step = ref(0)
let mm: gsap.MatchMedia | null = null
let triggers: ScrollTrigger[] = []

onMounted(() => {
  const el = root.value
  if (!el) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const total = capabilityBridge.capabilities.length

  if (reduced) { lit.value = total; step.value = capabilityBridge.steps.length; return }

  mm = gsap.matchMedia(el)
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo('.pjb__bus-fill', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.pjb__system', start: 'top 70%', end: 'bottom 70%', scrub: true },
    })
  })

  // nodes and steps light as the line reaches them — class state, CSS transitions
  triggers = [
    ScrollTrigger.create({
      trigger: el.querySelector('.pjb__system'),
      start: 'top 70%',
      end: 'bottom 70%',
      onUpdate: (self) => {
        lit.value = Math.min(total, Math.floor(self.progress * total + 0.35))
        step.value = Math.min(capabilityBridge.steps.length, 1 + Math.floor(self.progress * capabilityBridge.steps.length))
      },
      onLeaveBack: () => { lit.value = 0; step.value = 0 },
    }),
  ]
})

onBeforeUnmount(() => { mm?.revert(); triggers.forEach(t => t.kill()) })
</script>

<template>
  <section ref="root" class="pjb" aria-labelledby="pjb-h">
    <div class="pjb__aside">
      <!-- data-no-scramble on both: each line/name is lit by scroll instead -->
      <h2 id="pjb-h" class="pjb__steps" data-no-scramble>
        <span
          v-for="(s, i) in capabilityBridge.steps" :key="s"
          class="pjb__step" :class="{ 'is-on': i < step }"
        >{{ `${s} ` }}</span>
      </h2>
      <div class="pjb__intro">
        <p class="pjb__eyebrow">{{ capabilityBridge.heading }}</p>
        <p v-for="p in capabilityBridge.paragraphs" :key="p" class="pjb__p">{{ p }}</p>
        <NuxtLink class="pjb__link" :to="capabilityBridge.link.to">
          <span>{{ capabilityBridge.link.label }}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
        </NuxtLink>
      </div>
    </div>

    <ol class="pjb__system">
      <li class="pjb__bus" aria-hidden="true"><span class="pjb__bus-fill" /></li>
      <li
        v-for="(c, i) in capabilityBridge.capabilities" :key="c.name"
        class="pjb__node" :class="{ 'is-on': i < lit }"
      >
        <span class="pjb__dot" aria-hidden="true" />
        <span class="pjb__node-n">{{ pad2(i + 1) }}</span>
        <h3 class="pjb__name" data-no-scramble>{{ c.name }}</h3>
        <p class="pjb__copy">{{ Array.isArray(c.copy) ? c.copy.join(' ') : c.copy }}</p>
      </li>
    </ol>
  </section>
</template>
