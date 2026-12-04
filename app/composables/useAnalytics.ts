/**
 * GA4 EVENTS — the one way this application talks to analytics.
 *
 * THE MEASUREMENT PATH IS UNCHANGED, AND SINGULAR:
 *
 *     SVARA  →  dataLayer  →  GTM  →  GA4
 *
 * Nothing here loads a tag, calls gtag(), or knows a GA4 measurement ID. Events
 * are pushed to the dataLayer and GTM decides what becomes a GA4 event. That is
 * what keeps the site from ever sending a second, competing hit — the failure
 * this architecture was built to avoid.
 *
 * PAGE_VIEW IS NOT HERE, DELIBERATELY. GTM's Google tag fires page_view on
 * container load, and its "Pages" History Change trigger covers Nuxt's
 * client-side navigation. Adding a manual page_view push would double every
 * traffic number on every route change — precisely the bug the direct-GA4
 * removal was meant to prevent. If History Change is ever turned OFF in the
 * container, this is the file to add it to, and the container is the thing to
 * check first.
 *
 * NO PERSONAL DATA. EVER. The helpers below take a fixed, narrow shape per
 * event; none of them accepts free text from a form field. `contact_submit`
 * records that a submission happened and which form it was — never a name, an
 * email address, a phone number or a message body. If a future caller needs to
 * pass something richer, the answer is a new named field with a documented
 * value set, not a loosened type.
 *
 * CONSENT IS ALREADY HANDLED, ABOVE THIS LAYER. Consent Mode v2 defaults are in
 * the dataLayer before GTM loads (see nuxt.config), and useConsent signals
 * updates. Pushing an event while analytics_storage is denied is not a leak:
 * Google's own consent machinery handles the existing site events. The
 * digital card also checks that same consent record before pushing its custom
 * events, so the new measurement starts only after analytics opt-in.
 */

import { digitalCardCampaign } from '~~/lib/content/digital-cards'

export type DigitalCardEvent =
  | 'digital_card_view'
  | 'save_contact_click'
  | 'call_click'
  | 'email_click'
  | 'whatsapp_click'
  | 'website_click'
  | 'instagram_click'
  | 'linkedin_click'
  | 'directions_click'
  | 'share_contact_click'
  | 'copy_contact_click'
  | 'project_enquiry_click'
  | 'project_enquiry_submit'

/** Events this application is allowed to send. Adding one is a deliberate act. */
export type SvaraEvent =
  | 'navigation_click'
  | 'cta_click'
  | 'contact_submit'
  | 'outbound_click'
  | 'product_view'
  | 'division_view'
  | 'assistant_open'
  | 'assistant_message'
  | DigitalCardEvent

/**
 * Every payload field the site may send. Deliberately closed and deliberately
 * dull — a string union rather than `Record<string, unknown>`, so no caller can
 * quietly start sending something personal.
 */
interface EventPayload {
  /** Where the interaction happened: 'header', 'footer', 'hero', 'section'. */
  location?: string
  /** The visible label of the thing clicked. UI copy, never user input. */
  label?: string
  /** Destination path or external host — never a URL carrying query params. */
  destination?: string
  /** Product / division slug. */
  slug?: string
  /** Which form. Not its contents. */
  form?: string
  /** Outcome of a submission: 'success' | 'error'. */
  outcome?: 'success' | 'error'
  /** Ordinal of a message in a session — a count, not content. */
  index?: number
  utm_source?: 'business_card'
  utm_medium?: 'qr'
  utm_campaign?: 'executive_networking'
}

interface DataLayerEntry extends EventPayload {
  event: SvaraEvent
}

function push(entry: DataLayerEntry): void {
  if (typeof window === 'undefined') return
  const w = window as unknown as { dataLayer?: unknown[] }
  // GTM creates dataLayer, but an event can fire before the container is up —
  // the array is safe to create early and GTM will read what is already in it.
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push(entry)
}

/**
 * Strips anything that could carry a person out of a destination before it is
 * sent: query strings and fragments. `/contact?email=a@b.com` becomes
 * `/contact`.
 */
function safeDestination(raw: string): string {
  try {
    const u = raw.startsWith('http') ? new URL(raw) : null
    return u ? `${u.protocol}//${u.host}${u.pathname}` : raw.split(/[?#]/)[0] || raw
  }
  catch { return raw.split(/[?#]/)[0] || raw }
}

export function useAnalytics() {
  return {
    /** A link in the global navigation or footer. */
    navigationClick(label: string, destination: string, location: 'header' | 'footer' = 'header') {
      push({ event: 'navigation_click', label, destination: safeDestination(destination), location })
    },

    /** A primary call to action. `location` says which section it sat in. */
    ctaClick(label: string, location: string, destination?: string) {
      push({
        event: 'cta_click', label, location,
        ...(destination ? { destination: safeDestination(destination) } : {}),
      })
    },

    /**
     * A contact form submission. Takes the form's NAME and the outcome — never
     * a field value. See the header note.
     */
    contactSubmit(form: string, outcome: 'success' | 'error') {
      push({ event: 'contact_submit', form, outcome })
    },

    /** A link leaving the site. Host and path only. */
    outboundClick(destination: string, label?: string) {
      push({ event: 'outbound_click', destination: safeDestination(destination), ...(label ? { label } : {}) })
    },

    /** A product detail page became visible. */
    productView(slug: string) {
      push({ event: 'product_view', slug })
    },

    /** A division detail page became visible. */
    divisionView(slug: string) {
      push({ event: 'division_view', slug })
    },

    /** The assistant overlay was opened. */
    assistantOpen(location = 'floating-trigger') {
      push({ event: 'assistant_open', location })
    },

    /**
     * A message was sent to the assistant. The COUNT of the message in this
     * session, never the message. Content is the one thing that must not leave.
     */
    assistantMessage(index: number) {
      push({ event: 'assistant_message', index })
    },
  }
}

export function useDigitalCardAnalytics() {
  const consent = useConsent()
  const route = useRoute()
  const enabled = computed(() => consent.allows('analytics'))

  function track(event: DigitalCardEvent) {
    if (!enabled.value) return
    push({
      event,
      location: 'digital_card',
      ...digitalCardCampaign(route.query),
      ...(event === 'project_enquiry_submit' ? { form: 'contact', outcome: 'success' } : {}),
    })
  }

  return { enabled, track }
}
