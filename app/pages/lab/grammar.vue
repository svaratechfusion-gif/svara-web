<script setup lang="ts">
/**
 * THE SVARA VISUAL GRAMMAR — reference.
 *
 * Every primitive, live, with what it means and how to call it. This is the
 * page to open before adding a visual to any section: the grammar only stays a
 * grammar if people reach for a primitive instead of inventing a seventh.
 *
 * Internal: reachable by URL, never indexed — same posture as the other
 * /lab/** routes (see the routeRule in nuxt.config).
 */
import GrammarStage from '~/components/grammar/GrammarStage.vue'
import SvResonance from '~/components/grammar/SvResonance.vue'
import SvSignal from '~/components/grammar/SvSignal.vue'
import SvRelationship from '~/components/grammar/SvRelationship.vue'
import SvProjection from '~/components/grammar/SvProjection.vue'
import SvMaterialization from '~/components/grammar/SvMaterialization.vue'
import SvLattice from '~/components/grammar/SvLattice.vue'
import { VERBS } from '~~/lib/motion/verbs'

definePageMeta({ layout: false })
useSeoMeta({ robots: 'noindex, nofollow' })
useHead({ title: 'SVARA · Visual Grammar' })

/** Real readings, not decoration — Projection is only honest with real input. */
const LATENCY = [0.42, 0.38, 0.47, 0.44, 0.52, 0.58, 0.61]

/** The Intelligence Loop as a relationship graph, not a row of cards. */
const LOOP_NODES = [
  { x: 0.10, y: 0.24, label: 'Observe' },
  { x: 0.38, y: 0.14, label: 'Understand' },
  { x: 0.66, y: 0.30, label: 'Predict' },
  { x: 0.86, y: 0.62, label: 'Coordinate' },
  { x: 0.42, y: 0.80, label: 'Improve' },
]
const LOOP_EDGES = [
  { from: LOOP_NODES[0]!, to: LOOP_NODES[1]!, kind: 'derives' as const, strength: 0.9, label: 'Observation derives understanding' },
  { from: LOOP_NODES[1]!, to: LOOP_NODES[2]!, kind: 'derives' as const, strength: 0.8, label: 'Understanding derives prediction' },
  { from: LOOP_NODES[2]!, to: LOOP_NODES[3]!, kind: 'informs' as const, strength: 0.7, label: 'Prediction informs coordination' },
  { from: LOOP_NODES[3]!, to: LOOP_NODES[4]!, kind: 'informs' as const, strength: 0.6, label: 'Coordination informs improvement' },
  { from: LOOP_NODES[4]!, to: LOOP_NODES[0]!, kind: 'derives' as const, strength: 0.85, measured: false, label: 'Improvement feeds back to observation' },
  { from: LOOP_NODES[0]!, to: LOOP_NODES[3]!, kind: 'tension' as const, strength: 0.4, label: 'Raw signal vs. committed action' },
]

const ENTRIES = [
  { n: '01', name: 'Resonance', gl: true, meaning: 'The system listening. A measured circular surface whose rings answer scroll, pointer and state. The primary signature — once per page, never twice.' },
  { n: '02', name: 'Signal', gl: false, meaning: 'A measurement travelling somewhere. The grammar’s smallest unit, meant to be used many times. Direction carries meaning: out is a query, in is a result.' },
  { n: '03', name: 'Relationship', gl: false, meaning: 'Lines that carry affinity. Strength bows the curve, kind sets its character, and two things in tension bow apart rather than meeting.' },
  { n: '04', name: 'Projection', gl: false, meaning: 'Trajectory and uncertainty. The future is never drawn as solid as the past, and the band widens with distance.' },
  { n: '05', name: 'Materialization', gl: true, meaning: 'Abstract intelligence becoming a tangible decision. Nothing is added — the resolved form is made of the particles that were already scattered.' },
  { n: '06', name: 'Lattice', gl: true, meaning: 'Separate domains becoming one system. Cross-domain edges are the ones that strengthen. The closing statement — use it once, at the end.' },
]
</script>

<template>
  <div class="gl-page">
    <!-- ONE stage for all three WebGL primitives on this page. -->
    <GrammarStage />

    <header class="gl-head">
      <p class="gl-kicker">SVARA · Visual Grammar</p>
      <h1 class="gl-h1">Six primitives, one language.</h1>
      <p class="gl-lede">
        Every primitive takes the same three inputs — progress, pointer and state.
        That is what gives the site consistency without making every page look
        identical. Three of them run on the GPU and share a single context; three
        are SVG, because they are small, numerous and belong in running text.
      </p>
    </header>

    <ol class="gl-list">
      <li v-for="e in ENTRIES" :key="e.n" class="gl-item">
        <div class="gl-meta">
          <span class="gl-n">{{ e.n }}</span>
          <h2 class="gl-name">{{ e.name }}</h2>
          <span class="gl-tech" :class="e.gl ? 'is-gl' : 'is-svg'">{{ e.gl ? 'WebGL · shared stage' : 'SVG · no context' }}</span>
          <p class="gl-meaning">{{ e.meaning }}</p>
        </div>

        <div class="gl-demo">
          <SvResonance v-if="e.n === '01'" label="Resonance: a measured circular surface responding to scroll and pointer" />

          <div v-else-if="e.n === '02'" class="gl-signals">
            <div class="gl-row"><span>trace · out</span><SvSignal /></div>
            <div class="gl-row"><span>pulse · out</span><SvSignal shape="pulse" /></div>
            <div class="gl-row"><span>step · in</span><SvSignal shape="step" direction="in" /></div>
            <div class="gl-row"><span>inferred</span><SvSignal shape="pulse" :measured="false" /></div>
          </div>

          <SvRelationship
            v-else-if="e.n === '03'" :edges="LOOP_EDGES" :nodes="LOOP_NODES"
            label="The Intelligence Loop drawn as relationships rather than boxes"
          />

          <SvProjection
            v-else-if="e.n === '04'" :series="LATENCY" :horizon="5"
            label="Measured history with a widening projection"
          />

          <SvMaterialization v-else-if="e.n === '05'" label="A scattered field resolving into one decision" />

          <SvLattice v-else label="Five domains converging into a single lattice" />
        </div>
      </li>
    </ol>

    <section class="gl-verbs">
      <h2 class="gl-verbs-h">Motion verbs</h2>
      <p class="gl-verbs-lede">
        The grammar says what a thing is; these say what a movement means. They are
        not seven presets of the same fade — three of them do not act on the element
        at all. Choosing one forces you to state what the motion communicates.
      </p>
      <dl class="gl-verbs-list">
        <div v-for="(v, name) in VERBS" :key="name" class="gl-verb">
          <dt><code>v-verb:{{ name }}</code></dt>
          <dd>
            <span class="gl-verb-says">{{ v.says }}</span>
            <span class="gl-verb-tech">{{ v.trigger }} · acts on {{ v.scope }}{{ v.continuous ? ' · continuous' : '' }}</span>
            <span class="gl-verb-misuse">Misused as: {{ v.misuse }}</span>
          </dd>
        </div>
      </dl>
    </section>

    <footer class="gl-foot">
      <p>
        Mount <code>&lt;GrammarStage /&gt;</code> once per page that uses Resonance,
        Materialization or Lattice. Without it — or without WebGL — each renders a
        static SVG that says the same thing, which is also what
        <code>prefers-reduced-motion</code> gets.
      </p>
    </footer>
  </div>
</template>

<style scoped>
.gl-page {
  --sv-g-measured: #0d1420;
  --sv-g-inferred: color-mix(in oklab, #0d1420 45%, transparent);
  --sv-g-emphasis: #1b3bff;
  position: relative;
  min-height: 100vh;
  background: #eff2f5;
  color: #0d1420;
  padding: 4rem 1.5rem 6rem;
  font-family: var(--font-mono, ui-monospace, monospace);
}
.gl-head { max-width: 46rem; margin: 0 auto 4rem; position: relative; z-index: 1; }
.gl-kicker { margin: 0 0 1rem; font-size: 0.72rem; letter-spacing: 0.18em; text-transform: uppercase; color: #1b3bff; }
.gl-h1 { margin: 0 0 1rem; font-size: clamp(1.9rem, 5vw, 3rem); line-height: 1.05; font-weight: 400; letter-spacing: -0.03em; }
.gl-lede { margin: 0; max-width: 40rem; line-height: 1.6; color: #3c4655; }

.gl-list { list-style: none; max-width: 62rem; margin: 0 auto; padding: 0; display: flex; flex-direction: column; gap: 3rem; }
.gl-item {
  position: relative; z-index: 1;
  display: grid; grid-template-columns: 1fr; gap: 1.5rem;
  border-top: 1px solid #c6ced9; padding-top: 1.75rem;
}
@media (min-width: 860px) { .gl-item { grid-template-columns: 1fr 20rem; gap: 3rem; align-items: start; } }

.gl-n { font-size: 0.75rem; color: #1b3bff; letter-spacing: 0.1em; }
.gl-name { margin: 0.3rem 0 0.5rem; font-size: 1.3rem; font-weight: 400; letter-spacing: -0.02em; }
.gl-tech { display: inline-block; font-size: 0.66rem; letter-spacing: 0.1em; text-transform: uppercase; padding: 0.2em 0.5em; border-radius: 2px; }
.gl-tech.is-gl { background: #dfe4ff; color: #1b3bff; }
.gl-tech.is-svg { background: #e6eaef; color: #6b7688; }
.gl-meaning { margin: 0.9rem 0 0; max-width: 34rem; line-height: 1.6; color: #3c4655; }

.gl-demo { min-width: 0; }
.gl-signals { display: flex; flex-direction: column; gap: 0.9rem; }
.gl-row { display: grid; grid-template-columns: 7rem 1fr; align-items: center; gap: 0.75rem; font-size: 0.66rem; letter-spacing: 0.08em; text-transform: uppercase; color: #6b7688; }

.gl-verbs { max-width: 62rem; margin: 5rem auto 0; position: relative; z-index: 1; border-top: 1px solid #c6ced9; padding-top: 2.5rem; }
.gl-verbs-h { margin: 0 0 0.75rem; font-size: 1.5rem; font-weight: 400; letter-spacing: -0.02em; }
.gl-verbs-lede { margin: 0 0 2rem; max-width: 42rem; line-height: 1.6; color: #3c4655; }
.gl-verbs-list { margin: 0; display: flex; flex-direction: column; gap: 1.25rem; }
.gl-verb { display: grid; grid-template-columns: 1fr; gap: 0.4rem; border-top: 1px solid #d9e0e8; padding-top: 1rem; }
@media (min-width: 760px) { .gl-verb { grid-template-columns: 12rem 1fr; gap: 1.5rem; } }
.gl-verb dt code { font-size: 0.82rem; background: #dfe4ff; color: #1b3bff; padding: 0.15em 0.4em; border-radius: 2px; }
.gl-verb dd { margin: 0; display: flex; flex-direction: column; gap: 0.3rem; }
.gl-verb-says { font-size: 1rem; }
.gl-verb-tech { font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase; color: #1b3bff; }
.gl-verb-misuse { font-size: 0.82rem; color: #6b7688; }

.gl-foot { max-width: 46rem; margin: 4rem auto 0; padding-top: 1.5rem; border-top: 2px solid #0d1420; position: relative; z-index: 1; font-size: 0.85rem; line-height: 1.7; color: #3c4655; }
.gl-foot code { background: #e6eaef; padding: 0.1em 0.35em; border-radius: 2px; }
</style>
