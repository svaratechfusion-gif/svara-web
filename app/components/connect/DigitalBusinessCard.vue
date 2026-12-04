<script setup lang="ts">
import {
  ArrowRight, ArrowUpRight, Camera, Check, Copy, Download, Globe,
  Mail, MapPin, MessageCircle, Phone, Share2, X,
} from '@lucide/vue'
import { digitalCardCampaign, formatContact, officeAddress } from '~~/lib/content/digital-cards'
import type { DigitalContact } from '~~/lib/content/digital-cards'
import type { DigitalCardEvent } from '~/composables/useAnalytics'
import { SITE_URL } from '~~/lib/seo/site'

const { contact } = defineProps<{ contact: DigitalContact }>()
const route = useRoute()
const { enabled, track } = useDigitalCardAnalytics()
const openConsent = useConsentConsole()

const fullName = computed(() => `${contact.firstName} ${contact.lastName}`)
const canonical = computed(() => `${SITE_URL}${contact.path}`)
const address = computed(() => officeAddress(contact.address))
const maps = computed(() => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address.value)}`)
const project = computed(() => ({
  path: '/contact',
  query: { from: 'digital_card', ...digitalCardCampaign(route.query) },
  hash: '#form',
}))

interface ContactAction {
  label: string
  detail: string
  event: DigitalCardEvent
  href: string
  icon?: typeof Phone
  external?: true
}

const actions = computed<ContactAction[]>(() => [
  { label: 'Call Us', detail: contact.phoneDisplay, event: 'call_click', href: `tel:${contact.phone}`, icon: Phone },
  { label: 'Send Email', detail: 'Send an enquiry', event: 'email_click', href: `mailto:${contact.email}`, icon: Mail },
  ...(contact.whatsapp ? [{
    label: 'WhatsApp',
    detail: 'Start a Conversation',
    event: 'whatsapp_click' as const,
    href: `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(contact.whatsapp.message)}`,
    icon: MessageCircle,
    external: true as const,
  }] : []),
  { label: 'Explore SVARA', detail: 'Company website', event: 'website_click', href: contact.website, icon: Globe, external: true },
  { label: 'Follow on Instagram', detail: contact.instagram.handle, event: 'instagram_click', href: contact.instagram.url, icon: Camera, external: true },
  { label: 'Connect on LinkedIn', detail: 'Company profile', event: 'linkedin_click', href: contact.linkedin, external: true },
])

onMounted(() => {
  let viewed = false
  watch(enabled, (allowed) => {
    if (!allowed || viewed) return
    viewed = true
    track('digital_card_view')
  }, { immediate: true })
})

const notice = ref('')
const saved = ref(false)
const copied = ref(false)
let noticeTimer: ReturnType<typeof setTimeout> | undefined

function showNotice(message: string) {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = ''
    saved.value = false
    copied.value = false
  }, 3500)
}

onBeforeUnmount(() => clearTimeout(noticeTimer))

function saveContact() {
  track('save_contact_click')
  saved.value = true
  showNotice('Contact file requested. Open it to add Sindhu to your contacts.')
}

const copyDialog = ref<HTMLDialogElement | null>(null)
const copyField = ref<HTMLTextAreaElement | null>(null)
const manualText = ref('')
const manualTitle = ref('')

async function copyText(value: string, title: string, confirmation: string) {
  try {
    await navigator.clipboard.writeText(value)
    showNotice(confirmation)
    return true
  }
  catch {
    manualText.value = value
    manualTitle.value = title
    await nextTick()
    copyDialog.value?.showModal()
    copyField.value?.focus()
    copyField.value?.select()
    return false
  }
}

async function copyContact() {
  track('copy_contact_click')
  copied.value = await copyText(formatContact(contact), 'Copy Contact Details', 'Contact details copied.')
}

async function shareCard() {
  track('share_contact_click')
  try {
    if (navigator.share) {
      await navigator.share({ title: `${fullName.value} | SVARA TechFusion`, url: canonical.value })
      return
    }
  }
  catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return
  }
  await copyText(canonical.value, 'Share Digital Card', 'Digital card link copied.')
}
</script>

<template>
  <div class="business-card">
    <div class="business-card__frame">
      <header class="business-card__header">
        <NuxtLink to="/" no-prefetch aria-label="SVARA TechFusion home">
          <img src="/brand/logo/svara-logo-no-tagline.svg" alt="SVARA TechFusion" width="133" height="56">
        </NuxtLink>
        <button class="business-card__utility business-card__share" type="button" aria-label="Share Digital Card" @click="shareCard">
          <Share2 :size="16" aria-hidden="true" />
          <span>Share <span class="business-card__share-long">Digital Card</span></span>
        </button>
      </header>

      <main>
        <section class="business-card__hero" aria-labelledby="card-name">
          <div class="business-card__identity">
            <p class="business-card__eyebrow">AI-Native Enterprise Intelligence</p>
            <h1 id="card-name">
              <span>{{ contact.firstName }}</span> <span>{{ contact.lastName }}</span>
            </h1>
            <p class="business-card__role">{{ contact.title }}</p>
            <p class="business-card__company">{{ contact.company }}</p>
            <div class="business-card__controls">
              <a class="business-card__button" :href="`${contact.path}/${contact.filename}`" :download="contact.filename" @click="saveContact">
                <component :is="saved ? Check : Download" :size="20" aria-hidden="true" />
                Save Contact
                <ArrowRight class="business-card__button-arrow" :size="19" aria-hidden="true" />
              </a>
              <button class="business-card__utility business-card__copy" type="button" aria-label="Copy Contact Details" @click="copyContact">
                <component :is="copied ? Check : Copy" :size="18" aria-hidden="true" />
                <span>Copy Details</span>
              </button>
            </div>
          </div>

          <div class="business-card__art" aria-hidden="true">
            <div class="business-card__trace business-card__trace--horizontal" />
            <div class="business-card__trace business-card__trace--vertical" />
            <div class="business-card__orbit business-card__orbit--outer" />
            <div class="business-card__orbit business-card__orbit--middle" />
            <div class="business-card__orbit business-card__orbit--inner" />
            <div class="business-card__mark">
              <img src="/brand/logo/svara-icon.svg" alt="" width="316" height="316">
            </div>
          </div>
        </section>

        <section class="business-card__contacts" aria-labelledby="contact-options">
          <h2 id="contact-options">Connect with SVARA</h2>
          <ul class="business-card__actions">
            <li v-for="action in actions" :key="action.event">
              <a
                class="business-card__action"
                :href="action.href"
                :target="action.external ? '_blank' : undefined"
                :rel="action.external ? 'noopener noreferrer' : undefined"
                @click="track(action.event)"
              >
                <span class="business-card__icon">
                  <component :is="action.icon" v-if="action.icon" :size="20" aria-hidden="true" />
                  <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
                </span>
                <ArrowUpRight class="business-card__action-arrow" :size="18" aria-hidden="true" />
                <strong>{{ action.label }}</strong>
                <span class="business-card__detail">{{ action.detail }}</span>
              </a>
            </li>
          </ul>
        </section>

        <section class="business-card__office" aria-labelledby="office-heading">
          <span class="business-card__icon"><MapPin :size="22" aria-hidden="true" /></span>
          <div>
            <h2 id="office-heading">Visit our office</h2>
            <address>{{ address }}</address>
          </div>
          <a class="business-card__utility" :href="maps" target="_blank" rel="noopener noreferrer" @click="track('directions_click')">
            Get Directions <ArrowUpRight :size="17" aria-hidden="true" />
          </a>
        </section>

        <section class="business-card__project" aria-labelledby="project-heading">
          <div>
            <h2 id="project-heading">Let's Build What's Next.</h2>
            <p>From AI-powered enterprise systems to custom software, digital engineering and intelligent business transformation, SVARA helps organisations build connected technology ecosystems.</p>
          </div>
          <NuxtLink class="business-card__button" :to="project" no-prefetch @click="track('project_enquiry_click')">
            Discuss Your Project <ArrowRight :size="19" aria-hidden="true" />
          </NuxtLink>
        </section>
      </main>

      <footer class="business-card__footer">
        <p>{{ contact.tagline }}</p>
        <button class="business-card__privacy" type="button" @click="openConsent = true">Cookie preferences</button>
      </footer>
    </div>

    <div class="business-card__announcer" role="status" aria-live="polite">{{ notice }}</div>
    <Transition>
      <div v-if="notice" class="business-card__toast" aria-hidden="true">
        <Check :size="19" /> {{ notice }}
      </div>
    </Transition>

    <dialog ref="copyDialog" class="business-card__dialog" aria-labelledby="manual-copy-title">
      <form method="dialog">
        <h2 id="manual-copy-title">{{ manualTitle }}</h2>
        <button class="business-card__utility" type="submit" aria-label="Close"><X :size="20" aria-hidden="true" /></button>
      </form>
      <label for="manual-copy-text">Copy the selected text.</label>
      <textarea id="manual-copy-text" ref="copyField" :value="manualText" readonly rows="5" />
    </dialog>
  </div>
</template>

<style scoped src="./digital-business-card.css"></style>
