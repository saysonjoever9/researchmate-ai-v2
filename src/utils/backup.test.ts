import { describe, expect, it } from 'vitest'
import { buildBackup, parseBackup, restoreWorkspace } from './backup'

class MemoryStorage implements Storage {
  private map = new Map<string, string>()
  get length() { return this.map.size }
  clear() { this.map.clear() }
  getItem(key: string) { return this.map.get(key) ?? null }
  key(index: number) { return [...this.map.keys()][index] ?? null }
  removeItem(key: string) { this.map.delete(key) }
  setItem(key: string, value: string) { this.map.set(key, value) }
}

describe('workspace backup', () => {
  it('builds a versioned backup and parses it back', () => {
    const backup = buildBackup({ refs: [{ id: 'r1' }] }, new Date('2026-12-18T00:00:00.000Z'))
    const parsed = parseBackup(JSON.stringify(backup))
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.backup.version).toBe(1)
      expect(parsed.backup.exportedAt).toBe('2026-12-18T00:00:00.000Z')
      expect(parsed.backup.data.refs).toEqual([{ id: 'r1' }])
    }
  })

  it('rejects files from other apps and broken JSON', () => {
    expect(parseBackup('{')).toEqual({ ok: false, error: 'This file is not valid JSON.' })
    expect(parseBackup(JSON.stringify({ app: 'other', version: 1, data: {} })).ok).toBe(false)
    expect(parseBackup(JSON.stringify({ app: 'researchmate-ai', version: 99, data: {} })).ok).toBe(false)
  })

  it('replaces existing rm: keys on restore, leaves other keys alone and keeps the theme raw', () => {
    const storage = new MemoryStorage()
    storage.setItem('rm:refs', '[]')
    storage.setItem('rm:old', '"stale"')
    storage.setItem('other', 'keep')
    const written = restoreWorkspace(buildBackup({ refs: [{ id: 'r2' }], projects: [], theme: 'dark' }), storage)
    expect(written).toBe(3)
    expect(storage.getItem('rm:refs')).toBe('[{"id":"r2"}]')
    expect(storage.getItem('rm:theme')).toBe('dark')
    expect(storage.getItem('rm:old')).toBeNull()
    expect(storage.getItem('other')).toBe('keep')
  })
})
