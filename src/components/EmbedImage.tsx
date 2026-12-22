import { useState, type ReactNode } from 'react'

interface EmbedImageProps {
  src: string
  alt: string
  className?: string
  fallback?: ReactNode
}

export function EmbedImage({ src, alt, className, fallback = null }: EmbedImageProps) {
  const [failed, setFailed] = useState('')
  if (!src || src === failed) return <>{fallback}</>
  return <img key={src} src={src} alt={alt} className={className} onError={() => setFailed(src)} />
}
