import { useState } from 'react'
import { Download, Printer, CheckCircle2, Circle } from 'lucide-react'
import { useLocal } from '../hooks/useLocal'
import type { Source } from '../types'
import { PROPOSAL_SECTIONS, proposalMarkdown, proposalText } from '../utils/proposal'
import { downloadFile } from '../utils/download'
const words = (s: string) => (s.trim().match(/\S+/g) ?? []).length
const cite = (s: Source) => { const n = s.authors.map(a => a.split(' ').pop()); return `(${n.length > 2 ? n[0] + ' et al.' : n.join(' & ') || s.title.slice(0, 30)}, ${s.year ?? 'n.d.'})` }
export default function ProposalBuilder() {
  const [doc, setDoc] = useLocal<Record<string, string>>('proposal', {}); const [refs] = useLocal<Source[]>('refs', []); const [cur, setCur] = useState(PROPOSAL_SECTIONS[0])
  const text = doc[cur] ?? ''; const total = PROPOSAL_SECTIONS.reduce((n, s) => n + words(doc[s] ?? ''), 0); const done = PROPOSAL_SECTIONS.filter(s => words(doc[s] ?? '') >= 50).length
  const save = (ext: string, body: string) => downloadFile('proposal.' + ext, body, ext === 'md' ? 'text/markdown' : 'text/plain')
  const print = () => { const w = window.open(''); if (!w) return; w.document.write(`<title>Proposal</title><body style="font:12pt/2 'Times New Roman';max-width:7in;margin:auto">${PROPOSAL_SECTIONS.map(s => `<h2>${s}</h2><p>${(doc[s] ?? '').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`).join('')}</body>`); w.document.close(); w.print() }
  return <div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-semibold flex-1">Research Proposal Builder</h1>
    <button className="btn" onClick={() => save('md', proposalMarkdown(doc))}><Download size={15} />Markdown</button><button className="btn" onClick={() => save('txt', proposalText(doc))}><Download size={15} />TXT</button><button className="btn" onClick={print}><Printer size={15} />Print / PDF</button></div>
    <p className="text-sm text-muted mt-1">{total.toLocaleString()} words, {done} of {PROPOSAL_SECTIONS.length} sections drafted (50+ words). Saved automatically.</p>
    <div className="grid md:grid-cols-[260px_1fr] gap-4 mt-5"><ul className="card p-2 h-fit">{PROPOSAL_SECTIONS.map(s => <li key={s}><button onClick={() => setCur(s)} className={`w-full text-left flex gap-2 items-start rounded-md px-2 py-1.5 text-sm ${cur === s ? 'bg-accent/10 text-accent' : 'hover:bg-paper'}`}>
      {words(doc[s] ?? '') >= 50 ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-accent" /> : <Circle size={15} className="mt-0.5 shrink-0 text-muted" />}{s}</button></li>)}</ul>
      <div className="card p-4"><div className="flex flex-wrap gap-2 items-center"><h2 className="font-medium flex-1">{cur}</h2><span className="text-xs text-muted">{words(text)} words</span>
        <select className="input w-auto" value="" onChange={e => { const s = refs.find(r => r.id === e.target.value); if (s) setDoc({ ...doc, [cur]: text + (text && !text.endsWith(' ') ? ' ' : '') + cite(s) }) }}>
          <option value="">{refs.length ? 'Insert citation' : 'No saved references'}</option>{refs.map(r => <option key={r.id} value={r.id}>{cite(r)} {r.title.slice(0, 50)}</option>)}</select></div>
        <textarea className="input mt-3 min-h-[420px] leading-7" value={text} placeholder={`Write the ${cur.toLowerCase()} here.`} onChange={e => setDoc({ ...doc, [cur]: e.target.value })} /></div></div></div>
}
