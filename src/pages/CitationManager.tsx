import { useState } from 'react'
import { copyText, notify } from '../utils/copy'
import { Copy, Download, Plus, Trash2 } from 'lucide-react'
import { useLocal } from '../hooks/useLocal'
import { apa } from '../utils/apa'
import { downloadFile } from '../utils/download'
import type { Source } from '../types'
const today = () => new Date().toISOString().slice(0, 10)
const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
export default function CitationManager() {
  const [refs, setRefs] = useLocal<Source[]>('refs', []); const [f, setF] = useState({ authors: '', year: '', title: '', venue: '', doi: '' }); const [err, setErr] = useState('')
  const add = () => {
    if (!f.authors.trim() || !f.title.trim()) return setErr('Authors and title are required. Copy them exactly from the publication.')
    if (f.year && !/^\d{4}$/.test(f.year)) return setErr('Year must be four digits.')
    setRefs([...refs, { id: 'manual-' + crypto.randomUUID(), title: f.title.trim(), authors: f.authors.split(';').map(a => a.trim()).filter(Boolean), year: f.year ? +f.year : undefined, venue: f.venue.trim() || undefined, doi: f.doi.trim().replace('https://doi.org/', '') || undefined, provider: 'Manual' }])
    setF({ authors: '', year: '', title: '', venue: '', doi: '' }); setErr('')
  }
  const sorted = [...refs].sort((a, b) => apa(a).localeCompare(apa(b)))
  const downloadTxt = () => { if (!sorted.length) return; downloadFile(`researchmate-citations-${today()}.txt`, sorted.map(apa).join('\n\n')); notify('APA list downloaded') }
  const downloadCsv = () => {
    if (!sorted.length) return
    const head = ['Authors', 'Year', 'Title', 'Journal or publisher', 'DOI', 'APA 7']
    const rows = sorted.map((s) => [s.authors.join('; '), s.year ?? '', s.title, s.venue ?? '', s.doi ?? '', apa(s)])
    downloadFile(`researchmate-citations-${today()}.csv`, '\ufeff' + [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv')
    notify('Reference table downloaded')
  }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  return <div><h1 className="text-2xl font-semibold">Citation Manager</h1>
    <p className="text-sm text-muted mt-1">APA 7 reference list from your library. Add sources you found elsewhere by copying their details exactly.</p>
    <div className="card p-4 mt-5 grid sm:grid-cols-2 gap-3 text-sm">
      <label className="sm:col-span-2">Authors * (separate with ;)<input className="input mt-1" placeholder="Maria Santos; John Reyes" value={f.authors} onChange={set('authors')} /></label>
      <label className="sm:col-span-2">Title *<input className="input mt-1" value={f.title} onChange={set('title')} /></label>
      <label>Year<input className="input mt-1" value={f.year} onChange={set('year')} /></label>
      <label>Journal or publisher<input className="input mt-1" value={f.venue} onChange={set('venue')} /></label>
      <label className="sm:col-span-2">DOI<input className="input mt-1" placeholder="10.xxxx/xxxxx" value={f.doi} onChange={set('doi')} /></label>
      {err && <p className="text-red-700 sm:col-span-2">{err}</p>}
      <button className="btn-primary justify-self-start" onClick={add}><Plus size={15} />Add reference</button></div>
    <div className="flex flex-wrap gap-2 items-center mt-5"><h2 className="font-medium flex-1">References ({refs.length})</h2>{refs.length > 0 && <>
      <button className="btn" onClick={downloadTxt}><Download size={15} />TXT</button>
      <button className="btn" onClick={downloadCsv}><Download size={15} />CSV</button>
      <button className="btn" onClick={() => copyText(sorted.map(apa).join('\n\n'))}><Copy size={15} />Copy all</button></>}</div>
    {!refs.length ? <p className="card p-8 mt-3 text-center text-muted">No references yet. Add one above or save sources from the Literature Explorer.</p> :
    <ul className="card mt-3 divide-y divide-line">{sorted.map(s => <li key={s.id} className="p-3 flex gap-3 text-sm"><p className="flex-1 pl-6 -indent-6">{apa(s)}</p>{s.provider === 'Manual' && <span className="text-xs text-muted">Manual</span>}
      <button aria-label="Remove" onClick={() => setRefs(refs.filter(r => r.id !== s.id))}><Trash2 size={15} className="text-muted" /></button></li>)}</ul>}</div>
}
