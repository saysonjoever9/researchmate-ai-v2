import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DatabaseBackup, Download, KeyRound } from 'lucide-react'
import type { Profile } from '../types'
import InstallApp from '../components/shared/InstallApp'
import { LEVELS } from '../data/catalog'
import { useLocal } from '../hooks/useLocal'
import { notify } from '../utils/copy'
import { askLLM, DEFAULT_AI, DEFAULT_MODEL, LABEL, type AiConfig, type Provider } from '../services/researchAssistant/llm'
export default function Settings({ profile, reset }: { profile: Profile; reset: () => void }) {
  const [saved, setSaved] = useLocal<AiConfig>('ai', DEFAULT_AI); const [ai, setAi] = useState(saved); const [test, setTest] = useState(''); const [installOpen, setInstallOpen] = useState(false)
  const clear = () => {
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k?.startsWith('rm:') && k !== 'rm:theme') localStorage.removeItem(k) }
    location.reload()
  }
  const check = async () => { setTest('Testing…'); try { await askLLM(ai, [{ role: 'user', text: 'Reply with OK.' }], 'Reply briefly.'); setTest('Connected. The assistant will now use ' + LABEL[ai.provider] + '.') } catch (e) { setTest('Failed: ' + (e as Error).message) } }
  return <div><h1 className="text-2xl font-semibold">Settings</h1>
    <div className="card p-4 mt-5"><p className="text-sm">{LEVELS[profile.level]}, {profile.discipline}, {profile.experience}</p><button className="btn mt-3" onClick={reset}>Change profile</button></div>
    <div className="card p-4 mt-3 grid gap-3 text-sm"><h2 className="font-medium flex items-center gap-2"><KeyRound size={16} />AI Research Assistant provider</h2>
      <p className="text-muted">Without a key the assistant uses built-in rules. With your own key it uses a real language model. Google Gemini has a free tier (get a key at aistudio.google.com); Anthropic is paid. Your key stays in this browser and is sent only to the provider.</p>
      <select className="input" value={ai.provider} onChange={e => { const p = e.target.value as Provider; setAi({ ...ai, provider: p, model: DEFAULT_MODEL[p] }); setTest('') }}>{(Object.keys(LABEL) as Provider[]).map(p => <option key={p} value={p}>{LABEL[p]}</option>)}</select>
      {ai.provider !== 'rules' && <><label>API key<input type="password" className="input mt-1" value={ai.key} onChange={e => setAi({ ...ai, key: e.target.value.trim() })} /></label>
        <label>Model<input className="input mt-1" value={ai.model} onChange={e => setAi({ ...ai, model: e.target.value })} /><span className="text-xs text-muted">Change this if the provider renames or retires the model.</span></label></>}
      <div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={ai.provider !== 'rules' && !ai.key} onClick={() => { setSaved(ai); notify('AI settings saved') }}>Save</button>
        {ai.provider !== 'rules' && <button className="btn" disabled={!ai.key} onClick={check}>Test connection</button>}</div>{test && <p className={test.startsWith('Failed') ? 'text-red-700' : 'text-muted'}>{test}</p>}</div>
    <div className="card p-4 mt-3 grid gap-3 text-sm"><h2 className="font-medium flex items-center gap-2"><Download size={16} />Mobile and web app</h2>
      <p className="text-muted">Install ResearchMate on your phone or computer. It opens full screen and keeps working offline after the first load.</p>
      <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => setInstallOpen(true)}><Download size={15} />Get the app</button><Link className="btn" to="/backup"><DatabaseBackup size={15} />Export &amp; backup</Link></div></div>
    <div className="card p-4 mt-3"><p className="text-sm text-muted">All data lives in this browser only.</p><button className="btn mt-3 text-red-700" onClick={clear}>Delete all local data</button></div>
    <InstallApp open={installOpen} onClose={() => setInstallOpen(false)} /></div>
}
