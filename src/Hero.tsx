import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Headset, Laptop, Settings, Wrench } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const promises = [
  [Laptop, 'Laptops & Desktops', 'Sales and honest advice'],
  [Wrench, 'Service & Repair', 'Diagnosis before work'],
  [Settings, 'Upgrades & Support', 'RAM, SSD and software'],
  [Headset, 'After-Sales Help', 'Ask us any time'],
] as const

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
      intro.from('.hero-line', { yPercent: 110, duration: .9, stagger: .14 }, .1)
        .from('.hero-fade', { autoAlpha: .01, y: 18, duration: .6, stagger: .09 }, .4)
        .from('.hero-emerge', { y: 60, scale: .92, duration: 1.3 }, .25)
        .fromTo('.hero-arc path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, .5)
      const scroll = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero-camera', { scale: 1.12, yPercent: 6, ease: 'none', scrollTrigger: scroll })
      gsap.to('.hero-glow', { yPercent: 22, ease: 'none', scrollTrigger: scroll })
      gsap.to('.hero-copy', { yPercent: -10, autoAlpha: .25, ease: 'none', scrollTrigger: scroll })
    }, root)
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const layers = gsap.utils.toArray<HTMLElement>('[data-depth]', root.current)
      const movers = layers.map(el => ({
        depth: Number(el.dataset.depth),
        x: gsap.quickTo(el, 'x', { duration: .8, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: .8, ease: 'power3' }),
      }))
      const move = (e: PointerEvent) => movers.forEach(m => {
        m.x((e.clientX / innerWidth - .5) * m.depth)
        m.y((e.clientY / innerHeight - .5) * m.depth)
      })
      const el = root.current!
      el.addEventListener('pointermove', move)
      return () => el.removeEventListener('pointermove', move)
    }, root)
    return () => mm.revert()
  }, [])

  const image = { src: '/media/st-hero-960.webp', srcSet: '/media/st-hero-640.webp 640w, /media/st-hero-960.webp 960w, /media/st-hero-1286.webp 1286w', sizes: '(max-width: 900px) 100vw, 58vw', width: 1286, height: 800 }

  return <section className="hero" id="top" ref={root} aria-labelledby="hero-title">
    <div className="hero-glow" aria-hidden="true" data-depth="-14" />
    <div className="shell hero-inner">
      <div className="hero-copy">
        <p className="eyebrow hero-fade">Computer &amp; Laptop Sales and Service</p>
        <h1 id="hero-title"><span className="mask"><span className="hero-line">In Touch With</span></span> <span className="mask"><em className="hero-line">The Future.</em></span></h1>
        <p className="hero-motto hero-fade">Power. Precision. <b>Performance.</b></p>
        <p className="hero-fade">Your technology. Our expertise. Discover computing solutions for work, study and everyday life.</p>
        <div className="actions hero-fade">
          <a className="button primary magnetic" href="#products">Explore Products <ArrowRight size={17} aria-hidden="true" /></a>
          <a className="button secondary magnetic" href="#services"><Wrench size={16} aria-hidden="true" /> Explore Services</a>
        </div>
      </div>
      <div className="hero-scene">
        <div className="hero-camera">
          <svg className="hero-arc" viewBox="0 0 600 420" aria-hidden="true" data-depth="10">
            <path pathLength={1} d="M40 372 C40 140 190 26 342 30 C478 34 566 130 578 262" />
          </svg>
          <div className="hero-emerge" data-depth="24">
            <div className="hero-float">
              <img {...image} fetchPriority="high" alt="Concept image of a laptop and a lime-lit desktop computer on a dark stone platform" />
              <img {...image} className="hero-reflection" alt="" aria-hidden="true" />
            </div>
          </div>
          <span className="hero-floor" aria-hidden="true" />
        </div>
      </div>
      <a className="hero-scroll" href="#products" aria-label="Scroll to products"><span /></a>
    </div>
    <ul className="shell promises">{promises.map(([Icon, title, text]) => <li key={title}><Icon size={28} strokeWidth={1.5} aria-hidden="true" /><span><b>{title}</b>{text}</span></li>)}</ul>
  </section>
}
