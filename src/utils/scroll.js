import { prefersReducedMotion } from './dom.js'

const SECTION_IDS = ['home', 'about', 'skills', 'projects', 'contact']
const HEADER_OFFSET = 64

export async function scrollToSection(id, { instant = false } = {}) {
  const target = document.getElementById(id)
  if (!target) return
  const y = id === 'home' ? 0 : target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
  if (instant || prefersReducedMotion()) return window.scrollTo(0, y)
  // GSAP n'est chargé qu'au premier défilement animé.
  const { gsap } = await import('./animations.js')
  gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 1, ease: 'power3.inOut' })
}

/** Les liens #section défilent en douceur (une seule fois pour toute la vie de la page). */
export function initAnchorScroll() {
  if (initAnchorScroll.bound) return
  initAnchorScroll.bound = true

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]')
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey) return
    const id = link.getAttribute('href').slice(1)
    if (!SECTION_IDS.includes(id)) return
    event.preventDefault()
    history.replaceState(null, '', `#${id}`)
    const go = () => scrollToSection(id)
    // Le menu mobile fige la page : on attend qu'il l'ait libérée.
    if (document.body.style.position === 'fixed') document.addEventListener('portfolio:menuclosed', go, { once: true })
    else go()
  })
}

/**
 * Met en surbrillance le lien de navigation de la zone visible. Chaque zone déclare
 * le lien qu'elle active via data-spy (plusieurs zones peuvent viser le même lien).
 */
export function initScrollSpy() {
  const links = [...document.querySelectorAll('[data-nav-link]')]
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).at(-1)
    if (!visible) return
    links.forEach((link) => {
      if (link.dataset.navLink === visible.target.dataset.spy) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }, { rootMargin: '-40% 0px -55% 0px' })
  document.querySelectorAll('[data-spy]').forEach((zone) => observer.observe(zone))
  return () => observer.disconnect()
}
