import {
  siAngular, siExpress, siFigma, siJavascript, siMysql,
  siNodedotjs, siPostgresql, siReact, siTypescript,
} from 'simple-icons'

const icons = {
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  React: siReact,
  Angular: siAngular,
  'Node.js': siNodedotjs,
  'Express.js': siExpress,
  MySQL: siMysql,
  PostgreSQL: siPostgresql,
  Figma: siFigma,
}

/** Logo de technologie en SVG (couleur de la marque exposée via --brand pour le survol). */
export function TechIcon(name, size = 22) {
  const icon = icons[name]
  if (!icon) return ''
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" style="--brand:#${icon.hex}"><path d="${icon.path}" /></svg>`
}

export default TechIcon
