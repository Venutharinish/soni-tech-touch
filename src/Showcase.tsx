import { useEffect, useRef, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { observeNearViewport } from './observeNearViewport'

const chapters = [
  ['Discover', 'Precision in every detail.', 'Explore the construction of a laptop, from its chassis to the hardware that powers it.'],
  ['Precision', 'Open up the possibilities.', 'The display and hinge are designed to bring your work into view.'],
  ['Explore inside', 'See how it fits together.', 'The motherboard connects the processor, RAM, SSD, cooling system and battery.'],
  ['Performance', 'Built around your workload.', 'Memory keeps active work accessible, while solid-state storage holds your apps and files.'],
  ['Reassembly', 'Ready for your next task.', 'Bring the components back together and ask us about a laptop that suits your needs.'],
]
const components = ['Motherboard', 'Processor', 'RAM', 'SSD', 'Cooling system', 'Battery']

export default function Showcase() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const model = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const [chapter, setChapter] = useState(0)
  const [enhanced, setEnhanced] = useState(false)

  useEffect(() => {
    const showcase = section.current!
    const panel = stage.current!
    const scene = model.current!
    const allowMotion = matchMedia('(prefers-reduced-motion: no-preference)')
    let near = false
    let disposed = false
    let started = false
    let activeChapter = 0
    let stop: (() => void) | undefined

    function start() {
      if (!near || !allowMotion.matches || started) return
      started = true
      import('./showcaseMotion').then(({ setupShowcaseMotion }) => {
        if (disposed) return
        stop = setupShowcaseMotion(showcase, panel, scene, (enabled) => {
          setEnhanced(enabled)
          if (!enabled) {
            activeChapter = 0
            setChapter(0)
          }
        }, (fraction) => {
          if (progress.current) progress.current.style.transform = 'scaleX(' + fraction + ')'
          const nextChapter = Math.min(chapters.length - 1, Math.floor(fraction * chapters.length))
          if (activeChapter !== nextChapter) {
            activeChapter = nextChapter
            setChapter(nextChapter)
          }
        })
      }).catch(console.error)
    }

    const stopObserving = observeNearViewport(showcase, () => { near = true; start() })
    allowMotion.addEventListener('change', start)
    return () => {
      disposed = true
      stopObserving()
      allowMotion.removeEventListener('change', start)
      stop?.()
    }
  }, [])

  const [name, title, description] = chapters[chapter]
  return <section id="laptops" ref={section} className="showcase" aria-labelledby="laptop-title">
    <div className="showcase-stage" ref={stage}><div className="shell split showcase-layout">
      <div className="showcase-copy">
        <p className="eyebrow"><span /> LAPTOP SHOWCASE</p>
        <h2 id="laptop-title">{enhanced ? title : 'Explore laptop performance.'}</h2>
        <p className="section-copy">{enhanced ? description : 'Find a laptop for work, study or creation. Explore how its key components work together and ask us about the options that fit your needs.'}</p>
        {enhanced && <div className="story-progress"><span>{name}</span><div aria-hidden="true"><div ref={progress} /></div></div>}
        <a className="button primary" href="https://wa.me/917904106535?text=Hi%20Soni%20Tech%20Touch%21%20I%20would%20like%20to%20enquire%20about%20laptops." target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Enquire about laptops</a>
      </div>
      <div className="showcase-visual glass">
        <div className="model-camera" hidden={!enhanced} aria-hidden="true">
          <div className="model" ref={model}>
            <div className="model-base" />
            {components.map((part, i) => <div className={'hardware part-' + i} key={part} />)}
            <div className="model-lid"><div /></div>
          </div>
        </div>{!enhanced && <img className="showcase-fallback" src="/media/champagne-inside.webp" alt="Illustration of internal laptop components" loading="lazy" />}
        {(!enhanced || chapter === 2 || chapter === 3) && <ul className="component-labels" aria-label="Laptop components">{components.map((part) => <li key={part}>{part}</li>)}</ul>}
      </div>
    </div></div>
  </section>
}
