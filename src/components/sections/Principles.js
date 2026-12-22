import { getLocalizedPrinciples } from '../../i18n/content.js'
import { t } from '../../i18n/index.js'
import { Icon } from '../ui/Icon.js'
import { Section } from '../ui/Section.js'

export function Principles() {
  const rows = getLocalizedPrinciples().map(({ icon, title, description }) => `
    <li class="principle-row" data-reveal>
      <span class="icon-badge">${Icon(icon, { size: 20 })}</span>
      <h3 class="text-xl font-medium text-ink">${title}</h3>
      <p class="text-muted">${description}</p>
    </li>`).join('')

  return Section({
    id: 'how-i-work',
    eyebrow: t('workEyebrow'),
    title: t('howWork'),
    lead: t('workIntro'),
    children: `<ul class="m-0 list-none border-t border-border p-0">${rows}</ul>`,
  })
}

export default Principles
