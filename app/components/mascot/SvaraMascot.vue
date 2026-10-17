<script setup lang="ts">
/**
 * SvaraMascot — the SVARA AI character, as one reusable Vue component.
 *
 * WHY NOT THE REACT PACKAGE. @bible-strong/avatar-react needs React 19; this app
 * pins React 18 for its @react-three islands. The same character ships as
 * @bible-strong/avatar-web — a ~5KB DOM renderer over the framework-free core — so
 * there is no React here at all and no second framework in the bundle.
 *
 * LOADING. The renderer, its schema validator (ajv) and the 42KB definition are a
 * single dynamic import, fetched only after the page has finished loading and gone
 * idle (or immediately, with `eager`, when the visitor opens the assistant). Until
 * then a same-size sphere in the character's own colours holds the space, so the
 * hand-over neither shifts layout nor pops.
 *
 * PLAYBACK. `state` is the only input; it maps to keys that exist in the definition
 * (lib/mascot/states.ts). The renderer runs its own rAF loop while playing, so the
 * mascot pauses itself whenever it is off screen and resumes where it left off.
 */
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { MASCOT_ANIMATION, MASCOT_EXPRESSION, missingKeys, type MascotState } from '~~/lib/mascot/states'

const props = withDefaults(defineProps<{
  state: MascotState
  /** CSS px. Omit to fill the parent box (it sizes the character responsively). */
  size?: number
  /** Accessible name when the mascot stands alone. */
  label?: string
  /** Inside a control that already names itself: hide the character from AT. */
  decorative?: boolean
  /** Load now instead of after page-load + idle (the visitor asked for it). */
  eager?: boolean
}>(), { size: undefined, label: 'SVARA AI', decorative: false, eager: false })

type Controller = {
  play: (k: string) => { ok: boolean }
  setExpression: (k: string) => { ok: boolean }
  pause: () => void
  getState: () => { activeAnimation?: string, activeExpression: string, status: string }
  destroy: () => void
}
const host = ref<HTMLElement | null>(null)
const ready = ref(false)
let avatar: Controller | null = null
let io: IntersectionObserver | null = null
let visible = true
let reduced = false
let disposed = false

function apply(state: MascotState): void {
  if (!avatar) return
  if (reduced) {
    avatar.setExpression(MASCOT_EXPRESSION[state])
    return
  }
  const key = MASCOT_ANIMATION[state]
  const s = avatar.getState()
  if (s.activeAnimation === key && s.status === 'playing') return
  avatar.play(key)
  if (!visible) avatar.pause()
}

async function boot(): Promise<void> {
  try {
    const { createAvatar, definition } = await loadMascot()
    if (disposed || !host.value) return
    if (import.meta.dev) {
      const missing = missingKeys(definition as Parameters<typeof missingKeys>[0])
      if (missing.length) console.warn('[SvaraMascot] keys missing from the definition:', missing)
    }
    avatar = createAvatar(host.value, {
      definition,
      size: '100%',
      ariaLabel: props.label,
      className: 'svm__avatar',
      ...(reduced ? { defaultExpression: MASCOT_EXPRESSION[props.state] } : { defaultAnimation: MASCOT_ANIMATION[props.state] }),
      onError: () => { /* an unknown key would be a mapping bug; the static frame stays */ },
    })
    ready.value = true
    if (!visible) avatar.pause()
  }
  catch {
    // network / parse failure: the placeholder sphere simply stays
  }
}

onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (host.value) {
    io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting
      if (!avatar) return
      if (visible) apply(props.state)
      else avatar.pause()
    })
    io.observe(host.value)
  }
  if (props.eager) void boot()
  else whenSettled(() => { void boot() })
})

watch(() => props.state, s => apply(s))

onBeforeUnmount(() => {
  disposed = true
  io?.disconnect()
  avatar?.destroy()
  avatar = null
})
</script>

<script lang="ts">
// ── module scope: ONE download, shared by every mascot on the page ──
let loading: Promise<{
  createAvatar: (el: HTMLElement, o: Record<string, unknown>) => {
    play: (k: string) => { ok: boolean }
    setExpression: (k: string) => { ok: boolean }
    pause: () => void
    getState: () => { activeAnimation?: string, activeExpression: string, status: string }
    destroy: () => void
  }
  definition: Record<string, unknown>
}> | null = null

function loadMascot() {
  loading ??= Promise.all([
    import('@bible-strong/avatar-web'),
    import('~~/lib/mascot/cloudee.avatar.json'),
  ]).then(([web, json]) => ({
    createAvatar: web.createAvatar as never,
    definition: (json as { default: Record<string, unknown> }).default,
  }))
  return loading
}

/** After `load`, then idle — the mascot never competes with the page's own first paint. */
function whenSettled(cb: () => void): void {
  const idle = (): void => {
    const ric = (window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (ric) ric(cb, { timeout: 2500 })
    else setTimeout(cb, 800)
  }
  if (document.readyState === 'complete') idle()
  else window.addEventListener('load', idle, { once: true })
}
</script>

<template>
  <span
    class="svm" :class="{ 'is-ready': ready }"
    :style="size ? { width: `${size}px`, height: `${size}px` } : { width: '100%', height: '100%' }"
    :aria-hidden="decorative ? 'true' : undefined"
  >
    <!-- the character's own sphere, in its own colours, until the renderer arrives -->
    <span class="svm__placeholder" aria-hidden="true" />
    <span ref="host" class="svm__host" />
  </span>
</template>

<style scoped>
.svm { position: relative; display: inline-block; flex: none; }
.svm__host, .svm__placeholder { position: absolute; inset: 0; }
.svm__host { opacity: 0; transition: opacity 500ms cubic-bezier(0.16, 1, 0.3, 1); }
.svm.is-ready .svm__host { opacity: 1; }
/* matches the definition's sphere: ~53% of the 300-unit viewBox, colour #e4eaf6 */
.svm__placeholder {
  inset: 23.5%;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 32%, #f3f6fc, #e4eaf6 55%, #cfd9ec);
  transition: opacity 500ms ease;
}
.svm.is-ready .svm__placeholder { opacity: 0; }
.svm__host :deep(.svm__avatar) { display: block !important; }
</style>
