<script setup lang="ts">
// SVARA AI — the assistant panel. Deep-navy glass, a hairline frame, and a whisper
// of the site's blueprint grid: it reads as part of the SVARA interface rather than
// a third-party widget. Strict three-row flex: header / message viewport (the only
// scroller) / input. Opens from the launcher's corner with opacity, rise, a 3%
// scale and a short blur that clears — restrained, no spring. State is owned by
// the parent; this component stays presentational.
import { motion } from 'motion-v'
import ChatHeader from './ChatHeader.vue'
import ChatMessages from './ChatMessages.vue'
import ChatInput from './ChatInput.vue'
import type { ChatMessage, Suggestion } from '~~/lib/chatbot'
import type { MascotState } from '~~/lib/mascot/states'

defineProps<{ messages: ChatMessage[], status: 'idle' | 'processing', suggestions: Suggestion[], mascot: MascotState }>()
defineEmits<{ send: [text: string], close: [], typing: [] }>()

// Reduced motion: the panel simply appears (this component is client-only).
const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const transition = reduced ? { duration: 0 } : { duration: 0.42, ease: [0.16, 1, 0.3, 1] }
</script>

<template>
  <motion.section
    class="cw"
    role="dialog"
    aria-modal="false"
    aria-labelledby="svara-ai-title"
    :initial="{ opacity: 0, scale: 0.97, y: 18, filter: 'blur(6px)' }"
    :animate="{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }"
    :exit="{ opacity: 0, scale: 0.97, y: 14, filter: 'blur(4px)' }"
    :transition="transition"
  >
    <div class="cw__grid" aria-hidden="true" />
    <div class="cw__glow" aria-hidden="true" />

    <ChatHeader :mascot="mascot" :status="status" @close="$emit('close')" />
    <ChatMessages
      :messages="messages"
      :status="status"
      :suggestions="suggestions"
      @send="$emit('send', $event)"
      @close="$emit('close')"
    />
    <ChatInput :disabled="status === 'processing'" @send="$emit('send', $event)" @typing="$emit('typing')" />
  </motion.section>
</template>

<style scoped>
.cw {
  position: fixed;
  right: max(20px, env(safe-area-inset-right, 0px) + 12px);
  bottom: max(18px, env(safe-area-inset-bottom, 0px) + 10px);
  z-index: 1;
  width: 440px;
  height: min(700px, calc(100dvh - 36px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transform-origin: 92% 100%; /* opens out of the launcher */
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background:
    linear-gradient(180deg, rgba(22, 36, 90, 0.5), rgba(8, 14, 38, 0) 34%),
    rgba(8, 14, 38, 0.9);
  -webkit-backdrop-filter: blur(22px) saturate(1.25);
  backdrop-filter: blur(22px) saturate(1.25);
  box-shadow:
    0 40px 90px -36px rgba(2, 6, 20, 0.9),
    0 0 0 1px rgba(5, 10, 30, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.07);
  color: var(--sv-ink);
}
/* the site's blueprint grid, at a whisper, fading down the panel */
.cw__grid {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(128, 176, 255, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(128, 176, 255, 0.045) 1px, transparent 1px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(120% 80% at 50% 0%, #000 20%, transparent 80%);
  mask-image: radial-gradient(120% 80% at 50% 0%, #000 20%, transparent 80%);
}
/* one soft light behind the mascot, top-left — the panel's only illumination */
.cw__glow {
  position: absolute; left: -60px; top: -80px; width: 260px; height: 220px; z-index: 0; pointer-events: none;
  background: radial-gradient(closest-side, rgba(93, 143, 190, 0.22), transparent);
}
.cw > :not(.cw__grid):not(.cw__glow) { position: relative; z-index: 1; }

@media (max-width: 560px) {
  .cw {
    left: max(10px, env(safe-area-inset-left, 0px) + 6px);
    right: max(10px, env(safe-area-inset-right, 0px) + 6px);
    top: max(10px, env(safe-area-inset-top, 0px) + 6px);
    bottom: max(10px, env(safe-area-inset-bottom, 0px) + 6px);
    width: auto;
    height: auto;
    border-radius: 18px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cw { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(8, 14, 38, 0.97); }
}
</style>
