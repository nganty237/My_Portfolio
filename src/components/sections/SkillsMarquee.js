import { toolkit } from '../../data/toolkit.js'
import { TechIcon } from '../../utils/techIcons.js'

const skills = toolkit.flatMap(({ items }) => items)

function group(items, hidden = false) {
  const chips = (duplicate) => items.map((name) => `
    <li class="skill-chip${duplicate ? ' skill-chip--dup' : ''}">
      ${TechIcon(name)}
      <span>${name}</span>
    </li>`).join('')
  // Le groupe est répété pour remplir les écrans larges ; la copie est cachée aux lecteurs d'écran.
  return `<ul class="marquee__group" ${hidden ? 'aria-hidden="true"' : ''}>${chips(false)}${chips(true)}</ul>`
}

function row(items, reverse = false) {
  return `
    <div class="marquee${reverse ? ' marquee--reverse' : ''}" data-marquee>
      <div class="marquee__track">${group(items)}${group(items, true)}</div>
    </div>`
}

/** Deux bandes infinies défilant en sens opposé ; la vitesse suit le scroll (voir animations.js). */
export function SkillsMarquee() {
  return `<div class="mt-10 grid gap-4" data-reveal>${row(skills)}${row([...skills].reverse(), true)}</div>`
}

export default SkillsMarquee
