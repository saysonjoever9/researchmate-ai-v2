import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
export default function Toast() {
  const [msg, setMsg] = useState('')
  useEffect(() => { let t: number; const h = (e: Event) => { setMsg((e as CustomEvent).detail); clearTimeout(t); t = window.setTimeout(() => setMsg(''), 2200) }; window.addEventListener('rm-toast', h); return () => window.removeEventListener('rm-toast', h) }, [])
  return msg ? <div role="status" className="fixed bottom-5 right-5 z-50 card px-4 py-2.5 text-sm flex items-center gap-2 shadow-sm"><CheckCircle2 size={16} className="text-accent" />{msg}</div> : null
}
