import { useState } from 'react'
import { copyText } from '../utils/copy'
import { Copy } from 'lucide-react'
export default function QuestionGenerator() {
  const [f, setF] = useState({ x: '', y: '', who: '', where: '' })
  const ok = f.x.trim() && f.who.trim(); const y = f.y.trim() || 'their academic performance'; const at = f.where.trim() ? ` in ${f.where.trim()}` : ''
  const sets: [string, string, string[]][] = [
    ['Descriptive', 'Describes a situation as it is. Fits surveys at any level.', [`What is the level of ${f.x} among ${f.who}${at}?`, `What is the profile of ${f.who} in terms of age, sex and year level?`]],
    ['Comparative', 'Tests whether groups differ. Needs a grouping variable such as sex or section.', [`Is there a significant difference in ${f.x} among ${f.who} when grouped by profile?`]],
    ['Correlational', 'Tests whether two variables move together. Does not prove cause.', [`Is there a significant relationship between ${f.x} and ${y} of ${f.who}?`]],
    ['Experimental', 'Tests the effect of an intervention. Needs control over the treatment.', [`Is there a significant difference in ${y} of ${f.who} before and after exposure to ${f.x}?`]],
    ['Qualitative', 'Explores meanings and experiences through interviews or observation.', [`How do ${f.who} describe their experiences with ${f.x}?`, `What challenges do ${f.who} encounter regarding ${f.x}?`]],
    ['Mixed methods', 'Measures first, then explains the numbers through interviews.', [`To what extent is ${f.x} related to ${y}, and how do ${f.who} explain this relationship?`]],
  ]
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  return <div><h1 className="text-2xl font-semibold">Research Question Generator</h1>
    <p className="text-sm text-muted mt-1">Fill in your variables to draft questions for each design. Edit them to match your study.</p>
    <div className="card p-4 mt-5 grid sm:grid-cols-2 gap-3 text-sm">
      <label>Main variable or topic *<input className="input mt-1" placeholder="e.g. study habits" value={f.x} onChange={set('x')} /></label>
      <label>Second variable<input className="input mt-1" placeholder="e.g. academic performance" value={f.y} onChange={set('y')} /></label>
      <label>Respondents *<input className="input mt-1" placeholder="e.g. Grade 11 students" value={f.who} onChange={set('who')} /></label>
      <label>Setting<input className="input mt-1" placeholder="e.g. a public high school" value={f.where} onChange={set('where')} /></label></div>
    {!ok ? <p className="card p-8 mt-4 text-center text-muted">Enter a main variable and respondents to see questions.</p> :
    <div className="grid md:grid-cols-2 gap-3 mt-4">{sets.map(([t, why, qs]) => <div key={t} className="card p-4"><h2 className="font-medium">{t}</h2><p className="text-xs text-muted mt-1">{why}</p>
      <ul className="mt-2 grid gap-2">{qs.map(q => <li key={q} className="text-sm flex gap-2"><span className="flex-1">{q}</span><button aria-label="Copy" onClick={() => copyText(q)}><Copy size={14} className="text-muted" /></button></li>)}</ul></div>)}</div>}</div>
}
