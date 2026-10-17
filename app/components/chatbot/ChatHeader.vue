<script setup lang="ts">
// SVARA AI — header: the character, its name, its state. The mascot lives here for
// the whole conversation, so it reacts in place — glancing down at the input while
// the visitor types, looking up and aside while a reply is being prepared.
import { X } from '@lucide/vue'
import SvaraMascot from '~/components/mascot/SvaraMascot.vue'
import type { MascotState } from '~~/lib/mascot/states'

defineProps<{ mascot: MascotState, status: 'idle' | 'processing' }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <header class="ch">
    <div class="ch__id">
      <span class="ch__stage">
        <span class="ch__halo" aria-hidden="true" />
        <SvaraMascot :state="mascot" :size="62" label="SVARA AI mascot" eager />
      </span>
      <div class="ch__titles">
        <p class="ch__eyebrow sv-mono">SVARA INTELLIGENCE</p>
        <h2 id="svara-ai-title" class="ch__title">AI Assistant</h2>
      </div>
    </div>

    <div class="ch__right">
      <span class="ch__status sv-mono" aria-live="polite">
        <span class="ch__status-dot" :class="{ 'is-busy': status === 'processing' }" />
        {{ status === 'processing' ? 'THINKING' : 'ONLINE' }}
      </span>
      <button type="button" class="ch__btn" aria-label="Close SVARA AI assistant" @click="$emit('close')">
        <X :size="16" :stroke-width="1.75" />
      </button>
    </div>
  </header>
</template>

<style scoped>
.ch {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 14px 14px 12px;
  border-bottom: 1px solid var(--sv-line);
}
.ch__id { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ch__stage { position: relative; display: inline-grid; place-items: center; width: 62px; height: 62px; margin: -8px 0; }
.ch__halo {
  position: absolute; inset: 4px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(118, 168, 214, 0.3), rgba(118, 168, 214, 0.06) 65%, transparent);
}
.ch__titles { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.ch__eyebrow { margin: 0; font-size: 9.5px; letter-spacing: 0.24em; line-height: 1; color: var(--sv-ink-faint); }
.ch__title { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: 0; line-height: 1.15; color: var(--sv-ink); }

.ch__right { display: flex; align-items: center; gap: 8px; }
.ch__status {
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 9.5px; letter-spacing: 0.16em; color: var(--sv-ink-faint);
}
.ch__status-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: #cfe0ff; box-shadow: 0 0 6px rgba(118, 168, 214, 0.9);
  transition: background-color 300ms ease;
}
.ch__status-dot.is-busy { background: var(--sv-blue-2); }
.ch__btn {
  display: inline-grid; place-items: center;
  width: 34px; height: 34px; border-radius: 10px;
  border: 1px solid var(--sv-line); background: transparent;
  color: var(--sv-ink-dim); cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.ch__btn:hover { background: rgba(255, 255, 255, 0.06); color: var(--sv-ink); border-color: rgba(255, 255, 255, 0.16); }
.ch__btn:focus-visible { outline: 2px solid var(--sv-blue-2); outline-offset: 2px; }
</style>
