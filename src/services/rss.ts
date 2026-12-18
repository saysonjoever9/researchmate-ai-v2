import type { FeedDef, FeedItem } from '../types'
import { fetchWithTimeout, stripHtml, truncate } from '../utils/net'

const CACHE_TTL = 10 * 60 * 1000
const STORAGE_PREFIX = 'rm:rss:'
const memory = new Map<string, { at: number; items: FeedItem[] }>()

export type FeedVia = 'proxy' | 'relay' | 'cache'

export interface FeedResult {
  feed: FeedDef
  items: FeedItem[]
  via: FeedVia
  error?: string
}

export interface AggregatedFeeds {
  items: FeedItem[]
  results: FeedResult[]
}

function readCache(feedId: string, maxAge = CACHE_TTL): FeedItem[] | null {
  const now = Date.now()
  const mem = memory.get(feedId)
  if (mem && now - mem.at < maxAge) return mem.items
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + feedId)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { at: number; items: FeedItem[] }
    if (parsed?.items && now - parsed.at < maxAge) {
      memory.set(feedId, parsed)
      return parsed.items
    }
  } catch { /* storage unavailable */ }
  return null
}

function writeCache(feedId: string, items: FeedItem[]) {
  const entry = { at: Date.now(), items }
  memory.set(feedId, entry)
  try { sessionStorage.setItem(STORAGE_PREFIX + feedId, JSON.stringify(entry)) } catch { /* quota or private mode */ }
}

export function clearRssCache() {
  memory.clear()
  try {
    Object.keys(sessionStorage).filter((k) => k.startsWith(STORAGE_PREFIX)).forEach((k) => sessionStorage.removeItem(k))
  } catch { /* ignore */ }
}

/** Parse an RSS 2.0, Atom or RDF (RSS 1.0) document into normalized items. Runs in the browser. */
export function parseFeedXml(xml: string, feed: FeedDef): FeedItem[] {
  if (typeof DOMParser === 'undefined') throw new Error('RSS parsing needs a browser environment.')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length > 0) throw new Error('The feed returned invalid XML.')
  const nodes = Array.from(doc.getElementsByTagName('item')).concat(Array.from(doc.getElementsByTagName('entry')))
  const items: FeedItem[] = []
  nodes.forEach((node, index) => {
    const text = (...names: string[]) => {
      for (const name of names) {
        const el = node.getElementsByTagName(name)[0] ?? node.getElementsByTagNameNS('*', name)[0]
        const value = el?.textContent?.trim()
        if (value) return value
      }
      return ''
    }
    const linkEls = Array.from(node.getElementsByTagName('link'))
    let link = ''
    const hrefEl = linkEls.find((el) => el.getAttribute('href') && (!el.getAttribute('rel') || el.getAttribute('rel') === 'alternate')) ?? linkEls.find((el) => el.getAttribute('href'))
    if (hrefEl) link = hrefEl.getAttribute('href') ?? ''
    if (!link) link = linkEls.find((el) => el.textContent?.trim())?.textContent?.trim() ?? ''
    if (!link) link = text('guid', 'id')
    const title = stripHtml(text('title')) || 'Untitled article'
    const rawSummary = text('description', 'summary', 'encoded', 'content')
    const summary = truncate(stripHtml(rawSummary), 260)
    const date = normalizeDate(text('pubDate', 'published', 'updated', 'date', 'created'))
    const author = stripHtml(text('creator', 'author')).replace(/^\S+@\S+\s*\(([^)]+)\)$/, '$1').slice(0, 80)
    items.push({
      id: `${feed.id}:${link || index}`,
      title,
      link,
      summary,
      date,
      author: author || undefined,
      feedId: feed.id,
      feedTitle: feed.title,
      source: feed.source,
      channel: feed.channel,
    })
  })
  return items
}

export function normalizeDate(raw: string): string {
  if (!raw) return ''
  const t = Date.parse(raw)
  return Number.isNaN(t) ? '' : new Date(t).toISOString()
}

/** Minimal shape of an item returned by api.rss2json.com. */
export interface RelayItem {
  title?: string
  link?: string
  pubDate?: string
  author?: string
  description?: string
  content?: string
  guid?: string
}

export function normalizeRelayItems(raw: RelayItem[], feed: FeedDef): FeedItem[] {
  return raw.map((r, index) => {
    const link = r.link || r.guid || ''
    return {
      id: `${feed.id}:${link || index}`,
      title: stripHtml(r.title ?? '') || 'Untitled article',
      link,
      summary: truncate(stripHtml(r.description || r.content || ''), 260),
      date: normalizeDate(r.pubDate ?? ''),
      author: r.author ? stripHtml(r.author).slice(0, 80) : undefined,
      feedId: feed.id,
      feedTitle: feed.title,
      source: feed.source,
      channel: feed.channel,
    }
  })
}

async function fetchViaProxy(feed: FeedDef): Promise<FeedItem[]> {
  const res = await fetchWithTimeout('/api/rss?url=' + encodeURIComponent(feed.url), {}, 13000)
  if (!res.ok) throw new Error('Feed proxy returned ' + res.status)
  const text = await res.text()
  if (!text.trimStart().startsWith('<')) throw new Error('Feed proxy did not return XML')
  const items = parseFeedXml(text, feed)
  if (!items.length) throw new Error('Feed is empty')
  return items
}

async function fetchViaRelay(feed: FeedDef): Promise<FeedItem[]> {
  const url = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(feed.url) + '&count=20'
  const res = await fetchWithTimeout(url, {}, 13000)
  if (!res.ok) throw new Error('Public feed relay returned ' + res.status)
  const json = await res.json()
  if (json.status !== 'ok' || !Array.isArray(json.items)) throw new Error(json.message || 'Public feed relay failed')
  const items = normalizeRelayItems(json.items as RelayItem[], feed)
  if (!items.length) throw new Error('Feed is empty')
  return items
}

/**
 * Load one feed. Order: fresh cache -> own /api/rss proxy -> public rss2json relay.
 * (A static-only deployment without /api simply falls back to the relay.)
 */
export async function loadFeed(feed: FeedDef, opts: { force?: boolean } = {}): Promise<{ items: FeedItem[]; via: FeedVia }> {
  if (!opts.force) {
    const cached = readCache(feed.id)
    if (cached) return { items: cached, via: 'cache' }
  }
  try {
    const items = await fetchViaProxy(feed)
    writeCache(feed.id, items)
    return { items, via: 'proxy' }
  } catch (proxyErr) {
    try {
      const items = await fetchViaRelay(feed)
      writeCache(feed.id, items)
      return { items, via: 'relay' }
    } catch (relayErr) {
      throw new Error(`${(proxyErr as Error).message}; ${(relayErr as Error).message}`)
    }
  }
}

/** Load many feeds in parallel (max 4 at a time) and merge into one newest-first list. */
export async function loadFeeds(feeds: FeedDef[], opts: { force?: boolean } = {}): Promise<AggregatedFeeds> {
  const results: FeedResult[] = new Array(feeds.length)
  let cursor = 0
  const worker = async () => {
    while (cursor < feeds.length) {
      const index = cursor++
      const feed = feeds[index]
      try {
        const { items, via } = await loadFeed(feed, opts)
        results[index] = { feed, items, via }
      } catch (err) {
        results[index] = { feed, items: [], via: 'proxy', error: (err as Error).message }
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, feeds.length) }, worker))
  const seen = new Set<string>()
  const items: FeedItem[] = []
  for (const r of results) {
    for (const it of r.items) {
      const key = (it.link || it.title).toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      items.push(it)
    }
  }
  items.sort((a, b) => (b.date ? Date.parse(b.date) : 0) - (a.date ? Date.parse(a.date) : 0))
  return { items, results: results.filter(Boolean) }
}

/** "3 hours ago" style label for feed dates. */
export function relativeTime(iso: string, now = Date.now()): string {
  if (!iso) return ''
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return ''
  const diff = Math.max(0, now - t)
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}
