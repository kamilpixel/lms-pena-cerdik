/** Scroll the page (or an element) into view, smooth unless reduced motion is preferred. */
function behavior(): ScrollBehavior {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: behavior() })
}

/** Scroll so `el` sits just below the sticky header. */
export function scrollToEl(el: Element | null | undefined, offset = 76) {
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top: Math.max(0, top), behavior: behavior() })
}
