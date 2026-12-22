import { memo, useLayoutEffect, useRef } from 'react'
import { pacedMotion } from '../lib/pacedMotion'

const inks = ['#8ce2cf', '#41c8b6', '#10ad9f', '#009489', '#007970', '#005f59', '#004942', '#003733']
const { sin, cos, exp } = Math

// Bake the diagonal screen once per resolution instead of stroking thousands of circles per frame.
function printTiles(size: number, fade: boolean) {
  const stamp = document.createElement('canvas')
  stamp.width = size
  const levels = fade ? 80 : 64
  stamp.height = size * levels
  const brush = stamp.getContext('2d')!
  for (let level = 0; level < levels; level++) {
    const tone = level / 63
    brush.save()
    brush.translate(0, level * size)
    brush.beginPath()
    brush.rect(0, 0, size, size)
    brush.clip()
    // At the foot of the hero, print smaller teal dots on the page color.
    const radius = level < 64 ? .07 + .46 * Math.pow(tone, .82) : .32 * (79 - level) / 15
    if (level >= 64) {
      brush.fillStyle = inks[7]
      brush.fillRect(0, 0, size, size)
    }
    brush.fillStyle = level < 64 ? inks[Math.floor(level / 8)] : inks[3]
    for (const x of [0, size / 2, size]) {
      for (const y of x === size / 2 ? [x] : [0, size]) {
        brush.beginPath()
        brush.arc(x, y, size * radius, 0, Math.PI * 2)
        brush.fill()
      }
    }
    brush.restore()
  }
  return new Uint32Array(brush.getImageData(0, 0, size, stamp.height).data.buffer)
}

function wave(u: number, layer: number, seconds: number) {
  const t = u * 12 + layer * 4.7 - seconds * (.42 + layer * .045 + Math.floor(layer / 4) * .08)
  const swell = sin(t + sin(t * .61 + seconds * .37)) + .42 * sin(2.2 * t + seconds * .52) + .17 * cos(4 * t)
  const ripple = sin(9 * t + sin(5 * t)) + .35 * cos(17 * t)
  const crest = .37 - .27 * (2 * u - 1) ** 2 + layer * .069 + (.045 + layer * .005) * swell
  return { crest, t, ripple }
}

function createSea(canvas: HTMLCanvasElement, boat: SVGSVGElement | null) {
  const ctx = canvas.getContext('2d', { alpha: Boolean(boat) })!
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  // Limit pixel uploads on large or high-density screens.
  const scale = Math.min(devicePixelRatio, 1.25, Math.sqrt((boat ? 450000 : 360000) / (width * height)))
  const size = Math.max(5, Math.round(scale * (width < 700 ? 6 : 7)))
  const tiles = printTiles(size, Boolean(boat))
  const columns = Math.ceil(width * scale / size)
  const rows = Math.ceil(height * scale / size)
  canvas.width = columns * size
  canvas.height = rows * size
  const frame = ctx.createImageData(canvas.width, canvas.height)
  const pixels = new Uint32Array(frame.data.buffer)
  const boatSize = boat?.clientWidth ?? 0
  const travel = width + boatSize * 2
  const speed = Math.min(48, travel / 20)
  const foamFalloff = Float32Array.from({ length: rows + 1 }, (_, index) => exp(-index * 27 / rows))

  const previous = boat ? null : new Int8Array(columns * rows).fill(-1)
  return (seconds: number) => {
    const x = (seconds * speed + width * .78 + boatSize) % travel - boatSize
    if (boat) pixels.fill(0)
    // Sample overlapping swells on a staggered print grid. Nearer crests hide distant ones.
    for (let col = 0; col < columns; col++) {
      const trail = boat ? (x - col / columns * width) / boatSize : 0
      const wake = trail > .2 && trail < 2.4 ? (2.4 - trail) * .22 : 0
      const glint = boat ? .09 * sin(77 * col / columns - seconds * 2.4) : 0
      const fadeStart = boat ? .67 + .045 * sin(col / columns * 16 - seconds * .8)
        + .026 * cos(col / columns * 37 + seconds) + .04 * sin(col * 71) : 1
      // Keep the printed corners visible all the way to the rounded frame.
      const edge = Math.abs(2 * col / columns - 1)
      const baseDots = .22 + .48 * edge ** 2 + .06 * sin(col * .13 - seconds)
      let row = rows - 1
      for (let i = 10; i >= 0; i--) {
        const { crest, t, ripple } = wave(col / columns, i, seconds)
        // The editor fills the entire viewport with water, without a horizon.
        const surface = boat ? crest + .006 * ripple
          : i === 0 ? 0 : i * .093 + .55 * (crest - .37 - i * .069) + .004 * ripple
        const firstRow = Math.max(0, Math.ceil(surface * rows - .5))
        for (; row >= firstRow; row--) {
          const depth = (row + .5) / rows - surface
          const foam = foamFalloff[row - firstRow] * (.61 + .18 * cos(t * 3 + depth * 70) + .12 * ripple)
          const tone = .38 - (i === 0 ? wake : 0) * foamFalloff[row - firstRow] + glint * foam + i * .076 - foam * (1 - i * .03) + .11 * sin(t * 2 + depth * 36)
          let level = Math.max(0, Math.min(63, Math.round(63 * tone)))
          if (row > rows * fadeStart) {
            const fade = (row / rows - fadeStart) / (1 - fadeStart)
            const strength = Math.min(1, 1.25 * (1 - fade)) * Math.min(1, (64 - level) / 20)
            level = 79 - Math.round(15 * Math.max(strength, baseDots * fade))
          }
          if (previous) {
            const index = row * columns + col
            if (previous[index] === level) continue
            previous[index] = level
          }
          let offset = (row * canvas.width + col) * size
          let source = level * size * size
          for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) pixels[offset + x] = tiles[source++]
            offset += canvas.width
          }
        }
      }
    }
    ctx.putImageData(frame, 0, 0)
    if (!boat) return
    // Wrap beyond both edges so the boat always sails bow first.
    const bow = wave((x + boatSize * .32) / width, 0, seconds).crest
    const stern = wave((x - boatSize * .32) / width, 0, seconds).crest
    const middle = wave(x / width, 0, seconds).crest
    const waterline = (bow + stern + 2 * middle) * height / 4
    const pitch = Math.atan2((bow - stern) * height, boatSize * .64) * .38
    const roll = Math.max(-.17, Math.min(.17, pitch)) + .035 * sin(seconds * 2)
    boat.style.transform = `translate(${x - boatSize / 2}px, ${waterline - boatSize * .76}px) rotate(${roll}rad)`
  }
}

export const Ocean = memo(function Ocean({ background = false }: { background?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const skiff = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let draw: ReturnType<typeof createSea> | undefined
    const root = background ? canvas : canvas.parentElement ?? canvas
    const motion = pacedMotion(root, background ? 12 : 24, seconds => draw?.(seconds), background ? .65 : 1)
    let visible = false
    function sync() {
      const running = visible && !document.hidden && !reduced.matches
      if (!background) canvas.parentElement?.classList.toggle('running', running)
      if (running) motion.start()
      else motion.stop()
    }
    const resize = new ResizeObserver(() => {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      draw = createSea(canvas, skiff.current)
      draw(motion.elapsed)
    })
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resize.observe(canvas)
    viewport.observe(canvas)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      motion.stop()
      viewport.disconnect()
      resize.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [background])
  if (background) return <canvas className="editor-ocean" ref={ref} aria-hidden="true" />
  return (
    <div className="ocean" aria-hidden="true">
      {[4, 3, 5].map((count, group) => (
        <div className="flock" key={group}>
          {Array.from({ length: count }, (_, index) => (
            <svg key={index} viewBox="0 0 48 28" fill="currentColor">
              <path d="M1 4Q15 3 24 13Q33 3 47 4Q33 8 24 18Q15 8 1 4Z" />
            </svg>
          ))}
        </div>
      ))}
      <svg ref={skiff} className="skiff" viewBox="0 0 120 120" fill="currentColor">
        <path className="wake" d="M36 105Q-2 99-59 109Q-9 106 23 113L55 110ZM10 113L-32 118L28 115Z" />
        <path d="M60 5h3v93h-3z"/><path className="wind" d="M60 6Q49 2 37 9L60 14ZM55 15Q42 51 7 85Q28 80 55 89ZM68 23Q94 45 110 85Q90 80 68 89Q76 58 68 23Z"/>
        <path d="M4 93Q52 100 118 90Q107 109 89 111H26Q13 107 4 93Z"/>
        <path d="M18 99Q58 105 107 96" fill="none" stroke="var(--paper)" strokeWidth="2"/>
      </svg>
      <canvas ref={ref} />
    </div>
  )
})
