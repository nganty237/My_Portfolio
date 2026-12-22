import { contactInfo as defaultContactInfo } from '../../data/profile.js'
import { Icon } from '../ui/Icon.js'
import { Section } from '../ui/Section.js'
import { t } from '../../i18n/index.js'

const inputClasses = 'mt-2 w-full rounded-lg border border-border bg-surface-strong px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20'
const labelClasses = 'text-sm font-medium text-ink'

/** Lien externe éventuel associé à une information de contact. */
const contactHref = {
  email: (value) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(value)}`,
  whatsapp: (value) => `https://wa.me/${value.replace(/\D/g, '')}`,
}

function InfoRow({ key, icon, label, value }) {
  const href = contactHref[key]?.(value)
  const content = href
    ? `<a class="inline-flex min-h-11 items-center gap-2 text-ink transition hover:text-accent" href="${href}" target="_blank" rel="noopener noreferrer">${value}${Icon('arrow-up-right', { size: 14 })}</a>`
    : `<span class="${key === 'availability' ? 'text-accent' : 'text-ink'}">${value}</span>`

  return `
    <div class="border-b border-border py-5 first:pt-0">
      <p class="label flex items-center gap-2 text-muted"><span class="text-accent">${Icon(icon, { size: 15 })}</span>${label}</p>
      <p class="mt-2 text-base leading-relaxed">${content}</p>
    </div>`
}

function Field({ name, type = 'text', label, placeholder, required = false, optional = false, maxlength, autocomplete }) {
  const control = type === 'textarea'
    ? `<textarea class="${inputClasses} min-h-32 resize-y" id="contact-${name}" name="${name}" rows="5" maxlength="${maxlength}" placeholder="${placeholder}"${required ? ' required' : ''} aria-describedby="error-${name}"></textarea>`
    : `<input class="${inputClasses}" id="contact-${name}" name="${name}" type="${type}" autocomplete="${autocomplete ?? 'off'}" maxlength="${maxlength}" placeholder="${placeholder}"${required ? ' required' : ''} aria-describedby="error-${name}" />`

  return `
    <div>
      <label class="${labelClasses}" for="contact-${name}">${label}${required ? ' <span aria-hidden="true">*</span>' : ''}${optional ? ` <span class="font-normal text-muted">(${t('optional')})</span>` : ''}</label>
      ${control}
      <p class="mt-1 hidden text-sm text-red-700" id="error-${name}" data-error-for="${name}"></p>
    </div>`
}

export function ContactPanel({ contactInfo = defaultContactInfo } = {}) {
  return Section({
    eyebrow: t('getInTouch'),
    title: t('contactTitle'),
    lead: t('contactIntro'),
    children: `
      <div class="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16">
        <aside aria-label="${t('contactInformation')}" data-contact-aside>${contactInfo.map(InfoRow).join('')}</aside>

        <div>
          <h3 class="text-xl font-medium text-ink">${t('sendMessage')}</h3>
          <p class="mt-2 text-muted">${t('contactFormIntro')}</p>
          <form class="mt-6 grid gap-5" data-contact-form novalidate>
            ${Field({ name: 'name', label: t('name'), placeholder: t('yourName'), required: true, maxlength: 100, autocomplete: 'name' })}
            ${Field({ name: 'email', type: 'email', label: t('email'), placeholder: t('yourEmail'), required: true, maxlength: 254, autocomplete: 'email' })}
            ${Field({ name: 'subject', label: t('subject'), placeholder: t('subjectPlaceholder'), optional: true, maxlength: 150 })}
            ${Field({ name: 'message', type: 'textarea', label: t('message'), placeholder: t('messagePlaceholder'), required: true, maxlength: 3000 })}

            <div class="absolute -left-[10000px] top-auto size-px overflow-hidden" aria-hidden="true">
              <label for="contact-company">${t('honeypot')}</label>
              <input id="contact-company" name="company" type="text" tabindex="-1" autocomplete="off" />
            </div>

            <p class="hidden text-sm" data-form-status role="status" aria-live="polite" tabindex="-1"></p>
            <button class="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-base font-medium text-surface-strong transition hover:bg-accent focus:outline-2 focus:outline-offset-2 focus:outline-ink disabled:cursor-wait disabled:opacity-60" type="submit" data-submit-button>
              <span data-button-label>${t('send')}</span>${Icon('arrow-up-right', { size: 16 })}
            </button>
          </form>
        </div>
      </div>`,
  })
}

export default ContactPanel
