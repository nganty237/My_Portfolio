import { Button } from '../ui/Button.js'
import { Tag } from '../ui/Tag.js'
import { t } from '../../i18n/index.js'
import { ProjectCard } from './ProjectCard.js'

const pad = (number) => String(number).padStart(2, '0')

/**
 * Vitrine des projets : une légende courte à gauche, une pile de cartes à droite.
 * Le défilement « swipe » les cartes une à une (voir utils/projectShowcase.js).
 */
export function ProjectShowcase({ projects = [] }) {
  const captions = projects.map((project, index) => `
    <li data-showcase-caption>
      <p class="label text-muted"><span class="text-accent">${pad(index + 1)}</span> / ${pad(projects.length)} · ${project.category}</p>
      <h3 class="heading-1 mt-4">${project.tagline}</h3>
      <p class="body mt-4 max-w-md text-muted">${project.cardDescription || project.description}</p>
      <div class="mt-5 flex flex-wrap gap-1.5">${project.tags.map(Tag).join('')}</div>
      <div class="mt-7">${Button({ label: t('readMore'), href: `#project/${encodeURIComponent(project.id)}`, variant: 'outline', icon: 'arrow-up-right', attrs: 'data-project-link' })}</div>
    </li>`).join('')

  const cards = projects.map((project) => `
    <li data-showcase-card data-project-id="${project.id}">${ProjectCard(project)}</li>`).join('')

  return `
    <div data-showcase>
      <div class="showcase__stage" data-showcase-stage>
        <ul class="showcase__captions">${captions}</ul>
        <ul class="showcase__deck">${cards}</ul>
      </div>
    </div>`
}

export default ProjectShowcase
