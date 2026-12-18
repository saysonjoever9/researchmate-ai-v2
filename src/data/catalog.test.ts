import { describe, it, expect } from 'vitest'
import { TOTAL, getTopic, search } from './catalog'
describe('topic catalog', () => {
  it('gives every index a unique id and title', () => {
    const ids = new Set<string>(), titles = new Set<string>()
    for (let i = 0; i < TOTAL; i++) { const t = getTopic(i); ids.add(t.id); titles.add(t.title + t.level) }
    expect(ids.size).toBe(TOTAL); expect(titles.size).toBe(TOTAL)
  })
  it('filters by level and paginates', () => {
    const r = search({ q: '', level: 'Elementary', discipline: 'Education', approach: '' }, 0)
    expect(r.items.length).toBeLessThanOrEqual(12); expect(r.items.every(t => t.level === 'Elementary')).toBe(true)
  })
})
