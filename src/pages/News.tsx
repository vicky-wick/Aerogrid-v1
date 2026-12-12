import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Linkedin, Newspaper, RefreshCw, Search, Plane } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/ui'
import { LINKEDIN } from '../lib/contact'

/* ---------- AeroGrid company updates: add entries here to publish ----------
 * { date: '2026-12-10', tag: 'Announcement', title: '...', summary: '...', href?: '...' } */
type Post = { date: string; tag: string; title: string; summary: string; href?: string }
const POSTS: Post[] = []

/* ---------- Drone Desk: live drone news from The Times of India (via /api/drone-news) ---------- */
type Item = { id: string; title: string; summary: string; link: string; image: string | null; published: string; source: string; tags: string[] }
type Payload = { items: Item[]; updated: string; error?: string }

const FILTERS = ['All', 'Defence', 'Policy', 'Agriculture', 'Startups & Tech', 'Security'] as const
const PAGE = 12
const TOI_TOPIC = 'https://timesofindia.indiatimes.com/topic/drone'

function ago(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  const d = Math.round(s / 86400)
  return d < 7 ? `${d} day${d > 1 ? 's' : ''} ago` : new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function useDroneNews() {
  const [data, setData] = useState<Payload | null>(null)
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  const load = () => {
    setState('loading')
    fetch('/api/drone-news')
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((d: Payload) => { setData(d); setState(d.items?.length || !d.error ? 'ok' : 'error') })
      .catch(() => setState('error'))
  }
  useEffect(load, [])
  return { data, state, reload: load }
}

function Thumb({ item, big = false }: { item: Item; big?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.05]"
      />
    )
  }
  // branded fallback when the feed has no picture
  return (
    <div className={`relative grid h-full w-full overflow-hidden bg-gradient-to-br from-[#0a5bd1] via-[#2b8cf0] to-[#7cc0ff] ${big ? 'place-items-start justify-items-end p-6 md:p-9' : 'place-items-center'}`}>
      <img src="/images/sky-hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-luminosity" loading="lazy" />
      <div className="relative flex flex-col items-center text-white">
        <Plane size={big ? 34 : 24} strokeWidth={1.5} className="-rotate-12 transition-transform duration-700 group-hover:-translate-y-1 group-hover:translate-x-1" />
        <span className={`mt-2 font-mono text-[10px] uppercase tracking-[.16em] text-white/85 ${big ? '' : 'max-sm:hidden'}`}>{item.tags[0] ?? 'Drone news'}</span>
      </div>
    </div>
  )
}

function Meta({ item, light = false }: { item: Item; light?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs ${light ? 'text-white/75' : 'text-muted'}`}>
      {item.tags.map((t) => (
        <span key={t} className={`rounded-full px-2 py-0.5 font-medium ${light ? 'bg-white/20 text-white' : 'bg-brand-tint text-brand'}`}>{t}</span>
      ))}
      <time dateTime={item.published}>{ago(item.published)}</time>
    </div>
  )
}

function Card({ item }: { item: Item }) {
  return (
    <a href={item.link} target="_blank" rel="noopener noreferrer" className="group flex h-full gap-3.5 overflow-hidden rounded-[18px] bg-bg p-2.5 ring-1 ring-line transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(10,30,70,.35)] sm:flex-col sm:gap-0 sm:rounded-[22px] sm:p-0">
      <div className="aspect-square w-24 shrink-0 overflow-hidden rounded-[12px] bg-surface sm:aspect-[16/9] sm:w-auto sm:rounded-none"><Thumb item={item} /></div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5 sm:p-5">
        <Meta item={item} />
        <h3 className="mt-2 line-clamp-3 font-display text-[15px] font-medium leading-snug tracking-tight sm:mt-3 sm:line-clamp-none sm:text-[17px]">{item.title}</h3>
        {item.summary && <p className="mt-2 line-clamp-2 hidden text-sm text-body sm:block">{item.summary}</p>}
        <div className="mt-auto flex items-center justify-between pt-2 text-xs font-medium sm:pt-5">
          <span className="truncate text-muted">{item.source}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-brand">Read <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
        </div>
      </div>
    </a>
  )
}

function Featured({ item }: { item: Item }) {
  return (
    <a href={item.link} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-[22px] bg-sky md:rounded-[28px]">
      <div className="aspect-[4/5] sm:aspect-[16/9] md:aspect-[21/9]"><Thumb item={item} big /></div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#061a3a]/90 via-[#061a3a]/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-9">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[.14em] text-fg">Top story</div>
        <Meta item={item} light />
        <h2 className="mt-3 max-w-3xl font-display text-[clamp(1.4rem,1rem+1.8vw,2.4rem)] font-medium leading-[1.1] tracking-[-0.03em]">{item.title}</h2>
        <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/90">
          Read on {item.source} <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
    </a>
  )
}

function Skeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-[22px] ring-1 ring-line">
          <div className="aspect-[16/9] animate-pulse bg-surface" />
          <div className="space-y-2.5 p-5">
            <div className="h-3 w-24 animate-pulse rounded bg-surface" />
            <div className="h-4 w-full animate-pulse rounded bg-surface" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-surface" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function News() {
  const { data, state, reload } = useDroneNews()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const [q, setQ] = useState('')
  const [shown, setShown] = useState(PAGE)

  const items = useMemo(() => {
    const all = data?.items ?? []
    const qq = q.trim().toLowerCase()
    return all.filter((i) => (filter === 'All' || i.tags.includes(filter)) && (!qq || i.title.toLowerCase().includes(qq)))
  }, [data, filter, q])

  useEffect(() => setShown(PAGE), [filter, q])

  // feature the newest story that has a photo; everything else goes in the grid
  const top = items.find((i) => i.image) ?? items[0]
  const rest = items.filter((i) => i !== top)

  return (
    <>
      <PageHeader
        eyebrow="AeroGrid Drone Desk"
        title={<>Drone news, <span className="brand-text">every day.</span></>}
        text="The latest drone, UAV and counter-drone stories from The Times of India — filtered for drones only and refreshed every 15 minutes."
      />

      <section className="bg-bg py-14 md:py-20">
        <div className="container-x">
          {/* toolbar */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5 text-sm text-body">
              <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-green opacity-70" /><span className="relative h-2 w-2 rounded-full bg-green" /></span>
              {state === 'loading' && 'Fetching the latest drone stories…'}
              {state === 'ok' && data && <>Live feed · {data.items.length} stories · updated {ago(data.updated)}</>}
              {state === 'error' && 'Feed is offline right now'}
              <button onClick={reload} className="ml-1 grid h-7 w-7 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-fg" aria-label="Refresh">
                <RefreshCw size={14} className={state === 'loading' ? 'animate-spin' : ''} />
              </button>
            </div>
            <label className="relative block md:w-72">
              <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search drone news" className="w-full rounded-full bg-surface py-2.5 pl-10 pr-4 text-sm outline-none ring-1 ring-transparent transition focus:bg-bg focus:ring-brand" />
            </label>
          </div>
          <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${filter === f ? 'bg-fg text-white' : 'bg-surface text-body hover:text-fg'}`}>
                {f}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {state === 'loading' && !data && <Skeleton />}

            {state === 'error' && !data?.items.length && (
              <div className="mx-auto flex max-w-lg flex-col items-center rounded-[22px] bg-surface px-8 py-14 text-center">
                <Newspaper size={22} className="text-muted" />
                <h2 className="mt-5 text-xl font-medium tracking-tight">Couldn’t reach the news feed</h2>
                <p className="mt-2 text-[15px] text-body">Try again in a moment, or read drone coverage directly on The Times of India.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button onClick={reload} className="btn-primary">Try again</button>
                  <a href={TOI_TOPIC} target="_blank" rel="noopener noreferrer" className="btn-secondary">Open TOI <ArrowUpRight size={14} /></a>
                </div>
              </div>
            )}

            {data && items.length === 0 && state !== 'loading' && !(state === 'error') && (
              <p className="rounded-[22px] bg-surface px-6 py-12 text-center text-body">No stories match that filter right now.</p>
            )}

            <AnimatePresence mode="popLayout">
              {top && (
                <motion.div key={top.id} initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
                  <Featured item={top} />
                </motion.div>
              )}
            </AnimatePresence>

            {rest.length > 0 && (
              <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {rest.slice(0, shown).map((it, i) => (
                  <motion.div key={it.id} initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.6, delay: (i % PAGE) * 0.04 }}>
                    <Card item={it} />
                  </motion.div>
                ))}
              </div>
            )}

            {rest.length > shown && (
              <div className="mt-10 flex justify-center">
                <button onClick={() => setShown((s) => s + PAGE)} className="btn-secondary">Load more stories</button>
              </div>
            )}
          </div>

          <p className="mx-auto mt-12 max-w-2xl text-center text-xs leading-relaxed text-muted">
            Headlines, summaries and links come from the public RSS feeds of The Times of India; every story opens on the original publisher’s site.
            AeroGrid curates drone-related items only and is not affiliated with The Times of India. All rights belong to their respective owners.
          </p>
        </div>
      </section>

      {/* AeroGrid's own announcements */}
      <section className="bg-soft py-16 md:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">From AeroGrid</span>
              <h2 className="h-section mt-4">Company updates</h2>
            </div>
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className="btn-secondary"><Linkedin size={14} /> Follow on LinkedIn</a>
          </div>
          {POSTS.length === 0 ? (
            <Reveal className="mt-8 rounded-[22px] bg-bg px-6 py-10 text-center ring-1 ring-line">
              <p className="text-body">Our first announcements are on the way. For press enquiries, <Link to="/contact" className="link">get in touch</Link>.</p>
            </Reveal>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {POSTS.map((p) => (
                <article key={p.title} className="rounded-[22px] bg-bg p-6 ring-1 ring-line">
                  <div className="flex items-center justify-between text-xs font-medium text-muted">
                    <span className="text-brand">{p.tag}</span>
                    <time dateTime={p.date}>{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time>
                  </div>
                  <h3 className="mt-4 text-lg font-medium tracking-tight">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">{p.summary}</p>
                  {p.href && <a href={p.href} className="link mt-4 inline-block text-sm font-medium">Read more →</a>}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
