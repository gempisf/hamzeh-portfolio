import { renderToStaticMarkup } from 'react-dom/server'
import { Home } from './components/Home.tsx'
import { CaseStudy } from './components/Project.tsx'
import { Layout } from './components/Layout.tsx'
import { profile } from './content/profile.ts'
import { projectPath, type Project } from './content/projects.ts'

interface PageOptions {
  base: string
  hasResume: boolean
  siteUrl?: string
  project?: Project
}

export function renderPage({ base, hasResume, siteUrl, project }: PageOptions) {
  const title = project ? `${project.title} | ${profile.name}` : `${profile.name} | ${profile.role}`
  const description =
    project?.summary ??
    `${profile.name} is a freelance backend developer based in ${profile.location}. He builds custom web applications, internal tools and REST APIs.`
  const canonical = siteUrl && siteUrl + (project ? projectPath(project) : '')
  const shareImage = project?.sharePreview ? project.preview : undefined
  const person = {
    '@type': 'Person',
    name: profile.name,
    url: siteUrl,
    sameAs: Object.values(profile.links),
    jobTitle: profile.role,
  }
  const schema = {
    '@context': 'https://schema.org',
    '@type': project ? 'Article' : 'ProfilePage',
    name: title,
    description,
    url: canonical,
    ...(project ? { author: person, headline: project.title } : { mainEntity: person }),
  }

  return (
    '<!doctype html>' +
    renderToStaticMarkup(
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <meta name="description" content={description} />
          <meta name="theme-color" content="#101010" />
          <meta property="og:type" content={project ? 'article' : 'website'} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:site_name" content={profile.name} />
          {canonical && (
            <>
              <link rel="canonical" href={canonical} />
              <meta property="og:url" content={canonical} />
              <meta property="og:image" content={siteUrl + (shareImage?.src ?? 'social.png')} />
              <meta property="og:image:width" content={String(shareImage?.width ?? 1200)} />
              <meta property="og:image:height" content={String(shareImage?.height ?? 630)} />
              <meta
                property="og:image:alt"
                content={shareImage?.alt ?? `${profile.name} — Backend development portfolio`}
              />
            </>
          )}
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          <link rel="stylesheet" href="/styles.css" />
          <script type="module" src="/motion.ts" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replaceAll('<', '\\u003c'),
            }}
          />
        </head>
        <body>
          <Layout base={base} isHome={!project} hasResume={hasResume}>
            {project ? <CaseStudy project={project} base={base} /> : <Home base={base} />}
          </Layout>
        </body>
      </html>,
    )
  )
}
