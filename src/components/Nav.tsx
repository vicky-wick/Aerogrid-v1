import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { LogoMark, Wordmark } from './ui'

export const NAV_LINKS = [
  ['/technology', 'Technology'],
  ['/applications', 'Applications'],
  ['/defence', 'Defence'],
  ['/about', 'About'],
  ['/news', 'News'],
] as const

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const solid = scrolled || open
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 md:top-6 md:px-8">
      <div className={`mx-auto max-w-5xl overflow-hidden border backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,border-radius] duration-300 ${open ? 'rounded-[26px]' : 'rounded-full'} ${solid ? 'border-black/5 bg-white/80 text-fg shadow-[0_10px_40px_-15px_rgba(10,30,70,.25)]' : 'border-white/15 bg-white/5 text-white'}`}>
      <nav className="flex h-14 items-center justify-between pl-5 pr-2.5">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="AeroGrid Technologies — home">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white"><LogoMark className="h-5 w-auto" /></span>
          <Wordmark mono={!solid} className="text-[16px]" />
        </Link>

        <ul className="hidden items-center gap-0.5 md:flex">
          {NAV_LINKS.map(([to, label]) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) => `rounded-full px-3.5 py-1.5 font-mono text-[11.5px] uppercase tracking-[.12em] transition-colors ${isActive ? (solid ? 'bg-black/5' : 'bg-white/15') : 'opacity-75 hover:opacity-100'}`}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <Link to="/contact" className="btn-lime btn-sm !py-2.5 !pl-4 !pr-4 max-sm:!hidden">Contact</Link>
          <button onClick={() => setOpen((o) => !o)} className="grid h-9 w-9 place-items-center md:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden md:hidden"
          >
            <div className="px-5 pb-6 pt-1">
              {[['/', 'Home'] as const, ...NAV_LINKS, ['/contact', 'Contact'] as const].map(([to, label]) => (
                <NavLink key={to} to={to} end className={({ isActive }) => `block py-2.5 text-[24px] font-semibold tracking-tight ${isActive ? 'text-fg' : 'text-fg/50'}`}>
                  {label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </header>
  )
}
