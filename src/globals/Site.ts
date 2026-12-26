import type { GlobalConfig } from 'payload'

import { drafts } from '../lib/drafts'
import { revalidateSite } from '../lib/revalidate'

export const Site: GlobalConfig = {
  slug: 'site',
  label: 'Contact & footer',
  admin: { group: 'Pages' },
  access: { read: () => true },
  versions: drafts,
  hooks: { afterChange: [revalidateSite] },
  fields: [
    {
      name: 'whatsapp',
      type: 'text',
      required: true,
      defaultValue: '27679140539',
      admin: { description: 'Country code and number, digits only. Every BOOK A SHOOT button uses it.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'phoneDisplay', type: 'text', defaultValue: '067 914 0539' },
        { name: 'phoneTel', type: 'text', defaultValue: '+27679140539' },
      ],
    },
    { name: 'address', type: 'text', defaultValue: 'Johannesburg, South Africa' },
    {
      name: 'instagram',
      type: 'text',
      admin: { description: 'Full profile URL. Leave empty to hide the link.' },
    },
    {
      name: 'termsUrl',
      type: 'text',
      admin: { description: 'Link for Terms in the footer. Leave empty to hide it.' },
    },
  ],
}
