import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2, Table2, List, Download, ExternalLink } from 'lucide-react'
import { useLocal } from '../hooks/useLocal'
import type { RrsEntry, RrsFields, Source } from '../types'
const FIELDS: [keyof RrsFields, string, string][] = [
  ['location', 'Research location', 'Where was the study done? Check the paper; leave blank if not stated.'],
  ['objectives', 'Objectives', 'What did the study aim to find out?'],
  ['methodology', 'Methodology', 'Design and approach, e.g. descriptive survey, phenomenology.'],
  ['respondents', 'Respondents or dataset', 'Who or what was studied, and how many?'],
  ['instruments', 'Research instruments', 'Questionnaire, interview guide, test, dataset…'],
  ['findings', 'Findings', 'Main results, in your own words.'],
  ['limitations', 'Limitations', 'What the authors say the study could not cover.'],
  ['recommendations', 'Recommendations', 'What the authors suggest for future research.'],
  ['connection', 'Connection to your study', 'How does this study support or differ from yours?'],
]
const blank = (s: Source): RrsEntry => ({ id: s.id, source: s, location: '', objectives: '', methodology: '', respondents: '', instruments: '', findings: '', limitations: '', recommendations: '', connection: '' })
export default function RRSExplorer() {
  const [refs] = useLocal<Source[]>('refs', []); const [rows, setRows] = useLocal<RrsEntry[]>('rrs', [])
  const [view, setView] = useState<'cards' | 'matrix'>('cards'); const [open, setOpen] = useState<string>('')
  const avail = refs.filter(r => !rows.some(x => x.id === r.id))
  const upd = (id: string, k: string, v: string) => setRows(rows.map(r => r.id === id ? { ...r, [k]: v } : r))
  const done = (r: RrsEntry) => FIELDS.filter(([k]) => r[k].trim()).length
  const exportCsv = () => {
    const esc = (x: string) => `"${x.replace(/"/g, '""')}"`
    const head = ['Title', 'Researchers', 'Year', ...FIELDS.map(f => f[1]), 'Source link']
    const body = rows.map(r => [r.source.title, r.source.authors.join('; '), String(r.source.year ?? ''), ...FIELDS.map(([k]) => r[k]), r.source.doi ? 'https://doi.org/' + r.source.doi : r.source.url ?? ''])
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [head, ...body].map(l => l.map(esc).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'rrs-matrix.csv'; a.click()
  }
  return <div><h1 className="text-2xl font-semibold">RRS Explorer</h1>
    <p className="text-muted text-sm mt-1 max-w-2xl">Review of Related Studies covers empirical studies: research with respondents or data. Add studies from your library, then note each one’s details from the actual paper.</p>
    <div className="card p-4 mt-5"><p className="text-sm font-medium">Add a study from your library</p>
      {!refs.length ? <p className="text-sm text-muted mt-1">Your library is empty. <Link className="text-accent" to="/literature">Find studies in the Literature Explorer</Link> and save them first.</p>
      : !avail.length ? <p className="text-sm text-muted mt-1">Every saved reference is already here. <Link className="text-accent" to="/literature">Find more studies</Link>.</p>
      : <ul className="grid gap-1 mt-2">{avail.map(s => <li key={s.id} className="flex items-center gap-3 text-sm"><span className="flex-1 truncate">{s.title} ({s.year ?? 'n.d.'})</span>
          <button className="btn py-1" onClick={() => { setRows([...rows, blank(s)]); setOpen(s.id) }}><Plus size={14} />Add</button></li>)}</ul>}</div>
    {rows.length > 0 && <div className="flex flex-wrap gap-2 mt-5">
      <button className={`btn ${view === 'cards' ? 'border-accent text-accent' : ''}`} onClick={() => setView('cards')}><List size={15} />Study notes</button>
      <button className={`btn ${view === 'matrix' ? 'border-accent text-accent' : ''}`} onClick={() => setView('matrix')}><Table2 size={15} />Comparison matrix</button>
      <button className="btn sm:ml-auto" onClick={exportCsv}><Download size={15} />Export CSV</button></div>}
    {view === 'cards' ? <ul className="grid gap-3 mt-3">{rows.map(r => <li key={r.id} className="card p-4">
      <div className="flex gap-3 items-start"><button className="flex-1 text-left" onClick={() => setOpen(open === r.id ? '' : r.id)}>
        <h2 className="font-medium">{r.source.title}</h2><p className="text-sm text-muted">{r.source.authors.slice(0, 3).join(', ') || 'Authors unavailable'} ({r.source.year ?? 'n.d.'}), {done(r)} of {FIELDS.length} details noted</p></button>
        {(r.source.url || r.source.doi) && <a aria-label="Open original" href={r.source.doi ? 'https://doi.org/' + r.source.doi : r.source.url} target="_blank" rel="noreferrer"><ExternalLink size={16} className="text-muted" /></a>}
        <button aria-label="Remove study" onClick={() => setRows(rows.filter(x => x.id !== r.id))}><Trash2 size={16} className="text-muted" /></button></div>
      {open === r.id && <div className="grid sm:grid-cols-2 gap-3 mt-4">{FIELDS.map(([k, label, hint]) => <label key={k} className="text-sm"><span className="font-medium">{label}</span>
        <textarea className="input mt-1" rows={2} placeholder={hint} value={r[k]} onChange={e => upd(r.id, k, e.target.value)} /></label>)}</div>}</li>)}</ul>
    : <div className="card mt-3 overflow-x-auto"><table className="text-sm min-w-[1100px]"><thead><tr className="border-b border-line text-left">
        <th className="p-3">Study</th>{FIELDS.map(f => <th key={f[0]} className="p-3 font-medium">{f[1]}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.id} className="border-b border-line align-top"><td className="p-3 font-medium w-56">{r.source.authors[0]?.split(' ').pop() ?? 'Unknown'}{r.source.authors.length > 1 ? ' et al.' : ''} ({r.source.year ?? 'n.d.'})</td>
        {FIELDS.map(([k]) => <td key={k} className={`p-3 ${r[k] ? '' : 'text-muted/60'}`}>{r[k] || 'Not yet noted'}</td>)}</tr>)}</tbody></table></div>}
  </div>
}
