import { SITE_URL } from '../seo/site'

export interface DigitalContact {
  path: string
  filename: string
  firstName: string
  lastName: string
  title: string
  company: string
  tagline: string
  website: string
  email: string
  phone: string
  phoneDisplay: string
  address: {
    street: string
    city: string
    region: string
    postalCode: string
    country: string
  }
  instagram: { url: string, handle: string }
  linkedin: string
  /** Publish only after confirming the number on WhatsApp. */
  whatsapp?: { number: string, message: string }
}

export const founderCard: DigitalContact = {
  path: '/connect',
  filename: 'Sindhu-Varikuppala-SVARA.vcf',
  firstName: 'Sindhu',
  lastName: 'Varikuppala',
  title: 'Founder & CEO',
  company: 'SVARA TechFusion Private Limited',
  tagline: 'Own the Stack. Own the Future.',
  website: `${SITE_URL}/`,
  email: 'sindhuvarikuppala.ceo@svaratechfusion.com',
  phone: '+917093888369',
  phoneDisplay: '+91 7093888369',
  address: {
    street: 'TNGO Colony Phase 2, Gachibowli',
    city: 'Hyderabad',
    region: 'Telangana',
    postalCode: '500032',
    country: 'India',
  },
  instagram: {
    url: 'https://www.instagram.com/svaratechfusion/',
    handle: '@svaratechfusion',
  },
  linkedin: 'https://www.linkedin.com/company/116494198/',
  whatsapp: {
    number: '917093888369',
    message: 'Hello SVARA TechFusion, I would like to know more about your services and explore potential business opportunities.',
  },
}

export function officeAddress({ street, city, region, postalCode, country }: DigitalContact['address']) {
  return [street, city, `${region} ${postalCode}`, country].join(', ')
}

export function formatContact(contact: DigitalContact): string {
  return [
    `${contact.firstName} ${contact.lastName}`,
    `${contact.title} · ${contact.company}`,
    contact.phoneDisplay,
    contact.email,
    contact.website,
    officeAddress(contact.address),
    `Instagram: ${contact.instagram.url}`,
    `LinkedIn: ${contact.linkedin}`,
  ].join('\n')
}

const EXECUTIVE_CAMPAIGN = {
  utm_source: 'business_card',
  utm_medium: 'qr',
  utm_campaign: 'executive_networking',
} as const

/** Forward only known campaign values, never arbitrary URL parameters. */
export function digitalCardCampaign(query: Record<string, unknown>) {
  const { utm_source, utm_medium, utm_campaign } = EXECUTIVE_CAMPAIGN
  return query.utm_source === utm_source && query.utm_medium === utm_medium
    && query.utm_campaign === utm_campaign ? EXECUTIVE_CAMPAIGN : undefined
}
