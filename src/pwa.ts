type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

let deferredPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((fn) => fn())

export function isStandalone() {
  if (typeof window === 'undefined') return false
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

export function canInstall() {
  return deferredPrompt !== null
}

export function subscribeInstall(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable'
  const prompt = deferredPrompt
  deferredPrompt = null
  emit()
  try {
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (choice.outcome === 'accepted') return 'accepted'
    return 'dismissed'
  } catch {
    // Some browsers refuse the programmatic prompt (e.g. no fresh user gesture).
    // The dialog falls back to manual install steps.
    return 'unavailable'
  }
}

export function detectPlatform(): 'ios' | 'android' | 'desktop' {
  const ua = navigator.userAgent || ''
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'desktop'
}

/** Register the offline service worker (production only) and capture the browser install prompt. */
export function initPwa() {
  if (typeof window === 'undefined') return

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as InstallPromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    emit()
  })

  const standalone = window.matchMedia('(display-mode: standalone)')
  standalone.addEventListener?.('change', emit)

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support is optional */ })
    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register)
  }
}
