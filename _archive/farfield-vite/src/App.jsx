import About from './components/About.jsx'
import Project from './components/Project.jsx'
import Space from './components/Space.jsx'
import { site } from './content.js'
import { gallery } from './lib/photos.js'
import { useRoute } from './lib/router.js'

export default function App() {
  const { page, slug } = useRoute()
  const project = page === 'work' && gallery.find((g) => g.slug === slug)
  const home = !project && page !== 'about'

  return (
    <>
      <header className="bar">
        <a className="bar__name" href="#/">{site.name}</a>
        <nav aria-label="Main">
          <a href="#/" aria-current={home ? 'page' : undefined}>Work</a>
          <a href="#/about" aria-current={page === 'about' ? 'page' : undefined}>About</a>
          <a className="bar__book" href={`mailto:${site.email}?subject=${encodeURIComponent('Commission enquiry')}`}>Commission</a>
        </nav>
      </header>
      <main>
        {home && <Space />}
        {project && <Project key={project.slug} project={project} />}
        {page === 'about' && <About />}
      </main>
    </>
  )
}
