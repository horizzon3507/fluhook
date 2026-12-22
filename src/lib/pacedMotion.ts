// Shared scheduler: decorative CSS animations advance in the same frame as the
// canvas instead of at 60Hz, and a governor steps the rate down on weak GPUs.
let level = 0

export function pacedMotion(root: Element, fps: number, draw?: (seconds: number) => void, speed = 1) {
  let elapsed = 0
  let frame = 0
  let last = 0
  let slot = 0
  let tracked: Animation[] = []
  let windowStart = 0
  let windowCount = 0
  let windows = 0
  let lowWindows = 0

  function collect() {
    tracked = []
    for (const anim of root.getAnimations({ subtree: true })) {
      if (anim.timeline !== document.timeline) continue
      if (anim.effect?.getComputedTiming().iterations !== Infinity) continue
      anim.pause()
      tracked.push(anim)
    }
  }

  function govern(now: number) {
    if (!windowStart) windowStart = now
    windowCount++
    if (now - windowStart < 2000) return
    const average = windowCount / ((now - windowStart) / 1000)
    windows++
    if (windows > 1) {
      if (average < 24) {
        lowWindows++
        if (lowWindows >= 2) {
          lowWindows = 0
          level = Math.min(2, level + 1)
          if (level === 2) cancelAnimationFrame(frame)
        }
      } else lowWindows = 0
    }
    windowStart = now
    windowCount = 0
  }

  function tick(now: number) {
    if (level === 2) return
    frame = requestAnimationFrame(tick)
    govern(now)
    const interval = 1000 / fps * (level === 1 ? 2 : 1)
    // Every scene draws in the same frame, so the browser composites once per slot.
    const current = Math.floor(now / interval)
    if (current !== slot) {
      slot = current
      const step = Math.min(now - last, 100) * speed
      elapsed += step / 1000
      last = now
      for (const anim of tracked) anim.currentTime = Number(anim.currentTime) + step
      draw?.(elapsed)
    }
  }

  return {
    get elapsed() { return elapsed },
    start() {
      cancelAnimationFrame(frame)
      collect()
      windowStart = 0
      windowCount = 0
      windows = 0
      lowWindows = 0
      if (level === 2) {
        draw?.(elapsed)
        return
      }
      last = performance.now()
      frame = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(frame)
    },
  }
}
