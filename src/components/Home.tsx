import { profile } from '../content/profile.ts'
import { projects } from '../content/projects.ts'
import { Arrow } from './Icons.tsx'
import { ProjectEntry } from './Project.tsx'
import { Terrain } from './Terrain.tsx'

function Hero({ base }: { base: string }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="availability">{profile.availability}</p>
        <h1>{profile.name}</h1>
        <p className="profession">Backend Developer</p>
        <p className="lead">{profile.introduction}</p>
        <div className="actions flex items-center">
          <a className="primary" href="#work">
            View my work <Arrow direction="down" />
          </a>
          <a className="text-link" href="#contact">
            Get in touch <Arrow direction="out" />
          </a>
        </div>
      </div>
      <Terrain base={base} />
    </section>
  )
}

function About() {
  const { about, skills } = profile
  return (
    <section id="about" className="block-section">
      <h2>
        <span aria-hidden="true">02 /</span>About
      </h2>
      <div className="about-columns grid">
        <div>
          {about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div>
          <h3 className="eyebrow">Technical skills</h3>
          <dl className="skills">
            {skills.map(([group, items]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="block-section">
      <h2>
        <span aria-hidden="true">03 /</span>Get in touch
      </h2>
      <p className="lead">{profile.contact}</p>
      <div className="contact-links flex flex-wrap items-center">
        <a href={`mailto:${profile.email}`} className="text-link">
          {profile.email} <Arrow direction="out" />
        </a>
        {Object.entries(profile.links).map(([name, url]) => (
          <a key={name} href={url} className="text-link">
            {name} <Arrow direction="out" />
          </a>
        ))}
      </div>
    </section>
  )
}

export function Home({ base }: { base: string }) {
  return (
    <>
      <Hero base={base} />
      <section id="work" className="block-section">
        <h2>
          <span aria-hidden="true">01 /</span>Selected work
        </h2>
        {projects.map((project) => (
          <ProjectEntry key={project.slug} project={project} base={base} />
        ))}
      </section>
      <About />
      <Contact />
    </>
  )
}
