<script setup lang="ts">
// SVARA AI — root orchestrator. An independent overlay layer (z-index 9999) mounted
// globally from app.vue, above the site. Owns open/close, the conversation
// (useSvaraChat) and now the MASCOT'S STATE. SESSION MODEL (unchanged): OPEN → new
// session (fresh uuid + reset state); CLOSE → destroy session. Nothing is persisted.
//
// THE MASCOT, as a small state machine (keys: lib/mascot/states.ts):
//   opened            → greet (a moment)       → rest
//   visitor typing    → listening (glances down at the field) → rest after a pause
//   reply generating  → thinking
//   reply landed      → greet (a moment)       → rest
//   closed            → the launcher's own mascot is back at rest
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { AnimatePresence } from 'motion-v'
import ChatTrigger from './ChatTrigger.vue'
import ChatWindow from './ChatWindow.vue'
import { useSvaraChat } from '~/composables/useSvaraChat'
import { GREET_MS, type MascotState } from '~~/lib/mascot/states'

/** Quiet time after the last keystroke before the mascot looks up again. */
const TYPING_SETTLE_MS = 2200

const open = ref(false)
const sessionId = ref<string | null>(null)
/** Set after a close, so the remounted launcher takes focus back. */
const returnFocus = ref(false)

const { messages, status, suggestions, send, reset } = useSvaraChat()

// ── mascot state ──
const greeting = ref(false)
const typing = ref(false)
let greetTimer: ReturnType<typeof setTimeout> | null = null
let typingTimer: ReturnType<typeof setTimeout> | null = null

function greet(): void {
  greeting.value = true
  if (greetTimer) clearTimeout(greetTimer)
  greetTimer = setTimeout(() => { greeting.value = false }, GREET_MS)
}
function onTyping(): void {
  typing.value = true
  greeting.value = false
  if (typingTimer) clearTimeout(typingTimer)
  typingTimer = setTimeout(() => { typing.value = false }, TYPING_SETTLE_MS)
}

const mascot = computed<MascotState>(() => {
  if (status.value === 'processing') return 'thinking'
  if (greeting.value) return 'greet'
  if (typing.value) return 'listening'
  return 'rest'
})

// a reply landing (processing → idle) is acknowledged with a brief greet
watch(status, (now, before) => {
  if (before === 'processing' && now === 'idle') { typing.value = false; greet() }
})

function newSessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `s-${Date.now()}-${Math.round(Math.random() * 1e6)}`
}

function openChat(): void {
  reset() // guarantee a clean slate
  sessionId.value = newSessionId()
  returnFocus.value = false
  open.value = true
  greet()
  useAnalytics().assistantOpen()
}

function closeChat(): void {
  // CLOSE == destroy the session. No persistence, no restore on reopen.
  open.value = false
  sessionId.value = null
  typing.value = false
  greeting.value = false
  returnFocus.value = true
  reset()
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape' && open.value) closeChat()
}

onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  if (greetTimer) clearTimeout(greetTimer)
  if (typingTimer) clearTimeout(typingTimer)
})
</script>

<template>
  <div class="svara-chatbot">
    <!-- the launcher steps aside while the panel is open (the panel covers its corner) -->
    <ChatTrigger v-if="!open" :restore-focus="returnFocus" @open="openChat" />

    <AnimatePresence>
      <ChatWindow
        v-if="open"
        :key="sessionId || 'session'"
        :messages="messages"
        :status="status"
        :suggestions="suggestions"
        :mascot="mascot"
        @send="send"
        @typing="onTyping"
        @close="closeChat"
      />
    </AnimatePresence>
  </div>
</template>

<style scoped>
.svara-chatbot {
  /* SVARA visual language — navy / blue / ice only; no new palette */
  --sv-navy: #0f1b4d;
  --sv-navy-2: #1d2e6d;
  --sv-blue: #5d8fbe;
  --sv-blue-2: #76a8d6;
  --sv-ink: #f2f5fc;
  --sv-ink-dim: rgba(214, 226, 248, 0.7);
  --sv-ink-faint: rgba(214, 226, 248, 0.46);
  --sv-line: rgba(255, 255, 255, 0.08);
  /* premium sans (Apple / Linear / Raycast feel) + a mono for tiny technical labels */
  --sv-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --sv-mono: "Space Mono", ui-monospace, "SF Mono", Menlo, monospace;

  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none; /* the layer itself never blocks the page */
}

/* Font: the site-wide global-font.css forces Space Mono via element-level !important.
   The assistant reads as a premium sans, so override with a higher-specificity,
   still scoped rule. Tiny technical labels opt back into mono via .sv-mono. */
.svara-chatbot :deep(*) { font-family: var(--sv-font) !important; }
.svara-chatbot :deep(.sv-mono) { font-family: var(--sv-mono) !important; }

/* only the interactive children capture pointer events */
.svara-chatbot :deep(.ml),
.svara-chatbot :deep(.cw) { pointer-events: auto; }
</style>
