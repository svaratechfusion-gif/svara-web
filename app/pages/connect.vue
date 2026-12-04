<script setup lang="ts">
import { founderCard as contact } from '~~/lib/content/digital-cards'
import { SITE_URL } from '~~/lib/seo/site'

definePageMeta({ layout: false, standaloneContactCard: true })

const canonical = `${SITE_URL}${contact.path}`
const title = `${contact.firstName} ${contact.lastName} | ${contact.title} | SVARA TechFusion`
const description = 'Connect with Sindhu Varikuppala, Founder and CEO of SVARA TechFusion Private Limited, an AI-native enterprise intelligence and digital engineering company based in Hyderabad, India.'
const image = `${SITE_URL}/og/connect.png`
const imageAlt = 'Sindhu Varikuppala, Founder & CEO of SVARA TechFusion'
const personId = `${canonical}#person`
const organizationId = `${SITE_URL}/#identity`

useSeoMeta({
  title,
  description,
  robots: 'noindex, follow',
  ogTitle: title,
  ogDescription: description,
  ogType: 'profile',
  ogUrl: canonical,
  ogImage: image,
  ogImageType: 'image/png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: imageAlt,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: image,
  twitterImageType: 'image/png',
  twitterImageAlt: imageAlt,
})

useHead({ link: [{ rel: 'canonical', href: canonical }] })

useSchemaOrg([
  defineWebPage({ '@type': 'ProfilePage', mainEntity: { '@id': personId } }),
  definePerson({
    '@id': personId,
    name: `${contact.firstName} ${contact.lastName}`,
    givenName: contact.firstName,
    familyName: contact.lastName,
    jobTitle: contact.title,
    url: canonical,
    worksFor: { '@id': organizationId },
  }),
])
</script>

<template>
  <DigitalBusinessCard :contact="contact" />
</template>
