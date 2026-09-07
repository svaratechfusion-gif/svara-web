/**
 * MOTION VERBS — what a movement is SAYING.
 *
 * The Phase 2 audit counted 191 call sites of one `v-reveal` directive. Fade-up
 * is not the problem; using it for everything is. When every element enters the
 * viewport the same way, motion stops carrying information: the page says
 * "something arrived" 191 times and never says what kind of thing, or why now.
 *
 * So motion is classified. Choosing a verb forces the author to state what the
 * movement means, and the wrong verb is then visible in review in a way that a
 * wrong duration never was.
 *
 * THESE ARE NOT SEVEN PRESETS OF THE SAME FADE. They are different mechanisms,
 * and three of them do not act on the element at all:
 *
 *   REVEAL     introduces information            element, once, on enter
 *   CONNECT    shows a relationship              element, once, DRAWN not faded
 *   TRANSFORM  shows a state change              element, on state change
 *   TRACK      shows progression                 element, CONTINUOUS with scroll
 *   FOCUS      isolates what matters             acts on the GROUP, not the item
 *   RESPOND    reacts to the reader              driven by POINTER, not scroll
 *   CONVERGE   many systems becoming one         acts on CHILDREN, staggered
 *
 * That distinction is the whole point. Focus dims siblings — an element cannot
 * focus itself. Converge needs several things to converge. Respond has no
 * scroll trigger at all. If a verb could be swapped for `reveal` without
 * changing what the page communicates, it was the wrong verb.
 *
 * WHEN NOT TO MOVE. The default is stillness. A section that simply presents
 * information does not need a verb; `reveal` on every block is how we got here.
 * Reach for a verb when the movement tells the reader something the static
 * frame cannot.
 */
import { duration, ease, easeCss, stagger } from '~~/lib/animation/motion'

export type MotionVerb =
  | 'reveal'
  | 'connect'
  | 'transform'
  | 'track'
  | 'focus'
  | 'respond'
  | 'converge'

export interface VerbSpec {
  /** What this movement communicates. One line, in the language of meaning. */
  says: string
  /** What triggers it. */
  trigger: 'enter' | 'state' | 'scroll' | 'pointer'
  /** What it acts on — the giveaway that these are not interchangeable. */
  scope: 'self' | 'group' | 'children'
  /** Seconds. */
  duration: number
  /** GSAP ease token. */
  ease: string
  /** Runs once and is done, or lives for as long as the element does. */
  continuous: boolean
  /** The mistake this verb is most often used to make. */
  misuse: string
}

export const VERBS: Record<MotionVerb, VerbSpec> = {
  reveal: {
    says: 'Here is something you had not seen yet.',
    trigger: 'enter',
    scope: 'self',
    duration: duration.slow,
    ease: ease.out,
    continuous: false,
    misuse: 'Applied to every block on a page, which is how motion stopped meaning anything.',
  },
  connect: {
    says: 'These two things are related, and this is the relationship.',
    trigger: 'enter',
    scope: 'self',
    // Slower than reveal on purpose: a line being DRAWN is legible as a
    // relationship forming; a line that fades in is just a line appearing.
    duration: 0.9,
    ease: ease.smooth,
    continuous: false,
    misuse: 'Used as decoration between unrelated blocks — a connector that connects nothing.',
  },
  transform: {
    says: 'This is the same thing, in a different state.',
    trigger: 'state',
    scope: 'self',
    duration: duration.medium,
    ease: ease.smooth,
    continuous: false,
    misuse: 'Used for an entrance. Transform needs a BEFORE the reader actually saw.',
  },
  track: {
    says: 'You are this far through, and it is still going.',
    trigger: 'scroll',
    scope: 'self',
    // Continuous motion has no duration of its own; it is bound to scroll.
    duration: 0,
    ease: ease.smooth,
    continuous: true,
    misuse: 'Bound to a section short enough that the progression never reads.',
  },
  focus: {
    says: 'Of these, this is the one that matters right now.',
    trigger: 'enter',
    scope: 'group',
    duration: duration.medium,
    ease: ease.smooth,
    continuous: true,
    misuse: 'Applied to a single element. Nothing is isolated if there is nothing to isolate it from.',
  },
  respond: {
    says: 'The system noticed you.',
    trigger: 'pointer',
    scope: 'self',
    duration: duration.fast,
    ease: ease.out,
    continuous: true,
    misuse: 'On touch devices, where there is no pointer and the effect is dead weight.',
  },
  converge: {
    says: 'These separate things are one system.',
    trigger: 'enter',
    scope: 'children',
    duration: duration.hero,
    ease: ease.hero,
    continuous: false,
    misuse: 'Used on a list that is not a system — convergence implies the parts belong together.',
  },
}

/** Stagger step per verb, where the verb staggers at all. */
export const VERB_STAGGER: Partial<Record<MotionVerb, number>> = {
  reveal: stagger.base,
  connect: stagger.tight,
  converge: stagger.loose,
}

/** CSS-side easing, for verbs implemented as transitions rather than tweens. */
export const VERB_EASE_CSS: Record<MotionVerb, string> = {
  reveal: easeCss.out,
  connect: easeCss.smooth,
  transform: easeCss.smooth,
  track: 'linear',
  focus: easeCss.smooth,
  respond: easeCss.out,
  converge: easeCss.out,
}

export function isMotionVerb(v: unknown): v is MotionVerb {
  return typeof v === 'string' && v in VERBS
}
