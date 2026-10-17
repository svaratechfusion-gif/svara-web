<script setup lang="ts">
// PROJECTS — the deep showcase behind the homepage's Projects teaser.
//
// A continuous exhibition, not hero → cards → footer:
//
//   hero (the lattice) → index → chapter 01 → turn → chapter 02 → … →
//   from idea to system (capability) → the question (contact)
//
// Everything is rendered from `projectChapters` (lib/content/projects-page.ts):
// the chapters, the transition between each consecutive pair, the index and the
// rail. Each chapter's reel is the homepage's own player (WorkVideo), so lazy
// arming, 1080p/720p sources, posters, the muted preview, "Watch with sound"
// and the one-recording-at-a-time arbiter are shared, not re-implemented.
//
// THE ATMOSPHERE. One fixed ground under the page, with a light per project
// tone, cross-faded by `data-tone` as chapters take the stage. It is two
// gradients and an opacity transition — no canvas, no per-frame work.
import { ref, computed, onMounted } from 'vue'
import { ScrollTrigger } from '~~/lib/gsap'
import { SITE_URL } from '~~/lib/seo/site'
import { projectChapters, projectsSeo, type ChapterTone } from '~~/lib/content/projects-page'
import { brandingProjects, slideSrc } from '~~/lib/content/branding-projects'
import ProjectsHero from '~/components/projects/ProjectsHero.vue'
import ProjectIndex from '~/components/projects/ProjectIndex.vue'
import ProjectChapter from '~/components/projects/ProjectChapter.vue'
import ProjectTransition from '~/components/projects/ProjectTransition.vue'
import CapabilityBridge from '~/components/projects/CapabilityBridge.vue'
import BrandingExperience from '~/components/projects/branding/BrandingExperience.vue'
import ProjectsCta from '~/components/projects/ProjectsCta.vue'
import ProjectsRail from '~/components/projects/ProjectsRail.vue'

/** The chapter on stage, by number (0 = none yet). */
const active = ref(0)
/** A tone previewed from the index, which wins while it is hovered. */
const previewTone = ref<ChapterTone | null>(null)
const tone = computed<ChapterTone | 'none'>(() =>
  previewTone.value ?? projectChapters.find(c => c.n === active.value)?.tone ?? 'none')

const total = projectChapters.length

// ARRIVING ON AN ANCHOR (e.g. /projects/#branding-aimhigh from the homepage).
// The browser's own jump happens before the pinned chapters add their scroll
// spacers, so it lands far too high. Once fonts and pins have settled, the
// anchor is re-measured and the page is placed on it.
onMounted(() => {
  const id = window.location.hash.slice(1)
  if (!id) return
  void (document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(() => {
    ScrollTrigger.refresh()
    const el = document.getElementById(id)
    if (!el) return
    const lenis = useNuxtApp().$lenis as { scrollTo?: (t: HTMLElement, o?: object) => void } | undefined
    if (lenis?.scrollTo) lenis.scrollTo(el, { immediate: true, force: true })
    else el.scrollIntoView()
  }))
})

// ── SEO ──
useSeoMeta({
  title: projectsSeo.title,
  description: projectsSeo.description,
  ogTitle: projectsSeo.socialTitle,
  ogDescription: projectsSeo.description,
  ogImage: `${SITE_URL}${projectsSeo.ogImage}`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: projectsSeo.ogImageAlt,
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: projectsSeo.socialTitle,
  twitterDescription: projectsSeo.description,
  twitterImage: `${SITE_URL}${projectsSeo.ogImage}`,
  twitterImageAlt: projectsSeo.ogImageAlt,
})

// The page is a collection of creative works by the site's ONE Organization
// (#organization, emitted by @nuxtjs/seo — never restated here). Each project is
// a CreativeWork carrying its recording as a VideoObject, so the work stays
// crawlable as data, not only as rendered type.
useSchemaOrg([
  defineWebPage({ '@type': 'CollectionPage' }),
  defineItemList({
    name: 'Projects by SVARA TechFusion',
    itemListElement: projectChapters.map(c => ({
      '@type': 'ListItem',
      'position': c.n,
      'url': `${SITE_URL}/projects#${c.anchor}`,
      'item': {
        '@type': 'CreativeWork',
        'name': `${c.project.client} — ${c.project.category}`,
        'genre': c.project.category,
        'description': c.summary,
        'creator': { '@id': `${SITE_URL}/#organization` },
        'video': {
          '@type': 'VideoObject',
          'name': c.project.video.title,
          'description': c.summary,
          'thumbnailUrl': `${SITE_URL}${c.project.video.poster}`,
          'contentUrl': `${SITE_URL}${c.project.video.src}`,
          'uploadDate': projectsSeo.videoUploadDate,
        },
      },
    }) as Record<string, unknown>).concat(brandingProjects.map((b, i) => ({
      '@type': 'ListItem',
      'position': projectChapters.length + i + 1,
      'url': `${SITE_URL}/projects#branding-${b.slug}`,
      'item': {
        '@type': 'CreativeWork',
        'name': `${b.client} — ${b.category}`,
        'genre': 'Branding',
        'description': `${b.category} for ${b.client}: ${b.chapters.map(c => c.name).join(', ')}.`,
        'creator': { '@id': `${SITE_URL}/#organization` },
        'image': `${SITE_URL}${slideSrc(b.slug, 1, 1600)}`,
      },
    }))) as never,
  }),
])
</script>

<template>
  <div class="pj" :data-tone="tone">
    <div class="pj__atmos" aria-hidden="true">
      <span class="pj__light pj__light--blue" />
      <span class="pj__light pj__light--teal" />
      <span class="pj__grid" />
    </div>

    <ProjectsHero />
    <ProjectIndex @tone="previewTone = $event" />

    <template v-for="(c, i) in projectChapters" :key="c.anchor">
      <ProjectChapter :chapter="c" :total="total" @active="active = $event" />
      <ProjectTransition
        v-if="projectChapters[i + 1]"
        :from="c" :to="projectChapters[i + 1]!" @active="active = $event"
      />
    </template>

    <!-- the second dimension of the work: brand identity (lib/content/branding-projects.ts) -->
    <BrandingExperience />

    <CapabilityBridge />
    <ProjectsCta />

    <ProjectsRail :active="active" />
  </div>
</template>
