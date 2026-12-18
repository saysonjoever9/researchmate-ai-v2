import { describe, it, expect } from 'vitest'
import { apa } from './apa'
describe('apa', () => {
  it('formats authors, year, venue and DOI', () => {
    expect(apa({ id: '1', title: 'Deep learning', authors: ['Yann LeCun', 'Yoshua Bengio', 'Geoffrey Hinton'], year: 2015, venue: 'Nature', doi: '10.1038/nature14539', provider: 'Crossref' }))
      .toBe('LeCun, Y., Bengio, Y., & Hinton, G. (2015). Deep learning. Nature. https://doi.org/10.1038/nature14539')
  })
  it('uses n.d. and never invents missing fields', () => {
    expect(apa({ id: '2', title: 'Untitled study', authors: [], provider: 'Manual' })).toBe('(n.d.). Untitled study.')
  })
})
