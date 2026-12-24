// Loads the design canvas content into an empty database.
// Run: npm run seed   (add SEED_FORCE=1 to wipe and reload)
import config from '@payload-config'
import path from 'path'
import { getPayload } from 'payload'

import { GALLERIES, HERO, PHOTOS, STUDIO_PHOTO } from './data'

const payload = await getPayload({ config })
const dir = path.resolve(process.cwd(), 'seed/photos')

const existing = await payload.count({ collection: 'galleries' })
if (existing.totalDocs > 0 && !process.env.SEED_FORCE) {
  payload.logger.info('Galleries already exist. Nothing seeded. Use SEED_FORCE=1 to wipe and reload.')
  process.exit(0)
}
if (process.env.SEED_FORCE) {
  await payload.delete({ collection: 'galleries', where: { id: { exists: true } } })
  await payload.delete({ collection: 'media', where: { id: { exists: true } } })
}

const ids: Record<string, number> = {}
for (const [key, { alt, pos }] of Object.entries(PHOTOS)) {
  const doc = await payload.create({
    collection: 'media',
    data: { alt, focalX: pos[0], focalY: pos[1] },
    filePath: path.join(dir, `${key}.jpg`),
  })
  ids[key] = doc.id
  payload.logger.info(`Photo: ${alt}`)
}

const galleryIds: Record<string, number> = {}
for (const g of GALLERIES) {
  const doc = await payload.create({
    collection: 'galleries',
    data: {
      title: g.title,
      slug: g.slug,
      category: g.category,
      date: new Date(g.date).toISOString(),
      photos: g.photos.map(([k, shape]) => ({ image: ids[k], shape: shape as '1.5' })),
      cover: ids[g.cover],
      previewSmall: ids[g.preview[0]],
      previewLarge: ids[g.preview[1]],
    },
  })
  galleryIds[g.slug] = doc.id
  payload.logger.info(`Gallery: ${g.title}`)
}

await payload.updateGlobal({
  slug: 'home',
  data: {
    heroPhotos: HERO.map((k) => ids[k]),
    introHeading: 'Latent Photography captures [people, places, things] for [who you work with].',
    introLine: 'Currently booking [types of shoot] from [month, year]. [Your city] and [where you travel].',
    featured: galleryIds['03'],
    studioLabel: 'THE STUDIO',
    studioHeading: '[How you work, in six words or so.]',
    studioParagraphs: [
      { text: '[What a shoot with you is like: crew size, light, how it starts. Two or three sentences in your own voice.]' },
      { text: '[What you take on and for whom: portraits, stories, campaigns, still life. Say where you are based and how far you travel.]' },
    ],
    studioPhoto: ids[STUDIO_PHOTO],
  },
})

await payload.updateGlobal({
  slug: 'pricing',
  data: {
    heading: 'Every shoot, one rate.',
    photo: ids[STUDIO_PHOTO],
    sections: [
      {
        label: 'THE SHOOT',
        items: [
          { name: 'Portrait, fashion or editorial', price: 'R600 / hour', note: 'Book the hours you need. Most shoots take one to three.' },
          { name: 'Edited photos', price: '15+', note: 'More when you book more hours.' },
          { name: 'Ready in', price: 'About a week' },
        ],
      },
      {
        label: 'EXTRAS',
        items: [
          { name: 'Extra hour', price: 'R600' },
          { name: 'Extra edited photo', price: 'R75 each' },
          { name: 'Photos back sooner', price: 'R300', note: 'In 3 working days.' },
        ],
      },
    ],
  },
})

await payload.updateGlobal({
  slug: 'site',
  data: {
    whatsapp: '27679140539',
    phoneDisplay: '067 914 0539',
    phoneTel: '+27679140539',
    address: 'Johannesburg, South Africa',
  },
})

payload.logger.info('Seed done.')
process.exit(0)
