import { execFileSync } from 'node:child_process'
import manifest from './package.json' with { type: 'json' }
import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { avatarBytes, avatarHeaders } from './worker/avatar.ts'

function serveAvatars({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((req, res, next) => {
    const path = req.url?.split('?')[0]
    if (!path?.startsWith('/avatar/')) return next()
    const bytes = avatarBytes(path)
    if (!bytes) return res.writeHead(404).end()
    res.writeHead(200, avatarHeaders).end(bytes)
  })
}

function buildCommit() {
  const sha = process.env.CF_PAGES_COMMIT_SHA || process.env.WORKERS_CI_COMMIT_SHA || process.env.GITHUB_SHA
  if (sha && /^[a-f0-9]{40}$/i.test(sha)) return sha
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

export default defineConfig({
  define: {
    'import.meta.env.PUBLIC_VERSION': JSON.stringify(manifest.version.replace(/^(\d+\.\d+)\.\d+/, '$1')),
    'import.meta.env.BUILD_COMMIT': JSON.stringify(buildCommit()),
  },
  plugins: [react(), tailwindcss(), {
    name: 'fluhook-avatars',
    configureServer: serveAvatars,
    configurePreviewServer: serveAvatars,
  }],
})
