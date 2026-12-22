import { useLayoutEffect } from 'react'
import { pacedMotion } from '../lib/pacedMotion'

export function useLandingMotion() {
  useLayoutEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const scenes = new Map([...document.querySelectorAll('.paper-section')].map(scene => [scene, pacedMotion(scene, 24)]))
    function sync() {
      for (const [scene, motion] of scenes) {
        if (scene.classList.contains('in-view') && !document.hidden && !reduced.matches) motion.start()
        else motion.stop()
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting)
      sync()
    }, { rootMargin: '80px' })
    scenes.forEach((_, scene) => observer.observe(scene))
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    const home = document.querySelector<HTMLElement>('.home')!
    const cleanup = smoothWheel(home)
    const entrances = new IntersectionObserver(entries => {
      let delay = 0
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue
        entrances.unobserve(target)
        target.style.setProperty('--arrival-delay', `${delay}ms`)
        target.classList.add('arrived')
        delay = Math.min(delay + 55, 220)
      }
    })
    home.querySelectorAll([
      '#modelos > h2', '#modelos > p', '.examples', '.demo',
      '.theme-controls h2', '.theme-samples > button', '.theme-stage',
      '.export-demo > div:first-child > *', '.export-demo > .json-panel',
      '.questions h2', '.faq-list > div', '.home-end > h2', '.home-end > button',
      '.footer-name > *', '.footer-deck nav a', '.to-top',
    ].join(',')).forEach(item => entrances.observe(item))
    return () => {
      cleanup()
      entrances.disconnect()
      observer.disconnect()
      scenes.forEach(motion => motion.stop())
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
}

function smoothWheel(home: HTMLElement) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let frame = 0
  let target = 0
  let lastY = 0

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function onWheel(event: WheelEvent) {
    const { deltaY, deltaMode } = event
    const pending = frame ? target - scrollY : 0
    stop()
    // Leave fine trackpad input, zoom and nested scroll areas to the browser.
    if (!motion.matches || !event.cancelable || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.deltaX ||
        !deltaY || deltaMode === WheelEvent.DOM_DELTA_PAGE ||
        (deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(deltaY) < 50)) return

    for (const node of event.composedPath()) {
      if (node === home) break
      if (node instanceof HTMLElement && node.scrollHeight > node.clientHeight &&
          /auto|scroll/.test(getComputedStyle(node).overflowY)) return
    }

    const from = window.scrollY
    const delta = deltaMode === WheelEvent.DOM_DELTA_LINE ? deltaY * 20 : deltaY
    const limit = document.documentElement.scrollHeight - innerHeight
    target = Math.max(0, Math.min(limit, from + delta + (pending * delta > 0 ? pending : 0)))
    if (target === from) return
    event.preventDefault()
    lastY = from
    const start = performance.now()
    function tick(now: number) {
      frame = 0
      if (window.scrollY !== lastY) return
      const t = Math.min(1, Math.max(0, now - start) / 240)
      window.scrollTo({ top: from + (target - from) * (1 - (1 - t) ** 3), behavior: 'instant' })
      lastY = window.scrollY
      if (t < 1 && lastY !== target) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  const controller = new AbortController()
  const { signal } = controller
  home.addEventListener('wheel', onWheel, { passive: false, signal })
  for (const type of ['keydown', 'pointerdown', 'touchstart']) {
    window.addEventListener(type, stop, { passive: true, capture: true, signal })
  }
  motion.addEventListener('change', stop, { signal })
  return () => {
    stop()
    controller.abort()
  }
}
