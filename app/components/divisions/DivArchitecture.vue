<script setup lang="ts">
/**
 * THE SIX-DIVISION INTELLIGENCE ARCHITECTURE — /divisions' organising spine.
 *
 * The page's declared identity is "operating system / capability map" with
 * `relationship` dominant and a `map` composition (lib/grammar/identity.ts).
 * This is that map, and it is the thing the rest of the page hangs off: the
 * whole architecture in one screen, before the reader descends into six
 * chapters of detail.
 *
 * WHY THE PAGE NEEDED IT. /divisions previously opened on a hero and went
 * straight into six stacked instrument dashboards — 11,704px of them at 390px,
 * fourteen viewport-heights, with no statement anywhere of how the six relate.
 * The reader met the parts without ever being shown the system. A map first is
 * not decoration; it is the missing argument.
 *
 * Each node jumps to that division's own chapter, so the map is navigation as
 * well as explanation — which is also what earns it the space it takes.
 *
 * Positions and edges come from lib/content/divisions.ts, derived from the
 * divisions' own taglines, and are shared with the homepage summary so the two
 * surfaces cannot disagree about the shape of the company.
 */
import { divisionDetails, DIVISION_PLACE, DIVISION_LINKS } from '~~/lib/content/divisions'
import SvIntelligenceMap from '~/components/grammar/SvIntelligenceMap.vue'

/**
 * The map links to each division's CHAPTER on this page rather than to its
 * detail route: the chapter is the next thing the reader wants, and the detail
 * page is one click further on from there.
 *
 * `division-${i + 1}` matches the ids DivShowcase assigns.
 */
const nodes = divisionDetails.map((d, i) => ({
  key: d.slug,
  label: d.short || d.title,
  meta: d.tagline,
  to: `#division-${i + 1}`,
  ...(DIVISION_PLACE[d.slug] ?? { x: 0.5, y: 0.5 }),
}))
</script>

<template>
  <section class="darc" aria-labelledby="darc-h">
    <div class="hx-container">
      <header class="darc__head">
        <p class="hx-eyebrow"><span class="hx-index">07</span> The architecture</p>
        <h2 id="darc-h" class="hx-title">Six divisions. <span class="lite">One operating system.</span></h2>
        <p class="hx-lead">
          Each division sits somewhere specific. Orchestration is the centre — it is
          the only one whose job is connecting the others. Perception and simulation
          feed it; software and engineering are driven by it; growth is what the
          whole system produces.
        </p>
      </header>

      <SvIntelligenceMap
        class="darc__map"
        :nodes="nodes"
        :edges="DIVISION_LINKS"
        label="The six SVARA divisions, positioned by where they sit in the system"
      />
    </div>
  </section>
</template>

<style scoped>
.darc { position: relative; z-index: 1; padding: 6rem 0 2rem; }
@media (min-width: 860px) { .darc { padding: 9rem 0 4rem; } }

.darc__head { max-width: 46rem; margin-bottom: 3rem; }
@media (min-width: 860px) { .darc__head { margin-bottom: 4.5rem; } }

/* The map floats over the page's fixed halftone field, so its nodes need a
   ground of their own — a tint of the page ink rather than a white veil, which
   over a light-shot field reads as a smudge. */
.darc__map {
  --gmap-node-bg: rgb(6 10 24 / 0.7);
  --gmap-centre-bg: rgb(6 10 24 / 0.86);
  --gmap-ground: var(--dv-bg, #05070f);
}
.darc__map :deep(.gmap__hit) {
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
</style>
