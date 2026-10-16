/**
 * PROJECTS — the homepage's proof-of-execution section: web development work
 * only. Branding (logo, identity, packaging, visual design) is a separate,
 * future section with its own identity — do not add brand work here.
 *
 * CONTENT RULE. Nothing here is invented. The client names, categories,
 * taglines and the one-sentence descriptions are the project brief's own words
 * (supplied with the two showcase recordings, 2026-10-17); there was no prior
 * copy for either project anywhere in the codebase to reuse. No outcome
 * metrics, no client quotes, no logos — add them only when they are sourced.
 *
 * MEDIA. The recordings are the portfolio assets and are shipped UNEDITED in
 * content — only re-encoded for the web (H.264, faststart) at two sizes: 1080p
 * for wide screens and 720p for phones. Both are 3322×2160 screen captures, so
 * the aspect ratio below is the source's own and the player box is sized from
 * it before a byte of video arrives (no layout shift).
 *
 * To add a project: drop `<slug>-1080.mp4`, `<slug>-720.mp4` and
 * `<slug>-poster.jpg` into public/videos/work/ and append an entry below.
 */
import type { HeadingParts } from './home-view'

export interface WorkVideoSource {
  /** Wide-screen rendition. */
  src: string
  /** Phone rendition, served below 768px. */
  srcMobile: string
  /** A frame from the recording itself, shown until the video can play. */
  poster: string
  /** Source width / height. */
  aspect: number
  /** Accessible name for the player. */
  title: string
}

export interface WorkProject {
  slug: string
  /** The discipline, set as the project's label. */
  category: string
  client: string
  tagline: string
  description: string
  video: WorkVideoSource
}

export const workSection = {
  heading: { faded: 'Projects', bold: 'Real digital experiences.' } as HeadingParts,
  intro: 'Designed and engineered by SVARA TechFusion.',
}

const SOURCE_ASPECT = 3322 / 2160

export const workProjects: readonly WorkProject[] = [
  {
    slug: 'aimhigh',
    category: 'Web Development',
    client: 'AIM HIGH Technologies',
    tagline: 'Digital experience, engineered for growth.',
    description: 'Website design and development completed by SVARA TechFusion for AIM HIGH Technologies.',
    video: {
      src: '/videos/work/aimhigh-1080.mp4',
      srcMobile: '/videos/work/aimhigh-720.mp4',
      poster: '/videos/work/aimhigh-poster.jpg',
      aspect: SOURCE_ASPECT,
      title: 'AIM HIGH Technologies website — designed and developed by SVARA TechFusion',
    },
  },
  {
    slug: 'svara-farms',
    category: 'Web Development',
    client: 'SVARA Farms',
    tagline: 'From identity to experience.',
    description: 'Website design and development completed by SVARA TechFusion for SVARA Farms.',
    video: {
      src: '/videos/work/svara-farms-1080.mp4',
      srcMobile: '/videos/work/svara-farms-720.mp4',
      poster: '/videos/work/svara-farms-poster.jpg',
      aspect: SOURCE_ASPECT,
      title: 'SVARA Farms website — designed and developed by SVARA TechFusion',
    },
  },
]
