import { useState } from 'react'
const CHECKS: [RegExp, string][] = [[/\b(I|me|my|we|our)\b/g, 'First person: many schools prefer "the researcher".'], [/\b\w+n't\b|\b\w+'(re|ll|ve|m)\b/gi, 'Contraction: write it out (e.g. do not).'], [/\b(very|really|a lot|lots of|stuff|things|kinda|gonna)\b/gi, 'Informal or vague word: be specific.'], [/\b(proves?|always|never|everyone)\b/gi, 'Absolute claim: research rarely proves; use "suggests" or "indicates".']]
export default function WritingAssistant() {
  const [t, setT] = useState(''); const sents = t.split(/(?<=[.!?])\s+/).filter(s => s.trim())
  const long = sents.filter(s => s.split(/\s+/).length > 35)
  const hits = CHECKS.flatMap(([re, msg]) => [...new Set((t.match(re) ?? []).map(m => m.toLowerCase()))].map(m => ({ m, msg })))
  return <div><h1 className="text-2xl font-semibold">Research Writing Assistant</h1><p className="text-sm text-muted mt-1">Rule-based checks for academic tone. It flags issues; you decide the fix.</p>
    <div className="grid md:grid-cols-2 gap-4 mt-5"><textarea className="input min-h-[360px]" placeholder="Paste a paragraph from your paper" value={t} onChange={e => setT(e.target.value)} />
      <div className="card p-4 text-sm"><p className="text-muted">{sents.length} sentences, {(t.match(/\S+/g) ?? []).length} words</p>
        {!t.trim() ? <p className="text-muted mt-3">Paste text to check it.</p> : !hits.length && !long.length ? <p className="mt-3">No issues found by these checks.</p> :
        <ul className="mt-3 grid gap-2">{hits.map(h => <li key={h.m + h.msg}><b>“{h.m}”</b>: {h.msg}</li>)}{long.map(s => <li key={s}><b>Long sentence</b> ({s.split(/\s+/).length} words): consider splitting. “{s.slice(0, 60)}…”</li>)}</ul>}</div></div></div>
}
