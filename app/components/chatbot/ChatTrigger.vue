<script setup lang="ts">
// SVARA AI — the launcher. Not a chat bubble: the SVARA mascot floating above a
// small navy glass pad, lit from below by a restrained blue halo, with a live
// "intelligence" indicator and a compact SVARA AI affordance beside it.
//
// The pad is deliberately dark glass on EVERY page: the character's ice-white body
// then reads the same on the navy pages and on the white ones (/ecosystem, /about's
// light bands), without a light/dark variant to maintain.
//
// Hover / focus: the mascot turns toward you ('notice'), the stage lifts 2px and
// the halo warms — plus a ≤4px magnetic pull toward the cursor. Nothing pulses on
// its own; the only ambient motion is the mascot's own slow idle and a 3px float.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import SvaraMascot from '~/components/mascot/SvaraMascot.vue'

const props = defineProps<{ restoreFocus?: boolean }>()
defineEmits<{ open: [] }>()

const button = ref<HTMLButtonElement | null>(null)
const hovered = ref(false)
const pull = ref({ x: 0, y: 0 })
const MAX = 4
const RANGE = 120
let reduced = false

function onMove(e: PointerEvent): void {
  const el = button.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const dx = e.clientX - (r.right - 38)
  const dy = e.clientY - (r.top + r.height / 2)
  const d = Math.hypot(dx, dy)
  if (d > RANGE) { pull.value = { x: 0, y: 0 }; return }
  const k = (1 - d / RANGE) * MAX
  pull.value = { x: (dx / (d || 1)) * k, y: (dy / (d || 1)) * k }
}

onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', onMove, { passive: true })
  }
  // closing the assistant hands focus back to where the visitor started
  if (props.restoreFocus) button.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => window.removeEventListener('pointermove', onMove))
</script>

<template>
  <button
    ref="button"
    type="button"
    class="ml"
    :class="{ 'is-hover': hovered }"
    aria-label="Open SVARA AI assistant"
    aria-haspopup="dialog"
    :style="{ '--px': `${pull.x}px`, '--py': `${pull.y}px` }"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false; pull = { x: 0, y: 0 }"
    @focus="hovered = true"
    @blur="hovered = false"
    @click="$emit('open')"
  >
    <span class="ml__label" aria-hidden="true">
      <span class="ml__eyebrow sv-mono">SVARA</span>
      <span class="ml__name">AI</span>
    </span>
    <span class="ml__stage" aria-hidden="true">
      <span class="ml__halo" />
      <span class="ml__pad" />
      <span class="ml__float">
        <SvaraMascot :state="hovered ? 'notice' : 'rest'" decorative />
      </span>
      <span class="ml__live" />
    </span>
  </button>
</template>

<style scoped>
.ml {
  position: fixed;
  right: max(20px, env(safe-area-inset-right, 0px) + 12px);
  bottom: max(18px, env(safe-area-inset-bottom, 0px) + 10px);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transform: translate3d(var(--px, 0), var(--py, 0), 0);
  transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
}
.ml:focus-visible { outline: none; }
.ml:focus-visible .ml__pad { box-shadow: 0 0 0 2px #0a1230, 0 0 0 4px var(--sv-blue-2, #76a8d6); }

/* ── the affordance: a quiet glass capsule, SVARA AI ── */
.ml__label {
  display: inline-flex; align-items: baseline; gap: 7px;
  height: 34px; padding: 0 14px;
  align-items: center;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(10, 18, 48, 0.72);
  -webkit-backdrop-filter: blur(14px) saturate(1.2);
  backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: 0 10px 26px -14px rgba(5, 10, 30, 0.7);
  color: #fff;
  white-space: nowrap;
  transform: translateX(6px);
  opacity: 0.94;
  transition: opacity 400ms ease, transform 500ms cubic-bezier(0.16, 1, 0.3, 1), border-color 400ms ease;
}
.ml__eyebrow { font-size: 10px; letter-spacing: 0.22em; color: rgba(214, 226, 248, 0.72); }
.ml__name { font-size: 13px; font-weight: 600; letter-spacing: 0.04em; }
.ml.is-hover .ml__label { opacity: 1; transform: none; border-color: rgba(118, 168, 214, 0.38); }

/* ── the stage: halo → pad → floating mascot → live indicator ── */
.ml__stage { position: relative; display: block; width: 64px; height: 64px; }
.ml__halo {
  position: absolute; inset: -22px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(93, 143, 190, 0.32), rgba(93, 143, 190, 0.08) 60%, transparent);
  opacity: 0.75;
  transition: opacity 500ms ease, transform 600ms cubic-bezier(0.16, 1, 0.3, 1);
}
.ml.is-hover .ml__halo { opacity: 1; transform: scale(1.08); }
.ml__pad {
  position: absolute; inset: 0; border-radius: 50%;
  background:
    radial-gradient(120% 90% at 50% 100%, rgba(118, 168, 214, 0.28), transparent 55%),
    radial-gradient(circle at 50% 35%, #16245a, #0a1230 70%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    inset 0 -8px 16px -10px rgba(118, 168, 214, 0.55),
    0 14px 30px -12px rgba(5, 10, 30, 0.75);
  transition: box-shadow 400ms ease;
}
/* the mascot floats slightly above the pad's centre, overflowing its rim a touch */
.ml__float {
  position: absolute; left: 50%; top: 50%;
  width: 78px; height: 78px; margin: -42px 0 0 -39px;
  animation: ml-float 6s ease-in-out infinite;
  transition: transform 500ms cubic-bezier(0.16, 1, 0.3, 1);
}
.ml.is-hover .ml__float { transform: translateY(-2px) scale(1.04); }
@keyframes ml-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -3px; } }
/* intelligence indicator — a small, steady point of light (no pulse) */
.ml__live {
  position: absolute; right: 3px; bottom: 5px; width: 8px; height: 8px; border-radius: 50%;
  background: #cfe0ff;
  box-shadow: 0 0 0 2px #0a1230, 0 0 8px rgba(118, 168, 214, 0.9);
}

@media (prefers-reduced-motion: reduce) {
  .ml, .ml__label, .ml__halo, .ml__float { transition: none; }
  .ml__float { animation: none; }
}
/* tablet: slightly smaller stage */
@media (max-width: 1023px) {
  .ml__stage { width: 58px; height: 58px; }
}
/* phones: the character alone — no capsule competing with page content */
@media (max-width: 560px) {
  .ml { right: max(12px, env(safe-area-inset-right, 0px) + 8px); bottom: max(12px, env(safe-area-inset-bottom, 0px) + 8px); }
  .ml__label { display: none; }
  .ml__stage { width: 54px; height: 54px; }
  .ml__float { width: 70px; height: 70px; margin: -38px 0 0 -35px; }
}
</style>
