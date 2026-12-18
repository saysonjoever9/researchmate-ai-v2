import { useState } from 'react'
import { copyText, notify } from '../utils/copy'
import { Search, ExternalLink, BookmarkPlus, Check, Copy } from 'lucide-react'
import { searchSources } from '../services/academicSources'
import { apa } from '../utils/apa'
import { useLocal } from '../hooks/useLocal'
import type { Source } from '../types'
export default function LiteratureExplorer() {
  const [q, setQ] = useState(''); const [items, setItems] = useState<Source[]>([]); const [total, setTotal] = useState(-1)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [refs, setRefs] = useLocal<Source[]>('refs', [])
  const [page, setPage] = useState(1)
  const run = async (query = q, p = 1) => { if (!query.trim()) return; setBusy(true); setErr(''); try { const r = await searchSources(query, p); setItems(p === 1 ? r.items : [...items, ...r.items]); setTotal(r.total); setPage(p) } catch (e) { setErr((e as Error).message || 'Search failed. Check your connection.') } finally { setBusy(false) } }
  return <div><h1 className="text-2xl font-semibold">Literature Explorer</h1>
    <p className="text-muted text-sm mt-1">Live records from OpenAlex. Paste a DOI to look it up on Crossref. Missing fields are shown as unavailable, never filled in.</p>
    <div className="flex gap-2 mt-5"><input className="input" placeholder="Title, keyword, author or DOI" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && run()} />
      <button className="btn-primary" onClick={() => run()} disabled={busy}>{busy ? 'Searching…' : 'Search'}</button>
      <a className="btn hidden sm:inline-flex whitespace-nowrap" target="_blank" rel="noreferrer" href={'https://scholar.google.com/scholar?q=' + encodeURIComponent(q)}>Google Scholar</a></div>
    {err && <p className="card p-4 mt-4 text-red-700 text-sm">{err}</p>}
    {total === 0 && <p className="card p-8 mt-4 text-center text-muted">No records found. Try broader keywords.</p>}
    {total > 0 && <p className="text-sm text-muted mt-4">{total.toLocaleString()} records, showing the top {items.length}</p>}
    <ul className="grid gap-3 mt-2">{items.map(s => { const saved = refs.some(r => r.id === s.id); return <li key={s.id} className="card p-4">
      <h2 className="font-medium">{s.title}</h2>
      <p className="text-sm text-muted mt-1">{s.authors.length ? s.authors.slice(0, 6).join(', ') + (s.authors.length > 6 ? ', et al.' : '') : 'Authors unavailable'} ({s.year ?? 'year unavailable'})</p>
      <p className="text-sm mt-1"><i>{s.venue ?? 'Venue unavailable'}</i>{s.type && `, ${s.type}`}{s.oa && ', open access'}. Source: {s.provider}</p>
      {s.abstract && <p className="text-sm text-muted mt-2 line-clamp-3">{s.abstract}</p>}
      <div className="flex flex-wrap gap-2 mt-3">
        {s.url && <a className="btn" href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={15} />View original</a>}
        {s.doi && <a className="btn" href={'https://doi.org/' + s.doi} target="_blank" rel="noreferrer">DOI {s.doi}</a>}
        <button className="btn" onClick={() => copyText(apa(s))}><Copy size={15} />Copy APA</button>
        <button className="btn" onClick={() => { const k = s.title.split(/\s+/).filter(w => w.length > 4).slice(0, 5).join(' '); setQ(k); run(k); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><Search size={15} />Find related</button>
        <button className="btn" disabled={saved} onClick={() => { setRefs([...refs, s]); notify('Saved to Research Library') }}>{saved ? <><Check size={15} />Saved</> : <><BookmarkPlus size={15} />Save reference</>}</button></div></li> })}</ul>
    {items.length > 0 && items.length < total && <button className="btn mt-4" disabled={busy} onClick={() => run(q, page + 1)}>{busy ? 'Loading…' : 'Load more results'}</button>}</div>
}
