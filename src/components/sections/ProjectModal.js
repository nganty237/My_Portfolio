import { getLocalizedProjects } from '../../i18n/content.js'
import { t } from '../../i18n/index.js'
import { prefersReducedMotion } from '../../utils/dom.js'
import { gsap } from '../../utils/animations.js'
import { Icon } from '../ui/Icon.js'
import { ProjectDetail } from './ProjectDetail.js'

const HASH_PATTERN = /^#project\/(.+)$/
let dialog
let panel

function projectIdFromHash() {
  const match = location.hash.match(HASH_PATTERN)
  return match ? decodeURIComponent(match[1]) : null
}

function renderProject(id) {
  const projects = getLocalizedProjects()
  const index = projects.findIndex((project) => project.id === id)
  const project = index === -1 ? null : projects[index]
  const nextProject = project
    ? project.id === 'campuscart'
      ? projects.find(({ id: otherId }) => otherId === 'formuloo-compta')
      : projects[(index + 1) % projects.length]
    : null
  panel.innerHTML = `
    <button class="project-modal__x" type="button" data-project-close aria-label="${t('menuClose')}">${Icon('close')}</button>
    ${ProjectDetail({ project, nextProject })}`
  panel.scrollTop = 0
  document.title = project ? `${project.title} · Gabriel Nganty` : t('projectMissingTitle')
}

const FULL = 'inset(0px 0px 0px 0px round 0px)'
let originRect = null
let closing = false

function rectToClip(rect) {
  if (!rect) return `inset(50% 50% 50% 50% round 16px)`
  return `inset(${rect.top}px ${window.innerWidth - rect.right}px ${window.innerHeight - rect.bottom}px ${rect.left}px round 16px)`
}

function animateContentIn(delay = 0) {
  if (prefersReducedMotion()) return
  const items = panel.querySelectorAll('.project-modal__x, article > *')
  gsap.fromTo(items, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, delay, ease: 'power3.out', clearProps: 'transform,opacity' })
}

function sync() {
  const id = projectIdFromHash()
  if (id) {
    renderProject(id)
    if (dialog.open) return animateContentIn()
    dialog.showModal()
    document.documentElement.style.overflow = 'hidden'
    if (prefersReducedMotion()) return
    gsap.fromTo(dialog, { clipPath: rectToClip(originRect) }, {
      clipPath: FULL, duration: 0.9, ease: 'expo.inOut', clearProps: 'clipPath',
    })
    animateContentIn(0.5)
  } else if (dialog.open) {
    requestClose()
  }
}

/** Referme la page en la « rétractant » vers sa carte d'origine. */
function requestClose() {
  if (!dialog?.open || closing) return
  const id = projectIdFromHash() ?? ''
  const card = document.querySelector(`[data-project-id="${CSS.escape(id)}"] .project-card__media`)
  const rect = card?.getBoundingClientRect()
  const visible = rect && rect.bottom > 0 && rect.top < window.innerHeight
  if (prefersReducedMotion()) return dialog.close()
  closing = true
  const finish = () => {
    closing = false
    dialog.close()
    gsap.set(dialog, { clearProps: 'all' })
    gsap.set(panel, { clearProps: 'opacity' })
  }
  if (visible) {
    gsap.to(panel, { opacity: 0, duration: 0.25, ease: 'power1.in' })
    gsap.to(dialog, { clipPath: rectToClip(rect), duration: 0.75, ease: 'expo.inOut', onComplete: finish })
  } else {
    gsap.to(dialog, { opacity: 0, duration: 0.3, onComplete: finish })
  }
}

/** Réaffiche le contenu dans la langue active si la fenêtre est ouverte. */
export function refreshProjectModal() {
  const id = projectIdFromHash()
  if (dialog?.open && id) {
    const scrollTop = panel.scrollTop
    renderProject(id)
    panel.scrollTop = scrollTop
  }
}

export function initProjectModal() {
  if (dialog) return
  dialog = document.createElement('dialog')
  dialog.className = 'project-modal'
  dialog.setAttribute('aria-label', t('projects'))
  dialog.innerHTML = '<div class="project-modal__panel" data-project-panel></div>'
  panel = dialog.firstElementChild
  document.body.append(dialog)

  // Mémorise la carte cliquée : la page s'ouvrira depuis son image.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-project-link]')
    originRect = link ? (link.querySelector('.project-card__media') ?? link).getBoundingClientRect() : null
  }, true)
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-project-close]')) requestClose()
  })
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    requestClose()
  })
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = ''
    document.title = t('homeTitle')
    // Retire #project/... sans sauter dans la page ni empiler l'historique.
    if (projectIdFromHash()) history.replaceState(null, '', '#projects')
  })
  window.addEventListener('hashchange', sync)
  sync()
}
