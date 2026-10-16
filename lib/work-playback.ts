/**
 * ONE RECORDING AT A TIME — the arbiter behind the homepage's Projects
 * players (app/components/home/director/WorkVideo.vue). Every mounted player
 * registers here, and whenever visibility or playback changes one decision is
 * made for all of them:
 *
 *  · a recording the visitor is watching WITH SOUND silences every preview,
 *    and pauses itself only once it has left the viewport entirely;
 *  · otherwise the most visible recording (≥ PLAY_THRESHOLD) previews, muted,
 *    and every other one is paused.
 *
 * Module state is touched only from client lifecycle hooks, never during SSR.
 */
export const PLAY_THRESHOLD = 0.35

export interface PlaybackPlayer {
  /** Current intersection ratio, 0 when off screen. */
  ratio: number
  isEngaged: () => boolean
  isPlaying: () => boolean
  preview: () => void
  pause: () => void
}

const players = new Set<PlaybackPlayer>()

export function registerPlayer(player: PlaybackPlayer): void { players.add(player) }
export function unregisterPlayer(player: PlaybackPlayer): void { players.delete(player) }

export function arbitrate(): void {
  const all = [...players]
  for (const p of all) {
    if (p.isEngaged() && p.ratio === 0) p.pause()
  }
  if (all.some(p => p.isEngaged() && p.isPlaying())) {
    for (const p of all) if (!p.isEngaged()) p.pause()
    return
  }
  const best = all
    .filter(p => p.ratio >= PLAY_THRESHOLD)
    .sort((a, b) => b.ratio - a.ratio)[0]
  for (const p of all) {
    if (p === best) p.preview()
    else if (!p.isEngaged()) p.pause()
  }
}
