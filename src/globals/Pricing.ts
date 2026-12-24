import type { GlobalConfig } from 'payload'

import { revalidateSite } from '../lib/revalidate'

export const Pricing: GlobalConfig = {
  slug: 'pricing',
  admin: { group: 'Pages' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateSite] },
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
