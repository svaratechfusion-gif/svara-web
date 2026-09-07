<script setup lang="ts">
/**
 * INTELLIGENCE MAP — the replacement for a grid of division/domain cards.
 *
 * A grid says "here are six things" and nothing else: every cell is the same
 * size, the same distance from every other, in reading order. That is the
 * "generic body" the audit found. A map says where each thing SITS in the
 * system, what it is near, and what it feeds — and position is then information
 * rather than layout.
 *
 * THE POSITIONS MUST BE TRUE. This component takes them; it does not invent
 * them. If a caller places nodes arbitrarily it has built a prettier grid and
 * should have used a list. The `centre` node is the one the others orbit, and
 * it should be the one the content itself says is central.
 *
 * MOBILE IS NOT THE MAP, SHRUNK. A spatial map at 390px is unreadable, and
 * scaling one down is exactly the failure the audit named. Below the breakpoint
 * this becomes a SPINE: one vertical line with the nodes threaded along it, in
 * system order rather than grid order. It is still not a card grid, it still
 * carries sequence and connection, and it is legible on a phone.
 *
 * ACCESSIBILITY. The markup is a plain <ol> of links in system order. The map is
 * CSS positioning and one decorative SVG on top; a screen reader and a crawler
 * both get an ordered list of six named links, which is more than the grid gave
 * them (it gave six divs in DOM order with the images doing the talking).
 */
import { computed, ref } from 'vue'
import { useGrammarInput } from '~/composables/useGrammar'
import { clamp01 } from '~~/lib/grammar/tokens'

export interface MapNode {
  key: string
  label: string
  /** The short line that says why it sits here. */
  meta?: string
  to?: string
  /** 0 → 1 within the map's box. Must mean something. */
  x: number
  y: number
  /** The node the others orbit. Exactly one. */
  centre?: boolean
}

export interface MapEdge {
  from: string
  to: string
  /** 0 → 1. Bows the curve and sets its weight. */
  strength?: number
  kind?: 'derives' | 'informs'
}

const props = withDefaults(defineProps<{
  nodes: MapNode[]
  edges?: MapEdge[]
  label?: string
}>(), { edges: () => [] })

const el = ref<HTMLElement | null>(null)
const { progress } = useGrammarInput(el, { mode: 'cross' })

/**
 * Nodes reveal in system order as the section crosses the viewport, so the map
 * ASSEMBLES rather than appearing. The centre lands first — the system exists
 * before the domains that hang off it.
 */
const revealed = computed(() => {
  const p = clamp01((progress.value - 0.12) / 0.5)
  return props.nodes.map((n, i) => {
    const order = n.centre ? -1 : i
    const at = n.centre ? 0 : 0.12 + (order / Math.max(props.nodes.length, 1)) * 0.8
    return clamp01((p - at) / 0.3)
  })
})

const byKey = computed(() => new Map(props.nodes.map(n => [n.key, n])))

/** Edge geometry in the map's 0→1 space, bowed toward the centre of the system. */
const paths = computed(() => props.edges.flatMap((e) => {
  const a = byKey.value.get(e.from), b = byKey.value.get(e.to)
  if (!a || !b) return []
  const x1 = a.x * 100, y1 = a.y * 100, x2 = b.x * 100, y2 = b.y * 100
  const dx = x2 - x1, dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const bow = (e.kind === 'derives' ? 0.16 : 0.07) * len * (0.5 + (e.strength ?? 0.6) * 0.5)
  const mx = (x1 + x2) / 2 + (-dy / len) * bow
  const my = (y1 + y2) / 2 + (dx / len) * bow
  // An edge only draws once BOTH its ends exist — a connection to nothing is a
  // decorative line, which is the thing this composition replaces.
  const ai = props.nodes.findIndex(n => n.key === e.from)
  const bi = props.nodes.findIndex(n => n.key === e.to)
  const on = Math.min(revealed.value[ai] ?? 0, revealed.value[bi] ?? 0)
  return [{
    key: `${e.from}-${e.to}`,
    d: `M${x1.toFixed(2)} ${y1.toFixed(2)} Q${mx.toFixed(2)} ${my.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    width: (0.35 + (e.strength ?? 0.6) * 0.5).toFixed(2),
    kind: e.kind ?? 'informs',
    on,
  }]
}))
</script>

<template>
  <div ref="el" class="gmap" :aria-label="label">
    <!-- Connective tissue. Decorative: every relationship it draws is also
         stated in the copy each node carries. -->
    <svg class="gmap__web" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        v-for="p in paths" :key="p.key" :d="p.d" :stroke-width="p.width"
        class="gmap__edge" :class="`gmap__edge--${p.kind}`"
        :style="{ opacity: p.on * (p.kind === 'derives' ? 0.72 : 0.4) }"
        vector-effect="non-scaling-stroke" fill="none"
      />
    </svg>

    <ol class="gmap__nodes">
      <li
        v-for="(n, i) in nodes" :key="n.key"
        class="gmap__node" :class="{ 'is-centre': n.centre }"
        :style="{ '--x': `${n.x * 100}%`, '--y': `${n.y * 100}%`, '--on': revealed[i] }"
      >
        <!-- Explicit branches rather than `<component :is="'NuxtLink'">`: the
             string form only resolves globally-registered components, and it
             silently rendered a plain element here — which would have turned six
             division links into six unnavigable divs. -->
        <NuxtLink v-if="n.to" :to="n.to" class="gmap__hit">
          <span class="gmap__dot" aria-hidden="true" />
          <span class="gmap__text">
            <span class="gmap__label">{{ n.label }}</span>
            <span v-if="n.meta" class="gmap__meta">{{ n.meta }}</span>
          </span>
        </NuxtLink>
        <div v-else class="gmap__hit">
          <span class="gmap__dot" aria-hidden="true" />
          <span class="gmap__text">
            <span class="gmap__label">{{ n.label }}</span>
            <span v-if="n.meta" class="gmap__meta">{{ n.meta }}</span>
          </span>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.gmap {
  position: relative;
  color: var(--sv-g-measured, currentColor);
}

/* ── SPINE (the phone) ───────────────────────────────────────────────────────
   Not the map at 40%. A single thread with the nodes strung along it, in system
   order. Sequence and connection survive; the spatial claim does not, because a
   spatial claim needs space. */
.gmap__web { display: none; }

.gmap__nodes {
  list-style: none; margin: 0; padding: 0 0 0 1.35rem;
  display: flex; flex-direction: column; gap: 1.75rem;
  border-left: 1px solid color-mix(in oklab, currentColor 22%, transparent);
}
.gmap__node {
  position: relative;
  /* ON THE SPINE, THE REVEAL DOES NOT TOUCH OPACITY AT ALL.
     These are real names with real links, read on a phone over a moving ground
     (a halftone field on /divisions, a particle head on the homepage). Dimming
     them to announce arrival trades legibility for an effect, and on that ground
     the trade is visibly bad. The rise alone carries the arrival; the copy is
     full strength from the first frame. The map layout below re-introduces the
     opacity ramp, where each node has its own scrim to be read against. */
  transform: translateY(calc((1 - var(--on, 1)) * 0.5rem));
  transition: transform 500ms cubic-bezier(0.33, 1, 0.68, 1);
}
.gmap__hit {
  display: flex; align-items: baseline; gap: 0.75rem;
  /* A node is a real link. 44px is the touch floor; the spine's own gap keeps
     the rows from looking padded when the label is short. */
  min-height: 44px;
  /* THE SPINE TAKES THE SAME SCRIM AS THE MAP. Both /divisions and the homepage
     float this over a busy ground — a halftone field and a particle head — and
     without a backing the copy sits directly on moving texture. The token
     defaults to transparent, so a page on a calm ground is unaffected. */
  padding: 0.5rem 0.7rem;
  margin-left: -0.7rem;
  background: var(--gmap-node-bg, transparent);
  border-radius: 2px;
  text-decoration: none; color: inherit;
}
.gmap__dot {
  position: absolute; left: -1.6rem; top: 0.45em;
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--sv-g-emphasis, #1b3bff);
  box-shadow: 0 0 0 4px var(--gmap-ground, transparent);
}
.gmap__node.is-centre .gmap__dot { width: 11px; height: 11px; left: -1.75rem; }
.gmap__text { display: flex; flex-direction: column; gap: 0.2rem; min-width: 0; }
.gmap__label { font-size: 1.05rem; line-height: 1.25; }
.gmap__node.is-centre .gmap__label { font-weight: 600; }
.gmap__meta {
  font-size: 0.8rem; line-height: 1.45;
  color: color-mix(in oklab, currentColor 62%, transparent);
}
.gmap__hit:focus-visible { outline: 2px solid var(--sv-g-emphasis, #1b3bff); outline-offset: 4px; }

/* ── MAP (from tablet up) ───────────────────────────────────────────────────
   Position becomes information. The box is given an aspect ratio so the layout
   is stable and the edges land where the nodes are. */
@media (min-width: 860px) {
  .gmap { aspect-ratio: 16 / 9; }

  .gmap__web { display: block; position: absolute; inset: 0; width: 100%; height: 100%; }
  .gmap__edge { stroke: currentColor; }
  .gmap__edge--derives { stroke: var(--sv-g-emphasis, #1b3bff); }

  .gmap__nodes {
    display: block; padding: 0; border-left: 0; height: 100%;
  }
  .gmap__node {
    position: absolute; left: var(--x); top: var(--y);
    /* The ramp belongs here: a node in the map has its own scrim behind it, so
       dimming reads as depth rather than as unreadable copy. Floored at 0.55. */
    opacity: calc(0.55 + 0.45 * var(--on, 1));
    transform: translate(-50%, -50%) scale(calc(0.96 + 0.04 * var(--on, 1)));
    transition: opacity 500ms linear, transform 500ms cubic-bezier(0.33, 1, 0.68, 1);
    max-width: 15rem;
  }
  .gmap__hit {
    flex-direction: column; align-items: flex-start; gap: 0.4rem;
    padding: 0.6rem 0.75rem;
    background: var(--gmap-node-bg, color-mix(in oklab, currentColor 5%, transparent));
    border: 1px solid color-mix(in oklab, currentColor 14%, transparent);
    border-radius: 2px;
    transition: border-color 300ms, background-color 300ms;
  }
  .gmap__hit:hover { border-color: var(--sv-g-emphasis, #1b3bff); }
  .gmap__dot { position: static; margin-bottom: 0.15rem; box-shadow: none; }
  .gmap__node.is-centre .gmap__hit {
    border-color: var(--sv-g-emphasis, #1b3bff);
    background: var(--gmap-centre-bg, color-mix(in oklab, currentColor 9%, transparent));
  }
  .gmap__node.is-centre { max-width: 17rem; z-index: 1; }
  .gmap__label { font-size: 0.95rem; }
  .gmap__meta { font-size: 0.75rem; }
}

@media (prefers-reduced-motion: reduce) {
  .gmap__node { opacity: 1; transform: translateY(0); transition: none; }
  @media (min-width: 860px) { .gmap__node { transform: translate(-50%, -50%); } }
  .gmap__edge { opacity: 0.45 !important; }
}
</style>
