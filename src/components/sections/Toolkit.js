import { toolkit as defaultToolkit } from '../../data/toolkit.js'
import { Icon } from '../ui/Icon.js'
import { Section } from '../ui/Section.js'
import { SkillsMarquee } from './SkillsMarquee.js'
import { TechIcon } from '../../utils/techIcons.js'
import { t } from '../../i18n/index.js'

export function Toolkit({ toolkit = defaultToolkit }) {
  const rows = toolkit.map(({ group, icon, items = [] }) => `
    <li class="toolkit-row" data-reveal>
      <h3 class="flex items-center gap-3 text-base font-medium text-ink">
        <span class="text-accent">${Icon(icon, { size: 18 })}</span>${group}
      </h3>
      <ul class="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
        ${items.map((item) => `<li class="inline-flex items-center gap-2 text-sm text-muted">${TechIcon(item, 16)}${item}</li>`).join('')}
      </ul>
    </li>`).join('')

  return Section({
    id: 'toolkit',
    eyebrow: t('skillsEyebrow'),
    title: t('skills'),
    lead: t('skillsIntro'),
    children: `
      ${SkillsMarquee()}
      <ul class="mt-10 list-none border-t border-border p-0">${rows}</ul>
    `,
  })
}

export default Toolkit
