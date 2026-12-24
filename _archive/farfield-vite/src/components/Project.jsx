import { useEffect } from 'react'
import { gallery } from '../lib/photos.js'
import { shared } from '../lib/router.js'
import Photo from './Photo.jsx'

export default function Project({ project }) {
  const hero = project.photos.find((p) => p.id === shared.id) ?? project.photos[0]
  const rest = project.photos.filter((p) => p !== hero)
  const next = gallery[(gallery.findIndex((g) => g.slug === project.slug) + 1) % gallery.length]

  // Remember what is on screen so the way back starts from this photo.
  useEffect(() => {
    if (hero.index < 4) shared.id = hero.id
    document.title = `${project.title}, Farfield`
  }, [hero, project])

  return (
    <article className="project">
      <header className="project__top">
        <div className="project__hero" style={{ '--ratio': hero.ratio }}><Photo photo={hero} style={{ viewTransitionName: 'photo' }} /></div>
        <div className="project__text">
          <h1>{project.title}</h1>
          <p>{project.text}</p>
          <p className="quiet">{project.kind}, {project.year}</p>
        </div>
      </header>
      <div className="project__rest">
        {rest.map((photo) => <Photo key={photo.id} photo={photo} natural loading={photo.src ? 'lazy' : undefined} />)}
      </div>
      <a className="project__next" href={`#/work/${next.slug}`} onClick={() => { shared.id = null }}>
        <span>Next</span>{next.title}
      </a>
    </article>
  )
}
