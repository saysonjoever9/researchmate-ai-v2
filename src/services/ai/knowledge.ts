import { PACKS } from '../../data/packs'
import { PROBLEMS } from '../../data/problems'
import type {
  AssistantSource,
  CuratedSource,
  FeedItem,
  Profile,
  RealWorldProblem,
  Source,
  TopicPack,
} from '../../types'
import { truncate } from '../../utils/net'

/* ------------------------------------------------------------------ */
/*  Text helpers                                                       */
/* ------------------------------------------------------------------ */

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'have', 'has', 'had', 'will', 'would',
  'could', 'should', 'can', 'may', 'might', 'about', 'into', 'their', 'there', 'they', 'them', 'then', 'than', 'when',
  'where', 'which', 'while', 'who', 'whom', 'what', 'why', 'how', 'its', 'our', 'out', 'not', 'but', 'all', 'any',
  'more', 'most', 'some', 'such', 'only', 'own', 'same', 'too', 'very', 'just', 'now', 'also', 'like', 'know', 'does',
  'did', 'doing', 'done', 'you', 'your', 'yours', 'please', 'need', 'want', 'give', 'show', 'tell', 'explain', 'find',
  'search', 'suggest', 'help', 'recent', 'latest', 'new', 'related', 'research', 'paper', 'papers', 'article',
  'articles', 'source', 'sources', 'literature', 'review', 'studies', 'study', 'about', 'regarding', 'using', 'use',
  'used', 'one', 'two', 'three', 'make', 'made', 'get', 'got', 'best', 'good', 'great', 'list', 'examples', 'example',
  'i', 'me', 'my', 'we', 'us', 'am', 'is', 'be', 'as', 'at', 'by', 'or', 'if', 'of', 'in', 'on', 'to', 'a', 'an', 'it',
  'so', 'up', 'do', 'no', 'yes', 'ok', 'okay', 'hey', 'hi', 'hello',
])

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9'-]+/)
    .map((t) => t.replace(/^['-]+|['-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !/^\d+$/.test(t))
}

/** How many tokens of `keyword` appear in `text` (case-insensitive whole-phrase or token overlap). */
function keywordScore(text: string, lowerText: string, tokens: Set<string>, keyword: string): number {
  const k = keyword.toLowerCase().trim()
  if (!k) return 0
  if (lowerText.includes(k)) return 3
  const kt = k.split(/[^a-z0-9]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t))
  if (!kt.length) return 0
  let hits = 0
  for (const t of kt) {
    if (tokens.has(t) || lowerText.includes(t)) hits++
  }
  const ratio = hits / kt.length
  return ratio >= 0.75 ? 2 : ratio >= 0.5 ? 1 : 0
}

/* ------------------------------------------------------------------ */
/*  Matching curated packs, sources and problems                       */
/* ------------------------------------------------------------------ */

export interface PackMatch {
  pack: TopicPack
  score: number
}

export function matchPacks(text: string, limit = 2): PackMatch[] {
  const lower = text.toLowerCase()
  const tokens = new Set(tokenize(text))
  const out: PackMatch[] = []
  for (const pack of PACKS) {
    let score = 0
    if (lower.includes(pack.id) || lower.includes(pack.shortTitle.toLowerCase()) || lower.includes(pack.title.toLowerCase())) score += 12
    for (const kw of pack.keywords) score += keywordScore(text, lower, tokens, kw)
    for (const word of tokenize(pack.shortTitle + ' ' + pack.title + ' ' + pack.field)) {
      if (tokens.has(word)) score += 1
    }
    // Small bonus for source-level keyword overlap so obscure topics still match.
    if (score > 0) {
      let sourceHits = 0
      for (const s of pack.sources) {
        if (tokenize(s.title + ' ' + s.abstract).some((t) => tokens.has(t) && t.length > 4)) sourceHits++
      }
      score += Math.min(3, sourceHits * 0.5)
    }
    if (score >= 3) out.push({ pack, score })
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit)
}

export function matchProblems(text: string, limit = 3): RealWorldProblem[] {
  const lower = text.toLowerCase()
  const tokens = new Set(tokenize(text))
  const scored = PROBLEMS.map((p) => {
    let score = 0
    if (lower.includes(p.title.toLowerCase())) score += 10
    for (const kw of p.keywords) score += keywordScore(text, lower, tokens, kw)
    for (const t of tokenize(p.title + ' ' + p.field)) if (tokens.has(t)) score += 1
    return { p, score }
  })
  return scored.filter((x) => x.score >= 3).sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.p)
}

export interface CuratedHit {
  pack: TopicPack
  source: CuratedSource
  score: number
}

/** Rank individual curated sources against a query, preferring sources from matched packs. */
export function matchCuratedSources(text: string, limit = 6, packIds: string[] = []): CuratedHit[] {
  const lower = text.toLowerCase()
  const tokens = tokenize(text)
  const tokenSet = new Set(tokens)
  const hits: CuratedHit[] = []
  for (const pack of PACKS) {
    const packBoost = packIds.includes(pack.id) ? 4 : 0
    for (const source of pack.sources) {
      let score = packBoost
      const titleLower = source.title.toLowerCase()
      for (const t of tokenSet) {
        if (t.length < 3) continue
        if (titleLower.includes(t)) score += 2.5
        else if (source.abstract.toLowerCase().includes(t)) score += 1
      }
      for (const kw of pack.keywords) {
        if (lower.includes(kw.toLowerCase())) score += 1.5
      }
      // Explicit author-year or DOI mention gets top priority.
      const firstSurname = source.authors[0]?.split(/\s+/).pop()?.toLowerCase() ?? ''
      if (firstSurname && firstSurname.length > 3 && lower.includes(firstSurname)) score += 6
      if (source.doi && lower.includes(source.doi.toLowerCase())) score += 20
      if (score > 0) hits.push({ pack, source, score })
    }
  }
  // De-dupe by DOI, keep highest score.
  const seen = new Set<string>()
  return hits
    .sort((a, b) => b.score - a.score)
    .filter((h) => {
      const key = h.source.doi.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, limit)
}

/* ------------------------------------------------------------------ */
/*  Converting records for the UI                                      */
/* ------------------------------------------------------------------ */

export function curatedToAssistantSource(cs: CuratedSource, packId?: string): AssistantSource {
  return {
    id: 'curated:' + cs.id,
    title: cs.title,
    authors: cs.authors,
    year: cs.year,
    venue: cs.venue,
    doi: cs.doi,
    url: 'https://doi.org/' + cs.doi,
    abstract: cs.abstract,
    provider: 'Curated pack',
    packId: cs.packId ?? packId,
  }
}

export function liveToAssistantSource(s: Source): AssistantSource {
  return {
    id: s.id,
    title: s.title,
    authors: s.authors,
    year: s.year,
    venue: s.venue,
    doi: s.doi,
    url: s.url ?? (s.doi ? 'https://doi.org/' + s.doi : undefined),
    abstract: s.abstract,
    provider: s.provider,
  }
}

export function feedToArticle(f: FeedItem): { title: string; link: string; source: string; date: string } {
  return { title: f.title, link: f.link, source: f.source, date: f.date }
}

/* ------------------------------------------------------------------ */
/*  Prompt grounding                                                   */
/* ------------------------------------------------------------------ */

function formatCuratedBlock(hits: CuratedHit[], max = 6): string {
  return hits.slice(0, max).map(({ pack, source: s }, i) => {
    const authors = s.authors.slice(0, 4).join(', ') + (s.authors.length > 4 ? ', et al.' : '')
    const lines = [
      `[S${i + 1}] ${authors} (${s.year}). ${s.title}. ${s.venue}${s.volume ? `, ${s.volume}` : ''}${s.pages ? `, ${s.pages}` : ''}. https://doi.org/${s.doi}`,
      `  Pack: ${pack.title} (${pack.id}) | Region: ${s.region} | Type: ${s.type}`,
      `  Abstract: ${truncate(s.abstract, 650)}`,
      `  Key findings (RRL): ${truncate(s.rrl.findings, 320)}`,
      `  Method (RRL): ${truncate(s.rrl.method, 200)}`,
      `  Limitation: ${truncate(s.rrl.limitations, 220)}`,
    ]
    return lines.join('\n')
  }).join('\n\n')
}

function formatPackBlock(pack: TopicPack): string {
  const lines = [
    `### Pack: ${pack.title} [${pack.id}]`,
    `Field: ${pack.field} | Regions: ${pack.regions.join(', ')} | SDGs: ${pack.sdgs.join(', ')}`,
    `Summary: ${pack.summary}`,
    `Why it matters: ${pack.whyItMatters}`,
    `Key concepts: ${pack.keyConcepts.map((k) => `${k.term} — ${k.definition}`).join(' | ')}`,
    `Potential research gaps: ${pack.gaps.map((g) => `[${g.type}] ${g.title}: ${g.detail}`).join(' | ')}`,
    `Sample research questions: ${pack.questions.map((q) => `(${q.type}) ${q.question}`).join(' | ')}`,
    `Suggested methods: ${pack.methodology.join(' | ')}`,
    `Related real-world problems: ${pack.problemIds.map((id) => PROBLEMS.find((p) => p.id === id)?.title ?? id).join('; ')}`,
  ]
  return lines.join('\n')
}

export function formatLiveLiterature(sources: Source[]): string {
  if (!sources.length) return ''
  return sources.slice(0, 6).map((s, i) => {
    const authors = s.authors.slice(0, 4).join(', ') + (s.authors.length > 4 ? ', et al.' : '')
    return `[L${i + 1}] ${authors} (${s.year ?? 'n.d.'}). ${s.title}. ${s.venue ?? 'Venue not stated'}. ${s.doi ? 'https://doi.org/' + s.doi : s.url ?? ''}${s.citedBy != null ? ` | Cited by ${s.citedBy}` : ''}\n  Abstract: ${truncate(s.abstract ?? 'Not available', 500)}`
  }).join('\n\n')
}

export function formatLiveNews(items: FeedItem[]): string {
  if (!items.length) return ''
  return items.slice(0, 5).map((a, i) => `[N${i + 1}] ${a.title} — ${a.source} (${a.date ? new Date(a.date).toLocaleDateString() : 'date not stated'})\n  ${truncate(a.summary, 260)}`).join('\n\n')
}

export interface KnowledgeContextInput {
  query: string
  profile: Profile
  packs: TopicPack[]
  curatedHits: CuratedHit[]
  liveSources: Source[]
  liveArticles: FeedItem[]
}

/** Text block injected into the system prompt of real LLM providers. */
export function buildKnowledgeContext(input: KnowledgeContextInput): string {
  const parts: string[] = []
  parts.push(`STUDENT PROFILE: level = ${input.profile.level} (${['Elementary', 'Junior High School', 'Senior High School', 'Technical-Vocational', 'Undergraduate', 'Graduate', 'Doctoral', 'Professional Researcher'][input.profile.level] ?? 'Undergraduate'}); discipline = ${input.profile.discipline}; experience = ${input.profile.experience}${input.profile.interests ? `; interests = ${input.profile.interests}` : ''}${input.profile.goal ? `; goal = ${input.profile.goal}` : ''}`)

  if (input.packs.length) {
    parts.push('## CURATED PACKS (verified sources below)\n' + input.packs.map(formatPackBlock).join('\n\n'))
  }
  if (input.curatedHits.length) {
    parts.push('## CURATED SOURCES (verified DOI metadata and abstracts)\n' + formatCuratedBlock(input.curatedHits))
  }
  if (input.liveSources.length) {
    parts.push('## LIVE LITERATURE (OpenAlex/Crossref, just retrieved)\n' + formatLiveLiterature(input.liveSources))
  }
  if (input.liveArticles.length) {
    parts.push('## LIVE NEWS (RSS headlines, just retrieved)\n' + formatLiveNews(input.liveArticles))
  }
  if (parts.length === 1) {
    parts.push('No curated or live sources matched this question. Do not cite any specific study; answer from general research-methods knowledge and invite the student to search the Literature Explorer.')
  }
  return parts.join('\n\n')
}

/** All curated sources across packs, for browse/statistics. */
export const ALL_CURATED_COUNT = PACKS.reduce((sum, p) => sum + p.sources.length, 0)
