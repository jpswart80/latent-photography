import type { GlobalConfig } from 'payload'

import { drafts } from '../lib/drafts'
import { revalidateSite } from '../lib/revalidate'
import { syncUsageHook } from '../lib/usage'

export const Pricing: GlobalConfig = {
  slug: 'pricing',
  admin: { group: 'Pages' },
  access: { read: () => true },
  versions: drafts,
  hooks: { afterChange: [revalidateSite, syncUsageHook] },
  fields: [
    { name: 'heading', type: 'text', required: true, defaultValue: 'Every shoot, one rate.' },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    {
      name: 'sections',
      type: 'array',
      labels: { singular: 'Section', plural: 'Sections' },
      fields: [
        { name: 'label', type: 'text', required: true, admin: { placeholder: 'THE SHOOT' } },
        {
          name: 'items',
          type: 'array',
          labels: { singular: 'Line', plural: 'Lines' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'price', type: 'text', required: true, admin: { placeholder: 'R600 / hour' } },
              ],
            },
            { name: 'note', type: 'text' },
          ],
        },
      ],
    },
  ],
}
