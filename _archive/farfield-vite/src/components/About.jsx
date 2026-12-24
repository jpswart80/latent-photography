import { useEffect } from 'react'
import { site } from '../content.js'

export default function About() {
  useEffect(() => { document.title = `About, ${site.name}` }, [])
  return (
    <section className="about">
      <h1>{site.aboutTitle}</h1>
      <div>
        {site.about.map((p) => <p key={p}>{p}</p>)}
        <a className="about__mail" href={`mailto:${site.email}`}>{site.email}</a>
      </div>
    </section>
  )
}
