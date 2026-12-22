export async function avatarFromFile(file: File): Promise<string> {
  const image = await createImageBitmap(file)
  try {
    const side = Math.min(image.width, image.height)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    for (const size of [128, 96, 72, 48, 32]) {
      canvas.width = canvas.height = Math.min(side, size)
      ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height)
      for (const quality of [.85, .6, .4]) {
        const data = canvas.toDataURL('image/webp', quality)
        if (!data.startsWith('data:image/webp;base64,')) throw new Error('WebP unavailable')
        const encoded = data.split(',')[1].replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
        const url = `${location.origin}/avatar/${encoded}.webp`
        if (encoded.length <= 1960 && url.length <= 2048) return url
      }
    }
    throw new Error('Avatar too large')
  } finally {
    image.close()
  }
}
