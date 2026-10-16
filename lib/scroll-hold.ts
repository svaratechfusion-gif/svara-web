/**
 * Scroll progress with one span taken out of it.
 *
 * `travelled` px into a scroll range of `total` px, where the `holdLength` px
 * starting at `holdFrom` do not count: progress freezes through the span and
 * resumes after it, and the whole range still runs 0 → 1. Used by the homepage
 * so a section can sit in the page without re-timing the particle journey.
 */
export function heldProgress(travelled: number, total: number, holdFrom: number, holdLength: number): number {
  const length = Math.max(0, Math.min(holdLength, total))
  const effectiveTotal = total - length
  if (effectiveTotal <= 0) return 0
  const inside = Math.min(Math.max(travelled - holdFrom, 0), length)
  return Math.min(1, Math.max(0, (travelled - inside) / effectiveTotal))
}
