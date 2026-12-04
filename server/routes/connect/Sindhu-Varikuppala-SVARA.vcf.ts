import { founderCard } from '~~/lib/content/digital-cards'
import { createVCard } from '~~/lib/digital-card-vcard'

export default defineEventHandler((event) => {
  setResponseHeaders(event, {
    'Content-Type': 'text/vcard; charset=utf-8',
    'Content-Disposition': `attachment; filename="${founderCard.filename}"`,
  })
  return createVCard(founderCard)
})
