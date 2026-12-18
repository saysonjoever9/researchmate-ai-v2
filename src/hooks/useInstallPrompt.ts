import { useSyncExternalStore } from 'react'
import { canInstall, detectPlatform, isStandalone, promptInstall, subscribeInstall } from '../pwa'

export function useInstallPrompt() {
  const canPrompt = useSyncExternalStore(subscribeInstall, canInstall, () => false)
  const installed = useSyncExternalStore(subscribeInstall, isStandalone, () => false)
  return { canPrompt, installed, platform: detectPlatform(), install: promptInstall }
}
