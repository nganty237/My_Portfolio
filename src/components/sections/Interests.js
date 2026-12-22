import { t } from '../../i18n/index.js'
import { Icon } from '../ui/Icon.js'
import { Section } from '../ui/Section.js'

/** « En dehors du travail » : quatre centres d'intérêt, sans cadre, séparés par de fins traits. */
export function Interests({ interests = [] }) {
  const items = interests.map(({ icon, title, description }) => `
    <li class="interest-item" data-reveal>
      <span class="icon-badge">${Icon(icon, { size: 20 })}</span>
      <h3 class="mt-5 text-xl font-medium text-ink">${title}</h3>
      <p class="mt-2 text-muted">${description}</p>
    </li>`).join('')

  return Section({
    id: 'outside-work',
    eyebrow: t('outsideEyebrow'),
    title: t('outsideWork'),
    lead: t('outsideIntro'),
    children: `<ul class="interests-grid">${items}</ul>`,
  })
}

export default Interests
