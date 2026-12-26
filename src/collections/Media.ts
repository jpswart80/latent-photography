import type { CollectionConfig } from 'payload'

import { batchName } from '../lib/batchName'
import { deleteRawClientUpload, rememberClientUpload } from '../lib/clientUpload'
import { revalidateSite } from '../lib/revalidate'
import { NOT_USED } from '../lib/usage'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos' },
  admin: {
    group: 'Content',
    description:
      'Every photo on the site. Set the focal point so crops keep the subject in frame. Deleting a photo also deletes its files from the bucket.',
    defaultColumns: ['filename', 'preview', 'alt', 'usedIn', 'updatedAt'],
  },
  access: { read: () => true },
  hooks: {
    // rememberClientUpload runs before batchName renames the file.
    beforeOperation: [rememberClientUpload, batchName],
    afterChange: [deleteRawClientUpload, revalidateSite],
    afterDelete: [revalidateSite],
  },
  fields: [
    {
      // List column only: a thumbnail that opens the photo full size.
      name: 'preview',
      label: 'Preview',
      type: 'ui',
      admin: {
        disableBulkEdit: true,
        components: { Cell: '/components/admin/PhotoPreview#PhotoPreviewCell' },
      },
    },
    {
      name: 'nameAs',
      label: 'Name files as',
      type: 'text',
      // Only used while uploading, never stored.
      virtual: true,
      admin: {
        // Virtual fields are read-only in the admin unless told otherwise.
        readOnly: false,
        placeholder: 'Gallery 06',
        description:
          'Optional. Renames the uploaded file to this plus a number, like gallery-06-001. In a bulk upload, set it once with Edit all.',
      },
    },
    {
      name: 'alt',
      label: 'Description',
      type: 'text',
      required: true,
      admin: { description: 'What is in the photo, for screen readers. One short sentence.' },
    },
    {
      name: 'usedIn',
      label: 'Used in',
      type: 'text',
      hasMany: true,
      defaultValue: [NOT_USED],
      admin: {
        readOnly: true,
        disableBulkEdit: true,
        position: 'sidebar',
        components: { Cell: '/components/admin/UsedInCell#UsedInCell' },
        description: 'Where this photo appears. Updates by itself when galleries, Home or Pricing change.',
      },
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    crop: false,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'thumb', width: 480, formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'medium', width: 1024, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1600, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'xlarge', width: 2400, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumb',
  },
}
