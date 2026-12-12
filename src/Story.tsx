import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const stages = [
  [0, 'Discover', 'Find your next laptop.', 'For work, study, creating or everyday use. Tell us what you need it for.'],
  [.3, 'Setup', 'Ready when you open it.', 'Ask us about setup, software and the upgrades your model supports.'],
  [.7, 'Support', 'With you after the sale.', 'Service, repair and upgrades when your laptop needs attention.'],
] as const

export default function Story() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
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
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .2 },
        })
        let visible = false, frame = 0
        const draw = () => {
          scene.render(progress.value)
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
      <p className="eyebrow">Laptops</p>
      <h2 id="story-title">Sales, setup and <em>support.</em></h2>
      <img src="/media/st-laptop-960.webp" alt="Illustration of an open laptop" loading="lazy" width="960" height="640" />
      <ol>{stages.map(([, name, title, text]) => <li key={name}><strong>{title}</strong><span>{text}</span></li>)}</ol>
    </div>
  </section>

  return <section className="story" id="laptops" ref={root} aria-labelledby="story-title">
    <div className="story-pin">
      <div className="shell story-copy">
        <p className="eyebrow">Laptops · {stages[stage][1]}</p>
        <h2 id="story-title" key={stage}>{stages[stage][2]}</h2>
        <p>{stages[stage][3]}</p>
      </div>
      <div className="story-stage">
        <canvas ref={canvas} role="img" aria-label="3D laptop that opens as you scroll" />
      </div>
      <div className="shell story-foot">
        <small>Illustrative 3D model, not a specific product</small>
        <span className="story-bar"><i ref={bar} /></span>
        <a href="#inside">Skip</a>
      </div>
    </div>
  </section>
}
