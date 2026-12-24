import { projects } from '../content.js'

const files = import.meta.glob('../photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', { eager: true, import: 'default', query: '?url' })

const bySlug = {}
for (const path of Object.keys(files).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
  const slug = path.split('/').at(-2)
  ;(bySlug[slug] ||= []).push(files[path])
}

export const gallery = projects.map((project) => {
  const own = bySlug[project.slug]
  const count = own ? own.length : project.ratios.length
  return {
    ...project,
    photos: Array.from({ length: count }, (_, i) => ({
      id: `${project.slug}-${i}`,
      src: own?.[i],
      ratio: project.ratios[i % project.ratios.length],
      index: i,
      alt: `${project.title}, photograph ${i + 1}`,
      colors: project.colors,
    })),
  }
})
