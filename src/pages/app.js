import '../style.css'
import { CtaFooter, initCtaFooter } from '../components/layout/CtaFooter.js'
import { Navbar, initNavbar } from '../components/layout/Navbar.js'
import { AboutIntro } from '../components/sections/AboutIntro.js'
import { Certifications } from '../components/sections/Certifications.js'
import { ContactPanel } from '../components/sections/ContactPanel.js'
import { bindContactForm } from '../components/sections/contactForm.js'
import { Hero } from '../components/sections/Hero.js'
import { Interests } from '../components/sections/Interests.js'
import { Principles } from '../components/sections/Principles.js'
import { initProjectModal, refreshProjectModal } from '../components/sections/ProjectModal.js'
import { ProjectShowcase } from '../components/sections/ProjectShowcase.js'
import { initSwimmingGallery, SwimmingGallery } from '../components/sections/SwimmingGallery.js'
import { Toolkit } from '../components/sections/Toolkit.js'
import { Section } from '../components/ui/Section.js'
import { getLocalizedProfile, getLocalizedProjects, getLocalizedToolkit } from '../i18n/content.js'
import { setDocumentMetadata, t } from '../i18n/index.js'
import { initPageAnimations, killPageAnimations } from '../utils/animations.js'
import { initCardBackground } from '../utils/cardBackground.js'
import { initProjectShowcase } from '../utils/projectShowcase.js'
import { initAnchorScroll, initScrollSpy, scrollToSection } from '../utils/scroll.js'

const app = document.querySelector('#app')
let disposeStarfield
let disposeScrollSpy

function render({ firstRender = false } = {}) {
  const profile = getLocalizedProfile()
  const previousForm = document.querySelector('[data-contact-form]')
  const previousValues = previousForm ? Object.fromEntries(new FormData(previousForm)) : null
  const scrollY = window.scrollY

  disposeStarfield?.()
  disposeScrollSpy?.()
  killPageAnimations()

  app.innerHTML = `
    <a class="skip-link" href="#main-content">${t('skipToContent')}</a>
    ${Navbar()}
    <main id="main-content">
      ${Hero(profile)}
      <div id="about" data-spy="about">
        ${AboutIntro(profile)}
        ${Principles()}
      </div>
      <div id="skills" data-spy="skills">
        ${Toolkit({ toolkit: getLocalizedToolkit() })}
        ${Certifications()}
      </div>
      <div data-spy="about">
        ${Interests({ interests: profile.interests })}
        ${SwimmingGallery()}
      </div>
      <div id="projects" data-spy="projects">${Section({
        eyebrow: t('projectsEyebrow'),
        title: t('projectsHeading'),
        lead: t('projectsLead'),
        children: ProjectShowcase({ projects: getLocalizedProjects() }),
      })}</div>
      <div id="contact" data-spy="contact">${ContactPanel({ contactInfo: profile.contactInfo })}</div>
    </main>
    ${CtaFooter()}`

  setDocumentMetadata('home')
  initNavbar()
  initCtaFooter()
  initSwimmingGallery()
  bindContactForm()
  if (previousValues) {
    const form = document.querySelector('[data-contact-form]')
    for (const [name, value] of Object.entries(previousValues)) if (form.elements[name]) form.elements[name].value = value
  }
  disposeStarfield = initCardBackground(document.querySelector('[data-hero-starfield]'), { showAnimatedGrid: false })
  disposeScrollSpy = initScrollSpy()

  if (firstRender) {
    const initialSection = location.hash.slice(1)
    if (document.getElementById(initialSection)) scrollToSection(initialSection, { instant: true })
  } else {
    window.scrollTo(0, scrollY)
  }
  // Au changement de langue, le contenu reste visible : pas de nouvelle entrée en scène.
  // Le pin de la vitrine est créé en premier : les triggers situés plus bas se calculent après son espacement.
  initProjectShowcase()
  initPageAnimations({ instant: !firstRender })
}

initAnchorScroll()
render({ firstRender: true })
initProjectModal()
document.addEventListener('portfolio:localechange', () => {
  render()
  refreshProjectModal()
})
