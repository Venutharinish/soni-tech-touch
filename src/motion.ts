import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export function setupMotion() {
  const animations = gsap.matchMedia()
  animations.add('(prefers-reduced-motion: no-preference)', () => {
    const useSmoothWheel = matchMedia('(min-width: 850px) and (pointer: fine)').matches
    const lenis = useSmoothWheel ? new Lenis({ anchors: false }) : null
    const tick = (time: number) => lenis?.raf(time * 1000)
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
    }

    if (useSmoothWheel) {
      gsap.to('.hero-scene', { scale: 1.035, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    }
    const entranceAnimations = new Set<Animation>()
    const reveals = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        reveals.unobserve(entry.target)
        const animation = entry.target.animate(
          [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }],
          { duration: 480, easing: 'ease-out' },
        )
        entranceAnimations.add(animation)
        animation.finished.then(() => entranceAnimations.delete(animation), () => {})
      }
    })
    document.querySelectorAll('[data-reveal], .category').forEach((element) => {
      if (element.getBoundingClientRect().top > innerHeight) reveals.observe(element)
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
      reveals.disconnect()
      entranceAnimations.forEach((animation) => animation.cancel())
      if (lenis) {
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    }
  })
  return () => animations.revert()
}
