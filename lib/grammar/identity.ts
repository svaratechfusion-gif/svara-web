/**
 * PAGE IDENTITIES — what each page DOES, not just what it contains.
 *
 * The problem this solves is the one the Phase 2 audit named: "the same page
 * with different content". A shared grammar makes that risk WORSE, not better,
 * unless something says which part of the grammar each page leads with. This
 * registry is that something.
 *
 * HOW TO READ AN ENTRY. `dominant` is the one thing a page is allowed to be
 * loud about — use it once, and let it carry the page's argument. `supporting`
 * may appear, sparingly, where it does real work. Everything else in the grammar
 * is off-limits for that page. A page that reaches for a fourth primitive has
 * stopped having an identity.
 *
 * `dominant` MAY BE NULL. A design system earns trust by being able to say
 * "this page does less" — if every entry demanded a signature visual this would
 * be a decoration schedule, not an identity system. No current page declares it,
 * but the option is deliberate and the `still` posture exists for the same
 * reason: an editorial page should be allowed to be quiet.
 *
 * This is enforced at runtime only as far as it usefully can be: the identity is
 * published to the DOM (see app/composables/usePageIdentity.ts) so CSS and
 * components can respond, and so a reviewer can read a page's declared intent
 * off the document. It cannot stop someone importing the wrong primitive — that
 * is what review is for. What it does stop is the question being undecided.
 */
import type { PrimitiveName } from './tokens'

/**
 * A composition is a grammar-built layout that replaces a card grid, rather than
 * a bare primitive. See app/components/grammar/.
 */
export type CompositionName = 'map' | 'stack' | 'surface' | 'none'

/** How much the page is allowed to move. */
export type Posture =
  /** Almost nothing moves. Type and image carry it. */
  | 'still'
  /** Motion is present, deliberate, and always tied to meaning. */
  | 'measured'
  /** The page is an experience; motion is the medium. One or two pages, at most. */
  | 'kinetic'

export interface PageIdentity {
  /** Route path. */
  route: string
  /** The one-line behaviour, in the language the team uses for it. */
  behaviour: string
  /** What the reader should feel the page is doing to them. */
  intent: string
  /** The scroll arc, start to finish. If a page cannot state this, it has none. */
  arc: string
  /** The single primitive this page leads with. `null` = deliberately none. */
  dominant: PrimitiveName | null
  /** Allowed alongside the dominant, used sparingly. */
  supporting: PrimitiveName[]
  /** The grid-replacement this page is built on, where it has one. */
  composition: CompositionName
  posture: Posture
  /** False where the page does not exist yet — the intent is recorded, not live. */
  built: boolean
}

export const PAGE_IDENTITIES: PageIdentity[] = [
  {
    route: '/',
    behaviour: 'Resonance / orchestration',
    intent: 'The system is listening, and everything else on the site hangs off it.',
    arc: 'A head that responds → the platforms it runs → where the divisions sit → one system.',
    dominant: 'resonance',
    supporting: ['signal', 'lattice'],
    composition: 'map',
    posture: 'kinetic',
    built: true,
  },
  {
    route: '/about',
    behaviour: 'Origin → philosophy → system',
    intent: 'A belief hardening into an organisation.',
    arc: 'Where it started → what it believes → the system that belief produced.',
    dominant: 'materialization',
    supporting: ['signal'],
    composition: 'none',
    posture: 'measured',
    built: true,
  },
  {
    route: '/ecosystem',
    behaviour: 'Network / relationships',
    intent: 'Many separate things that are actually one fabric.',
    arc: 'Distinct products → the relationships between them → one connected surface.',
    dominant: 'relationship',
    supporting: ['signal', 'lattice'],
    composition: 'map',
    posture: 'measured',
    built: true,
  },
  {
    route: '/products',
    behaviour: 'Intelligence constellation',
    intent: 'Ten products read as one constellation, not a catalogue.',
    arc: 'One pinned scene travelling through each product, ending on the whole set.',
    dominant: 'lattice',
    supporting: ['resonance', 'signal'],
    composition: 'none',
    posture: 'kinetic',
    built: true,
  },
  {
    route: '/divisions',
    behaviour: 'Operating system / capability map',
    intent: 'Six divisions positioned by what they do, not listed.',
    arc: 'The organisation as a map → each division in place → what it powers.',
    dominant: 'relationship',
    supporting: ['signal'],
    composition: 'map',
    posture: 'measured',
    built: true,
  },
  {
    route: '/technology',
    behaviour: 'Layered architecture',
    intent: 'A stack that assembles as you descend it.',
    arc: 'The top layer → each layer beneath it → silicon.',
    dominant: 'signal',
    supporting: ['projection'],
    composition: 'stack',
    posture: 'measured',
    built: true,
  },
  {
    route: '/industries',
    behaviour: 'Signal → problem → intelligence → outcome',
    intent: 'One industry’s raw signal becoming a decision that changed something.',
    arc: 'A signal arrives → the problem it exposes → intelligence applied → the outcome.',
    dominant: 'signal',
    supporting: ['projection', 'materialization'],
    composition: 'none',
    posture: 'measured',
    built: true,
  },
  {
    route: '/contact',
    behaviour: 'Transmission / connection',
    intent: 'A message leaving, and being received by something that is listening.',
    arc: 'The system attends → you send → it acknowledges.',
    dominant: 'signal',
    supporting: ['resonance'],
    composition: 'none',
    posture: 'measured',
    built: true,
  },

  /**
   * /architecture and /platform were not in the original identity table but are
   * live and substantial; left undeclared they drift straight back into "same
   * page, different content".
   *
   * /architecture and /technology genuinely overlap, so they are split by what
   * each is ABOUT: /technology is what the layers ARE, /architecture is how
   * signal MOVES THROUGH them. Technology assembles a stack; architecture traces
   * a path through one. Both already build to this after Phase 3 P2.
   */
  {
    route: '/architecture',
    behaviour: 'Assembly / flow',
    intent: 'The system building itself, and signal moving through what it built.',
    arc: 'An empty frame → layers assembling → signal traced end to end.',
    dominant: 'relationship',
    supporting: ['signal', 'lattice'],
    composition: 'stack',
    posture: 'measured',
    built: true,
  },
  {
    route: '/platform',
    behaviour: 'The loop, running',
    intent: 'The Intelligence Loop as a working cycle rather than five nouns.',
    arc: 'Observe → Understand → Predict → Coordinate → Improve → back to Observe.',
    dominant: 'relationship',
    supporting: ['signal'],
    composition: 'map',
    posture: 'measured',
    built: true,
  },
]

const BY_ROUTE = new Map(PAGE_IDENTITIES.map(p => [p.route, p]))

/**
 * The identity for a path. Detail routes inherit their section's identity —
 * /products/vision-ai is a product page and should behave like one — which is
 * also what stops every [slug] page having to declare its own.
 */
export function identityFor(path: string): PageIdentity | null {
  const clean = path.replace(/\/+$/, '') || '/'
  const exact = BY_ROUTE.get(clean)
  if (exact) return exact
  const section = `/${clean.split('/')[1] ?? ''}`
  return BY_ROUTE.get(section) ?? null
}

/** True when `name` is allowed on `path` at all. For review, not enforcement. */
export function primitiveAllowed(path: string, name: PrimitiveName): boolean {
  const id = identityFor(path)
  if (!id) return true
  return id.dominant === name || id.supporting.includes(name)
}
