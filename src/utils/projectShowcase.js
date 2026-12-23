import { prefersReducedMotion } from './dom.js'
import { gsap } from './animations.js'

const HEADER_OFFSET = 72 // px : hauteur du header collant
const SCROLL_PER_CARD = 85 // % de hauteur d'écran défilés pour passer d'un projet au suivant
const DEPTH = { scale: 0.06, y: 18 } // décalage visuel entre deux cartes de la pile

/** Position d'une carte selon son rang dans la pile (0 = devant). */
const depthOf = (rank) => ({ scale: 1 - rank * DEPTH.scale, y: rank * DEPTH.y })

/**
 * Épingle la vitrine et déroule une timeline liée au scroll : la carte du dessus part vers la
 * droite, passe derrière la pile, pendant que la suivante avance et que la légende change.
 */
export function initProjectShowcase() {
  const stage = document.querySelector('[data-showcase-stage]')
  if (!stage || prefersReducedMotion()) return

  const cards = gsap.utils.toArray('[data-showcase-card]', stage)
  const captions = gsap.utils.toArray('[data-showcase-caption]', stage)
  const last = cards.length - 1

  cards.forEach((card, rank) => gsap.set(card, { ...depthOf(rank), zIndex: cards.length - rank, opacity: rank > 2 ? 0 : 1 }))
  gsap.set(captions.slice(1), { autoAlpha: 0, y: 28 })

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: `top top+=${HEADER_OFFSET}`,
      end: () => `+=${last * SCROLL_PER_CARD}%`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })

  for (let step = 0; step < last; step += 1) {
    const leaving = cards[step]
    // 1re moitié : swipe vers la droite ; 2e moitié : la carte se glisse derrière la pile.
    timeline
      .to(leaving, { xPercent: 55, rotate: 9, duration: 0.5, ease: 'power2.out' }, step)
      .set(leaving, { zIndex: 0 }, step + 0.5)
      .to(leaving, { xPercent: 0, rotate: 0, scale: 0.8, y: DEPTH.y * 3, opacity: 0, duration: 0.5, ease: 'power2.in' }, step + 0.5)
    cards.slice(step + 1).forEach((card, offset) => {
      timeline.to(card, { ...depthOf(offset), opacity: 1, duration: 1, ease: 'power2.inOut' }, step)
    })
    timeline
      .to(captions[step], { autoAlpha: 0, y: -28, duration: 0.35, ease: 'power2.in' }, step + 0.1)
      .to(captions[step + 1], { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, step + 0.5)
  }
}
