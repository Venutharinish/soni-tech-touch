import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function setupShowcaseMotion(
  showcase: HTMLElement,
  panel: HTMLDivElement,
  scene: HTMLDivElement,
  onMode: (enabled: boolean) => void,
  onProgress: (fraction: number) => void,
) {
  const lid = scene.querySelector('.model-lid')
  const layers = scene.querySelectorAll<HTMLElement>('.hardware')
  const header = document.querySelector<HTMLElement>('.site-header')
  const media = gsap.matchMedia()

  media.add({
    motion: '(prefers-reduced-motion: no-preference)',
    compact: '(max-width: 849px), (max-height: 599px)',
    sticky: '(min-height: 520px)',
  }, ({ conditions }) => {
    if (!conditions?.motion) return

    const { compact, sticky } = conditions
    const topOffset = () => compact ? header?.offsetHeight ?? 0 : 0
    onMode(true)
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: showcase,
        start: () => sticky ? 'top ' + topOffset() + 'px' : 'top 78%',
        end: () => sticky ? 'bottom ' + (panel.offsetHeight + topOffset()) + 'px' : 'bottom 18%',
        scrub: compact ? true : 0.35,
        invalidateOnRefresh: true,
      },
      onUpdate() { onProgress(timeline.progress()) },
    })
    timeline.fromTo(scene, { scale: 0.83, opacity: 0.45, rotateZ: -11 }, { scale: 1, opacity: 1, rotateZ: -7, duration: 1 })
      .to(lid, { rotateX: 100, duration: 1 })
      .to(lid, { rotateX: 118, duration: 1 }, 2)
      .to(layers, { z: (i) => compact ? 10 + i * 8 : 18 + i * 12, duration: 0.85 }, 2)
      .to(scene, { rotateZ: 4, duration: 1 }, 2)
      .to(scene, { '--signal': 1, duration: 0.45 }, 3.05)
      .to(scene, { '--signal': 0.2, duration: 0.5 }, 3.5)
      .to(layers, { z: 0, duration: 0.75 }, 4)
      .to(scene, { rotateZ: -10, duration: 1 }, 4)
      .to(lid, { rotateX: 2, duration: 0.6 }, 4.4)

    let refresh = 0
    function scheduleRefresh() {
      cancelAnimationFrame(refresh)
      refresh = requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    scheduleRefresh()

    // An expanded service card can move the showcase without resizing the viewport.
    const content = showcase.closest('main')
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(scheduleRefresh)
    if (content) observer?.observe(content)

    return () => {
      observer?.disconnect()
      cancelAnimationFrame(refresh)
      onMode(false)
    }
  })

  return () => media.revert()
}
