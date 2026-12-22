import { loadEnv } from 'vite'

export function urls(mode: string) {
  const { SITE_URL, BASE_PATH } = loadEnv(mode, process.cwd(), ['SITE_URL', 'BASE_PATH'])
  const url = SITE_URL ? new URL(SITE_URL) : undefined
  if (
    url &&
    (!['https:', 'http:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash)
  ) {
    throw new Error('SITE_URL must be a full HTTP(S) URL without a query string or fragment.')
  }
  const path = (url?.pathname ?? BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')
  const base = path ? `/${path}/` : '/'
  const siteUrl = url && url.origin + base
  return { base, siteUrl }
}
