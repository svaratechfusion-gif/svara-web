<script setup lang="ts">
/**
 * 03 — RELATIONSHIP. Lines that carry affinity, not just connection.
 *
 * The brief for this primitive was exact: lines should form RELATIONSHIPS, not
 * connect boxes. So the geometry encodes the relationship rather than merely
 * spanning the gap:
 *
 *   STRENGTH  sets stroke weight AND how far the curve bows toward its partner.
 *             A strong relationship visibly pulls; a weak one stays slack.
 *   KIND      'derives'  one thing produced by another — a decisive arc
 *             'informs'  one thing feeding another — a shallow, patient curve
 *             'tension'  two things in unresolved opposition — bowed APART
 *   CONFIDENCE dashes the line when the relationship is inferred rather than
 *             measured, using the same visual rule as Signal and Projection.
 *
 * Feed it real nodes. A relationship diagram with invented edges is the
 * "connected boxes" pattern this primitive exists to replace.
 */
import { computed } from 'vue'

export interface RelationshipEdge {
  /** 0 → 1 positions within the box, so callers place nodes in their own space. */
  from: { x: number, y: number }
  to: { x: number, y: number }
  /** 0 → 1. Drives weight and how hard the curve bows. */
  strength?: number
  kind?: 'derives' | 'informs' | 'tension'
  /** False draws it as inferred — dashed and lighter. */
  measured?: boolean
  label?: string
}

const props = withDefaults(defineProps<{
  edges: RelationshipEdge[]
  nodes?: Array<{ x: number, y: number, label?: string }>
  label?: string
}>(), { nodes: () => [] })

const W = 200, H = 120

const paths = computed(() => props.edges.map((e, i) => {
  const s = e.strength ?? 0.6
  const kind = e.kind ?? 'informs'
  const x1 = e.from.x * W, y1 = e.from.y * H
  const x2 = e.to.x * W, y2 = e.to.y * H
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2

  // The perpendicular of the span — the axis a relationship bows along.
  const dx = x2 - x1, dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len, ny = dx / len

  // Bow magnitude IS the relationship. 'derives' commits hard toward its
  // partner; 'informs' stays patient; 'tension' bows the other way, so two
  // nodes in tension visibly refuse to meet.
  const bow = { derives: 0.34, informs: 0.14, tension: -0.30 }[kind] * len * (0.4 + s * 0.6)

  return {
    d: `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(mx + nx * bow).toFixed(1)} ${(my + ny * bow).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    width: (0.5 + s * 1.25).toFixed(2),
    inferred: e.measured === false,
    kind,
    key: `${i}-${kind}`,
    label: e.label,
  }
}))
</script>

<template>
  <svg
    class="grel" :viewBox="`0 0 ${W} ${H}`" fill="none"
    :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <g>
      <!-- CONNECT, not reveal. A relationship forms by being DRAWN — a line that
           fades in is just a line appearing, which says nothing about the two
           things at its ends. See lib/motion/verbs.ts. -->
      <path
        v-for="(p, i) in paths" :key="p.key" v-verb:connect="{ delay: i * 0.06 }"
        :d="p.d" :stroke-width="p.width"
        class="grel__edge" :class="[`grel__edge--${p.kind}`, { 'is-inferred': p.inferred }]"
      >
        <title v-if="p.label">{{ p.label }}</title>
      </path>
    </g>
    <g class="grel__nodes">
      <circle v-for="(n, i) in nodes" :key="i" :cx="n.x * W" :cy="n.y * H" r="3.2">
        <title v-if="n.label">{{ n.label }}</title>
      </circle>
    </g>
  </svg>
</template>

<style scoped>
.grel { display: block; width: 100%; height: auto; color: var(--sv-g-measured, currentColor); }

.grel__edge {
  stroke: currentColor; fill: none; stroke-linecap: round;
  vector-effect: non-scaling-stroke; opacity: 0.5;
}
/* The one relationship being argued carries the accent; the rest are structure. */
.grel__edge--derives { stroke: var(--sv-g-emphasis, #1b3bff); opacity: 0.85; }
/* Tension is never accented — an unresolved opposition is not a claim. */
.grel__edge--tension { opacity: 0.38; stroke-dasharray: 1 5; }

.grel__edge.is-inferred { stroke-dasharray: 4 5; opacity: 0.4; }

.grel__nodes circle { fill: currentColor; opacity: 0.75; }
</style>
