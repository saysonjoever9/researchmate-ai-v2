import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { copyText } from '../utils/copy'
import { Copy } from 'lucide-react'
import { LEVELS } from '../data/catalog'
import type { Profile } from '../types'
export default function TopicGenerator({ profile }: { profile: Profile }) {
  const [sp] = useSearchParams(); const [k, setK] = useState(sp.get('k') ?? ''); const [who, setWho] = useState(sp.get('who') ?? ''); const [where, setWhere] = useState(''); const lv = profile.level
  const at = where.trim() ? ` in ${where.trim()}` : ''; const w = who.trim() || 'students'
  const t = !k.trim() ? [] : [
    `What ${w} know about ${k}${at}`, `How ${w} use ${k}${at}`,
    ...(lv >= 2 ? [`The relationship between ${k} and academic performance of ${w}${at}`, `Differences in ${k} among ${w} grouped by profile${at}`] : []),
    ...(lv >= 4 ? [`Lived experiences of ${w} with ${k}${at}`, `Effect of a ${k}-based intervention on ${w}${at}`] : []),
    ...(lv >= 5 ? [`Factors influencing ${k} among ${w}${at}: a mixed-methods study`, `Developing a framework for ${k}: evidence from ${w}${at}`] : []),
  ].map(s => s[0].toUpperCase() + s.slice(1))
  return <div><h1 className="text-2xl font-semibold">Research Topic Generator</h1><p className="text-sm text-muted mt-1">Titles matched to {LEVELS[lv]} level. Check each in the Literature Explorer before choosing.</p>
    <div className="card p-4 mt-5 grid sm:grid-cols-3 gap-3 text-sm"><label>Keyword *<input className="input mt-1" placeholder="e.g. social media" value={k} onChange={e => setK(e.target.value)} /></label>
      <label>Respondents<input className="input mt-1" placeholder="e.g. Grade 10 students" value={who} onChange={e => setWho(e.target.value)} /></label><label>Setting<input className="input mt-1" placeholder="e.g. General Santos City" value={where} onChange={e => setWhere(e.target.value)} /></label></div>
    {!t.length ? <p className="card p-8 mt-4 text-center text-muted">Enter a keyword to generate titles.</p> : <ul className="card mt-4 divide-y divide-line">{t.map(x => <li key={x} className="p-3 flex gap-3 text-sm"><span className="flex-1">{x}</span><button aria-label="Copy" onClick={() => copyText(x)}><Copy size={14} className="text-muted" /></button></li>)}</ul>}</div>
}
