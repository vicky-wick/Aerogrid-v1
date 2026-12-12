import { Link } from 'react-router-dom'
import { LogoMark, Wordmark } from './ui'
import { NAV_LINKS } from './Nav'
import { EMAIL, PHONE, TEL } from '../lib/contact'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-soft">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <LogoMark className="h-9 w-auto" />
            <span className="flex flex-col leading-none">
              <Wordmark className="text-lg" />
              <span className="mt-1 text-[9px] font-medium uppercase tracking-[.28em] text-muted">Technologies</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted">Autonomous drone docking &amp; charging infrastructure. Bhubaneswar, India.</p>
        </div>
        <div>
          <div className="eyebrow !text-muted">Company</div>
          <div className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
            {[...NAV_LINKS, ['/contact', 'Contact'] as const].map(([to, l]) => (
              <Link key={to} to={to} className="text-body transition-colors hover:text-fg">{l}</Link>
            ))}
          </div>
        </div>
        <div>
          <div className="eyebrow !text-muted">Contacts</div>
          <a href={`mailto:${EMAIL}`} className="mt-4 block text-sm text-fg transition-colors hover:text-brand">{EMAIL}</a>
          <a href={TEL} className="mt-1.5 block text-sm text-body transition-colors hover:text-brand">{PHONE}</a>
          <a href="https://www.linkedin.com/company/aerogrid-technologies-pvt-ltd/" target="_blank" rel="noreferrer" className="mt-1.5 block text-sm text-body transition-colors hover:text-brand">LinkedIn</a>
        </div>
      </div>
      <div className="container-x flex flex-wrap justify-between gap-3 border-t border-line py-6 text-xs text-muted">
        <span>© {new Date().getFullYear()} AeroGrid Technologies Pvt Ltd</span>
        <span>3D visuals are conceptual · Photos via <a className="underline-offset-2 hover:underline" href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash</a></span>
      </div>
    </footer>
  )
}
