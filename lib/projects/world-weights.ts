/**
 * How much of each brand world is on stage, from where its block sits in the
 * viewport — the scroll maths behind every brand-to-brand dissolve (the /projects
 * Branding archive and the homepage Branding teaser).
 *
 * Each block's RAW presence rises as its top climbs from 90% of the viewport to
 * 15% and falls as its foot rises from the viewport's foot to a quarter up; the
 * raw values decide the MIX between brands. The ENVELOPE — the first block in,
 * the last block out — decides how much of the whole layer shows over the page,
 * so between two brands the layer stays whole and only the brands dissolve into
 * each other. Returned weights are the mix scaled by the envelope (they sum to it).
 */
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const inOf = (r: DOMRect, vh: number): number => clamp01((vh * 0.9 - r.top) / (vh * 0.75))
const outOf = (r: DOMRect, vh: number): number => clamp01((r.bottom - vh * 0.25) / (vh * 0.75))

export function worldWeights(blocks: readonly HTMLElement[], vh: number): { weights: number[], envelope: number } {
  if (!blocks.length) return { weights: [], envelope: 0 }
  const rects = blocks.map(b => b.getBoundingClientRect())
  const raw = rects.map(r => inOf(r, vh) * outOf(r, vh))
  const sum = raw.reduce((a, b) => a + b, 0)
  const envelope = inOf(rects[0]!, vh) * outOf(rects[rects.length - 1]!, vh)
  return { weights: raw.map(v => (sum > 0 ? (v / sum) * envelope : 0)), envelope }
}
