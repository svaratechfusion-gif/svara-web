<script setup lang="ts">
/**
 * 04 · SIX DIVISIONS — an intelligence map, not a card grid.
 *
 * WHY THIS CHANGED. This was a three-across grid of number + title + artwork,
 * and it sat between two more card grids: the flattest stretch on the site, and
 * the clearest example of the "generic body" the Phase 2 audit found. A grid
 * states that there are six divisions and nothing else — every cell the same
 * size, the same distance apart, in reading order.
 *
 * The map states where each division sits in SVARA's system. Orchestration is
 * the centre because its own tagline says so ("One intelligence layer. Every
 * system connected."); perception and simulation sit above it because they feed
 * it; software and engineering below because it drives them; growth outside the
 * loop because it is what the loop produces. The coordinates and the edges live
 * with the content (lib/content/home-view.ts) precisely so they stay arguable.
 *
 * The artwork is gone from this section deliberately. Six 1:1 renders were doing
 * the talking for six lines of copy that say something more specific, and each
 * division's page carries its own image anyway.
 */
import { dxDivisions } from '~~/lib/content/home-view'
import ScrambleHeading from '~/components/home/director/ScrambleHeading.vue'
import SvIntelligenceMap from '~/components/grammar/SvIntelligenceMap.vue'
</script>

<template>
  <section id="divisions" class="dx-section dxd" aria-labelledby="dxd-h">
    <div class="dx-head">
      <div class="dx-head__left">
        <ScrambleHeading id="dxd-h" :faded="dxDivisions.heading.faded" :bold="dxDivisions.heading.bold" />
      </div>
      <div class="dx-head__right">
        <p class="dx-body-sm">{{ dxDivisions.description }}</p>
        <NuxtLink class="dx-btn" :to="dxDivisions.cta.to">{{ dxDivisions.cta.label }}</NuxtLink>
      </div>
    </div>

    <SvIntelligenceMap
      class="dxd__map"
      :nodes="dxDivisions.map"
      :edges="dxDivisions.mapEdges"
      label="The six divisions, placed by where they sit in the SVARA system"
    />
  </section>
</template>

<style scoped>
/* The map inherits the section's ink, so the grammar's `currentColor`-driven
   tokens land on the dark ground without a per-page override.

   THE NODE SURFACES ARE DARK, NOT A WHITE TINT. This map floats over the
   particle head, which is the brightest thing on the page — a 4% white tint over
   it left the centre node's copy at roughly 2:1. A dark scrim is the correct
   direction here: it reads as a panel sitting in front of the head rather than a
   smudge on it, and the copy clears AA. */
.dxd__map {
  margin-top: 3rem;
  --gmap-node-bg: rgb(2 6 24 / 0.72);
  --gmap-centre-bg: rgb(2 6 24 / 0.86);
  --gmap-ground: var(--dx-bg, #000014);
}
.dxd__map :deep(.gmap__hit) {
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
@media (min-width: 860px) { .dxd__map { margin-top: 4.5rem; } }
</style>
