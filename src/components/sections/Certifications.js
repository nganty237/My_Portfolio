import { certifications as defaultCertifications } from '../../data/certifications.js'
import { Icon } from '../ui/Icon.js'
import { Section } from '../ui/Section.js'
import { t } from '../../i18n/index.js'

export function Certifications({ certifications = defaultCertifications } = {}) {
  const rows = certifications.map(({ title, issuer, date, url }) => {
    const tag = url ? 'a' : 'div'
    const link = url ? ` href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${t('verifyCertificate')}: ${title}"` : ''
    return `
      <li data-reveal>
        <${tag} class="cert-row"${link}>
          <span class="label text-muted">${date ?? ''}</span>
          <span class="min-w-0">
            <span class="block text-base font-medium text-ink">${title}</span>
            ${issuer ? `<span class="mt-0.5 block text-sm text-muted">${issuer}</span>` : ''}
          </span>
          ${url ? `<span class="cert-row__arrow" aria-hidden="true">${Icon('arrow-up-right', { size: 18 })}</span>` : ''}
        </${tag}>
      </li>`
  }).join('')

  return Section({
    id: 'certifications',
    eyebrow: t('certificationsEyebrow'),
    title: t('certifications'),
    lead: t('certificationsIntro'),
    children: `
      <ul class="m-0 list-none border-t border-border p-0">${rows}</ul>
    `,
  })
}

export default Certifications
