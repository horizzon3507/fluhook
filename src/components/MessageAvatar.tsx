import { useState } from 'react'
import { initialGrapheme } from '../lib/text'

export function MessageAvatar({ name, url }: { name: string; url: string }) {
  const [failed, setFailed] = useState('')
  return (
    <div className="avatar-preview">
      {url && url !== failed
        ? <img key={url} src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(url)} />
        : <span>{initialGrapheme(name)}</span>}
    </div>
  )
}
