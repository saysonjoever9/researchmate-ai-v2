import { useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, DatabaseBackup, Download, FileJson, FileText, FolderKanban, Quote, ShieldCheck, Upload } from 'lucide-react'
import { useLocal } from '../hooks/useLocal'
import type { Project, Source } from '../types'
import { apa } from '../utils/apa'
import { collectWorkspace, parseBackup, restoreWorkspace } from '../utils/backup'
import { downloadFile, downloadJson } from '../utils/download'
import { notify } from '../utils/copy'
import { proposalMarkdown } from '../utils/proposal'

const today = () => new Date().toISOString().slice(0, 10)
const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
const sortApa = (refs: Source[]) => [...refs].sort((a, b) => apa(a).localeCompare(apa(b)))

export default function ExportBackup() {
  const [refs] = useLocal<Source[]>('refs', [])
  const [projects] = useLocal<Project[]>('projects', [])
  const [msg, setMsg] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const backup = () => {
    const data = collectWorkspace(localStorage)
    downloadJson(`researchmate-backup-${today()}.json`, data)
    notify('Workspace backup downloaded')
  }

  const citationsTxt = () => {
    if (!refs.length) return
    downloadFile(`researchmate-citations-${today()}.txt`, sortApa(refs).map(apa).join('\n\n'))
    notify('Citation list downloaded')
  }

  const citationsCsv = () => {
    if (!refs.length) return
    const head = ['Authors', 'Year', 'Title', 'Journal or publisher', 'DOI', 'APA 7']
    const rows = sortApa(refs).map((s) => [s.authors.join('; '), s.year ?? '', s.title, s.venue ?? '', s.doi ?? '', apa(s)])
    const body = [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n')
    downloadFile(`researchmate-citations-${today()}.csv`, '\ufeff' + body, 'text/csv')
    notify('Citation table downloaded')
  }

  const projectsMd = () => {
    if (!projects.length) return
    const body = projects.map((p) => [
      `# ${p.title}`,
      p.topic ? `**Topic:** ${p.topic}` : '',
      p.status ? `**Status:** ${p.status}` : '',
      `**Created:** ${new Date(p.createdAt).toLocaleDateString()}`,
      p.notes ? `\n${p.notes}` : '',
    ].filter(Boolean).join('\n')).join('\n\n---\n\n')
    downloadFile(`researchmate-projects-${today()}.md`, body, 'text/markdown')
    notify('Project notes downloaded')
  }

  const proposalMd = () => {
    let doc: Record<string, string> = {}
    try { doc = JSON.parse(localStorage.getItem('rm:proposal') || '{}') as Record<string, string> } catch { doc = {} }
    if (!Object.values(doc).some((v) => v.trim())) return
    downloadFile(`researchmate-proposal-${today()}.md`, proposalMarkdown(doc), 'text/markdown')
    notify('Proposal downloaded')
  }

  const restore = async (f: File | undefined) => {
    if (!f) return
    setMsg('')
    const parsed = parseBackup(await f.text())
    if (!parsed.ok) { setMsg(parsed.error); return }
    const count = Object.keys(parsed.backup.data).length
    if (!window.confirm(`Restore ${count} saved section${count === 1 ? '' : 's'} from ${new Date(parsed.backup.exportedAt).toLocaleString()}? This replaces the data in this browser.`)) return
    restoreWorkspace(parsed.backup, localStorage)
    setMsg(`Restored ${count} sections. Reloading…`)
    window.setTimeout(() => location.reload(), 500)
  }

  const savedKeys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((k) => k?.startsWith('rm:')).length
  const proposalExists = (() => { try { return Object.values(JSON.parse(localStorage.getItem('rm:proposal') || '{}') as Record<string, string>).some((v) => v.trim()) } catch { return false } })()

  return <div>
    <h1 className="text-2xl font-semibold">Export & Backup</h1>
    <p className="text-sm text-muted mt-1 max-w-2xl">Download your work as files you can keep, print or move to another browser. Everything is created on this device; nothing is uploaded.</p>

    <div className="grid md:grid-cols-2 gap-3 mt-5">
      <section className="card p-5">
        <h2 className="font-medium flex items-center gap-2"><DatabaseBackup size={17} className="text-accent" />Full workspace backup</h2>
        <p className="text-sm text-muted mt-2">One JSON file with your profile, saved topics, references, RRL and RRS notes, projects, proposal and chat. The AI API key is left out on purpose.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="btn-primary" onClick={backup}><Download size={15} />Download backup</button>
          <button className="btn" onClick={() => file.current?.click()}><Upload size={15} />Restore backup</button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = '' }} />
        </div>
        <p className="text-xs text-muted mt-3">{savedKeys} saved section{savedKeys === 1 ? '' : 's'} in this browser.</p>
        {msg && <p className={msg.startsWith('Restored') ? 'text-sm mt-2 text-accent flex items-center gap-1.5' : 'text-sm mt-2 text-red-700 flex items-center gap-1.5'}>{msg.startsWith('Restored') ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}{msg}</p>}
      </section>

      <section className="card p-5">
        <h2 className="font-medium flex items-center gap-2"><Quote size={17} className="text-accent" />References and citations</h2>
        <p className="text-sm text-muted mt-2">{refs.length} saved reference{refs.length === 1 ? '' : 's'}, formatted in APA 7. Download a clean list or a spreadsheet you can sort.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="btn" disabled={!refs.length} onClick={citationsTxt}><FileText size={15} />APA list (.txt)</button>
          <button className="btn" disabled={!refs.length} onClick={citationsCsv}><FileJson size={15} />Reference table (.csv)</button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-medium flex items-center gap-2"><FolderKanban size={17} className="text-accent" />Projects and writing</h2>
        <p className="text-sm text-muted mt-2">{projects.length} project{projects.length === 1 ? '' : 's'}. Export project notes and the research proposal as Markdown you can open in Word, Docs or Obsidian.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="btn" disabled={!projects.length} onClick={projectsMd}><FolderKanban size={15} />Projects (.md)</button>
          <button className="btn" disabled={!proposalExists} onClick={proposalMd}><FileText size={15} />Proposal (.md)</button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-medium flex items-center gap-2"><ShieldCheck size={17} className="text-accent" />What stays private</h2>
        <ul className="text-sm text-muted mt-2 list-disc pl-5 grid gap-1">
          <li>Your workspace lives in this browser, not on a server.</li>
          <li>Backups are generated locally and never uploaded.</li>
          <li>Your AI key is removed from the backup file.</li>
          <li>Restoring replaces the current data, so download a backup first.</li>
        </ul>
      </section>
    </div>
  </div>
}
