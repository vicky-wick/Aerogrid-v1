import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { stopScroll } from '../lib/smooth'
import { FONTS, IMAGES, MODULES, markReady } from '../lib/ready'

const EASE = [0.76, 0, 0.24, 1] as const
const MIN_MS = 1600 // always show the intro at least this long
const MAX_MS = 15000 // never block the site longer than this on a very slow connection

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => (img.decode ? img.decode().catch(() => {}).then(() => resolve()) : resolve())
    img.onerror = () => resolve()
    img.src = src
  })
}

/** Cinematic intro that preloads every image, font and 3D module before revealing the site. */
export default function Preloader() {
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const shown = useRef(0)

  useEffect(() => {
    stopScroll(true)
    const start = performance.now()
    let finished = false

    const jobs: Promise<unknown>[] = [
      ...IMAGES.map(loadImage),
      ...FONTS.map((f) => document.fonts?.load(f).catch(() => {}) ?? Promise.resolve()),
      ...MODULES.map((m) => m().catch(() => {})),
      document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
    ]
    let count = 0
    const total = jobs.length
    jobs.forEach((j) => j.then(() => { count++; setPct(Math.round((count / total) * 100)) }))

    const finish = () => {
      if (finished) return
      finished = true
      setPct(100)
      const wait = Math.max(0, MIN_MS - (performance.now() - start))
      setTimeout(() => {
        setDone(true)
        stopScroll(false)
        markReady()
      }, wait + 350)
    }
    Promise.all(jobs).then(() => document.fonts?.ready).then(finish)
    const cap = setTimeout(finish, MAX_MS)
    return () => clearTimeout(cap)
  }, [])

  // smooth counter
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      shown.current += (pct - shown.current) * 0.12
      if (Math.abs(pct - shown.current) < 0.5) shown.current = pct
      setDisplay(Math.round(shown.current))
      if (shown.current !== pct) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [pct])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="fixed inset-0 z-[100]" exit={{ opacity: 1 }} transition={{ duration: 1 }}>
          {/* two curtains that part like a film opening */}
          <motion.div className="absolute inset-x-0 top-0 h-[calc(50%+2px)] bg-[#05070b]" exit={{ y: '-100%' }} transition={{ duration: 0.9, ease: EASE }} />
          <motion.div className="absolute inset-x-0 bottom-0 h-[calc(50%+2px)] bg-[#05070b]" exit={{ y: '100%' }} transition={{ duration: 0.9, ease: EASE }} />

          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center text-white"
            exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
            transition={{ duration: 0.4 }}
          >
            <motion.img
              src="/brand/logo-mark-dark.png"
              alt=""
              width={320}
              height={254}
              className="h-20 w-auto md:h-24"
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.3, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-display text-3xl font-semibold tracking-tight"
            >
              <span className="text-[#5b9cff]">Aero</span><span className="text-[#45c35b]">Grid</span>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-2 font-mono text-[10.5px] uppercase tracking-[.34em] text-white/50">
              Technologies
            </motion.div>

            <div className="mt-10 w-56">
              <div className="h-[2px] overflow-hidden rounded-full bg-white/10">
                <div className="h-full origin-left rounded-full bg-lime transition-transform duration-300" style={{ transform: `scaleX(${display / 100})` }} />
              </div>
              <div className="mt-3 flex justify-between font-mono text-[10.5px] uppercase tracking-[.16em] text-white/45">
                <span>{display < 100 ? 'Charging up' : 'Ready for take-off'}</span>
                <span className="tabular-nums text-white/80">{display}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
