import { useCallback, useEffect, useRef, useState } from 'react'

const SYNC_EVENT = 'rm-local-sync'
type SyncDetail = { key: string; value: unknown }

function read<T>(key: string, init: T): T {
  try {
    const raw = localStorage.getItem('rm:' + key)
    return raw ? (JSON.parse(raw) as T) : init
  } catch {
    return init
  }
}

/**
 * State persisted in localStorage under `rm:<key>`.
 * Every mounted instance of the same key stays in sync, so a reference saved on
 * one page is immediately visible in global search, counts and other pages.
 */
export function useLocal<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => read(key, init))
  const ref = useRef(v)
  ref.current = v

  useEffect(() => {
    try {
      if (v === null) localStorage.removeItem('rm:' + key)
      else localStorage.setItem('rm:' + key, JSON.stringify(v))
    } catch { /* storage unavailable */ }
  }, [key, v])

  useEffect(() => {
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<SyncDetail>).detail
      if (detail?.key !== key) return
      ref.current = detail.value as T
      setV(detail.value as T)
    }
    window.addEventListener(SYNC_EVENT, sync)
    return () => window.removeEventListener(SYNC_EVENT, sync)
  }, [key])

  const set = useCallback((value: T | ((prev: T) => T)) => {
    const next = typeof value === 'function' ? (value as (prev: T) => T)(ref.current) : value
    ref.current = next
    setV(next)
    window.dispatchEvent(new CustomEvent<SyncDetail>(SYNC_EVENT, { detail: { key, value: next } }))
  }, [key])

  return [v, set] as const
}
