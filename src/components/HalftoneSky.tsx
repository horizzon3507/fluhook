import { memo, useLayoutEffect, useRef } from 'react'

// Distances from the nearest cloud lobe, in fractions of the canvas.
const clouds = [
  [0, .21, .16, .22], [.128, .31, .082, .097], [.19, .36, .055, .058],
  [.03, .57, .12, .135], [.12, .6, .084, .086], [.196, .637, .053, .044],
  [1, .25, .151, .225], [.875, .31, .096, .131], [.795, .385, .06, .056],
  [.966, .625, .14, .14], [.837, .645, .077, .085], [.762, .67, .056, .044],
]
const { sin, cos, max, min } = Math
const clamp = (value: number) => max(0, min(1, value))

function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  const scale = min(devicePixelRatio, 1.5)
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  ctx.scale(scale, scale)
  const pitch = w < 768 ? 5 : 5.5
  const stride = pitch * Math.SQRT2
  const tones = ['#00776e', '#09998c', '#29ad9e', '#57c2b1', '#82d6c3', '#acead8', '#d3f6e8', '#ffffff']
  const dots = tones.map(() => new Path2D())
  for (let row = 0; row * stride / 2 < h; row++) {
    const y = row * stride / 2
    const v = y / h
    for (let x = row % 2 * stride / 2; x < w; x += stride) {
      const u = x / w
      const edge = Math.abs(2 * u - 1)
      if (edge < .34) continue
      const grain = sin(x * 1.35 + y * 2.46) * .5 + .5
      const billow = sin(x * .044 + cos(y * .06)) + .5 * cos(y * .14 - x * .075) + .25 * sin(x * .24 + y * .19)
      let density = 0
      let light = 0
      for (const [cx, cy, rx, ry] of clouds) {
        const dx = (u - cx) / rx
        const dy = (v - cy) / ry
        const depth = 1 - dx * dx - dy * dy + billow * .18
        if (depth <= density) continue
        density = depth
        light = .5 - .55 * dy + .1 * billow + .07 * grain
      }
      if (density <= .09 * grain) continue
      const ink = clamp(density * 2.6) * clamp((edge - .34) * 3) * clamp((v - .065) * 9)
      const radius = pitch * (.09 + .43 * Math.pow(clamp(light), .65)) * Math.sqrt(ink)
      const path = dots[Math.round(clamp(light) * (dots.length - 1))]
      path.moveTo(x + radius, y)
      path.arc(x, y, radius, 0, Math.PI * 2)
    }
  }
  dots.forEach((path, index) => {
    ctx.fillStyle = tones[index]
    ctx.fill(path)
  })
  // Bake the edge fade into the canvas instead of a CSS mask.
  ctx.globalCompositeOperation = 'destination-in'
  const vertical = matchMedia('(max-width: 760px)').matches
  const fade = vertical ? ctx.createLinearGradient(0, 0, 0, h) : ctx.createLinearGradient(0, 0, w, 0)
  const stops: [number, string][] = vertical
    ? [[0, '#000'], [.2, '#000'], [.32, 'transparent'], [.5, 'transparent'], [.68, '#000'], [1, '#000']]
    : [[0, '#000'], [.15, '#000'], [.26, 'transparent'], [.74, 'transparent'], [.85, '#000'], [1, '#000']]
  for (const [offset, color] of stops) fade.addColorStop(offset, color)
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
}

export const HalftoneSky = memo(function HalftoneSky() {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const observer = new ResizeObserver(() => paint(canvas))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])
  return <canvas className="halftone-sky" ref={ref} aria-hidden="true" />
})
