import { fileURLToPath } from "node:url";

import { SITE_URL, ORGANIZATION_NAME, DEFAULT_LOGO } from "./lib/seo/site";
import { COOKIE_POLICY_VERSION } from "./lib/content/cookies";
import { founderCard } from "./lib/content/digital-cards";

// ── GOOGLE CONSENT MODE v2 ────────────────────────────────────────────────
// One inline script, emitted into <head> BEFORE the GTM loader, that does two
// things in a single synchronous pass:
//
//   1. Sets the DEFAULT to denied for every non-essential storage type, so the
//      container cannot fire a measuring tag for a visitor who has not agreed.
//   2. Restores a RETURNING visitor's stored decision, so their preference is
//      already in the dataLayer before gtm.js is even requested.
//
// Because step 2 is synchronous and happens here, `wait_for_update` is
// deliberately omitted — it exists for CMPs that resolve consent asynchronously
// and would otherwise delay every tag on every page load for nothing.
//
// THE COOKIE IS RE-PARSED HERE rather than read through useConsent(), because
// this has to run before any application module does. Its three validity checks
// mirror `decode()` in app/composables/useConsent.ts and MUST be kept in step
// with it: a record this script trusted but the app rejected would grant
// consent while the banner was still on screen asking for it.
const CONSENT_COOKIE_MAX_AGE_MS = 60 * 60 * 24 * 365 * 1000;
/**
 * GOOGLE TAG MANAGER CONTAINER.
 *
 * Sourced from NUXT_PUBLIC_GTM_ID so the container is not hardcoded, with the
 * live container as the default so an unset environment still ships the working
 * measurement path rather than silently losing all analytics.
 *
 * READ AT BUILD TIME, DELIBERATELY. The loader has to sit in <head>, ahead of
 * the app, so Consent Mode defaults are in the dataLayer before the container
 * can act — and `app.head` is static config. Moving GTM into a runtime plugin
 * would buy per-request switching nobody needs (you do not change container per
 * request) at the cost of the ordering guarantee that makes this correct. On
 * Vercel the variable is present at build, which is where it is needed.
 *
 * The ID is public by design — it appears in the page source of every site using
 * GTM — so this is about configurability, not secrecy.
 */
/**
 * VERCEL ANALYTICS + SPEED INSIGHTS.
 *
 * These are the exact scripts @vercel/analytics and @vercel/speed-insights
 * inject, added directly rather than through the packages — and that is a
 * deviation from the brief, so here is the evidence for it.
 *
 * Both packages declare `vue-router@^4` as a peer. Nuxt 4.4.8 ships vue-router
 * 5, so npm refuses the install; forcing it with legacy-peer-deps installs, but
 * changes hoisting enough that @nuxtjs/seo's transitive @unhead/vue no longer
 * resolves and `nuxt prepare` dies with:
 *
 *     Cannot find module '@unhead/vue/utils'
 *     Could not resolve nuxt-seo-utils (specified as a dependency of @nuxtjs/seo)
 *
 * The two packages and @nuxtjs/seo cannot currently coexist under npm. Rather
 * than break the SEO module — the more important of the two here — the scripts
 * are loaded the way Vercel documents for frameworks without a package.
 *
 * ENVIRONMENT-AWARE BY CONSTRUCTION. Both endpoints are served by the Vercel
 * platform itself; they do not exist locally or on any other host, so a dev
 * server simply 404s them and cannot pollute production data. No consent gate is
 * applied: neither script sets a cookie or a client identifier, and both are
 * first-party — they are covered by `necessary`, like the platform's own logs.
 *
 * Neither touches the dataLayer, so neither can double-fire anything GTM sends.
 *
 * Revisit when Vercel widens the vue-router peer range — the modules are the
 * better long-term answer.
 */
const VERCEL_INSIGHTS = [
  { src: "/_vercel/insights/script.js", defer: true, tagPosition: "bodyClose" as const },
  { src: "/_vercel/speed-insights/script.js", defer: true, tagPosition: "bodyClose" as const },
];

const GTM_ID = (process.env.NUXT_PUBLIC_GTM_ID || "GTM-KJ3LR4RJ").trim();

/** A container is only loaded when the ID actually looks like one. */
const GTM_ENABLED = /^GTM-[A-Z0-9]+$/.test(GTM_ID);

const CONSENT_MODE_BOOTSTRAP = [
  "window.dataLayer=window.dataLayer||[];",
  "function gtag(){dataLayer.push(arguments);}",
  "gtag('consent','default',{",
  "ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',",
  "analytics_storage:'denied',functionality_storage:'denied',",
  "personalization_storage:'denied',security_storage:'granted'});",
  "try{var m=document.cookie.match(/(?:^|;\\s*)svara_consent=([^;]*)/);",
  "if(m){var p=decodeURIComponent(m[1]).split('~');",
  "if(p[0]==='1'&&p[1]===" + JSON.stringify(COOKIE_POLICY_VERSION),
  "&&Date.now()-Number(p[2])<" + CONSENT_COOKIE_MAX_AGE_MS + "){",
  "gtag('consent','update',{",
  // analytics → analytics_storage. functional → the two behavioural stores.
  "analytics_storage:p[3]==='1'?'granted':'denied',",
  "functionality_storage:p[4]==='1'?'granted':'denied',",
  "personalization_storage:p[4]==='1'?'granted':'denied',",
  // The four advertising signals are granted by `marketing` ALONE. Accepting
  // analytics must never turn on ad personalisation.
  "ad_storage:p[5]==='1'?'granted':'denied',",
  "ad_user_data:p[5]==='1'?'granted':'denied',",
  "ad_personalization:p[5]==='1'?'granted':'denied'});}}}catch(e){}",
].join("");

export default defineNuxtConfig({
  compatibilityDate: "2026-07-06",
  devtools: { enabled: true },
  css: ["~/assets/css/terminal.css", "~~/styles/design-tokens.css", "~~/styles/consoles.css", "~~/styles/home-experience.css", "~~/styles/products-experience.css", "~~/styles/tech.css", "~~/styles/asme.css", "~~/styles/px.css", "~~/styles/system.css", "~~/styles/evolve.css", "~~/styles/ecosystem-world.css", "~~/styles/product-systems.css", "~~/styles/product-scene.css", "~~/styles/investors-dark.css", "~~/styles/global-font.css", "~~/styles/hero-heading.css", "~~/styles/svara-controls.css", "~~/styles/svara-instrument.css", "~~/styles/divisions-halftone.css", "~~/styles/ecosystem-clarix.css", "~~/styles/investors-synapse.css", "~~/styles/contact-noema.css", "~~/styles/consent.css", "~~/styles/stride.css", "~~/styles/architecture-authkit.css", "~~/styles/technology-raycast.css", "~~/styles/industries-impilo.css", "~~/styles/home-director.css", "~~/styles/home-work.css", "~~/styles/home-branding.css", "~~/styles/projects.css", "~~/styles/projects-branding.css", "~~/styles/about-huly.css", "~~/styles/careers-harness.css", "~~/styles/blog-phantom.css", "~~/styles/contact-eleven.css", "~~/styles/svara-shapes.css"],
  vite: {
    resolve: {
      alias: {
        '~/': fileURLToPath(new URL('./app/', import.meta.url)),
      },
    },
    // The React control-room (lib/consoles) and the React Three Fiber renderer
    // (lib/renderer) were removed in Phase 3: both were unreachable from every
    // route, and between them they carried most of the repository's type errors
    // and the whole React runtime. The JSX transform exclusions, the two classic-
    // JSX transform plugins and the React pre-bundle that existed only to serve
    // them went with them. The site's WebGL is raw Three.js — see lib/gl/engine.ts.
  },
  // React components (vendored, consoles, renderer) are not our Vue code —
  // keep them out of vue-tsc since they compile with the classic React JSX
  // transform and their types would conflict with Vue's JSX types.
  typescript: {
    tsConfig: { exclude: ['../lib/vendor/**'] },
  },
  components: [{ path: "~/components", pathPrefix: false }],
  app: {
    head: {
      // Favicons / touch icons / manifest — all served from the official
      // brand folder (public/brand/logo). No duplicate icon assets elsewhere.
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/brand/logo/svara-icon.svg" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/brand/logo/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/brand/logo/favicon-16.png" },
        { rel: "icon", type: "image/png", sizes: "48x48", href: "/brand/logo/favicon-48.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/brand/logo/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        // Global type — Space Mono (the investors "SynapseX" hero typeface) is now the
        // site-wide face for every heading, subheading and body (see styles/global-font.css).
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap",
        },
        {
          // Space Grotesk is the substitute the architecture page's style reference
          // names for its display face (aeonikPro). Inter and JetBrains Mono — its
          // body and eyebrow substitutes — already ship via @fontsource in
          // app/assets/css/terminal.css, so this is the only face to fetch.
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500&display=swap",
        },
      ],

      // ── ANALYTICS ───────────────────────────────────────────────────────
      // ONE measurement path, and only one:
      //
      //     SVARA  →  GTM (NUXT_PUBLIC_GTM_ID)  →  GA4
      //
      // GA4 is configured as a tag INSIDE the container. There is deliberately
      // no gtag.js snippet here: a direct install alongside a GA4 tag in GTM
      // sends two page_view hits per load and doubles every traffic number.
      // Nothing in this codebase may send to G-YNLSY6VW80 independently.
      //
      // The container comes from NUXT_PUBLIC_GTM_ID — see GTM_ID above.
      script: [
        {
          // FIRST, ALWAYS. Consent Mode defaults have to be in the dataLayer
          // before the container can act, so this entry precedes the loader
          // below and nothing may be inserted between them. It is emitted even
          // without a container: the defaults are what protect the visitor if a
          // tag is ever added, and they cost one inline function.
          innerHTML: CONSENT_MODE_BOOTSTRAP,
          tagPosition: "head",
        },
        // Only when a valid container ID exists. Spread rather than a ternary so
        // no empty <script> is emitted when analytics is off.
        ...(GTM_ENABLED
          ? [{
              // `innerHTML`, not `src`: this is Google's official bootstrap,
              // which creates the real gtm.js tag itself.
              innerHTML:
                "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':"
                + "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],"
                + "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src="
                + "'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);"
                + `})(window,document,'script','dataLayer','${GTM_ID}');`,
              // In <head>, before the app renders, so GTM is initialised for the
              // very first page view.
              tagPosition: "head" as const,
            }]
          : []),
        // Vercel's own measurement, deferred and at the end of <body> so it
        // cannot compete with the app's first paint. See VERCEL_INSIGHTS above.
        ...VERCEL_INSIGHTS,
      ],
      // The noscript fallback belongs immediately after the opening <body>.
      // `tagPosition: "bodyOpen"` is how Nuxt expresses that; the app's markup
      // renders after it, so nothing in the UI moves.
      noscript: GTM_ENABLED
        ? [{
            innerHTML:
              `<iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"`
              + ' height="0" width="0" style="display:none;visibility:hidden"></iframe>',
            tagPosition: "bodyOpen" as const,
          }]
        : [],
    },
  },
  /**
   * MODULES.
   *
   * @vercel/analytics and @vercel/speed-insights are Nuxt MODULES, not
   * components to mount by hand — they register their own client plugin, so
   * there is nothing to add to app.vue and no hydration surface of our own.
   *
   * Both are environment-aware by design: the injected script points at
   * /_vercel/insights and /_vercel/speed-insights, endpoints that only exist on
   * a Vercel deployment, so local development and previews cannot pollute
   * production data. Neither is a second analytics system — they measure traffic
   * and Core Web Vitals on Vercel's side and never touch the dataLayer, so they
   * cannot double-fire anything GTM sends.
   */
  /**
   * RECOVER FROM A STALE CHUNK INSTEAD OF SHOWING A 500.
   *
   * Vercel serves only the current deployment's hashed assets on the production
   * domain, and Google fetches a page's HTML and its subresources separately —
   * sometimes hours apart. If a redeploy lands in that window, the HTML asks for
   * a chunk hash that no longer exists, the homepage's dynamic import fails, and
   * the visitor gets Nuxt's client-side 500. Google saw exactly that and filed
   * the homepage as a soft 404:
   *
   *     Failed to fetch dynamically imported module:
   *     https://www.svaratechfusion.com/_nuxt/DVFFxrE1.js
   *
   * Reproduced by blocking that one chunk against live production: title
   * "500 - Internal Server Error | Nuxt", console "[nuxt] error caught during
   * app initialization".
   *
   * The default `automatic` cannot fix it. Its plugin reloads from
   * `router.onError`, and on a FIRST page load there is no navigation to fail —
   * the chunk dies during app init, the router never errors, and the 500 stands.
   * `automatic-immediate` reloads straight off the `app:chunkError` hook, so the
   * app fetches fresh HTML with current hashes and recovers.
   *
   * `reloadNuxtApp` guards against loops with a `nuxt:reload` sessionStorage
   * entry on a 10s TTL — at most one reload per path per ten seconds.
   *
   * This is not only a crawler fix: any visitor with a tab open across a deploy
   * hits the same 500 on their next navigation today.
   */
  experimental: {
    emitRouteChunkError: "automatic-immediate",
  },

  modules: [
    "@nuxtjs/seo",
    "@nuxt/eslint",
    "@nuxt/image",
  ],

  /**
   * IMAGE OPTIMISATION.
   *
   * The site's photographic assets are now WebP (they shipped as PNG until
   * Phase 3 — 122 MB of them, which is what made the deploy heavy). This module
   * is what stops that returning: `<NuxtImg>` derives width-appropriate variants
   * at build/request time, so a phone stops being served a 1600px asset.
   *
   * `screens` matches the breakpoints the CSS actually composes at, so a
   * generated `srcset` lines up with the layout rather than with generic
   * defaults.
   */
  image: {
    // PROVIDER 'none' IS DELIBERATE, and it is the difference between a 21 MB
    // and a 38 MB server bundle.
    //
    // The default `ipx` provider resizes at request time, which means bundling
    // sharp — 17 MB of native binaries in the serverless output — to re-optimise
    // assets that are already WebP at sensible dimensions. That is a poor trade
    // here. With 'none' the module still gives every <NuxtImg> its lazy loading,
    // intrinsic width/height (so images stop causing layout shift) and `sizes`
    // plumbing, at zero runtime weight.
    //
    // ON VERCEL, change this one line to `provider: 'vercel'` — the platform
    // then does width-appropriate resizing at the edge, which is the remaining
    // win (a phone currently receives the same asset a desktop does), and it
    // still bundles no sharp. Left unset here because the deploy target is not
    // declared anywhere in this repository.
    provider: "none",
    format: ["webp"],
    quality: 82,
    screens: {
      xs: 320, sm: 375, md: 414, lg: 768, xl: 1280, xxl: 1440, "4k": 1920,
    },
  },
  site: {
    name: ORGANIZATION_NAME,
    url: SITE_URL,
  },
  routeRules: {
    "/company": { redirect: "/about" },
    "/capabilities/sense": { redirect: "/capabilities/observe" },
    "/capabilities/think": { redirect: "/capabilities/understand" },
    "/capabilities/act": { redirect: "/capabilities/coordinate" },
    "/capabilities/learn": { redirect: "/capabilities/improve" },
    "/connect": {
      headers: { "X-Robots-Tag": "noindex, follow" },
      robots: "noindex, follow",
    },
    "/connect/**": {
      headers: { "X-Robots-Tag": "noindex, follow" },
      robots: "noindex, follow",
    },

    // ── PRODUCTION SECURITY HEADERS ────────────────────────────────────────
    // Applied to every route. Deliberately WITHOUT a Content-Security-Policy:
    // this site inlines styles and scripts through Nuxt's payload, streams video
    // from CloudFront, loads Google Fonts, posts to formsubmit.co and compiles
    // WebGL shaders — a CSP tight enough to be worth having would need
    // 'unsafe-inline' plus a long allowlist, and one mistake silently breaks the
    // 3D scenes or the contact form. It should be added later behind a
    // Report-Only rollout, not blind before a launch.
    "/**": {
      headers: {
        // stop MIME sniffing turning a mis-typed response into script
        "X-Content-Type-Options": "nosniff",
        // legacy clickjacking guard, plus its modern CSP equivalent
        "X-Frame-Options": "SAMEORIGIN",
        "Content-Security-Policy": "frame-ancestors 'self'",
        // send the origin cross-site, the full path only same-origin
        "Referrer-Policy": "strict-origin-when-cross-origin",
        // no page here uses camera, mic or geolocation
        "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
        // 2 years + preload. Safe because the production domain is HTTPS-only;
        // browsers ignore this header entirely when served over plain HTTP, so it
        // cannot lock out local development.
        "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
      },
    },

    // ── INTERNAL LAB PAGES ─────────────────────────────────────────────────
    // Prototypes kept reachable by direct URL for the team, but never indexed.
    // The header is what search engines actually obey for a route-level rule;
    // the pages also carry their own `robots` meta (see each page). They are
    // excluded from the sitemap in the `sitemap` block below.
    "/lab/**": {
      headers: { "X-Robots-Tag": "noindex, nofollow" },
      robots: "noindex, nofollow",
    },
  },
  // @nuxtjs/sitemap v8 does not auto-discover the __sitemap__ endpoint — the
  // source has to be registered. Without this the sitemap listed only the 23
  // top-level routes and every dynamic knowledge page was missing.
  sitemap: {
    sources: ["/api/__sitemap__/urls"],
    // /lab/* are internal prototypes (Helios, Resonance). They stay reachable by
    // direct URL but must not be advertised to crawlers.
    // The executive QR page is publicly reachable. Sitemap inclusion awaits indexing approval.
    exclude: ["/lab/**", "/connect", "/connect/**"],
  },
  // The single canonical Organization node for the whole site. @nuxtjs/seo emits
  // this (plus WebSite and WebPage) into one @graph with stable @ids, so page
  // schemas reference `#organization` / `#website` instead of restating them.
  // Do NOT hand-emit an Organization elsewhere — two nodes sharing an @id merge
  // unpredictably in consumers and can override the richer one.
  //
  // `sameAs` must list REAL, live profiles: it is the property search and answer
  // engines use to reconcile this entity across the web. These are the same URLs
  // the site footer links to.
  //
  // No telephone/email node: the values in lib/content/contact.ts are
  // placeholders, and a placeholder here would feed a wrong contact straight
  // into knowledge panels and assistant answers.
  schemaOrg: {
    identity: {
      type: "Organization",
      name: ORGANIZATION_NAME,
      legalName: "SVARA TechFusion Private Limited",
      url: SITE_URL,
      logo: `${SITE_URL}${DEFAULT_LOGO}`,
      description:
        "SVARA TechFusion is an AI-native enterprise technology company engineering Enterprise Intelligence Infrastructure — the connected system of sensing, reasoning, prediction, orchestration, and learning that turns fragmented enterprise data into continuously improving operational intelligence.",
      address: {
        streetAddress: "TNGO Colony Phase 2, Gachibowli",
        addressLocality: "Hyderabad",
        addressRegion: "Telangana",
        postalCode: "500032",
        addressCountry: "IN",
      },
      // Real, published values. The earlier omission was deliberate while the
      // email and phone in lib/content/contact.ts were placeholders — a
      // placeholder here feeds a wrong contact into knowledge panels.
      // Two points, because they route differently: general enquiries go to
      // contact@, and rights requests / legal notices raised by the /legal
      // documents go to legal@.
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "contact@svaratechfusion.com",
          telephone: "+917093888269",
          url: `${SITE_URL}/contact`,
          availableLanguage: ["en"],
        },
        {
          "@type": "ContactPoint",
          contactType: "legal",
          email: "legal@svaratechfusion.com",
          availableLanguage: ["en"],
        },
      ],
      sameAs: [
        founderCard.linkedin,
        "https://github.com/svaratechfusion",
        "https://x.com/svaratechfusion",
        founderCard.instagram.url,
        "https://facebook.com/svaratechfusion",
        "https://discord.gg/svaratechfusion",
      ],
    },
  },
});
