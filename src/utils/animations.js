import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

/**
 * Checks if the user prefers reduced motion
 */
export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Draws a connected particle trail and expanding ripples on mouse clicks. */
export function initCursorTrail() {
  if (
    window.__cursorTrailInitialized ||
    prefersReducedMotion() ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return
  }

  window.__cursorTrailInitialized = true

  const canvas = document.createElement('canvas')
  canvas.className = 'cursor-trail-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)

  const context = canvas.getContext('2d')
  if (!context) {
    canvas.remove()
    return
  }

  const particles = []
  const ripples = []
  const particleLifetime = 1450
  const rippleLifetime = 620
  const particleSpacing = 22
  const linkDistance = 92
  let frameId = 0
  let pixelRatio = 1
  let distanceSinceParticle = 0
  let lastPoint = null
  let cursor = null

  const accentColor = () => {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-accent')
      .trim()
    return /^#[\da-f]{3,8}$/i.test(value) ? value : '#315fc4'
  }

  const resizeCanvas = () => {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(window.innerWidth * pixelRatio)
    canvas.height = Math.round(window.innerHeight * pixelRatio)
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  }

  const draw = (now) => {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight)

    while (particles.length && now - particles[0].time > particleLifetime) particles.shift()
    while (
      ripples.length &&
      now - ripples[0].time > rippleLifetime + ripples[0].delay
    ) {
      ripples.shift()
    }

    const color = accentColor()
    context.lineCap = 'round'
    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index]
      const fade = Math.max(0, 1 - (now - particle.time) / particleLifetime)

      for (let neighborIndex = index + 1; neighborIndex < particles.length; neighborIndex += 1) {
        const neighbor = particles[neighborIndex]
        const distance = Math.hypot(neighbor.x - particle.x, neighbor.y - particle.y)
        if (distance > linkDistance) continue

        const neighborFade = Math.max(0, 1 - (now - neighbor.time) / particleLifetime)
        context.globalAlpha = Math.min(fade, neighborFade) * (1 - distance / linkDistance) * 0.52
        context.strokeStyle = color
        context.lineWidth = 1
        context.beginPath()
        context.moveTo(particle.x, particle.y)
        context.lineTo(neighbor.x, neighbor.y)
        context.stroke()
      }

      context.globalAlpha = fade * 0.25
      context.fillStyle = color
      context.shadowColor = color
      context.shadowBlur = 12
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius + 2, 0, Math.PI * 2)
      context.fill()
      context.globalAlpha = fade * 0.88
      context.shadowBlur = 5
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
      context.fill()
      context.shadowBlur = 0
    }

    if (cursor) {
      context.globalAlpha = 0.48
      context.strokeStyle = color
      context.lineWidth = 1
      context.beginPath()
      context.arc(cursor.x, cursor.y, 23, 0, Math.PI * 2)
      context.stroke()
      context.globalAlpha = 1
      context.fillStyle = color
      context.shadowColor = color
      context.shadowBlur = 10
      context.beginPath()
      context.arc(cursor.x, cursor.y, 3, 0, Math.PI * 2)
      context.fill()
      context.shadowBlur = 0
    }

    ripples.forEach((ripple) => {
      const elapsed = now - ripple.time - ripple.delay
      if (elapsed < 0) return
      const progress = Math.min(1, elapsed / rippleLifetime)
      context.globalAlpha = (1 - progress) * 0.72
      context.strokeStyle = color
      context.lineWidth = 1.7
      context.beginPath()
      context.arc(ripple.x, ripple.y, 3 + progress * ripple.radius, 0, Math.PI * 2)
      context.stroke()
    })

    context.globalAlpha = 1
    if (particles.length || ripples.length) {
      frameId = requestAnimationFrame(draw)
    } else {
      frameId = 0
    }
  }

  const requestDraw = () => {
    if (!frameId) frameId = requestAnimationFrame(draw)
  }

  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return
    const point = { x: event.clientX, y: event.clientY, time: performance.now() }
    cursor = point
    const previous = lastPoint && point.time - lastPoint.time < 300 ? lastPoint : null
    if (previous) {
      const deltaX = point.x - previous.x
      const deltaY = point.y - previous.y
      const distance = Math.hypot(deltaX, deltaY)
      let distanceToNextParticle = particleSpacing - distanceSinceParticle
      let remainingDistance = distance
      let travelledDistance = 0

      while (remainingDistance >= distanceToNextParticle && distance > 0) {
        travelledDistance += distanceToNextParticle
        const ratio = travelledDistance / distance
        particles.push({
          x: previous.x + deltaX * ratio + (Math.random() - 0.5) * 12,
          y: previous.y + deltaY * ratio + (Math.random() - 0.5) * 12,
          radius: 1.6 + Math.random() * 1.8,
          time: point.time,
        })
        remainingDistance -= distanceToNextParticle
        distanceToNextParticle = particleSpacing
      }
      distanceSinceParticle = remainingDistance
    } else {
      distanceSinceParticle = 0
      particles.push({ x: point.x, y: point.y, radius: 2.3, time: point.time })
    }
    lastPoint = point
    requestDraw()
  }

  const onPointerDown = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const time = performance.now()
    ;[48, 78, 112].forEach((radius, index) => {
      ripples.push({
        x: event.clientX,
        y: event.clientY,
        radius,
        delay: index * 55,
        time,
      })
    })
    requestDraw()
  }

  const clearCanvas = () => {
    particles.length = 0
    ripples.length = 0
    distanceSinceParticle = 0
    lastPoint = null
    cursor = null
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
    context.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }

  resizeCanvas()
  window.addEventListener('resize', resizeCanvas, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerout', (event) => {
    if (event.relatedTarget) return
    cursor = null
    lastPoint = null
    distanceSinceParticle = 0
    requestDraw()
  }, { passive: true })
  window.addEventListener('blur', clearCanvas)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearCanvas()
  })
}

/** Reveals an accent layer from the cursor and lets it recede toward the exit point. */
export function initButtonPaint() {
  if (
    prefersReducedMotion() ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    return
  }

  window.__buttonPaintTargets ??= new WeakSet()

  document.querySelectorAll('button, a[class*="rounded-full"]').forEach((target) => {
    if (
      window.__buttonPaintTargets.has(target) ||
      target.matches(':disabled, [aria-disabled="true"]')
    ) {
      return
    }
    window.__buttonPaintTargets.add(target)

    target.classList.add('paint-hover-target')
    const paintLayer = document.createElement('span')
    paintLayer.className = 'button-paint-layer'
    paintLayer.setAttribute('aria-hidden', 'true')
    paintLayer.style.clipPath = 'circle(0px at 50% 50%)'

    Array.from(target.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        const content = document.createElement('span')
        content.className = 'button-paint-content'
        node.replaceWith(content)
        content.append(node)
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        node.classList.add('button-paint-content')
      }
    })

    target.prepend(paintLayer)

    target.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return
      const bounds = target.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      const radius = Math.ceil(Math.max(
        Math.hypot(x, y),
        Math.hypot(bounds.width - x, y),
        Math.hypot(x, bounds.height - y),
        Math.hypot(bounds.width - x, bounds.height - y)
      ) + 2)

      gsap.killTweensOf([paintLayer, target])
      gsap.set(paintLayer, { clipPath: `circle(0px at ${x}px ${y}px)` })
      gsap.to(paintLayer, {
        clipPath: `circle(${radius}px at ${x}px ${y}px)`,
        duration: 0.52,
        ease: 'power2.out',
      })
      gsap.to(target, {
        color: 'var(--color-background)',
        duration: 0.24,
        ease: 'power1.out',
      })
    })

    target.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return
      const bounds = target.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top

      gsap.killTweensOf([paintLayer, target])
      const paintedColor = target.style.color
      target.style.removeProperty('color')
      const restingColor = getComputedStyle(target).color
      target.style.color = paintedColor

      gsap.to(paintLayer, {
        clipPath: `circle(0px at ${x}px ${y}px)`,
        duration: 0.48,
        ease: 'power2.inOut',
      })
      gsap.to(target, {
        color: restingColor,
        duration: 0.3,
        ease: 'power1.inOut',
        onComplete: () => target.style.removeProperty('color'),
      })
    })
  })
}

const REVEAL_TARGETS = [
  '#main-content [data-page-header]',
  '#main-content article',
  '#main-content figure',
  '#main-content [data-reveal]',
  '#main-content [data-about-content] > *',
  '#main-content [data-contact-aside]',
  '#main-content form',
].join(',')

/** Supprime tous les ScrollTrigger / tweens liés au contenu avant un nouveau rendu. */
export function killPageAnimations() {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
  gsap.killTweensOf(document.querySelectorAll('#app *'))
}

/** Découpe le titre du hero en mots masqués pour une entrée « ligne par ligne ». */
function splitHeadline(headline) {
  headline.setAttribute('aria-label', headline.textContent.trim())
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return walk(child)
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) return
      const fragment = document.createDocumentFragment()
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return
        if (/^\s+$/.test(part)) return fragment.append(' ')
        const mask = document.createElement('span')
        mask.className = 'word-mask'
        mask.setAttribute('aria-hidden', 'true')
        mask.innerHTML = `<span class="word-mask__inner">${part}</span>`
        fragment.append(mask)
      })
      child.replaceWith(fragment)
    })
  }
  walk(headline)
  return headline.querySelectorAll('.word-mask__inner')
}

/** Accélère les bandes de compétences selon la vitesse de défilement (un seul tween réutilisé). */
function initMarqueeVelocity() {
  const animations = [...document.querySelectorAll('.marquee__track')]
    .flatMap((track) => track.getAnimations())
  if (!animations.length) return

  const state = { rate: 1 }
  const setRate = gsap.quickTo(state, 'rate', {
    duration: 0.4,
    ease: 'power2.out',
    onUpdate: () => animations.forEach((animation) => { animation.playbackRate = state.rate }),
  })
  const relax = gsap.delayedCall(0.15, () => setRate(1)).pause()

  ScrollTrigger.create({
    onUpdate: (self) => {
      setRate(1 + Math.min(Math.abs(self.getVelocity()) / 350, 5))
      relax.restart(true)
    },
  })
}

/**
 * Animations de la single page : entrée du hero, apparitions au scroll, parallaxe,
 * barre de progression et bandes de compétences. `instant` ne rejoue pas l'entrée
 * (changement de langue) mais garde les effets liés au scroll.
 */
export function initPageAnimations({ instant = false } = {}) {
  initCursorTrail()
  initButtonPaint()

  if (prefersReducedMotion()) {
    document.querySelector('[data-scroll-progress]')?.remove()
    return
  }

  // Barre de progression de lecture
  const progress = document.querySelector('[data-scroll-progress]')
  if (progress) {
    gsap.set(progress, { scaleX: 0, transformOrigin: 'left center' })
    gsap.to(progress, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } })
  }

  // Parallaxe de l'arrière-plan du hero
  const hero = document.querySelector('[data-hero]')
  const heroBackground = hero?.querySelector('[data-hero-bg]')
  if (heroBackground) {
    gsap.to(heroBackground, {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    })
  }

  // Entrée du hero
  if (hero && !instant) {
    const headline = hero.querySelector('h1')
    const words = headline ? splitHeadline(headline) : []
    const items = hero.querySelectorAll('[data-hero-item]:not(h1)')
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
    timeline.from('[data-site-header]', { opacity: 0, y: -16, duration: 0.5 }, 0)
    if (heroBackground) timeline.from(heroBackground, { opacity: 0, scale: 1.05, duration: 1 }, 0)
    if (words.length) timeline.from(words, { yPercent: 115, duration: 0.9, stagger: 0.05 }, 0.15)
    timeline.from(items, { opacity: 0, y: 22, duration: 0.7, stagger: 0.08 }, 0.4)
  }

  // Apparitions au scroll
  const targets = gsap.utils.toArray(REVEAL_TARGETS).filter((element, index, all) => (
    !element.closest('[data-swim-panel]')
    && all.indexOf(element) === index
    && (!instant || element.getBoundingClientRect().top > window.innerHeight * 0.9)
  ))
  ScrollTrigger.batch(targets, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.fromTo(batch,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform,opacity' }),
  })
  // Éléments sous la ligne de flottaison masqués jusqu'à leur entrée
  targets.forEach((element) => {
    if (element.getBoundingClientRect().top > window.innerHeight * 0.9) gsap.set(element, { opacity: 0, y: 32 })
  })

  // Portrait : dévoilement par masque
  const portrait = document.querySelector('[data-about-image] > div')
  if (portrait) {
    gsap.from(portrait, {
      clipPath: 'inset(100% 0% 0% 0%)',
      duration: 1.1,
      ease: 'power4.inOut',
      scrollTrigger: { trigger: portrait, start: 'top 85%', once: true },
    })
    gsap.from(portrait.querySelector('img'), {
      scale: 1.25,
      duration: 1.4,
      ease: 'power3.out',
      scrollTrigger: { trigger: portrait, start: 'top 85%', once: true },
    })
  }

  initMarqueeVelocity()
  ScrollTrigger.refresh()
}

/**
 * Animate theme toggle with fluid transition and icon rotation/bounce
 */
export function animateThemeToggle(isDark) {
  if (prefersReducedMotion()) {
    return
  }

  // 1. Animate toggle icons with rotation & bounce
  const icons = document.querySelectorAll('[data-theme-icon] svg')
  if (icons.length > 0) {
    gsap.fromTo(
      icons,
      { rotate: isDark ? -110 : 110, scale: 0.5, opacity: 0 },
      { rotate: 0, scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' }
    )
  }

  // 2. Add temporary transition class for smooth theme interpolation
  document.documentElement.classList.add('theme-transition')
  if (window.__themeTransitionTimer) {
    clearTimeout(window.__themeTransitionTimer)
  }
  window.__themeTransitionTimer = setTimeout(() => {
    document.documentElement.classList.remove('theme-transition')
  }, 320)

  // 3. Theme color interpolation is handled cleanly by CSS .theme-transition without rasterizing text
}

/**
 * Animate mobile menu opening and closing
 */
export function animateMobileMenu(menu, isOpen, onDone) {
  if (prefersReducedMotion()) {
    gsap.killTweensOf(menu)
    gsap.set(menu, { clearProps: 'clipPath,opacity,transform' })
    menu.classList.toggle('hidden', !isOpen)
    onDone?.()
    return
  }

  if (isOpen) {
    menu.classList.remove('hidden')
    gsap.killTweensOf(menu)
    gsap.fromTo(
      menu,
      { clipPath: 'inset(0 0 100% 0)' },
      {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.48,
        ease: 'power3.inOut',
        onComplete: () => gsap.set(menu, { clearProps: 'clipPath' }),
      }
    )
  } else {
    gsap.killTweensOf(menu)
    gsap.fromTo(
      menu,
      { clipPath: 'inset(0 0 0% 0)' },
      {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.4,
        ease: 'power3.inOut',
        onComplete: () => {
          menu.classList.add('hidden')
          gsap.set(menu, { clearProps: 'clipPath' })
          onDone?.()
        },
      }
    )
  }
}

export { gsap, ScrollTrigger, ScrollToPlugin }
