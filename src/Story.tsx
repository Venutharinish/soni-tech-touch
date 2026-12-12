import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { partNames as Names } from './laptopScene'

gsap.registerPlugin(ScrollTrigger)

const parts: typeof Names = ['Motherboard', 'Processor', 'Memory (RAM)', 'SSD storage', 'Cooling system', 'Battery']
const stages = [
  [0, 'Discover', 'Out of the dark.', 'A closer look at the machine you work, study and create on.'],
  [.18, 'Precision', 'Open and illuminate.', 'The lid lifts, the display wakes and every edge catches the light.'],
  [.4, 'Explore inside', 'See what matters.', 'Board, processor, memory, storage, cooling and battery, each in its place.'],
  [.64, 'Performance', 'Power moves through.', 'Memory and storage upgrades can change how a system feels. Ask us what yours supports.'],
  [.82, 'Reassembly', 'Back together.', 'Every part returns home. Now let’s look after yours.'],
] as const

export default function Story() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const bar = useRef<HTMLElement>(null)
  const [stage, setStage] = useState(0)
  const [still, setStill] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.hardwareConcurrency || 8) <= 2)

  useEffect(() => {
    if (still) return
    let disposed = false, clean = () => {}
    const load = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      load.disconnect()
      import('./laptopScene').then(({ createLaptopScene }) => {
        if (disposed || !canvas.current) return
        const scene = createLaptopScene(canvas.current)
        const progress = { value: 0 }
        const tween = gsap.to(progress, {
          value: 1, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .6 },
        })
        let visible = false, frame = 0
        const draw = (time: number) => {
          const positions = scene.render(progress.value, time / 1000)
          positions.forEach((pos, i) => {
            const label = labels.current[i]
            if (!label) return
            label.style.opacity = String(pos.alpha)
            label.style.transform = `translate(${pos.x}px, ${pos.y}px)`
          })
          if (bar.current) bar.current.style.transform = `scaleX(${progress.value})`
          setStage(stages.reduce((found, s, i) => progress.value >= s[0] ? i : found, 0))
          if (visible) frame = requestAnimationFrame(draw)
        }
        const view = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting
          cancelAnimationFrame(frame)
          if (visible) frame = requestAnimationFrame(draw)
        })
        view.observe(root.current!)
        const resize = new ResizeObserver(() => scene.resize())
        resize.observe(canvas.current)
        ScrollTrigger.refresh()
        clean = () => { view.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); tween.scrollTrigger?.kill(); tween.kill(); scene.dispose() }
      }).catch(() => setStill(true))
    }, { rootMargin: '900px' })
    load.observe(root.current!)
    return () => { disposed = true; load.disconnect(); clean() }
  }, [still])

  if (still) return <section className="section story-still" id="laptops" aria-labelledby="story-title">
    <div className="shell">
      <p className="eyebrow">Inside the machine</p>
      <h2 id="story-title">Precision, <em>layer by layer.</em></h2>
      <img src="/media/st-inside-960.webp" alt="Illustration of a motherboard with processor, memory and storage" loading="lazy" width="960" height="640" />
      <ol>{stages.map(([, name, title, text]) => <li key={name}><strong>{name}: {title}</strong><span>{text}</span></li>)}</ol>
    </div>
  </section>

  return <section className="story" id="laptops" ref={root} aria-labelledby="story-title">
    <div className="story-pin">
      <div className="shell story-copy">
        <p className="eyebrow">Stage {stage + 1} of 5 · {stages[stage][1]}</p>
        <h2 id="story-title" key={stage}>{stages[stage][2]}</h2>
        <p>{stages[stage][3]}</p>
      </div>
      <div className="story-stage">
        <canvas ref={canvas} role="img" aria-label="3D laptop that opens, separates into components and reassembles as you scroll" />
        {parts.map((name, i) => <span className="part-label" aria-hidden="true" key={name} ref={el => { labels.current[i] = el }}><b>{name}</b></span>)}
      </div>
      <div className="shell story-foot">
        <small>Illustrative 3D model, not a specific product</small>
        <span className="story-bar"><i ref={bar} /></span>
        <a href="#desktops">Skip</a>
      </div>
    </div>
  </section>
}
