import { Copy, Download, Trash2 } from 'lucide-react'
import { copyText, notify } from '../utils/copy'
import { Link } from 'react-router-dom'
import { useLocal } from '../hooks/useLocal'
import { apa } from '../utils/apa'
import { downloadFile } from '../utils/download'
import type { Source } from '../types'
export default function ResearchLibrary() {
  const [refs, setRefs] = useLocal<Source[]>('refs', [])
  const sorted = [...refs].sort((a, b) => apa(a).localeCompare(apa(b)))
  const download = () => {
    if (!sorted.length) return
    downloadFile(`researchmate-citations-${new Date().toISOString().slice(0, 10)}.txt`, sorted.map(apa).join('\n\n'))
    notify('APA list downloaded')
  }
  return <div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-semibold flex-1">Research Library</h1>
    {refs.length > 0 && <button className="btn" onClick={download}><Download size={15} />Download APA list</button>}</div>
    {!refs.length ? <p className="card p-8 mt-5 text-center text-muted">No saved references yet. <Link className="text-accent" to="/literature">Search the literature</Link> and save sources here.</p> :
    <ul className="grid gap-3 mt-5">{refs.map(s => <li key={s.id} className="card p-4 flex gap-3"><p className="text-sm flex-1 pl-6 -indent-6">{apa(s)}</p>
      <button aria-label="Copy citation" onClick={() => copyText(apa(s))}><Copy size={16} className="text-muted" /></button>
      <button aria-label="Remove" onClick={() => setRefs(refs.filter(r => r.id !== s.id))}><Trash2 size={16} className="text-muted" /></button></li>)}</ul>}</div>
}
