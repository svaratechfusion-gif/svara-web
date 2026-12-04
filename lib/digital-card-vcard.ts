import type { DigitalContact } from './content/digital-cards'

function escapeText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

/** Fold at 75 UTF-8 octets, including the continuation space. */
function fold(line: string) {
  const encoder = new TextEncoder()
  let folded = ''
  let width = 0
  for (const character of line) {
    const length = encoder.encode(character).length
    if (width + length > 75) {
      folded += '\r\n '
      width = 1
    }
    folded += character
    width += length
  }
  return folded
}

export function createVCard(contact: DigitalContact) {
  const { street, city, region, postalCode, country } = contact.address
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${[contact.lastName, contact.firstName, '', '', ''].map(escapeText).join(';')}`,
    `FN:${escapeText(`${contact.firstName} ${contact.lastName}`)}`,
    `ORG:${escapeText(contact.company)}`,
    `TITLE:${escapeText(contact.title)}`,
    `TEL;TYPE=WORK,VOICE:${contact.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${contact.email}`,
    `ADR;TYPE=WORK:${['', '', street, city, region, postalCode, country].map(escapeText).join(';')}`,
    `URL;TYPE=WORK:${contact.website}`,
    `item1.URL:${contact.instagram.url}`,
    'item1.X-ABLabel:Instagram',
    `item2.URL:${contact.linkedin}`,
    'item2.X-ABLabel:LinkedIn',
    `NOTE:${escapeText(`Instagram: ${contact.instagram.url}\nLinkedIn: ${contact.linkedin}`)}`,
    'END:VCARD',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}
