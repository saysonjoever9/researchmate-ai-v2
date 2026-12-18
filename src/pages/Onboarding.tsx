import { useState } from 'react'
import { LEVELS, DISCIPLINES } from '../data/catalog'
import type { Profile } from '../types'
export default function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [step, setStep] = useState(0); const [p, setP] = useState<Profile>({ level: 4, discipline: 'Education', interests: '', experience: 'First research project' })
  const steps = [
    ['Your educational level', <div className="grid sm:grid-cols-2 gap-2">{LEVELS.map((l, i) => <button key={l} onClick={() => setP({ ...p, level: i })} className={`btn justify-start ${p.level === i ? 'border-accent text-accent' : ''}`}>{l}</button>)}</div>],
    ['Your discipline', <select className="input" value={p.discipline} onChange={e => setP({ ...p, discipline: e.target.value })}>{Object.keys(DISCIPLINES).map(d => <option key={d}>{d}</option>)}</select>],
    ['Research interests', <input className="input" placeholder="e.g. reading habits, flood control" value={p.interests} onChange={e => setP({ ...p, interests: e.target.value })} />],
    ['Research experience', <div className="grid gap-2">{['First research project', 'Some experience', 'Experienced researcher'].map(x => <button key={x} onClick={() => setP({ ...p, experience: x })} className={`btn justify-start ${p.experience === x ? 'border-accent text-accent' : ''}`}>{x}</button>)}</div>],
  ] as const
  return <div className="min-h-screen grid place-items-center p-4"><div className="card w-full max-w-lg p-6">
    <p className="text-sm text-muted">Step {step + 1} of 4</p><h1 className="text-xl font-semibold mt-1 mb-4">{steps[step][0]}</h1>{steps[step][1]}
    <div className="flex justify-between mt-6"><button className="btn" disabled={!step} onClick={() => setStep(step - 1)}>Back</button>
      <button className="btn-primary" onClick={() => step < 3 ? setStep(step + 1) : onDone(p)}>{step < 3 ? 'Continue' : 'Enter workspace'}</button></div>
  </div></div>
}
