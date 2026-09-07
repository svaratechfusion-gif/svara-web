<script setup lang="ts">
/**
 * 05 — MATERIALIZATION. Abstract intelligence becoming a tangible decision.
 *
 * Use where the page turns from describing a capability to naming its output.
 * `form="node"` resolves to a single decision point; `form="bar"` resolves to a
 * committed action. Nothing is added between the two states — the resolved
 * object is made of the same particles that were scattered, which is the claim.
 *
 *   <SvMaterialization />                     scroll resolves it
 *   <SvMaterialization form="bar" mode="pin" />
 */
import { ref } from 'vue'
import { createMaterialization } from '~~/lib/grammar/primitives/materialization'
import { useGrammarInput, useGrammarSlot } from '~/composables/useGrammar'

const props = withDefaults(defineProps<{
  mode?: 'cross' | 'pin'
  fixed?: number
  form?: 'node' | 'bar'
  label?: string
}>(), { mode: 'cross', form: 'node' })

const el = ref<HTMLElement | null>(null)
const input = useGrammarInput(el, { mode: props.mode, fixed: props.fixed })
const { isLive } = useGrammarSlot(el, () => createMaterialization({ form: props.form }), input)
</script>

<template>
  <div
    ref="el" class="gmat" :class="{ 'is-gl': isLive }"
    :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
  >
    <!-- The still frame states the same idea without motion: a scattered field
         on the left resolving to a definite mark on the right. -->
    <svg class="gmat__still" viewBox="0 0 200 120" fill="none" focusable="false">
      <g class="gmat__diffuse">
        <circle v-for="i in 34" :key="i"
          :cx="12 + ((i * 37) % 78)" :cy="14 + ((i * 53) % 92)" r="1.4"
          :opacity="0.18 + ((i * 7) % 10) / 26" />
      </g>
      <circle v-if="form === 'node'" cx="150" cy="60" r="17" class="gmat__solid" />
      <rect v-else x="118" y="53" width="64" height="14" rx="1" class="gmat__solid" />
    </svg>
  </div>
</template>

<style scoped>
.gmat { position: relative; width: 100%; aspect-ratio: 5 / 3; }
.gmat__still {
  position: absolute; inset: 0; width: 100%; height: 100%;
  transition: opacity 400ms linear;
}
.gmat__diffuse circle { fill: var(--sv-g-inferred, currentColor); }
.gmat__solid { fill: var(--sv-g-emphasis, #1b3bff); }
.gmat.is-gl .gmat__still { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .gmat.is-gl .gmat__still { opacity: 1; } }
</style>
