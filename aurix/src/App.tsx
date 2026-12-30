import { lazy, Suspense, useEffect } from 'react'
import { Loader } from './ui/Loader'
import { Nav } from './ui/Nav'
import { Journey } from './sections/Journey'
import { Crew, Logistics, Machines } from './sections/Field'
import { Engineering } from './sections/Engineering'
import { About, Finale, ProjectsSection, Services } from './sections/Company'
import { ScrollTrigger, startScroll } from './lib/scroll'
import { hasWebGL, reducedMotion } from './lib/quality'
import { setUI, useUI } from './lib/store'

const Stage = lazy(() => import('./three/Stage'))

export default function App() {
  const error = useUI((u) => u.error)
  useEffect(() => {
    document.documentElement.classList.toggle('calm', reducedMotion)
    const stop = startScroll()
    if (!hasWebGL) setUI({ entered: true })
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return stop
  }, [])
  const flat = !hasWebGL || !!error
  return (
    <>
      <a className="skip" href="#equipe">Pular a abertura e ir ao conteúdo</a>
      <Loader />
      <Nav />
      {!flat && <Suspense fallback={null}><Stage /></Suspense>}
      <main key={flat ? 'flat' : '3d'}>
        <Journey />
        <Crew />
        <Machines />
        <Logistics />
        <Engineering />
        <Services />
        <ProjectsSection />
        <About />
        <Finale />
      </main>
      <div className="curtain" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>
    </>
  )
}
