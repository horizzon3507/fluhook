import { avatarBytes, avatarHeaders } from './avatar.ts'

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path.startsWith("/avatar/")) {
      const bytes = avatarBytes(path)
      return bytes ? new Response(bytes, { headers: avatarHeaders }) : new Response(null, { status: 404 })
    }
    return env.ASSETS.fetch(request)
  },
}
