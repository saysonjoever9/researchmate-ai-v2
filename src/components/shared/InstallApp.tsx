import { useEffect, useState } from 'react'
import { CheckCircle2, Download, MonitorDown, Share, Smartphone, X } from 'lucide-react'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { notify } from '../../utils/copy'

export default function InstallApp({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { canPrompt, installed, platform, install } = useInstallPrompt()
  const [steps, setSteps] = useState<'' | 'phone' | 'web'>('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => { if (open) { setSteps(''); setNote('') } }, [open])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const runInstall = async () => {
    setBusy(true)
    setNote('')
    try {
      const result = await install()
      if (result === 'accepted') notify('ResearchMate installed')
      else if (result === 'dismissed') setNote('Install was cancelled. You can try again or use the install steps below.')
      else {
        setNote('The browser did not open its install prompt. Follow the manual steps below instead.')
        setSteps(platform === 'desktop' ? 'web' : 'phone')
      }
    } finally { setBusy(false) }
  }

  const phoneManual = platform === 'ios' || platform === 'android'
  const phoneSteps = platform === 'ios'
    ? ['Open this site in Safari on your iPhone or iPad.', 'Tap Share, then Add to Home Screen.', 'Tap Add. ResearchMate opens full screen and works offline after the first load.']
    : platform === 'android'
      ? ['Open this site in Chrome on your Android phone.', 'Tap the menu (three dots), then Install app or Add to Home screen.', 'Confirm Install. ResearchMate appears with your other apps.']
      : [`Open ${location.host} on your phone.`, 'On Android, use Chrome menu → Install app. On iPhone, use Safari Share → Add to Home Screen.', 'Sign-in is not needed; your saved work stays on the device you use it on.']
  const webSteps = platform === 'desktop'
    ? ['Look for the install icon in the browser address bar, or open the browser menu.', 'Choose Install ResearchMate or Install app.', 'The app opens in its own window and keeps working offline.']
    : ['This browser does not offer automatic install here.', 'You can still keep using ResearchMate in any browser tab.', 'On a computer with Chrome or Edge, the same site can be installed as a desktop app.']

  return <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="install-title">
    <button className="absolute inset-0 bg-black/45" aria-label="Close install dialog" onClick={onClose} />
    <div className="card relative w-full max-w-xl p-5 max-h-[92vh] overflow-y-auto shadow-xl">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-accent/10 text-accent p-2"><Download size={20} /></div>
        <div className="flex-1">
          <h2 id="install-title" className="text-lg font-semibold">Get the ResearchMate app</h2>
          <p className="text-sm text-muted mt-0.5">Install the same app on your phone or computer. It opens full screen and works offline after the first load.</p>
        </div>
        <button className="btn px-2 py-1.5" aria-label="Close" onClick={onClose}><X size={16} /></button>
      </div>

      {installed
        ? <p className="mt-5 rounded-md border border-accent/30 bg-accent/10 p-3 text-sm flex items-center gap-2"><CheckCircle2 size={16} className="text-accent" />ResearchMate is installed on this device.</p>
        : <p className="mt-4 text-xs text-muted">Install buttons use your browser’s app install. There is no APK file to download; updates arrive when you open the app online.</p>}

      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        <section className="card p-4 flex flex-col">
          <Smartphone size={20} className="text-accent" />
          <h3 className="font-medium mt-2">Mobile app</h3>
          <p className="text-sm text-muted mt-1 flex-1">Add ResearchMate to your phone’s home screen. On Android it installs with one tap; on iPhone, add it from Safari.</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {installed ? <span className="text-sm text-accent flex items-center gap-1.5"><CheckCircle2 size={15} />Installed</span>
              : phoneManual && canPrompt
                ? <button className="btn-primary" disabled={busy} onClick={() => void runInstall()}><Download size={15} />Install on this phone</button>
                : <button className="btn" onClick={() => setSteps(steps === 'phone' ? '' : 'phone')}><Download size={15} />{phoneManual ? 'Show install steps' : 'Phone install steps'}</button>}
          </div>
        </section>

        <section className="card p-4 flex flex-col">
          <MonitorDown size={20} className="text-accent" />
          <h3 className="font-medium mt-2">Web app</h3>
          <p className="text-sm text-muted mt-1 flex-1">Install on this computer in Chrome or Edge for a windowed app that keeps working offline.</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {installed ? <span className="text-sm text-accent flex items-center gap-1.5"><CheckCircle2 size={15} />Installed</span>
              : platform === 'desktop' && canPrompt
                ? <button className="btn-primary" disabled={busy} onClick={() => void runInstall()}><Download size={15} />Install web app</button>
                : <button className="btn" onClick={() => setSteps(steps === 'web' ? '' : 'web')}><Download size={15} />Show install steps</button>}
          </div>
        </section>
      </div>

      {note && <p role="status" className="mt-3 rounded-md border border-line bg-paper p-3 text-sm text-muted">{note}</p>}

      {steps && <div className="rounded-md border border-line bg-paper p-3 mt-3 text-sm">
        <p className="font-medium flex items-center gap-1.5">{steps === 'phone' ? <Smartphone size={15} /> : <Share size={15} />}{steps === 'phone' ? 'Install on your phone' : 'Install the web app'}</p>
        <ol className="list-decimal pl-5 mt-2 grid gap-1 text-muted">{(steps === 'phone' ? phoneSteps : webSteps).map((s) => <li key={s}>{s}</li>)}</ol>
      </div>}

      <div className="flex justify-end mt-5"><button className="btn" onClick={onClose}>Close</button></div>
    </div>
  </div>
}
