import type { GlobalConfig } from 'payload'

import { drafts } from '../lib/drafts'
import { revalidateSite } from '../lib/revalidate'
import { syncUsageHook } from '../lib/usage'

export const Home: GlobalConfig = {
  slug: 'home',
  admin: { group: 'Pages' },
  access: { read: () => true },
  versions: drafts,
  hooks: { afterChange: [revalidateSite, syncUsageHook] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            {
              name: 'heroPhotos',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              admin: {
                description:
                  'The prints that fly through the tunnel, in order. The first ten also flick past in the loader. Clicking one offers a link to the gallery it belongs to.',
              },
            },
          ],
        },
        {
          label: 'Intro',
          fields: [
            { name: 'introHeading', type: 'textarea', required: true },
            { name: 'introLine', label: 'Availability line', type: 'textarea' },
          ],
        },
        {
          label: 'Selected work',
          fields: [
            {
              name: 'featured',
              type: 'relationship',
              relationTo: 'galleries',
              admin: { description: 'The gallery shown before anyone hovers a row.' },
            },
          ],
        },
        {
          label: 'The Studio',
          fields: [
            { name: 'studioLabel', type: 'text', defaultValue: 'THE STUDIO' },
            { name: 'studioHeading', type: 'textarea', required: true },
            {
              name: 'studioParagraphs',
              type: 'array',
              labels: { singular: 'Paragraph', plural: 'Paragraphs' },
              fields: [{ name: 'text', type: 'textarea', required: true }],
            },
            { name: 'studioPhoto', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
