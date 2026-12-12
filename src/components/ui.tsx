import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1] as const

export function Reveal({ children, delay = 0, className = '', y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHeader({ eyebrow, title, text, center = false, dark = false }: { eyebrow: string; title: ReactNode; text?: ReactNode; center?: boolean; dark?: boolean }) {
  return (
    <Reveal className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <div className="eyebrow" style={dark ? { color: '#d6f66b' } : undefined}>{eyebrow}</div>
      <h2 className={`h-section mt-4 ${dark ? 'text-white' : ''}`}>{title}</h2>
      {text && <p className={`lead mt-5 ${dark ? '!text-slate-400' : ''}`}>{text}</p>}
    </Reveal>
  )
}

export function Button({ children, onClick, variant = 'primary', className = '', href }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary'; className?: string; href?: string }) {
  const cls = `group ${
    variant === 'primary'
      ? 'btn-primary'
      : 'btn-secondary'
  } ${className}`
  if (href) return <a href={href} className={cls}>{children}</a>
  return <button onClick={onClick} className={cls}>{children}</button>
}

/** Mounts children once near the viewport and reports whether they're visible (to pause WebGL). */
export function useInView<T extends Element>(rootMargin = '200px') {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting) setSeen(true)
    }, { rootMargin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [rootMargin])
  return { ref, seen, visible }
}

export function LogoMark({ className = 'h-8 w-auto' }: { className?: string }) {
  return <img src="/brand/logo-mark-dark.png" alt="" width={320} height={254} className={className} draggable={false} />
}

export function Wordmark({ dark = false, mono = false, className = '' }: { dark?: boolean; mono?: boolean; className?: string }) {
  return (
    <span className={`font-display font-semibold tracking-tight ${className}`}>
      <span className={mono ? '' : dark ? 'text-[#6ea0ef]' : 'text-brand'}>Aero</span>
      <span className={mono ? 'opacity-80' : 'text-green'}>Grid</span>
    </span>
  )
}
