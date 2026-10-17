/**
 * SVARA's AI mascot — what it does, in its own vocabulary.
 *
 * The character is the procedural avatar "Cloudee" (lib/mascot/cloudee.avatar.json,
 * rendered by @bible-strong/avatar-web — AGPL-3.0, accepted for this site). Every
 * key below EXISTS in that definition: every animation is a `loop`, so states are
 * switched explicitly rather than chained on an "animation ended" callback.
 *
 * Reduced motion swaps each animated state for one held expression (also keys in
 * the definition), so nothing loops for those visitors — the core still blinks.
 */
export type MascotState
  = | 'rest' // closed, on the page
    | 'notice' // the launcher is hovered or focused
    | 'greet' // the panel has just opened / a reply has just landed
    | 'listening' // the panel is open, or the visitor is typing
    | 'thinking' // a reply is being generated

/** Animated state → an animation key in the definition (all `loop`). */
export const MASCOT_ANIMATION: Record<MascotState, string> = {
  rest: 'idle', // slow glances, rare blink — a calm presence, never busy
  notice: 'curious', // a tilt toward you
  greet: 'happy',
  listening: 'listening', // stable, attentive gaze
  thinking: 'thinking', // looks up and aside, asymmetric — considering
}

/** Reduced motion → a single held expression key in the definition. */
export const MASCOT_EXPRESSION: Record<MascotState, string> = {
  rest: 'neutral',
  notice: 'curious-left',
  greet: 'joyful-wide',
  listening: 'small-attentive',
  thinking: 'gentle-downward-gaze',
}

/** How long a passing state ('greet') holds before settling to `listening`. */
export const GREET_MS = 1600

/** Fail loudly in development if the map ever references a key the character lacks. */
export function missingKeys(definition: { animations?: Record<string, unknown>, expressions?: Record<string, unknown> }): string[] {
  const missing: string[] = []
  for (const k of Object.values(MASCOT_ANIMATION)) if (!definition.animations?.[k]) missing.push(`animation:${k}`)
  for (const k of Object.values(MASCOT_EXPRESSION)) if (!definition.expressions?.[k]) missing.push(`expression:${k}`)
  return missing
}
