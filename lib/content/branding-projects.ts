/**
 * BRANDING — the brand-identity half of /projects.
 *
 * SOURCE OF TRUTH: the client's own brand document. Every slide is a page of that
 * document rendered to images (public/projects/branding/<slug>/slide-NN-<w>.webp,
 * from a 240-dpi vector render — the type stays sharp at every size) and shown
 * UNEDITED: never recreated in HTML, cropped, or redrawn.
 *
 * Every line of copy below is the document's own language (its page headings,
 * its taglines, its palette) — no metrics, outcomes or testimonials exist in it,
 * so none appear here.
 *
 * Adding a project = its slide images + one entry in `brandingProjects`.
 */

export interface BrandingChapter {
  /** 1-based, as printed. */
  n: number
  name: string
  /** One line from the document that names what this chapter is. */
  line: string
}

export interface BrandingSlide {
  /** 1-based page number in the source document. */
  n: number
  /** Index into `chapters` (0-based). */
  chapter: number
  /** The page's own heading — the slide's accessible name. */
  title: string
  /** Average colour of the page — its placeholder while the image loads. */
  tone: string
}

export type Rgb = readonly [number, number, number]

/**
 * A brand's WORLD — everything the shared engine needs to become that brand:
 * its ground, its ink, its display type and the living field behind its slides.
 * Every value is taken from the brand's own document.
 */
export interface BrandWorld {
  tone: 'light' | 'dark'
  /** CSS background of the fixed atmosphere while this brand is on stage. */
  ground: string
  ink: string
  inkDim: string
  inkFaint: string
  line: string
  /** The brand's hairline accent (progress fill, rules). */
  accent: string
  /** Small-caps label colour. */
  label: string
  /** The full-screen viewer's surface. */
  surface: string
  /** Slide depth on this ground. */
  slideShadow: string
  display: { family: string, weight: number, tracking: string, transform: 'none' | 'uppercase' }
  /** Google Fonts stylesheet for the display face. */
  fontHref: string
  /**
   * The atmosphere's field: 'contour' (topographic lines — SVARA Farms' Field Line)
   * or 'trajectory' (rising ribbons — AIM HIGH's generative pattern system).
   * line / accent / rare are the field's three inks; particles are optional.
   */
  field: { style: 'contour' | 'trajectory', line: Rgb, accent: Rgb, rare: Rgb, particles: boolean }
}

export interface BrandingProject {
  slug: string
  client: string
  category: string
  year: string
  disciplines: string[]
  /** The document's own foundation line. */
  motto: string
  /** The document's own statement, set as the project's opening line. */
  statement: string
  palette: Record<string, string>
  world: BrandWorld
  chapters: BrandingChapter[]
  slides: BrandingSlide[]
  /** The document's closing page, as type. */
  closing: { line: string, sub: string }
}

/** Responsive widths rendered for every slide (WebP). */
export const SLIDE_WIDTHS = [960, 1600, 2400, 3200] as const
export const SLIDE_RATIO = 16 / 9

export const slideSrc = (slug: string, n: number, w: number): string =>
  `/projects/branding/${slug}/slide-${String(n).padStart(2, '0')}-${w}.webp`

export const slideSrcset = (slug: string, n: number): string =>
  SLIDE_WIDTHS.map(w => `${slideSrc(slug, n, w)} ${w}w`).join(', ')

const svaraFarmsChapters: BrandingChapter[] = [
  { n: 1, name: 'Foundation', line: 'Land → Leaf → Life' },
  { n: 2, name: 'The Mark', line: 'The official emblem' },
  { n: 3, name: 'Construction', line: 'Clear space and protection' },
  { n: 4, name: 'Colour', line: 'A palette taken from the field' },
  { n: 5, name: 'Field Line', line: 'Our proprietary graphic asset' },
  { n: 6, name: 'Typography', line: 'Type as architecture' },
  { n: 7, name: 'Storytelling', line: 'Three stories, one voice' },
  { n: 8, name: 'Photography', line: 'Four photographic worlds' },
  { n: 9, name: 'Application', line: 'One family, many ingredients' },
  { n: 10, name: 'Environment', line: 'The farm store' },
  { n: 11, name: 'System', line: 'The system at a glance' },
  { n: 12, name: 'Closing', line: 'From land. With care.' },
]

// [page, chapter index, page heading, average tone]
const svaraFarmsPages: [number, number, string, string][] = [
  [1, 0, 'SVARA Farms — Nature. Nurture. Nourish.', '#212a19'],
  [2, 0, 'We don’t start with a product. We start with the land.', '#aea08a'],
  [3, 0, 'Land → Leaf → Life', '#c1baa8'],
  [4, 0, 'From field to SVARA — one field line, eight stations', '#ebe6d3'],
  [5, 1, '01 · The mark', '#cbc3b2'],
  [6, 1, 'The official emblem', '#b5beaa'],
  [7, 1, 'The emblem at every size', '#e7e5d2'],
  [8, 2, 'Construction and clear space', '#e8e4d0'],
  [9, 2, 'Protecting the emblem', '#ebe5d3'],
  [10, 3, '02 · Colour', '#b5af9d'],
  [11, 3, 'A palette taken from the field', '#e1dcc9'],
  [12, 3, 'Forest leads. Gold is precision.', '#aaa392'],
  [13, 4, '03 · Field line', '#bbb09d'],
  [14, 4, 'The Field Line', '#ece6d4'],
  [15, 4, 'Used sparingly', '#baae96'],
  [16, 5, 'Type as architecture', '#ebe5d3'],
  [17, 6, 'Three stories, one voice', '#cfc6b3'],
  [18, 7, 'Four photographic worlds', '#757a6d'],
  [19, 8, '04 · In the world', '#c0bcaa'],
  [20, 8, 'One family, many ingredients', '#c6b9a6'],
  [21, 8, 'The details carry the brand', '#314333'],
  [22, 8, 'Stationery, quietly made', '#cbc6b8'],
  [23, 8, 'Signage at the farm', '#9b937d'],
  [24, 8, 'A delivery from a farm, not a warehouse', '#2c3e32'],
  [25, 9, 'The farm store', '#837a6a'],
  [26, 10, 'The system at a glance', '#7c735f'],
  [27, 11, 'From land. With care.', '#10241a'],
]

const aimHighChapters: BrandingChapter[] = [
  { n: 1, name: 'Manifesto', line: 'AIM HIGH is a direction.' },
  { n: 2, name: 'Brand Idea', line: 'Movement toward possibility' },
  { n: 3, name: 'The Logo', line: 'The logo, as an object' },
  { n: 4, name: 'Colour', line: 'A material library of colour' },
  { n: 5, name: 'Typography', line: 'Build what comes next.' },
  { n: 6, name: 'The Trajectory', line: 'One gesture, endless compositions' },
  { n: 7, name: 'Imagery', line: 'Real ambition, believable future' },
  { n: 8, name: 'Motion', line: 'Brand in motion' },
  { n: 9, name: 'In the World', line: 'The identity in the world' },
  { n: 10, name: 'Digital', line: 'The digital product system' },
  { n: 11, name: 'Master Board', line: 'The master brand board' },
  { n: 12, name: 'Close', line: 'AIM HIGH.' },
]

// [page, chapter index, page heading, average tone]
const aimHighPages: [number, number, string, string][] = [
  [1, 0, 'AIM HIGH Technologies — Brand Identity System 2026', '#a98d84'],
  [2, 0, 'AIM HIGH is a direction.', '#d3cac3'],
  [3, 1, 'Movement toward possibility', '#d2b6af'],
  [4, 2, 'The logo, as an object', '#cdc4ba'],
  [5, 2, 'Logo anatomy', '#eee8e0'],
  [6, 2, 'Clear space and minimum size', '#ede9e0'],
  [7, 3, 'A material library of colour', '#d4cbc6'],
  [8, 4, 'Typography — Build what comes next.', '#eeece3'],
  [9, 5, 'Chapter one — The Trajectory', '#aa8a76'],
  [10, 5, 'One gesture, endless compositions', '#ddd3c9'],
  [11, 5, 'A generative pattern system', '#c5b5ad'],
  [12, 6, 'Real ambition, believable future', '#b9b5b1'],
  [13, 7, 'Brand in motion', '#d1bab2'],
  [14, 8, 'Chapter two — The identity in the world', '#aba099'],
  [15, 8, 'Stationery on the desk', '#a99f9c'],
  [16, 8, 'Objects made for AIM HIGH', '#d1c5bc'],
  [17, 8, 'Signage in dimension', '#c7b0a6'],
  [18, 8, 'AIM HIGH Academy', '#d1cac0'],
  [19, 9, 'The digital product system', '#dad4cc'],
  [20, 9, 'A global campaign voice', '#bcb3a9'],
  [21, 10, 'The master brand board', '#d6c4bf'],
  [22, 11, 'AIM HIGH. Build boldly. Learn continuously. Create what comes next.', '#e5e2db'],
]

export const brandingProjects: readonly BrandingProject[] = [
  {
    slug: 'aimhigh',
    client: 'AIM HIGH Technologies',
    category: 'Brand Identity / Visual System',
    year: '2026',
    disciplines: ['Visual Identity', 'Art Direction', 'Brand Systems'],
    motto: 'Movement toward possibility',
    statement: 'AIM HIGH is a direction.',
    // sampled from the document's own artwork (its hex values are marked "to be
    // confirmed against master files"): navy type, ivory paper, the red-orange
    // lacquer ribbon, the purple glass
    palette: { navy: '#0B1433', ivory: '#F5F1E8', redOrange: '#C12A04', purple: '#6C3CA0' },
    // the document's own proportions — ivory paper ~70%, navy acrylic ~20%,
    // red-orange ~7%, purple ~3% — so its world is architectural daylight, not a
    // dark stage: navy ink on ivory, red-orange only as the precision line
    world: {
      tone: 'light',
      ground: 'radial-gradient(110% 90% at 28% 12%, #fdfbf6 0%, #f5f1e8 46%, #e8e2d6 100%)',
      ink: '#0b1433',
      inkDim: 'rgb(11 20 51 / 0.66)',
      inkFaint: 'rgb(11 20 51 / 0.44)',
      line: 'rgb(11 20 51 / 0.14)',
      accent: '#c12a04',
      label: '#b02a08',
      surface: 'rgb(245 241 232 / 0.97)',
      slideShadow: '0 0 0 1px rgb(11 20 51 / 0.08), 0 34px 70px -40px rgb(11 20 51 / 0.45)',
      display: { family: '"Inter Tight", "Inter", "Helvetica Neue", Arial, sans-serif', weight: 800, tracking: '-0.045em', transform: 'uppercase' },
      fontHref: 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&display=swap',
      field: { style: 'trajectory', line: [11, 20, 51], accent: [193, 42, 4], rare: [108, 60, 160], particles: false },
    },
    chapters: aimHighChapters,
    slides: aimHighPages.map(([n, chapter, title, tone]) => ({ n, chapter, title, tone })),
    closing: { line: 'AIM HIGH.', sub: 'Build boldly. Learn continuously. Create what comes next.' },
  },
  {
    slug: 'svara-farms',
    client: 'SVARA Farms',
    category: 'Brand Identity / Visual System',
    year: '2026',
    disciplines: ['Visual Identity', 'Art Direction', 'Brand Systems'],
    motto: 'Land → Leaf → Life',
    statement: 'We don’t start with a product. We start with the land.',
    // the document's palette (page 11), by role
    palette: {
      primaryForest: '#163D2C',
      deepForest: '#0D291E',
      botanicalGreen: '#587A55',
      mutedSage: '#A8B79B',
      earth: '#8A5A3B',
      warmIvory: '#F5F1E6',
      naturalCream: '#FBF8EF',
      charcoal: '#1E241F',
      harvestGold: '#C9A34A',
    },
    // "Forest dominates. Ivory provides space. Earth provides warmth. Gold appears
    //  only as a hairline."
    world: {
      tone: 'dark',
      ground: 'radial-gradient(70% 60% at 50% 42%, rgb(22 61 44 / 0.95), transparent 75%), radial-gradient(120% 100% at 50% 50%, #0d291e 0%, #081d15 60%, #05130d 100%)',
      ink: '#f5f1e6',
      inkDim: 'rgb(245 241 230 / 0.66)',
      inkFaint: 'rgb(245 241 230 / 0.42)',
      line: 'rgb(245 241 230 / 0.16)',
      accent: '#c9a34a',
      label: '#a8b79b',
      surface: 'rgb(7 22 15 / 0.97)',
      slideShadow: '0 0 0 1px rgb(245 241 230 / 0.08), 0 30px 70px -36px rgb(0 0 0 / 0.75)',
      display: { family: '"Cormorant Garamond", "Cormorant", Georgia, "Times New Roman", serif', weight: 500, tracking: '0.01em', transform: 'none' },
      fontHref: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap',
      field: { style: 'contour', line: [168, 183, 155], accent: [201, 163, 74], rare: [245, 241, 230], particles: true },
    },
    chapters: svaraFarmsChapters,
    slides: svaraFarmsPages.map(([n, chapter, title, tone]) => ({ n, chapter, title, tone })),
    closing: { line: 'From land. With care.', sub: 'Nature. Nurture. Nourish.' },
  },
]

/** The section's own framing copy (the brief's lines). */
export const brandingSection = {
  label: 'Branding',
  threshold: 'Where technology becomes identity.',
  headline: 'Brands built to be remembered.',
  supporting: 'Identity systems, visual language and digital experiences engineered by SVARA TechFusion.',
  disciplines: ['Visual Identity', 'Art Direction', 'Brand Systems'],
}
