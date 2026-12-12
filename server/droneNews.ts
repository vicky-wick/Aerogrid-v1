/**
 * AeroGrid Drone Desk — pulls Times of India RSS feeds and keeps only drone-related stories.
 * Runs on the server (Vercel / Netlify function, or the Vite dev server) because TOI feeds
 * don't allow cross-origin requests from the browser.
 */

export type NewsItem = {
  id: string
  title: string
  summary: string
  link: string
  image: string | null
  published: string // ISO
  source: string
  feed: string
  tags: string[]
}

export type NewsPayload = { items: NewsItem[]; updated: string; feeds: number; error?: string }

const TOI = 'https://timesofindia.indiatimes.com'

/** Section + city feeds from timesofindia.indiatimes.com/rss.cms */
const TOI_FEEDS: [string, string][] = [
  ['Top stories', `${TOI}/rssfeedstopstories.cms`],
  ['Most recent', `${TOI}/rssfeedmostrecent.cms`],
  ['India', `${TOI}/rssfeeds/-2128936835.cms`],
  ['World', `${TOI}/rssfeeds/296589292.cms`],
  ['Business', `${TOI}/rssfeeds/1898055.cms`],
  ['Gadgets', `${TOI}/rssfeeds/66949542.cms`],
  ['Technology', `${TOI}/rssfeeds/5880659.cms`],
  ['Environment', `${TOI}/rssfeeds/2647163.cms`],
  ['Education', `${TOI}/rssfeeds/913168846.cms`],
  ['Mumbai', `${TOI}/rssfeeds/-2128838597.cms`],
  ['Delhi', `${TOI}/rssfeeds/-2128839596.cms`],
  ['Bengaluru', `${TOI}/rssfeeds/-2128833038.cms`],
  ['Hyderabad', `${TOI}/rssfeeds/-2128816011.cms`],
  ['Chennai', `${TOI}/rssfeeds/2950623.cms`],
  ['Kolkata', `${TOI}/rssfeeds/-2128830821.cms`],
  ['Pune', `${TOI}/rssfeeds/-2128821991.cms`],
  ['Patna', `${TOI}/rssfeeds/-2128817995.cms`],
  ['Guwahati', `${TOI}/rssfeeds/4118215.cms`],
  ['Bhubaneswar', `${TOI}/rssfeeds/4118235.cms`],
]

/** Google News search limited to timesofindia.indiatimes.com — widens coverage beyond the section feeds. */
const TOI_SEARCH: [string, string][] = [
  ['TOI search', 'https://news.google.com/rss/search?q=(drone+OR+drones+OR+UAV)+site:timesofindia.indiatimes.com+when:30d&hl=en-IN&gl=IN&ceid=IN:en'],
]

const DRONE = /\b(drones?|UAVs?|UAS|unmanned aerial|unmanned aircraft|quadcopters?|multicopters?|anti-drone|counter-drone|loitering munitions?|kamikaze drones?|drone didi|eVTOL|air taxis?|remotely piloted)\b/i

const TAGS: [string, RegExp][] = [
  ['Defence', /\b(army|military|defen[cs]e|IAF|navy|border|strike|attack|missile|war|IRGC|pentagon|troops|BSF|terror|loitering|kamikaze|anti-drone|counter-drone|shot down)\b/i],
  ['Policy', /\b(DGCA|rules?|policy|ministry|ban|regulat|licen[cs]e|permit|no-fly|PLI|civil aviation)\b/i],
  ['Agriculture', /\b(farm|farmers?|agri|crop|spray|kisan|drone didi|pesticide|fertili[sz]er)\b/i],
  ['Startups & Tech', /\b(startup|launch|tech|AI|innovat|record|battery|eVTOL|air taxi|funding|IIT|research|delivery)\b/i],
  ['Security', /\b(police|surveillance|crowd|monitor|smuggl|security|patrol)\b/i],
]

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'))
  return m ? decode(m[1]).trim() : ''
}

const stripHtml = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

function parseFeed(xml: string, feed: string, viaSearch: boolean): NewsItem[] {
  const out: NewsItem[] = []
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const raw = m[1]
    let title = stripHtml(tag(raw, 'title'))
    const link = tag(raw, 'link')
    const descHtml = tag(raw, 'description')
    const date = new Date(tag(raw, 'pubDate'))
    if (!title || !link || isNaN(date.getTime())) continue

    let source = 'The Times of India'
    if (viaSearch) {
      // Google News titles look like "Headline - The Times of India"
      const src = tag(raw, 'source')
      if (src && !/times of india/i.test(src)) continue
      title = title.replace(/\s+-\s+(The )?Times of India.*$/i, '')
    }

    const summary = viaSearch ? '' : stripHtml(descHtml).slice(0, 240)
    if (!DRONE.test(`${title} ${summary}`)) continue

    const encl = raw.match(/<enclosure[^>]*url="([^"]+)"/i)?.[1]
    const img = encl ?? descHtml.match(/<img[^>]*src="([^"]+)"/i)?.[1] ?? null

    out.push({
      id: link,
      title,
      summary,
      link,
      image: img,
      published: date.toISOString(),
      source,
      feed,
      tags: TAGS.filter(([, re]) => re.test(`${title} ${summary}`)).map(([t]) => t).slice(0, 2),
    })
  }
  return out
}

async function fetchText(url: string, ms = 8000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AeroGridDroneDesk/1.0)', Accept: 'application/rss+xml, application/xml, text/xml' } })
    if (!r.ok) throw new Error(`${r.status}`)
    return await r.text()
  } finally {
    clearTimeout(timer)
  }
}

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').slice(0, 80)

let cache: { at: number; data: NewsPayload } | null = null
const TTL = 15 * 60 * 1000

export async function getDroneNews(): Promise<NewsPayload> {
  if (cache && Date.now() - cache.at < TTL) return cache.data

  const jobs = [
    ...TOI_FEEDS.map(([name, url]) => fetchText(url).then((x) => parseFeed(x, name, false))),
    ...TOI_SEARCH.map(([name, url]) => fetchText(url).then((x) => parseFeed(x, name, true))),
  ]
  const results = await Promise.allSettled(jobs)
  const ok = results.filter((r): r is PromiseFulfilledResult<NewsItem[]> => r.status === 'fulfilled')

  // Prefer direct TOI items (they carry images + summaries) over search duplicates.
  const seen = new Map<string, NewsItem>()
  for (const r of ok) {
    for (const it of r.value) {
      const k = norm(it.title)
      const prev = seen.get(k)
      if (!prev || (!prev.image && it.image)) seen.set(k, it)
    }
  }

  const items = [...seen.values()]
    .sort((a, b) => +new Date(b.published) - +new Date(a.published))
    .slice(0, 36)

  const data: NewsPayload = {
    items,
    updated: new Date().toISOString(),
    feeds: ok.length,
    ...(ok.length === 0 ? { error: 'Feeds unavailable' } : {}),
  }
  if (ok.length) cache = { at: Date.now(), data }
  return data
}
