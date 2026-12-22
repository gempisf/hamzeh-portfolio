import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { urls } from './src/urls.ts'
import { profile } from './src/content/profile.ts'
import { projects, projectPath } from './src/content/projects.ts'
import { renderPage } from './src/render.tsx'

export default defineConfig(({ mode }) => {
  const { base, siteUrl } = urls(mode)
  const root = resolve('.generated', mode === 'development' ? 'dev' : 'build')
  const publicDir = resolve('public')
  const hasResume = existsSync(resolve(publicDir, profile.resume))

  // Render real HTML entries before Vite processes CSS, fonts and public assets.
  const pages = [undefined, ...projects]
  const routes = new Set<string>()
  const input = pages.map((project) => {
    const route = project ? projectPath(project) : ''
    if (routes.has(route) || (project && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(project.slug))) {
      throw new Error(`Invalid or duplicate project path: ${route}`)
    }
    routes.add(route)
    const directory = resolve(root, route)
    mkdirSync(directory, { recursive: true })
    const entry = resolve(directory, 'index.html')
    writeFileSync(entry, renderPage({ project, base, siteUrl, hasResume }))
    return entry
  })

  writeFileSync(resolve(root, 'motion.ts'), 'import "../../src/motion.ts";')
  writeFileSync(resolve(root, 'styles.css'), '@import "../../src/styles.css";')

  return {
    root,
    base,
    publicDir,
    envDir: process.cwd(),
    appType: 'mpa',
    server: { fs: { allow: [process.cwd()] } },
    plugins: [
      tailwindcss(),
      {
        name: 'portfolio-assets',
        transformIndexHtml(_, { bundle }) {
          // Both small, Latin-only fonts are used above the fold on every page.
          return Object.keys(bundle ?? {})
            .filter((name) => name.endsWith('.woff2'))
            .map((name) => ({
              tag: 'link',
              attrs: {
                rel: 'preload',
                href: base + name,
                as: 'font',
                type: 'font/woff2',
                crossorigin: '',
              },
            }))
        },
        generateBundle() {
          let robots = 'User-agent: *\nAllow: /\n'
          if (siteUrl) {
            const items = [...routes]
              .map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`)
              .join('\n')
            this.emitFile({
              type: 'asset',
              fileName: 'sitemap.xml',
              source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`,
            })
            robots += `Sitemap: ${siteUrl}sitemap.xml\n`
          }
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
        },
      },
    ],
    build: { outDir: resolve('dist'), emptyOutDir: true, rolldownOptions: { input } },
  }
})
