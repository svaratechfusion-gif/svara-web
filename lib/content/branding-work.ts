/**
 * HOMEPAGE · BRANDING — the teaser for SVARA's identity work.
 *
 * The homepage shows only each brand's strongest moments; the full documents
 * (every page, as a horizontal exhibition) live on /projects, and each entry
 * here links straight to its case study there. Visuals are pages of the brands'
 * own identity documents, already extracted for that case study (see
 * lib/content/branding-projects.ts) — never re-drawn, re-cropped or invented.
 *
 * Adding a brand = one entry: its pages are referenced by number, its
 * atmosphere by the inks of its own document.
 */
import { brandingProjects, slideSrc, slideSrcset, type Rgb } from './branding-projects'
import type { HeadingParts } from './home-view'

export interface BrandingVisual {
  /** Page number in the brand document. */
  slide: number
  /** What this page shows, in the exhibition's caption. */
  label: string
  alt: string
}

/** The brand's atmosphere on the (dark) homepage — taken from its own document. */
export interface BrandingAtmosphere {
  /** CSS background of the fixed layer while this brand is on stage. */
  ground: string
  field: { style: 'contour' | 'trajectory', line: Rgb, accent: Rgb, rare: Rgb }
  /** The brand's hairline accent (rules, the link underline). */
  accent: string
}

export interface BrandingWork {
  id: string
  /** The document's slug under /projects/branding/. */
  slug: string
  number: string
  name: string
  category: string
  description: string
  /** Its full case study on /projects. */
  href: string
  /** The opening image, set large. */
  lead: BrandingVisual
  /** The sequence that follows it — the brand's system, in order. */
  visuals: BrandingVisual[]
  atmosphere: BrandingAtmosphere
  /** The brand's named palette, from its document — emerges as its world arrives.
   *  Omitted where the document marks its values as unconfirmed. */
  palette?: readonly { name: string, hex: string }[]
}

export const brandingSection = {
  heading: { faded: 'Branding', bold: 'Brands built to be remembered.' } as HeadingParts,
  intro: 'Identity systems, visual language and experiences designed by SVARA TechFusion.',
  cta: { label: 'View branding work', href: '/projects/#branding' },
}

const titleOf = (slug: string, n: number): string =>
  brandingProjects.find(p => p.slug === slug)?.slides.find(s => s.n === n)?.title ?? ''

const visual = (slug: string, slide: number, label: string): BrandingVisual =>
  ({ slide, label, alt: titleOf(slug, slide) })

export const brandingWork: readonly BrandingWork[] = [
  {
    id: 'aim-high',
    slug: 'aimhigh',
    number: '01',
    name: 'AIM HIGH Technologies',
    category: 'Brand Identity',
    description: 'Visual identity and brand experience designed by SVARA TechFusion.',
    href: '/projects/#branding-aimhigh',
    lead: visual('aimhigh', 1, 'Identity'),
    // LOGO / MARK → BRAND SYSTEM → COLOUR → APPLICATION
    visuals: [
      visual('aimhigh', 4, 'Logo / Mark'),
      visual('aimhigh', 11, 'Brand System'),
      visual('aimhigh', 7, 'Colour'),
      visual('aimhigh', 15, 'Application'),
    ],
    // AIM HIGH's own materials on a dark page: navy acrylic as the ground, ivory
    // paper as the light falling across it, the red-orange lacquer as the one
    // precision line and purple glass as the rare accent
    atmosphere: {
      ground: 'radial-gradient(80% 70% at 22% 18%, rgb(245 241 232 / 0.10), transparent 62%), radial-gradient(60% 55% at 86% 88%, rgb(193 42 4 / 0.10), transparent 70%), linear-gradient(180deg, rgb(11 20 51 / 0.94), rgb(7 11 31 / 0.96))',
      field: { style: 'trajectory', line: [245, 241, 232], accent: [224, 74, 32], rare: [140, 92, 200] },
      accent: '#e04a20',
    },
  },
  {
    id: 'svara-farms',
    slug: 'svara-farms',
    number: '02',
    name: 'SVARA Farms',
    category: 'Brand Identity',
    description: 'Complete brand identity system and visual language designed by SVARA TechFusion.',
    href: '/projects/#branding-svara-farms',
    lead: visual('svara-farms', 1, 'Identity'),
    visuals: [
      visual('svara-farms', 6, 'The Mark'),
      visual('svara-farms', 11, 'Colour'),
      visual('svara-farms', 14, 'Field Line'),
      visual('svara-farms', 26, 'Applications'),
    ],
    // Forest dominates, ivory gives space, gold only as a hairline
    atmosphere: {
      ground: 'radial-gradient(70% 60% at 50% 40%, rgb(22 61 44 / 0.9), transparent 75%), radial-gradient(120% 100% at 50% 50%, rgb(13 41 30 / 0.95) 0%, rgb(8 29 21 / 0.96) 60%, rgb(5 19 13 / 0.97) 100%)',
      field: { style: 'contour', line: [168, 183, 155], accent: [201, 163, 74], rare: [245, 241, 230] },
      accent: '#c9a34a',
    },
    palette: [
      { name: 'Forest', hex: '#163D2C' },
      { name: 'Deep Forest', hex: '#0D291E' },
      { name: 'Botanical Green', hex: '#587A55' },
      { name: 'Muted Sage', hex: '#A8B79B' },
      { name: 'Earth', hex: '#8A5A3B' },
      { name: 'Warm Ivory', hex: '#F5F1E6' },
      { name: 'Natural Cream', hex: '#FBF8EF' },
      { name: 'Charcoal', hex: '#1E241F' },
      { name: 'Harvest Gold', hex: '#C9A34A' },
    ],
  },
]

export { slideSrc, slideSrcset }
