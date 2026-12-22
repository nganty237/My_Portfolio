import { socials } from '../../data/profile.js'
import { on } from '../../utils/dom.js'
import { Icon } from '../ui/Icon.js'
import { t } from '../../i18n/index.js'

export function CtaFooter() {
  const socialLinks = socials.map(({ label, href, icon }) => `
    <a class="inline-flex size-10 items-center justify-center rounded-full border border-border text-ink transition hover:border-accent hover:text-accent focus:outline-2 focus:outline-offset-2 focus:outline-ink" href="${href}" target="_blank" rel="noreferrer" aria-label="${label}">${Icon(icon, { size: 18 })}</a>`).join('')

  return `
    <footer class="site-footer" data-site-footer>
      <div class="mx-auto flex max-w-6xl flex-col gap-5 border-t border-border px-6 py-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p class="max-w-full leading-relaxed">${t('crafted')} <span class="whitespace-nowrap">· © ${new Date().getFullYear()}</span></p>
        <div class="flex items-center gap-2" aria-label="${t('contactSocial')}">
          ${socialLinks}
          <button class="inline-flex size-10 items-center justify-center rounded-full border border-border text-ink transition hover:border-ink focus:outline-2 focus:outline-offset-2 focus:outline-ink" type="button" data-scroll-top aria-label="${t('backTop')}">
            ${Icon('arrow-up-circle')}
          </button>
        </div>
      </div>
    </footer>
  `
}

export function initCtaFooter() {
  if (initCtaFooter.initialized) return
  initCtaFooter.initialized = true
  on(document, 'click', '[data-scroll-top]', () => {
    history.replaceState(null, '', '#home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

export default CtaFooter
