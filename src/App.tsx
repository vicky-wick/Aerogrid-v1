import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { initSmoothScroll, scrollTop, ScrollTrigger } from './lib/smooth'
import Preloader from './components/Preloader'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import News from './pages/News'
import Contact from './pages/Contact'
import { Technology, ApplicationsPage, Defence, About, NotFound } from './pages/Pages'

const TITLES: Record<string, string> = {
  '/': 'AeroGrid Technologies — Autonomous Drone Charging Infrastructure',
  '/technology': 'Technology — AeroGrid',
  '/applications': 'Applications — AeroGrid',
  '/defence': 'Defence — AeroGrid',
  '/about': 'About — AeroGrid',
  '/news': 'News — AeroGrid',
  '/contact': 'Contact — AeroGrid',
}

function AnimatedRoutes() {
  const location = useLocation()

  useEffect(() => {
    document.title = TITLES[location.pathname] ?? 'AeroGrid Technologies'
  }, [location.pathname])

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        scrollTop()
        requestAnimationFrame(() => ScrollTrigger.refresh())
      }}
    >
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, filter: 'blur(12px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(12px)' }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/technology" element={<Technology />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/defence" element={<Defence />} />
          <Route path="/about" element={<About />} />
          <Route path="/news" element={<News />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  )
}

export default function App() {
  useEffect(() => {
    initSmoothScroll()
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <BrowserRouter>
      <Preloader />
      <Nav />
      <AnimatedRoutes />
      <Footer />
      <div className="grain" aria-hidden />
    </BrowserRouter>
  )
}
