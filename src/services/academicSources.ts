import type { Source } from '../types'
import { fetchWithTimeout, stripHtml } from '../utils/net'

const MAIL = import.meta.env.VITE_CONTACT_EMAIL ? '&mailto=' + encodeURIComponent(import.meta.env.VITE_CONTACT_EMAIL) : ''
export const DOI_PATTERN = /^(https?:\/\/doi\.org\/)?(10\.\d{4,9}\/\S+)$/i

/** OpenAlex stores abstracts as an inverted index; rebuild the readable text. */
function fromInverted(ix?: Record<string, number[]>): string | undefined {
  if (!ix) return undefined
  const words: string[] = []
  for (const [word, positions] of Object.entries(ix)) positions.forEach((p) => (words[p] = word))
  return words.join(' ').replace(/\s+/g, ' ').trim() || undefined
}

function pagesFromCrossref(r: Record<string, unknown>): string | undefined {
  const page = typeof r.page === 'string' ? r.page : undefined
  return page || undefined
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapOpenAlex(r: any): Source {
  const biblio = r.biblio ?? {}
  const first = biblio.first_page
  const last = biblio.last_page
  const pages = first ? (last && last !== first ? `${first}-${last}` : String(first)) : undefined
  return {
    id: r.id ?? 'oa-' + (r.doi ?? Math.random().toString(36).slice(2)),
    title: r.display_name ?? r.title ?? 'Untitled record',
    authors: (r.authorships ?? []).map((a: any) => a.author?.display_name).filter(Boolean),
    year: r.publication_year,
    venue: r.primary_location?.source?.display_name ?? undefined,
    volume: biblio.volume ?? undefined,
    issue: biblio.issue ?? undefined,
    pages,
    doi: r.doi?.replace('https://doi.org/', ''),
    url: r.primary_location?.landing_page_url ?? r.doi ?? undefined,
    abstract: fromInverted(r.abstract_inverted_index),
    provider: 'OpenAlex',
    type: r.type,
    oa: r.open_access?.is_oa,
    citedBy: r.cited_by_count,
    oaUrl: r.open_access?.oa_url ?? undefined,
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

async function lookupDoi(doi: string): Promise<Source> {
  const res = await fetchWithTimeout('https://api.crossref.org/works/' + encodeURIComponent(doi))
  if (res.status === 404) throw new Error('Crossref has no record for this DOI. Check that it is typed correctly.')
  if (!res.ok) throw new Error('Crossref returned an error (' + res.status + '). Try again shortly.')
  const r = (await res.json()).message
  const abstract = typeof r.abstract === 'string' ? stripHtml(r.abstract) : undefined
  return {
    id: r.DOI,
    title: r.title?.[0] ?? 'Untitled record',
    authors: (r.author ?? []).map((a: any) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean),
    year: r.issued?.['date-parts']?.[0]?.[0] ?? r.published?.['date-parts']?.[0]?.[0],
    venue: r['container-title']?.[0],
    volume: r.volume ?? undefined,
    issue: r.issue ?? undefined,
    pages: pagesFromCrossref(r),
    doi: r.DOI,
    url: r.URL,
    abstract,
    provider: 'Crossref',
    type: r.type,
  }
}

export interface SearchResult {
  items: Source[]
  total: number
}

/**
 * Search live literature.
 * - A DOI is resolved through Crossref (exact metadata).
 * - Anything else searches OpenAlex (top 10 per page).
 */
export async function searchSources(q: string, page = 1): Promise<SearchResult> {
  const query = q.trim()
  if (!query) return { items: [], total: 0 }
  const doiMatch = query.match(DOI_PATTERN)
  if (doiMatch) return { total: 1, items: [await lookupDoi(doiMatch[2])] }

  const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=10&page=${page}${MAIL}`
  const res = await fetchWithTimeout(url, {}, 15000)
  if (!res.ok) throw new Error('OpenAlex returned an error (' + res.status + '). Try again shortly.')
  const j = await res.json()
  return { total: j.meta?.count ?? 0, items: (j.results ?? []).map(mapOpenAlex) }
}
