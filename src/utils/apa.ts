import type { Source } from '../types'

/** Drop placeholder "et al." entries that some metadata feeds include in author lists. */
export function realAuthors(authors: string[]): string[] {
  return authors.map((a) => a.trim()).filter((a) => a && !/^et\s+al\.?$/i.test(a))
}

/** "Yann LeCun" -> "LeCun, Y." ; already-formatted "LeCun, Y." is kept. */
export function formatAuthorName(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim()
  if (!clean) return ''
  if (clean.includes(',')) return clean
  const parts = clean.split(' ')
  const last = parts.pop()!
  const initials = parts.map((p) => (p ? p[0].toUpperCase() + '.' : '')).filter(Boolean).join(' ')
  return initials ? `${last}, ${initials}` : last
}

/** Surname only, for in-text citations and synthesis sentences. */
export function surname(author: string): string {
  const clean = author.trim()
  if (!clean) return 'Unknown'
  if (clean.includes(',')) return clean.split(',')[0].trim()
  return clean.split(/\s+/).pop() ?? clean
}

/** APA 7 reference-list entry built only from the metadata we actually have. */
export function apa(s: Source): string {
  const authors = realAuthors(s.authors).map(formatAuthorName)
  let au = ''
  if (authors.length === 1) au = authors[0]
  else if (authors.length > 1 && authors.length <= 20) au = authors.slice(0, -1).join(', ') + ', & ' + authors[authors.length - 1]
  else if (authors.length > 20) au = authors.slice(0, 19).join(', ') + ', . . . ' + authors[authors.length - 1]

  let title = (s.title ?? '').trim() || 'Untitled record'
  if (!/[.!?]$/.test(title)) title += '.'

  let venue = ''
  if (s.venue) {
    venue = ' ' + s.venue.trim()
    if (s.volume) venue += ', ' + s.volume + (s.issue ? `(${s.issue})` : '')
    if (s.pages) venue += ', ' + s.pages.replace(/-/g, '–')
    venue += '.'
  }

  const link = s.doi ? ' https://doi.org/' + s.doi.replace(/^https?:\/\/doi\.org\//i, '') : s.url ? ' ' + s.url : ''
  return `${au ? au + ' ' : ''}(${s.year ?? 'n.d.'}). ${title}${venue}${link}`
}

/** APA 7 narrative/parenthetical in-text citation, e.g. "(Rosen et al., 2013)". */
export function apaInText(s: Pick<Source, 'authors' | 'year' | 'title'>): string {
  const names = realAuthors(s.authors).map(surname)
  const who = names.length === 0 ? `"${s.title.slice(0, 24)}${s.title.length > 24 ? '…' : ''}"` : names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} & ${names[1]}` : `${names[0]} et al.`
  return `(${who}, ${s.year ?? 'n.d.'})`
}
