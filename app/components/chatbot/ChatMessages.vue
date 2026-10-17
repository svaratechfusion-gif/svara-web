<script setup lang="ts">
// SVARA AI — message viewport (the only scroller). A short welcome on a fresh
// session ("How can SVARA help?" + the engine's own capability line and quick
// starts), then the conversation, a quiet "Thinking" line — the mascot in the
// header carries the thinking — and contextual chips under the latest reply.
// Chips either send a prompt or navigate (e.g. to /contact).
import { ref, watch, onMounted } from 'vue'
import { motion } from 'motion-v'
import { ArrowRight, ArrowDown } from '@lucide/vue'
import { WELCOME_LINES, WELCOME_SUGGESTIONS, type ChatMessage, type Suggestion } from '~~/lib/chatbot'

const props = defineProps<{
  messages: ChatMessage[]
  status: 'idle' | 'processing'
  suggestions: Suggestion[]
}>()
const emit = defineEmits<{ send: [prompt: string], close: [] }>()

const scroller = ref<HTMLElement | null>(null) // the ONLY scrolling viewport
const endRef = ref<HTMLElement | null>(null)
const isNearBottom = ref(true)
const showNewMsg = ref(false)

const NEAR_BOTTOM_PX = 100

function onScroll(): void {
  const el = scroller.value
  if (!el) return
  const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
  isNearBottom.value = distanceFromBottom < NEAR_BOTTOM_PX
  if (isNearBottom.value) showNewMsg.value = false
}

function scrollToBottom(smooth = true): void {
  requestAnimationFrame(() => {
    endRef.value?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'end' })
    showNewMsg.value = false
    isNearBottom.value = true
  })
}

// Auto-scroll ONLY when a new message is actually added — and only if the user is
// already near the bottom (or the new message is their own). Otherwise surface the
// "New message" pill instead of yanking them away from older messages they're reading.
watch(() => props.messages.length, () => {
  const last = props.messages[props.messages.length - 1]
  if (!last) return
  if (last.role === 'user' || isNearBottom.value) scrollToBottom()
  else showNewMsg.value = true
}, { flush: 'post' })

// Keep the "Thinking…" indicator and freshly-added chips in view when at the bottom.
watch(() => props.status, (s) => { if (s === 'processing' && isNearBottom.value) scrollToBottom() }, { flush: 'post' })
watch(() => props.suggestions.length, (n) => { if (n && isNearBottom.value) scrollToBottom() }, { flush: 'post' })

// Fresh session (this component remounts per session) → start at the top.
onMounted(() => requestAnimationFrame(() => { if (scroller.value) scroller.value.scrollTop = 0 }))

function pick(sg: Suggestion): void {
  if (sg.to) { navigateTo(sg.to); emit('close') }
  else if (sg.prompt) { emit('send', sg.prompt) }
}
</script>

<template>
  <div class="cm-wrap">
    <div ref="scroller" class="cm" role="log" aria-live="polite" aria-relevant="additions" @scroll="onScroll">
      <!-- WELCOME (fresh session only) -->
      <div v-if="messages.length === 0" class="cm__welcome">
        <motion.p
          class="cm__title"
          :initial="{ opacity: 0, y: 8 }" :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }"
        >How can SVARA help?</motion.p>
        <motion.p
          class="cm__sub"
          :initial="{ opacity: 0, y: 8 }" :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }"
        >{{ WELCOME_LINES[2] }}</motion.p>
        <div class="cm__cards">
          <motion.button
            v-for="(qa, i) in WELCOME_SUGGESTIONS"
            :key="qa.label"
            type="button"
            class="cm__start"
            :initial="{ opacity: 0, y: 6 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.4, delay: 0.28 + i * 0.05, ease: [0.16, 1, 0.3, 1] }"
            @click="pick(qa)"
          >
            <span class="cm__start-n sv-mono">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="cm__start-label">{{ qa.label }}</span>
            <ArrowRight class="cm__start-arrow" :size="14" :stroke-width="1.75" />
          </motion.button>
        </div>
      </div>

      <!-- CONVERSATION -->
      <ul v-else class="cm__list">
        <motion.li
          v-for="m in messages"
          :key="m.id"
          class="cm__row"
          :class="m.role === 'user' ? 'is-user' : 'is-ai'"
          :initial="{ opacity: 0, y: 8 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }"
        >
          <span v-if="m.role === 'assistant'" class="cm__ident sv-mono">SVARA AI</span>
          <span v-else class="sr-only">You:</span>
          <div class="cm__bubble">{{ m.text }}</div>
        </motion.li>
      </ul>

      <!-- THINKING — one quiet line; the mascot above carries the expression -->
      <div v-if="status === 'processing'" class="cm__thinking" role="status">
        <span class="cm__ident sv-mono">SVARA AI</span>
        <span class="cm__thinking-row">
          <span class="cm__thinking-text">Thinking</span>
          <span class="cm__trace" aria-hidden="true"><span /></span>
        </span>
      </div>

      <!-- CONTEXTUAL SUGGESTIONS (under the latest reply) -->
      <div v-if="status === 'idle' && suggestions.length && messages.length" class="cm__chips">
        <motion.button
          v-for="(sg, i) in suggestions"
          :key="sg.label"
          type="button"
          class="cm__chip"
          :class="{ 'is-nav': !!sg.to }"
          :initial="{ opacity: 0, y: 4 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.3, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }"
          @click="pick(sg)"
        >{{ sg.label }}</motion.button>
      </div>
      <div ref="endRef" class="cm__end" />
    </div>

    <!-- "New message" pill — appears only when scrolled up and a new reply arrives -->
    <Transition name="cm-newmsg">
      <button v-if="showNewMsg" type="button" class="cm-newmsg" @click="scrollToBottom()">
        <ArrowDown :size="13" :stroke-width="2" />New message
      </button>
    </Transition>
  </div>
</template>

<style scoped>
.cm-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.cm {
  flex: 1 1 auto; min-height: 0;
  overflow-y: auto; overflow-x: hidden;
  -webkit-overflow-scrolling: touch; overscroll-behavior-y: contain;
  display: flex; flex-direction: column; gap: 16px;
  padding: 20px 16px 12px;
}
.cm::-webkit-scrollbar { width: 6px; }
.cm::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.12); border-radius: 8px; }
.cm::-webkit-scrollbar-track { background: transparent; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* ── welcome ── */
.cm__welcome { display: flex; flex-direction: column; gap: 8px; padding: 6px 4px 4px; }
.cm__title { margin: 0; font-size: 22px; font-weight: 500; letter-spacing: -0.01em; line-height: 1.2; color: var(--sv-ink); }
.cm__sub { margin: 0; font-size: 13px; line-height: 1.6; max-width: 36ch; color: var(--sv-ink-dim); }
.cm__cards { display: flex; flex-direction: column; margin-top: 16px; border-top: 1px solid var(--sv-line); }
.cm__start {
  display: grid; grid-template-columns: 28px 1fr auto; align-items: center; gap: 8px;
  min-height: 46px; padding: 0 6px 0 2px;
  border: 0; border-bottom: 1px solid var(--sv-line); border-radius: 0;
  background: transparent; color: var(--sv-ink);
  font-size: 13.5px; font-weight: 500; text-align: left; cursor: pointer;
  transition: background-color 200ms ease, padding 300ms cubic-bezier(0.16, 1, 0.3, 1);
}
.cm__start-n { font-size: 10px; letter-spacing: 0.1em; color: var(--sv-ink-faint); }
.cm__start-arrow { color: var(--sv-blue-2); opacity: 0.6; transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease; }
.cm__start:hover { background: rgba(255, 255, 255, 0.035); padding-left: 8px; }
.cm__start:hover .cm__start-arrow { transform: translateX(3px); opacity: 1; }
.cm__start:focus-visible { outline: 2px solid var(--sv-blue-2); outline-offset: -2px; border-radius: 6px; }

/* ── conversation ── */
.cm__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.cm__row { display: flex; flex-direction: column; gap: 6px; }
.cm__row.is-user { align-items: flex-end; }
.cm__row.is-ai { align-items: flex-start; }
.cm__ident { font-size: 9.5px; letter-spacing: 0.2em; color: var(--sv-ink-faint); padding-left: 2px; }
.cm__bubble { font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
.is-user .cm__bubble {
  max-width: 82%; padding: 11px 14px;
  background: linear-gradient(180deg, #24397f, #1a2c66);
  border: 1px solid rgba(118, 168, 214, 0.22);
  color: #fff; border-radius: 14px 14px 4px 14px;
  box-shadow: 0 8px 20px -12px rgba(5, 10, 30, 0.8);
}
.is-ai .cm__bubble {
  max-width: 92%; padding: 2px 2px 0 12px;
  color: rgba(234, 240, 252, 0.92);
  border-left: 1px solid rgba(118, 168, 214, 0.4);
}

/* ── thinking ── */
.cm__thinking { display: flex; flex-direction: column; gap: 6px; }
.cm__thinking-row { display: inline-flex; align-items: center; gap: 12px; padding-left: 12px; border-left: 1px solid rgba(118, 168, 214, 0.4); }
.cm__thinking-text { font-size: 13px; color: var(--sv-ink-dim); }
/* a single trace moving along a hairline — "working", without bouncing dots */
.cm__trace { position: relative; width: 56px; height: 1px; background: rgba(255, 255, 255, 0.1); overflow: hidden; }
.cm__trace span { position: absolute; inset: 0; width: 40%; background: linear-gradient(90deg, transparent, var(--sv-blue-2), transparent); animation: cm-trace 1.6s cubic-bezier(0.45, 0, 0.2, 1) infinite; }
@keyframes cm-trace { from { transform: translateX(-100%); } to { transform: translateX(250%); } }

/* ── contextual chips ── */
.cm__chips { display: flex; flex-wrap: wrap; gap: 7px; padding: 0 2px 4px 12px; }
.cm__chip {
  display: inline-flex; align-items: center; min-height: 34px; padding: 0 13px;
  border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.03); color: var(--sv-ink);
  font-size: 12px; font-weight: 500; cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease;
}
.cm__chip:hover { background: rgba(118, 168, 214, 0.1); border-color: rgba(118, 168, 214, 0.45); }
.cm__chip.is-nav { border-color: rgba(118, 168, 214, 0.4); color: #dfe9fb; }
.cm__chip:focus-visible { outline: 2px solid var(--sv-blue-2); outline-offset: 2px; }
.cm__end { height: 1px; flex: 0 0 auto; }

/* ── "New message" pill ── */
.cm-newmsg {
  position: absolute; bottom: 12px; right: 14px; z-index: 3;
  display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px;
  border-radius: 999px; border: 1px solid rgba(118, 168, 214, 0.45);
  background: #1a2c66; color: #fff; font-size: 11.5px; font-weight: 500; cursor: pointer;
  box-shadow: 0 10px 24px -12px rgba(2, 6, 20, 0.9);
}
.cm-newmsg:hover { background: #24397f; }
.cm-newmsg:focus-visible { outline: 2px solid var(--sv-blue-2); outline-offset: 2px; }
.cm-newmsg-enter-active, .cm-newmsg-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.cm-newmsg-enter-from, .cm-newmsg-leave-to { opacity: 0; transform: translateY(8px); }

@media (prefers-reduced-motion: reduce) {
  .cm__trace span { animation: none; width: 100%; opacity: 0.5; }
  .cm__start, .cm__start-arrow { transition: none; }
}
</style>
