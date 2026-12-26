import type { CollectionConfig } from 'payload'

import { addPhotos } from '../lib/addPhotos'
import { drafts, publishedOrEditor } from '../lib/drafts'
import { revalidateSite } from '../lib/revalidate'
import { syncUsageHook } from '../lib/usage'

export const Galleries: CollectionConfig = {
  slug: 'galleries',
  orderable: true,
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'date', 'updatedAt'],
    description: 'Drag rows to change the order galleries appear in across the site.',
  },
  access: { read: publishedOrEditor },
  versions: drafts,
  hooks: {
    beforeValidate: [addPhotos],
    afterChange: [revalidateSite, syncUsageHook],
    afterDelete: [revalidateSite, syncUsageHook],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true, admin: { placeholder: 'Gallery 06' } },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'The address: /gallery/<slug>. For example 06.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'category', type: 'text', required: true, admin: { placeholder: 'Portrait' } },
        {
          name: 'date',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MM/yyyy' } },
        },
      ],
    },
    {
      name: 'addPhotos',
      label: 'Add photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      virtual: true,
      admin: {
        // Virtual fields are read-only in the admin unless told otherwise.
        readOnly: false,
        description:
          'Pick several photos at once, or upload new ones. On save they move to the end of Photos below.',
      },
    },
    {
      name: 'photos',
      type: 'array',
      // Not `required`, so a new gallery can be saved with only "Add photos" filled.
      validate: (value: unknown, { data }: { data: Partial<{ addPhotos: unknown[] }> }) =>
        (Array.isArray(value) && value.length) || data?.addPhotos?.length
          ? true
          : 'Add at least one photo.',
      labels: { singular: 'Photo', plural: 'Photos' },
      admin: { description: 'In order. The masonry fills left to right, shortest column first.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', required: true },
            {
              name: 'shape',
              type: 'select',
              defaultValue: 'original',
              admin: { description: 'The tile shape in the masonry.' },
              options: [
                { label: 'As shot', value: 'original' },
                { label: 'Tall 2:3', value: '1.5' },
                { label: 'Tall 4:5', value: '1.25' },
                { label: 'Tall 5:6', value: '1.2' },
                { label: 'Square', value: '1' },
                { label: 'Wide 3:2', value: '0.6667' },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Covers',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'cover',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Thumbnail in the menu. Defaults to the first photo.' },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'previewSmall',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Home, Selected work: the smaller tile. Defaults to photo 1.' },
            },
            {
              name: 'previewLarge',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Home, Selected work: the bigger tile. Defaults to photo 2.' },
            },
          ],
        },
      ],
    },
  ],
}
