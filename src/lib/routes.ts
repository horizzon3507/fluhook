const withPort = (host: string) => {
  const port = window.location.port ? `:${window.location.port}` : ''
  return `${window.location.protocol}//${host}${port}`
}

export function isComposerRoute() {
  return window.location.hostname.startsWith('app.')
    || window.location.pathname.replace(/\/+$/, '').startsWith('/app')
    || window.location.hash.replace(/^#\/?/, '').startsWith('composer')
}

export function composerHref() {
  const { hostname } = window.location
  if (hostname === 'localhost' || hostname === '127.0.0.1') return withPort('app.localhost')
  if (hostname.endsWith('preview.devinapps.com') || hostname.endsWith('workers.dev')) return '/app'
  if (hostname.startsWith('app.')) return window.location.origin
  return withPort(`app.${hostname}`)
}

export function landingHref() {
  const { hostname } = window.location
  if (hostname === 'app.localhost') return withPort('localhost')
  if (hostname.startsWith('app.')) return withPort(hostname.slice(4))
  return '/'
}
