import { useEffect, useState } from 'react'

/** Resolves once the preloader has finished loading every asset and started to reveal the page. */
let resolveReady: () => void = () => {}
export const appReady = new Promise<void>((r) => { resolveReady = r })
export const readyState = { done: false }
export function markReady() {
  readyState.done = true
  resolveReady()
}
export function useAppReady() {
  const [ready, setReady] = useState(readyState.done)
  useEffect(() => { appReady.then(() => setReady(true)) }, [])
  return ready
}

/** Everything the site shows — fetched and decoded behind the preloader. */
export const IMAGES = [
  '/images/sky-hero.jpg', '/images/sky-deep.jpg', '/images/drone-forest.jpg', '/images/defence-soldier.jpg',
  '/images/agriculture.jpg', '/images/infrastructure.jpg', '/images/logistics.jpg', '/images/rural.jpg',
  '/images/surveillance-city.jpg', '/brand/logo-mark-dark.png', '/brand/logo-mark.png',
]
export const FONTS = ['500 1em "Inter Tight"', '600 1em "Inter Tight"', '400 1em "Inter"', '500 1em "Inter"', '600 1em "Inter"', '400 1em "Geist Mono"', '500 1em "Geist Mono"']
export const MODULES = [
  () => import('../scene/HeroDrone'),
  () => import('../scene/ExplorerScene'),
]
