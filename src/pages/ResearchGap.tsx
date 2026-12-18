import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { searchSources } from '../services/academicSources'
import { useLocal } from '../hooks/useLocal'
import type { Source } from '../types'
const TYPES = ['Knowledge', 'Methodological', 'Population', 'Geographic', 'Technological', 'Theoretical', 'Contradictory findings']
export default function ResearchGap() {
  const [q, setQ] = useState(''); const [res, setRes] = useState<{ items: Source[]; total: number } | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const [notes, setNotes] = useLocal<Record<string, { known: string; gap: string; contribution: string }>>('gaps', {})
  const run = async () => { if (!q.trim()) return; setBusy(true); setErr(''); try { setRes(await searchSources(q)) } catch (e) { setErr((e as Error).message) } finally { setBusy(false) } }
  const years = res ? res.items.map(s => s.year).filter(Boolean) as number[] : []
  const n = (t: string) => notes[t] ?? { known: '', gap: '', contribution: '' }
  return <div><h1 className="text-2xl font-semibold">Research Gap Finder</h1>
    <p className="text-sm text-muted mt-1 flex gap-1.5 items-start max-w-2xl"><AlertTriangle size={15} className="mt-0.5 shrink-0" />Gaps here are potential gaps. A low result count does not prove a topic is original; check other databases and your adviser.</p>
    <div className="flex gap-2 mt-5"><input className="input" placeholder="Your topic, e.g. e-wallet adoption micro-enterprises" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && run()} /><button className="btn-primary" onClick={run} disabled={busy}>{busy ? 'Checking…' : 'Check existing research'}</button></div>
    {err && <p className="card p-4 mt-3 text-red-700 text-sm">{err}</p>}
    {res && <div className="card p-4 mt-4 text-sm"><h2 className="font-medium">1. Existing research</h2><p className="text-muted mt-1">OpenAlex lists {res.total.toLocaleString()} records for this search{years.length ? `; the top results span ${Math.min(...years)}–${Math.max(...years)}` : ''}.</p>
      <ul className="mt-2 grid gap-1">{res.items.slice(0, 6).map(s => <li key={s.id}><a className="text-accent" href={s.url ?? '#'} target="_blank" rel="noreferrer">{s.title}</a> ({s.year ?? 'n.d.'})</li>)}</ul></div>}
    <div className="grid md:grid-cols-2 gap-3 mt-4">{TYPES.map(t => <div key={t} className="card p-4 text-sm"><h2 className="font-medium">{t} gap</h2>
      {(['known', 'gap', 'contribution'] as const).map(k => <textarea key={k} className="input mt-2" rows={2} value={n(t)[k]} onChange={e => setNotes({ ...notes, [t]: { ...n(t), [k]: e.target.value } })}
        placeholder={{ known: 'What previous studies already established', gap: 'What remains insufficiently explored (with evidence)', contribution: 'Potential contribution and direction' }[k]} />)}</div>)}</div></div>
}
