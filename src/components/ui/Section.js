/**
 * Gabarit unique de toutes les sections du site : mêmes marges, même largeur,
 * même en-tête (sur-titre, titre, chapeau) pour une lecture cohérente de haut en bas.
 */
export function Section({ id, eyebrow, title, lead, children, className = '' }) {
  const idAttribute = id ? ` id="${id}"` : ''
  const header = title ? `
    <header class="mb-10 max-w-2xl md:mb-12" data-page-header>
      ${eyebrow ? `<p class="label mb-3 text-accent">${eyebrow}</p>` : ''}
      <h2 class="heading-2 break-words">${title}</h2>
      ${lead ? `<p class="body-large mt-4 text-muted">${lead}</p>` : ''}
    </header>` : ''

  return `<section${idAttribute} class="mx-auto max-w-6xl px-6 py-14 md:py-20 ${className}">${header}${children}</section>`
}

export default Section
