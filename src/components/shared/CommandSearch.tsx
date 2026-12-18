import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Compass, FileText, FolderKanban, LayoutGrid, Quote, Search, X, type LucideIcon } from 'lucide-react'
import { NAV } from '../../navigation/nav'
import { useLocal } from '../../hooks/useLocal'
import { TOTAL, search } from '../../data/catalog'
import type { Project, Source, Topic } from '../../types'

type Result = { key: string; kind: string; title: string; sub: string; to: string; icon: LucideIcon }

const KIND_ICON: Record<string, LucideIcon> = {
  Page: LayoutGrid,
  'Saved topic': Compass,
  Topic: Compass,
  Reference: Quote,
  Project: FolderKanban,
}

export default function CommandSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [catalog, setCatalog] = useState<Topic[]>([])
  const input = useRef<HTMLInputElement>(null)
  const [refs] = useLocal<Source[]>('refs', [])
  const [projects] = useLocal<Project[]>('projects', [])
  const [favs] = useLocal<Topic[]>('favs', [])

  useEffect(() => {
    if (!open) return
    setQ('')
    setActive(0)
    setCatalog([])
    const t = window.setTimeout(() => input.current?.focus(), 30)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey) }
  }, [open, onClose])

  const term = q.trim().toLowerCase()

  useEffect(() => {
    if (!open) return
    if (term.length < 2) { setCatalog([]); return }
    const t = window.setTimeout(() => {
      try { setCatalog(search({ q: term, level: '', discipline: '', approach: '' }, 0, 5).items) } catch { setCatalog([]) }
    }, 150)
    return () => window.clearTimeout(t)
  }, [term, open])

  const results = useMemo<Result[]>(() => {
    if (!term) return NAV.slice(0, 7).map((n) => ({ key: 'page-' + n.to, kind: 'Page', title: n.label, sub: n.desc || 'Open page', to: n.to, icon: n.icon }))
    const pages = NAV
      .filter((n) => n.label.toLowerCase().includes(term) || n.desc.toLowerCase().includes(term) || n.to.includes(term))
      .slice(0, 5)
      .map((n) => ({ key: 'page-' + n.to, kind: 'Page', title: n.label, sub: n.desc || 'Open page', to: n.to, icon: n.icon }))
    const saved = favs
      .filter((t) => t.title.toLowerCase().includes(term) || t.keywords.some((k) => k.toLowerCase().includes(term)))
      .slice(0, 4)
      .map((t) => ({ key: 'fav-' + t.id, kind: 'Saved topic', title: t.title, sub: `${t.level} · ${t.discipline}`, to: '/topics?q=' + encodeURIComponent(t.title), icon: Compass }))
    const seen = new Set(favs.map((t) => t.id))
    const topics = catalog
      .filter((t) => !seen.has(t.id) && t.title.toLowerCase().includes(term))
      .slice(0, 5)
      .map((t) => ({ key: 'topic-' + t.id, kind: 'Topic', title: t.title, sub: `${t.level} · ${t.discipline} · ${t.approach}`, to: '/topics?q=' + encodeURIComponent(t.title), icon: Compass }))
    const foundRefs = refs
      .filter((s) => s.title.toLowerCase().includes(term) || s.authors.some((a) => a.toLowerCase().includes(term)) || (s.venue ?? '').toLowerCase().includes(term) || (s.doi ?? '').toLowerCase().includes(term))
      .slice(0, 4)
      .map((s) => ({ key: 'ref-' + s.id, kind: 'Reference', title: s.title, sub: `${s.authors[0] ?? 'Unknown'}${s.authors.length > 1 ? ' et al.' : ''} (${s.year ?? 'n.d.'})`, to: '/library', icon: Quote }))
    const foundProjects = projects
      .filter((p) => p.title.toLowerCase().includes(term) || (p.topic ?? '').toLowerCase().includes(term) || (p.notes ?? '').toLowerCase().includes(term))
      .slice(0, 4)
      .map((p) => ({ key: 'proj-' + p.id, kind: 'Project', title: p.title, sub: p.topic || 'Project notes', to: '/projects', icon: FolderKanban }))
    return [...pages, ...saved, ...topics, ...foundRefs, ...foundProjects]
  }, [term, favs, catalog, refs, projects])

  useEffect(() => { setActive(0) }, [results.length, term])

  if (!open) return null

  const go = (r: Result | undefined) => {
    if (!r) return
    onClose()
    nav(r.to)
  }

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(results.length - 1, i + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)) }
    if (e.key === 'Enter') { e.preventDefault(); go(results[active]) }
  }

  return <div className="fixed inset-0 z-50 p-4 sm:pt-24" role="dialog" aria-modal="true" aria-label="Search ResearchMate">
    <button className="absolute inset-0 bg-black/45" aria-label="Close search" onClick={onClose} />
    <div className="card relative mx-auto w-full max-w-xl overflow-hidden shadow-xl">
      <div className="flex items-center gap-2 border-b border-line px-3">
        <Search size={17} className="text-muted shrink-0" />
        <input ref={input} className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted" placeholder="Search pages, topics, references, projects…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onInputKey} aria-label="Search query" />
        <button className="text-muted hover:text-ink" aria-label="Close search" onClick={onClose}><X size={17} /></button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-2">
        {!term && <p className="px-2 py-1 text-xs text-muted">Pages — type at least 2 letters to search topics, references and projects.</p>}
        {term && results.length === 0 && <p className="p-5 text-sm text-muted text-center">No matches for “{q.trim()}”. Try a topic keyword, author name or page name.</p>}
        <ul>{results.map((r, i) => {
          const Icon = r.icon || KIND_ICON[r.kind] || FileText
          return <li key={r.key}>
            <button className={`w-full text-left rounded-md px-2.5 py-2 flex gap-3 items-start ${i === active ? 'bg-accent/10' : 'hover:bg-paper'}`} onMouseEnter={() => setActive(i)} onClick={() => go(r)}>
              <Icon size={16} className={`mt-0.5 shrink-0 ${i === active ? 'text-accent' : 'text-muted'}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium truncate">{r.title}</span>
                <span className="block text-xs text-muted truncate">{r.sub}</span>
              </span>
              <span className="text-[11px] text-muted shrink-0 mt-0.5">{r.kind}</span>
            </button>
          </li>
        })}</ul>
      </div>
      <div className="border-t border-line px-3 py-2 text-[11px] text-muted flex flex-wrap gap-x-3 gap-y-1">
        <span><kbd className="rounded border border-line px-1">↑</kbd> <kbd className="rounded border border-line px-1">↓</kbd> move</span>
        <span><kbd className="rounded border border-line px-1">Enter</kbd> open</span>
        <span><kbd className="rounded border border-line px-1">Esc</kbd> close</span>
        <span className="ml-auto flex items-center gap-1"><BookOpen size={12} />Searches saved work and {TOTAL.toLocaleString()} template topics</span>
      </div>
    </div>
  </div>
}
