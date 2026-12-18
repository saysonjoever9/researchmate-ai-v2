import type { CuratedSource, TopicPack } from '../../types'
import { aiEducationPack } from './aiEducation'
import { cropDiseasePack } from './cropDisease'
import { telemedicinePack } from './telemedicine'
import { plasticPollutionPack } from './plasticPollution'
import { ewalletMsmePack } from './ewalletMsme'
import { mentalHealthPack } from './mentalHealth'
import { floodResiliencePack } from './floodResilience'
import { socialMediaPack } from './socialMedia'
import { riceFarmingPack } from './riceFarming'
import { cybersecurityPack } from './cybersecurity'

/** All curated research packs, in display order. */
export const PACKS: TopicPack[] = [
  aiEducationPack,
  cropDiseasePack,
  telemedicinePack,
  plasticPollutionPack,
  ewalletMsmePack,
  mentalHealthPack,
  floodResiliencePack,
  socialMediaPack,
  riceFarmingPack,
  cybersecurityPack,
]

export function getPack(id: string): TopicPack | undefined {
  return PACKS.find((p) => p.id === id)
}

export function packSourceCount(pack: TopicPack): number {
  return pack.sources.length
}

export function packSources(pack: TopicPack): CuratedSource[] {
  return pack.sources
}

export function findCuratedSource(id: string): { pack: TopicPack; source: CuratedSource } | undefined {
  for (const pack of PACKS) {
    const source = pack.sources.find((s) => s.id === id)
    if (source) return { pack, source }
  }
  return undefined
}

export const TOTAL_CURATED_SOURCES = PACKS.reduce((sum, p) => sum + p.sources.length, 0)

export type { CuratedSource, TopicPack }
