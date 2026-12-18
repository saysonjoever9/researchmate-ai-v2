import { PACKS, findCuratedSource } from '../data/packs'
import type { CuratedSource, RrlEntry, RrsEntry, Source, TopicPack } from '../types'

export const CURATED_PREFIX = 'curated:'

/** Convert a curated pack source into a library-ready Source record. */
export function curatedToSource(cs: CuratedSource, packId?: string): Source {
  const pid = cs.packId ?? packId
  return {
    id: CURATED_PREFIX + cs.id,
    title: cs.title,
    authors: cs.authors,
    year: cs.year,
    venue: cs.venue,
    volume: cs.volume,
    issue: cs.issue,
    pages: cs.pages,
    doi: cs.doi,
    url: 'https://doi.org/' + cs.doi,
    abstract: cs.abstract,
    provider: 'Curated',
    type: cs.type,
    oa: cs.openAccess,
    citedBy: cs.citedBy,
    tags: [pid, cs.region].filter(Boolean) as string[],
    addedAt: new Date().toISOString(),
  }
}

export function curatedToRrl(cs: CuratedSource, packId: string): RrlEntry {
  return {
    id: cs.id,
    source: curatedToSource(cs, packId),
    category: cs.rrl.category,
    theme: cs.rrl.theme,
    purpose: cs.rrl.purpose,
    method: cs.rrl.method,
    findings: cs.rrl.findings,
    limitations: cs.rrl.limitations,
    relevance: cs.rrl.relevance,
    packId: cs.packId ?? packId,
    curated: true,
  }
}

export function curatedToRrs(cs: CuratedSource, packId: string): RrsEntry {
  return {
    id: cs.id,
    source: curatedToSource(cs, packId),
    location: cs.rrs.location,
    objectives: cs.rrs.objectives,
    methodology: cs.rrs.methodology,
    respondents: cs.rrs.respondents,
    instruments: cs.rrs.instruments,
    findings: cs.rrs.findings,
    limitations: cs.rrs.limitations,
    recommendations: cs.rrs.recommendations,
    connection: cs.rrs.connection,
    packId: cs.packId ?? packId,
    curated: true,
  }
}

/** Find the curated pack record behind a saved library source (by id or DOI). */
export function findCuratedForSource(source: Source): { pack: TopicPack; source: CuratedSource } | undefined {
  if (source.id?.startsWith(CURATED_PREFIX)) {
    const hit = findCuratedSource(source.id.slice(CURATED_PREFIX.length))
    if (hit) return hit
  }
  if (source.doi) {
    const doi = source.doi.replace(/^https?:\/\/doi\.org\//i, '').toLowerCase()
    for (const pack of PACKS) {
      const curated = pack.sources.find((s) => s.doi.toLowerCase() === doi)
      if (curated) return { pack, source: curated }
    }
  }
  return undefined
}

/** Add a source to the library unless the same id or DOI is already saved. */
export function addSourceToLibrary(refs: Source[], source: Source): { refs: Source[]; added: boolean } {
  const doi = source.doi?.toLowerCase()
  const exists = refs.some((r) => r.id === source.id || (doi && r.doi?.toLowerCase() === doi))
  return exists ? { refs, added: false } : { refs: [...refs, source], added: true }
}

export function importPackToLibrary(pack: TopicPack, refs: Source[]): { refs: Source[]; added: number } {
  let next = refs
  let added = 0
  for (const cs of pack.sources) {
    const res = addSourceToLibrary(next, curatedToSource(cs, pack.id))
    next = res.refs
    if (res.added) added++
  }
  return { refs: next, added }
}

export function importPackToRrl(pack: TopicPack, rows: RrlEntry[]): { rows: RrlEntry[]; added: number } {
  const have = new Set(rows.map((r) => r.id))
  const fresh = pack.sources.filter((s) => !have.has(s.id)).map((s) => curatedToRrl(s, pack.id))
  return { rows: [...rows, ...fresh], added: fresh.length }
}

export function importPackToRrs(pack: TopicPack, rows: RrsEntry[]): { rows: RrsEntry[]; added: number } {
  const have = new Set(rows.map((r) => r.id))
  const fresh = pack.sources.filter((s) => !have.has(s.id)).map((s) => curatedToRrs(s, pack.id))
  return { rows: [...rows, ...fresh], added: fresh.length }
}
