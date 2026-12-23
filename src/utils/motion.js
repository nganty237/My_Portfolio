import { initProjectModal, refreshProjectModal } from '../components/sections/ProjectModal.js'
import { initPageAnimations, killPageAnimations } from './animations.js'
import { initProjectShowcase } from './projectShowcase.js'

/** Rend la main au navigateur entre deux étapes pour éviter une longue tâche bloquante. */
const yieldToBrowser = () => new Promise((resolve) => setTimeout(resolve))

/**
 * Point d'entrée unique des animations. Chargé après le premier affichage (import dynamique),
 * pour que GSAP et ScrollTrigger ne retardent ni le premier rendu ni le LCP.
 */
export async function startMotion({ instant }) {
  // Le pin de la vitrine est créé en premier : les triggers situés plus bas se calculent après son espacement.
  initProjectShowcase()
  await yieldToBrowser()
  initPageAnimations({ instant })
  await yieldToBrowser()
  initProjectModal()
}

export function stopMotion() {
  killPageAnimations()
}

export { refreshProjectModal }
