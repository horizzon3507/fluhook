export function animateFavicon() {
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 48
  const ctx = canvas.getContext('2d')
  if (!icon || !ctx || !ctx.roundRect) return

  const fallback = icon.href
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const anchor = new Image()
  const frames: string[] = []
  let timer: number | undefined
  let frame = 0

  function sync() {
    window.clearInterval(timer)
    if (reduced.matches || document.hidden) {
      icon!.type = 'image/svg+xml'
      icon!.href = fallback
      return
    }
    icon!.type = 'image/png'
    timer = window.setInterval(() => {
      icon!.href = frames[frame++ % frames.length]
    }, 125)
  }

  anchor.onload = () => {
    // Render one cycle once. Only the cached tab icon changes while the page is visible.
    for (let i = 0; i < 24; i++) {
      const phase = i * Math.PI / 12
      ctx.clearRect(0, 0, 48, 48)
      ctx.save()
      ctx.translate(24, 24 + 1.8 * Math.sin(phase))
      ctx.rotate(.21 * Math.cos(phase))
      ctx.drawImage(anchor, -22, -22, 44, 44)
      ctx.restore()
      ctx.globalCompositeOperation = 'source-in'
      ctx.fillStyle = '#69decb'
      ctx.fillRect(0, 0, 48, 48)
      ctx.globalCompositeOperation = 'destination-over'
      ctx.fillStyle = '#003733'
      ctx.beginPath()
      ctx.roundRect(0, 0, 48, 48, 12)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      frames.push(canvas.toDataURL())
    }
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    sync()
  }
  anchor.src = '/logo.svg'
}
