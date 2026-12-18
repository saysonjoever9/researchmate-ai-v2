import { useState } from 'react'
import { copyText } from '../utils/copy'
import { Link } from 'react-router-dom'
import { Plus, Trash2, Copy } from 'lucide-react'
import { useLocal } from '../hooks/useLocal'
import type { Source } from '../types'
const CATS = ['Thematic', 'Theoretical', 'Conceptual', 'Foreign', 'Local'] as const
type E = { id: string; source: Source; category: string; theme: string; purpose: string; method: string; findings: string; limitations: string; relevance: string }
const F: [keyof E, string][] = [['purpose', 'Research purpose'], ['method', 'Methodology'], ['findings', 'Important findings'], ['limitations', 'Limitations'], ['relevance', 'Relevance to my study']]
export default function RRLBuilder() {
  const [refs] = useLocal<Source[]>('refs', []); const [rows, setRows] = useLocal<E[]>('rrl', []); const [sort, setSort] = useState<'theme' | 'year'>('theme')
  const avail = refs.filter(r => !rows.some(x => x.id === r.id)); const upd = (id: string, k: string, v: string) => setRows(rows.map(r => r.id === id ? { ...r, [k]: v } : r))
  const au = (s: Source) => (s.authors[0]?.split(' ').pop() ?? 'Unknown') + (s.authors.length > 1 ? ' et al.' : '')
  const themes = [...new Set(rows.map(r => r.theme.trim() || 'Unthemed'))]
  const synth = themes.map(t => { const g = rows.filter(r => (r.theme.trim() || 'Unthemed') === t).filter(r => r.findings.trim()); return g.length ? `${t}\n` + g.map(r => `${au(r.source)} (${r.source.year ?? 'n.d.'}) found that ${r.findings.trim()}`).join(' ') + (g.length < 2 ? '\n[Only one source with findings in this theme. Add more before claiming a pattern.]' : '') : '' }).filter(Boolean).join('\n\n')
  const list = [...rows].sort((a, b) => sort === 'year' ? (a.source.year ?? 0) - (b.source.year ?? 0) : a.theme.localeCompare(b.theme))
  return <div><h1 className="text-2xl font-semibold">RRL Builder</h1>
    <p className="text-sm text-muted mt-1 max-w-2xl">Organize saved sources by theme. Mark a source Local or Foreign only when the paper states where the study was done.</p>
    <div className="card p-4 mt-5"><p className="text-sm font-medium">Add from your library</p>{!avail.length ? <p className="text-sm text-muted mt-1">{refs.length ? 'All saved sources are added.' : 'Your library is empty.'} <Link className="text-accent" to="/literature">Find sources</Link></p> :
      <ul className="grid gap-1 mt-2">{avail.map(s => <li key={s.id} className="flex gap-3 items-center text-sm"><span className="flex-1 truncate">{s.title}</span><button className="btn py-1" onClick={() => setRows([...rows, { id: s.id, source: s, category: 'Thematic', theme: '', purpose: '', method: '', findings: '', limitations: '', relevance: '' }])}><Plus size={14} />Add</button></li>)}</ul>}</div>
    {rows.length > 0 && <><div className="flex gap-2 mt-5"><button className={`btn ${sort === 'theme' ? 'text-accent border-accent' : ''}`} onClick={() => setSort('theme')}>By theme</button><button className={`btn ${sort === 'year' ? 'text-accent border-accent' : ''}`} onClick={() => setSort('year')}>Chronological</button></div>
    <ul className="grid gap-3 mt-3">{list.map(r => <li key={r.id} className="card p-4 text-sm"><div className="flex gap-3"><p className="flex-1 font-medium">{au(r.source)} ({r.source.year ?? 'n.d.'}). {r.source.title}</p><button aria-label="Remove" onClick={() => setRows(rows.filter(x => x.id !== r.id))}><Trash2 size={15} className="text-muted" /></button></div>
      <div className="grid sm:grid-cols-2 gap-2 mt-3"><input className="input" placeholder="Theme, e.g. Benefits of e-learning" value={r.theme} onChange={e => upd(r.id, 'theme', e.target.value)} />
        <select className="input" value={r.category} onChange={e => upd(r.id, 'category', e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
        {F.map(([k, l]) => <textarea key={k} className="input" rows={2} placeholder={l} value={r[k] as string} onChange={e => upd(r.id, k, e.target.value)} />)}</div></li>)}</ul>
    <div className="card p-4 mt-4"><div className="flex items-center"><h2 className="font-medium flex-1">Draft synthesis</h2>{synth && <button className="btn" onClick={() => copyText(synth)}><Copy size={15} />Copy</button>}</div>
      <p className="text-xs text-muted mt-1">Built only from findings you entered. Rewrite it in your own words and connect the studies.</p>
      <pre className="whitespace-pre-wrap font-sans text-sm mt-3">{synth || 'Enter findings for your sources to build a draft.'}</pre></div></>}</div>
}
