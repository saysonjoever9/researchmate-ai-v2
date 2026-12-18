import { useEffect, useMemo, useState } from 'react'
import { Star, Download, GitCompare, Shuffle, Wand2, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { notify } from '../utils/copy'
import { LEVELS, DISCIPLINES, TOTAL, search } from '../data/catalog'
import { useLocal } from '../hooks/useLocal'
import type { Profile, Topic } from '../types'
export default function TopicDiscovery({ profile }: { profile: Profile }) {
  const [params] = useSearchParams()
  const [f, setF] = useState({ q: params.get('q') ?? '', level: LEVELS[profile.level], discipline: profile.discipline, approach: '' }); const [page, setPage] = useState(0)
  const [favs, setFavs] = useLocal<Topic[]>('favs', []); const [sort, setSort] = useState<'id' | 'title' | 'difficulty'>('id'); const [cmp, setCmp] = useState<Topic[]>([]); const nav = useNavigate()
  useEffect(() => {
    const q = params.get('q')
    if (q !== null) { setF((prev) => ({ ...prev, q })); setPage(0) }
  }, [params])
  const r = useMemo(() => search(f, page, 12, sort), [f, page, sort])
  const set = (k: string, v: string) => { setF({ ...f, [k]: v }); setPage(0) }
  const pages = Math.max(1, Math.ceil(r.count / 12))
  const dl = (t: Topic) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`${t.title}\n\nLevel: ${t.level}\nDiscipline: ${t.discipline}\nApproach: ${t.approach}\nDesign: ${t.design}\nRespondents: ${t.respondents}\nQuestions:\n${t.questions.map(q => '- ' + q).join('\n')}\n\nTemplate-generated topic: verify feasibility and literature before adopting.`], { type: 'text/plain' })); a.download = t.id + '.txt'; a.click() }
  return <div><h1 className="text-2xl font-semibold">Topic Discovery</h1>
    <p className="text-muted mt-1 text-sm">{TOTAL.toLocaleString()} topics composed from templates. They are starting points, not verified gaps.</p>
    <div className="grid sm:grid-cols-4 gap-2 mt-5">
      <input className="input sm:col-span-4" placeholder="Search titles" value={f.q} onChange={e => set('q', e.target.value)} />
      <select className="input" value={f.level} onChange={e => set('level', e.target.value)}><option value="">All levels</option>{LEVELS.map(l => <option key={l}>{l}</option>)}</select>
      <select className="input" value={f.discipline} onChange={e => set('discipline', e.target.value)}><option value="">All disciplines</option>{Object.keys(DISCIPLINES).map(l => <option key={l}>{l}</option>)}</select>
      <select className="input" value={f.approach} onChange={e => set('approach', e.target.value)}><option value="">All approaches</option>{['Qualitative', 'Quantitative', 'Mixed Methods'].map(l => <option key={l}>{l}</option>)}</select>
      <select className="input" value={sort} onChange={e => { setSort(e.target.value as typeof sort); setPage(0) }}><option value="id">Sort: catalog order</option><option value="title">Sort: title A–Z</option><option value="difficulty">Sort: easiest first</option></select>
      <p className="text-sm text-muted self-center sm:col-span-3">{r.count.toLocaleString()} matches</p></div>
    {cmp.length > 0 && <div className="card mt-4 overflow-x-auto"><table className="text-sm w-full min-w-[640px]"><tbody>{(['title', 'level', 'approach', 'design', 'difficulty', 'respondents'] as const).map(k => <tr key={k} className="border-b border-line align-top"><th className="p-2 text-left font-medium capitalize w-28">{k}</th>{cmp.map(t => <td key={t.id} className="p-2">{t[k]}{k === 'title' && <button aria-label="Remove from comparison" className="ml-2 align-middle" onClick={() => setCmp(cmp.filter(x => x.id !== t.id))}><X size={13} /></button>}</td>)}</tr>)}</tbody></table></div>}
    {r.items.length === 0 ? <p className="card p-8 mt-4 text-muted text-center">No topics match. Clear a filter or shorten the search.</p> :
    <ul className="grid gap-3 mt-4">{r.items.map(t => { const fav = favs.some(x => x.id === t.id); return <li key={t.id} className="card p-4">
      <div className="flex gap-3"><h2 className="font-medium flex-1">{t.title}</h2>
        <button aria-label="Compare" title="Compare (up to 3)" onClick={() => cmp.some(x => x.id === t.id) ? setCmp(cmp.filter(x => x.id !== t.id)) : cmp.length < 3 ? setCmp([...cmp, t]) : notify('Compare up to 3 topics')}><GitCompare size={17} className={cmp.some(x => x.id === t.id) ? 'text-accent' : 'text-muted'} /></button>
        <button aria-label="Related topics" title="Related topics" onClick={() => { setF({ q: t.keywords[0], level: '', discipline: t.discipline, approach: '' }); setPage(0); window.scrollTo({ top: 0 }) }}><Shuffle size={17} className="text-muted" /></button>
        <button aria-label="Refine topic" title="Refine in Topic Generator" onClick={() => nav('/generator?k=' + encodeURIComponent(t.keywords[0]) + '&who=' + encodeURIComponent(t.respondents))}><Wand2 size={17} className="text-muted" /></button>
        <button aria-label="Save topic" onClick={() => { setFavs(fav ? favs.filter(x => x.id !== t.id) : [...favs, t]); notify(fav ? 'Removed from saved topics' : 'Topic saved') }}><Star size={17} className={fav ? 'fill-violet text-violet' : 'text-muted'} /></button>
        <button aria-label="Download topic" onClick={() => dl(t)}><Download size={17} className="text-muted" /></button></div>
      <p className="text-xs text-muted mt-1">{t.approach}, {t.design}, {t.difficulty}</p>
      <ul className="text-sm mt-2 list-disc pl-5 text-muted">{t.questions.map(q => <li key={q}>{q}</li>)}</ul></li> })}</ul>}
    <div className="flex items-center gap-3 mt-4"><button className="btn" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button><span className="text-sm text-muted">Page {page + 1} of {pages.toLocaleString()}</span><button className="btn" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button></div></div>
}
