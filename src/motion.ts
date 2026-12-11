import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export function setupMotion() {
  const animations = gsap.matchMedia()
  animations.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({ anchors: false })
    const tick = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)

    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero-reveal', { opacity: 0, y: 25, stagger: 0.09, duration: 0.74 })
      .from('.hero-scene', { opacity: 0, scale: 0.96, duration: 1.15 }, 0.05)
      .from('.hero-arc', { opacity: 0, scale: 0.84, duration: 1.3 }, 0.12)

    gsap.to('.hero-scene', { scale: 1.075, y: 36, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    gsap.utils.toArray<HTMLElement>('[data-reveal], .category').forEach((element) => {
      gsap.from(element, { opacity: 0, y: 24, duration: 0.67, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 95%', once: true } })
    })
    const hero = document.querySelector<HTMLElement>('.hero')
    const scene = document.querySelector<HTMLElement>('.hero-parallax')
    const x = gsap.quickTo(scene, 'x', { duration: 0.8, ease: 'power3.out' })
    const y = gsap.quickTo(scene, 'y', { duration: 0.8, ease: 'power3.out' })
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x((event.clientX / innerWidth - 0.5) * 24)
      y((event.clientY / innerHeight - 0.5) * 16)
    }
    const reset = () => { x(0); y(0) }
    hero?.addEventListener('pointermove', follow)
    hero?.addEventListener('pointerleave', reset)
    return () => {
      hero?.removeEventListener('pointermove', follow)
      hero?.removeEventListener('pointerleave', reset)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  })
  return () => animations.revert()
}