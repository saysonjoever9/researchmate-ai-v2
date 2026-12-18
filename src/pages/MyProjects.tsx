import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { useLocal } from '../hooks/useLocal'
import { downloadFile } from '../utils/download'
import { notify } from '../utils/copy'
import type { Project, Topic } from '../types'

const projectMd = (p: Project) => [
  `# ${p.title}`,
  p.topic ? `**Topic:** ${p.topic}` : '',
  p.status ? `**Status:** ${p.status}` : '',
  `**Created:** ${new Date(p.createdAt).toLocaleDateString()}`,
  p.notes ? `\n${p.notes}` : '',
].filter(Boolean).join('\n') + '\n'
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'project'

export default function MyProjects() {
  const [ps, setPs] = useLocal<Project[]>('projects', []); const [favs] = useLocal<Topic[]>('favs', []); const [title, setTitle] = useState(''); const [topic, setTopic] = useState('')
  const add = () => { if (!title.trim()) return; setPs([{ id: crypto.randomUUID(), title: title.trim(), topic, notes: '', createdAt: new Date().toISOString() }, ...ps]); setTitle(''); setTopic('') }
  const upd = (id: string, patch: Partial<Project>) => setPs(ps.map(p => p.id === id ? { ...p, ...patch } : p))
  const dl = (p: Project) => { downloadFile(`researchmate-${slug(p.title)}.md`, projectMd(p), 'text/markdown'); notify('Project notes downloaded') }
  const dlAll = () => {
    if (!ps.length) return
    downloadFile(`researchmate-projects-${new Date().toISOString().slice(0, 10)}.md`, ps.map(projectMd).join('\n---\n\n'), 'text/markdown')
    notify('All project notes downloaded')
  }
  return <div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-semibold flex-1">My Projects</h1>{ps.length > 0 && <button className="btn" onClick={dlAll}><Download size={15} />Download all (.md)</button>}</div>
    <div className="card p-4 mt-5 grid sm:grid-cols-[1fr_1fr_auto] gap-2"><input className="input" placeholder="Project title" value={title} onChange={e => setTitle(e.target.value)} />
      <select className="input" value={topic} onChange={e => setTopic(e.target.value)}><option value="">No topic yet</option>{favs.map(f => <option key={f.id} value={f.title}>{f.title}</option>)}</select>
      <button className="btn-primary" onClick={add} disabled={!title.trim()}>Create project</button></div>
    {!ps.length && <p className="text-muted text-sm mt-4">Create a project to keep its topic and notes together. Saved topics appear in the topic list.</p>}
    <ul className="grid gap-3 mt-4">{ps.map(p => <li key={p.id} className="card p-4">
      <div className="flex items-center gap-3"><h2 className="font-medium flex-1 min-w-0 truncate">{p.title}</h2>
        <select aria-label="Project status" className="input w-auto py-1 text-xs" value={p.status ?? 'Planning'} onChange={e => upd(p.id, { status: e.target.value as Project['status'] })}>
          {['Planning', 'Reviewing literature', 'Writing', 'Finalizing'].map(s => <option key={s}>{s}</option>)}</select>
        <button aria-label="Download project notes" title="Download project notes" onClick={() => dl(p)}><Download size={16} className="text-muted" /></button>
        <button aria-label="Delete project" title="Delete project" onClick={() => setPs(ps.filter(x => x.id !== p.id))}><Trash2 size={16} className="text-muted" /></button></div>
      <p className="text-sm text-muted mt-1">{p.topic || 'No topic selected'}</p>
      <textarea className="input mt-2" rows={3} placeholder="Notes (saved automatically)" value={p.notes} onChange={e => upd(p.id, { notes: e.target.value })} /></li>)}</ul></div>
}
