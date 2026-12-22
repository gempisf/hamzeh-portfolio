import { projectPath, type Project, type Screenshot } from '../content/projects.ts'
import { Arrow } from './Icons.tsx'

interface ProjectProps {
  project: Project
  base: string
}

interface ScreenProps {
  screen: Screenshot
  base: string
  lead?: boolean
}

function ScreenImage({ screen, base, lead = false }: ScreenProps) {
  const { src, alt, width, height } = screen
  return (
    <img
      src={base + src}
      alt={alt}
      width={width}
      height={height}
      loading={lead ? 'eager' : 'lazy'}
      decoding="async"
      className="preview"
    />
  )
}

function ScreenFigure({ screen, base, lead }: ScreenProps) {
  return (
    <figure className={screen.height > screen.width ? 'portrait' : undefined}>
      <a
        className="screen-link"
        href={base + screen.src}
        aria-label={`Open ${screen.title} at full resolution`}
      >
        <ScreenImage screen={screen} base={base} lead={lead} />
        <span>
          {screen.title}
          <Arrow direction="out" />
        </span>
      </a>
      <figcaption>{screen.caption}</figcaption>
    </figure>
  )
}

function Technologies({ project, limit }: { project: Project; limit?: number }) {
  return (
    <ul aria-label="Technologies" className="technologies flex flex-wrap">
      {project.technologies.slice(0, limit).map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  )
}

function LiveDemo({ project }: { project: Project }) {
  if (!project.demoUrl) return null
  return (
    <a
      className="text-link demo-link"
      href={project.demoUrl}
      aria-label={`View live demo of ${project.title}`}
    >
      View live demo <Arrow direction="out" />
    </a>
  )
}

export function ProjectEntry({ project, base }: ProjectProps) {
  const href = base + projectPath(project)
  return (
    <article className={project.preview ? 'project with-preview' : 'project'}>
      {project.preview && (
        <a href={href} className="project-preview" aria-label={`View ${project.title} case study`}>
          <ScreenImage screen={project.preview} base={base} />
        </a>
      )}
      <div className="project-copy">
        <p className="eyebrow">{project.category}</p>
        <h3>{project.title}</h3>
        <p className="description">{project.summary}</p>
        <Technologies project={project} limit={4} />
        <p className="status">Project status: {project.status}</p>
        <a
          href={href}
          className="text-link case-link"
          aria-label={`Read case study about ${project.title}`}
        >
          Read case study <Arrow direction="right" />
        </a>
        <LiveDemo project={project} />
      </div>
    </article>
  )
}

export function CaseStudy({ project, base }: ProjectProps) {
  return (
    <article className="case-study">
      <a className="text-link return" href={`${base}#work`}>
        <Arrow direction="left" /> Selected work
      </a>
      <header className={project.preview ? 'case-intro with-preview' : 'case-intro'}>
        <div>
          <p className="eyebrow">
            {project.category} · {project.status}
          </p>
          <h1>{project.title}</h1>
          <p className="lead">{project.summary}</p>
          <Technologies project={project} />
          <LiveDemo project={project} />
        </div>
        {project.preview && <ScreenFigure screen={project.preview} base={base} lead />}
      </header>
      {project.sections.map(({ heading, paragraphs, flow, gallery }) => (
        <section key={heading} className="case-section">
          <div>
            <h2>{heading}</h2>
            {gallery && <p className="eyebrow">{gallery.label}</p>}
          </div>
          <div>
            {flow && (
              <ol className="flow" aria-label="Request path">
                {flow.map((layer, i) => (
                  <li key={layer}>
                    {i > 0 && <Arrow direction="right" />}
                    {layer}
                  </li>
                ))}
              </ol>
            )}
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {gallery && (
            <ol className="walkthrough" aria-label={heading}>
              {gallery.steps.map((screen) => (
                <li key={screen.src}>
                  <ScreenFigure screen={screen} base={base} />
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
      <a className="text-link" href={`${base}#contact`}>
        Get in touch <Arrow direction="out" />
      </a>
    </article>
  )
}
