export const BACKUP_APP = 'researchmate-ai'
export const BACKUP_VERSION = 1

export interface WorkspaceBackup {
  app: string
  version: number
  exportedAt: string
  data: Record<string, unknown>
}

export type ParseResult = { ok: true; backup: WorkspaceBackup } | { ok: false; error: string }

const PREFIX = 'rm:'

/** Read every `rm:` key. The AI config is kept but its API key is stripped. */
export function collectWorkspace(storage: Storage): WorkspaceBackup {
  const data: Record<string, unknown> = {}
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (!key?.startsWith(PREFIX)) continue
    const name = key.slice(PREFIX.length)
    const raw = storage.getItem(key)
    if (raw == null) continue
    try {
      const value = JSON.parse(raw) as unknown
      data[name] = name === 'ai' && value && typeof value === 'object'
        ? { ...(value as Record<string, unknown>), key: '' }
        : value
    } catch {
      data[name] = raw
    }
  }
  return buildBackup(data)
}

export function buildBackup(data: Record<string, unknown>, now = new Date()): WorkspaceBackup {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), data }
}

export function parseBackup(text: string): ParseResult {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, error: 'This is not a ResearchMate backup file.' }
  const b = value as Partial<WorkspaceBackup>
  if (b.app !== BACKUP_APP) return { ok: false, error: 'This backup came from a different app.' }
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION) return { ok: false, error: 'This backup uses a newer format. Update the app first.' }
  if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return { ok: false, error: 'The backup has no workspace data.' }
  return { ok: true, backup: b as WorkspaceBackup }
}

/** Replace all `rm:` keys with the backup. Returns how many keys were written. */
export function restoreWorkspace(backup: WorkspaceBackup, storage: Storage): number {
  for (let i = storage.length - 1; i >= 0; i--) {
    const key = storage.key(i)
    if (key?.startsWith(PREFIX)) storage.removeItem(key)
  }
  let written = 0
  for (const [name, value] of Object.entries(backup.data)) {
    // The theme is stored as a plain string so the inline head script can read it before React loads.
    storage.setItem(PREFIX + name, name === 'theme' ? String(value) : JSON.stringify(value))
    written++
  }
  return written
}
