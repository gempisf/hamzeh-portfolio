import type { ReactNode } from 'react'
import { profile } from '../content/profile.ts'
import { Arrow, Download } from './Icons.tsx'

interface LayoutProps {
  base: string
  isHome: boolean
  hasResume: boolean
  children: ReactNode
}

export function Layout({ base, isHome, hasResume, children }: LayoutProps) {
  const home = isHome ? '' : base
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="wrap masthead flex items-center justify-between" id="top">
        <a className="brand" href={base} aria-label={`${profile.name} home`}>
          <img width="48" height="28" src={`${base}art/monogram.svg`} alt="" />
        </a>
        <nav aria-label="Main" className="flex items-center">
          <a href={`${home}#work`}>Work</a>
          <a href={`${home}#about`}>About</a>
          <a href={`${home}#contact`}>Contact</a>
          {hasResume && (
            <a
              href={base + profile.resume}
              download
              aria-label="Download resume (PDF)"
              className="resume"
            >
              Resume <Download />
            </a>
          )}
        </nav>
      </header>

      <main className="wrap" id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className="wrap flex items-center justify-between">
        <span>
          © {new Date().getUTCFullYear()} {profile.name}
        </span>
        <a href="#top" className="text-link">
          Back to top <Arrow direction="up" />
        </a>
      </footer>
    </>
  )
}
