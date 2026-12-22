import { t } from '../../i18n/index.js'

/** Carte image d'un projet : un clic ouvre sa fiche détaillée. */
export function ProjectCard({ id, title, image = '', alt = '' }) {
  const media = image
    ? `<img src="${image}" alt="${alt}" loading="lazy" width="1200" height="760" />`
    : `<div class="grid h-full place-items-center text-sm text-muted">${t('imageComing')}</div>`

  return `
    <a class="project-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent" href="#project/${encodeURIComponent(id)}" data-project-link aria-label="${t('readMore')}: ${title}">
      <div class="project-card__media">${media}</div>
    </a>`
}

export default ProjectCard
