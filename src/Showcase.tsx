import { useLayoutEffect, useRef, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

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

  useLayoutEffect(() => {
    const showcase = section.current!
    const panel = stage.current!
    const scene = model.current!
    const lid = scene.querySelector('.model-lid')
    const layers = scene.querySelectorAll<HTMLElement>('.hardware')
    const header = document.querySelector<HTMLElement>('.site-header')
    const media = gsap.matchMedia()

    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      compact: '(max-width: 849px), (max-height: 599px)',
      pinFits: '(min-height: 520px)',
    }, ({ conditions }) => {
      if (!conditions?.motion) return

      const { compact, pinFits } = conditions
      showcase.dataset.motion = compact ? 'compact' : 'wide'
      if (pinFits) showcase.dataset.pinned = ''
      setEnhanced(true)
      let activeChapter = 0

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: showcase,
          pin: pinFits ? panel : false,
          start: () => {
            if (!pinFits) return 'top 78%'
            return compact ? 'top ' + (header?.offsetHeight ?? 0) + 'px' : 'top top'
          },
          end: () => {
            if (!pinFits) return 'bottom 18%'
            return '+=' + (compact ? panel.clientHeight * 2.2 : innerHeight * 2.8)
          },
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          const fraction = timeline.progress()
          if (progress.current) progress.current.style.transform = 'scaleX(' + fraction + ')'
          const nextChapter = Math.min(chapters.length - 1, Math.floor(fraction * chapters.length))
          if (nextChapter !== activeChapter) {
            activeChapter = nextChapter
            setChapter(nextChapter)
          }
        },
      })
      timeline.fromTo(scene, { scale: 0.83, opacity: 0.45, rotateZ: -11 }, { scale: 1, opacity: 1, rotateZ: -7, duration: 1 })
        .to(lid, { rotateX: 100, duration: 1 })
        .to(lid, { rotateX: 118, duration: 1 }, 2)
        .to(layers, { z: (i) => compact ? 10 + i * 8 : 18 + i * 12, opacity: 1, duration: 0.85 }, 2)
        .to(scene, { rotateZ: 4, duration: 1 }, 2)
        .to(scene, { '--signal': 1, duration: 0.45 }, 3.05)
        .to(scene, { '--signal': 0.2, duration: 0.5 }, 3.5)
        .to(layers, { z: 0, duration: 0.75 }, 4)
        .to(scene, { rotateZ: -10, duration: 1 }, 4)
        .to(lid, { rotateX: 2, duration: 0.6 }, 4.4)

      return () => {
        delete showcase.dataset.motion
        delete showcase.dataset.pinned
        setEnhanced(false)
        setChapter(0)
      }
    })

    return () => media.revert()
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
        </div>{!enhanced && <img className="showcase-fallback" src="/media/inside.webp" alt="Illustration of internal laptop components" loading="lazy" />}
        {(!enhanced || chapter === 2 || chapter === 3) && <ul className="component-labels" aria-label="Laptop components">{components.map((part) => <li key={part}>{part}</li>)}</ul>}
      </div>
    </div></div>
  </section>
}
