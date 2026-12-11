export function observeNearViewport(element: Element, onNear: () => void) {
  if (!('IntersectionObserver' in window)) {
    onNear()
    return () => {}
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer.disconnect()
    onNear()
  }, { rootMargin: '320px 0px' })
  observer.observe(element)
  return () => observer.disconnect()
}
