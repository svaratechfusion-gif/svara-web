/**
 * /projects — the immersive project showcase.
 *
 * DATA, NOT LAYOUT. The page renders whatever is in `projectChapters`: every
 * chapter, the transition between each consecutive pair, the index rows and the
 * progress rail are all derived from this array. Adding a project means adding
 * its media to public/videos/work/ and one entry to `workProjects`
 * (lib/content/selected-work.ts) plus one entry to CHAPTER_DETAILS below —
 * nothing in the components is written around "two".
 *
 * SOURCES — nothing on this page is invented.
 *  · Client names, categories, taglines, descriptions and media come from the
 *    homepage Projects data (selected-work.ts), the single record of each
 *    project. Both are WEB DEVELOPMENT; branding has its own future section.
 *  · The scope words (website design / website development / digital
 *    experience) are the brief's own description of the work.
 *  · Capabilities, the "more than project delivery" paragraphs and the closing
 *    outcome line are the Digital Engineering & App Development division's
 *    supplied copy (divisions.ts), quoted — not paraphrased.
 *  · No metrics, timelines, awards, testimonials or results: none were supplied.
 */
import { workProjects, type WorkProject } from './selected-work'
import { divisionDetails } from './divisions'

/** How a chapter's recording enters. Every chapter opens on its client's name
 *  set huge ('rise'), so each project has the same title moment; 'expand' is kept
 *  for a chapter that should open on the reel instead. */
export type ChapterReveal = 'expand' | 'rise'

/** The page atmosphere a chapter tints toward — restrained, all in the blues. */
export type ChapterTone = 'blue' | 'teal'

export interface ProjectChapter {
  project: WorkProject
  /** 1-based position, as printed. */
  n: number
  anchor: string
  reveal: ChapterReveal
  tone: ChapterTone
  /** What SVARA delivered, as short scope words. */
  scope: string[]
  /** The case-study description on THIS page. The homepage teaser keeps the
   *  shorter `project.description`; this is the fuller account of the work. */
  summary: string
  /** Small, index-sized still from the recording (derived from its poster). */
  thumb: string
}

/**
 * Case-study copy, per project. Every phrase describes what is visible in the
 * recording or what SVARA was confirmed to have delivered (a fully custom
 * design + build; motion graphics and interactive transitions for AIM HIGH;
 * the farm's storytelling and interactive presentation for SVARA Farms).
 * No metrics, no results, no technologies named — none were supplied.
 * Both are WEB DEVELOPMENT. Brand identity work belongs to a separate section.
 */
const CHAPTER_DETAILS: Record<string, { scope: string[], tone: ChapterTone, summary: string }> = {
  'aimhigh': {
    scope: ['Custom website', 'Custom development', 'Motion graphics', 'Interactive experience'],
    tone: 'blue',
    summary: 'A fully custom website, designed and engineered from the ground up by SVARA TechFusion. Bespoke front-end development, original motion graphics and choreographed interactive transitions come together in a responsive digital experience as distinctive as the brand it represents.',
  },
  'svara-farms': {
    scope: ['Custom website', 'Digital presentation', 'Visual storytelling', 'Interactive experience'],
    tone: 'teal',
    summary: 'Website design and development by SVARA TechFusion for SVARA Farms — a custom interface that carries the farm\'s story from field to kitchen through visual storytelling, interactive presentation and a refined, responsive web experience.',
  },
}

export const projectChapters: readonly ProjectChapter[] = workProjects.map((project, i) => ({
  project,
  n: i + 1,
  anchor: `project-${project.slug}`,
  reveal: 'rise',
  tone: CHAPTER_DETAILS[project.slug]?.tone ?? 'blue',
  scope: CHAPTER_DETAILS[project.slug]?.scope ?? [project.category],
  summary: CHAPTER_DETAILS[project.slug]?.summary ?? project.description,
  thumb: project.video.poster.replace('-poster.jpg', '-thumb.jpg'),
}))

export const pad2 = (n: number): string => String(n).padStart(2, '0')

/* ── page copy ──────────────────────────────────────────────────────────── */

export const projectsHero = {
  eyebrow: 'Selected engagements',
  title: 'Projects',
  statement: 'Digital experiences engineered to move businesses forward.',
  sub: 'Designed and engineered by SVARA TechFusion.',
}

export const projectsIndexCopy = {
  label: 'Index',
  hint: 'Select a project',
}

const digitalEngineering = divisionDetails.find(d => d.slug === 'digital-engineering')!

export const capabilityBridge = {
  /** The brief's own three-step line. */
  steps: ['From idea', 'To interface', 'To system'],
  /** "More than project delivery" — Digital Engineering division, verbatim. */
  heading: digitalEngineering.extra?.[0]?.heading ?? 'More than project delivery',
  paragraphs: digitalEngineering.extra?.[0]?.paragraphs ?? [],
  /** "What we build" — name + one line each, verbatim. */
  capabilities: digitalEngineering.build,
  link: { label: digitalEngineering.title, to: `/divisions/${digitalEngineering.slug}` },
}

export const projectsCta = {
  title: ['Have a system', 'worth building?'],
  /** The division's outcome line, verbatim. */
  line: digitalEngineering.outcome[0] ?? '',
  primary: { label: 'Start a conversation', to: '/contact' },
  secondary: { label: 'Explore Digital Engineering', to: `/divisions/${digitalEngineering.slug}` },
}

export const projectsSeo = {
  /** The site's title template appends " | SVARA TechFusion" to the <title>. */
  title: 'Projects — Web Development & Branding',
  socialTitle: 'Projects — Web Development & Branding | SVARA TechFusion',
  /** Names derived from the data, so a new project is never missing from it. */
  description: `Websites, digital experiences and brand identity systems designed and engineered by SVARA TechFusion — including ${
    new Intl.ListFormat('en', { type: 'conjunction' }).format(workProjects.map(p => p.client))
  }.`,
  ogImage: '/og/projects.jpg',
  ogImageAlt: 'A project by SVARA TechFusion — the AIM HIGH Technologies website',
  /** When the two recordings were published. */
  videoUploadDate: '2026-10-17',
}
