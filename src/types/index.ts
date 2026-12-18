export interface Profile {
  level: number
  discipline: string
  interests: string
  experience: string
  name?: string
  goal?: string
}

export type Approach = 'Qualitative' | 'Quantitative' | 'Mixed Methods'
export type Difficulty = 'Introductory' | 'Moderate' | 'Advanced'

export interface Topic {
  id: string
  title: string
  level: string
  discipline: string
  approach: Approach
  design: string
  difficulty: Difficulty
  respondents: string
  questions: string[]
  keywords: string[]
  packId?: string
  rationale?: string
}

export type SourceProvider = 'OpenAlex' | 'Crossref' | 'Manual' | 'Curated'

export interface Source {
  id: string
  title: string
  authors: string[]
  year?: number
  venue?: string
  volume?: string
  issue?: string
  pages?: string
  doi?: string
  url?: string
  abstract?: string
  provider: SourceProvider
  type?: string
  oa?: boolean
  citedBy?: number
  oaUrl?: string
  tags?: string[]
  notes?: string
  addedAt?: string
}

export interface Project {
  id: string
  title: string
  topic: string
  notes: string
  createdAt: string
  status?: 'Planning' | 'Reviewing literature' | 'Writing' | 'Finalizing'
  packId?: string
}

export type RrlCategory = 'Thematic' | 'Theoretical' | 'Conceptual' | 'Foreign' | 'Local'

export interface RrlEntry {
  id: string
  source: Source
  category: RrlCategory | string
  theme: string
  purpose: string
  method: string
  findings: string
  limitations: string
  relevance: string
  packId?: string
  curated?: boolean
}

export interface RrsEntry {
  id: string
  source: Source
  location: string
  objectives: string
  methodology: string
  respondents: string
  instruments: string
  findings: string
  limitations: string
  recommendations: string
  connection: string
  packId?: string
  curated?: boolean
}

export type GapType =
  | 'Knowledge'
  | 'Methodological'
  | 'Population'
  | 'Geographic'
  | 'Technological'
  | 'Theoretical'
  | 'Contradictory findings'

export interface GapNote {
  known: string
  gap: string
  contribution: string
}

export interface SavedGap {
  id: string
  type: GapType | string
  title: string
  detail: string
  packId?: string
  createdAt: string
}

/* ---------- Curated research packs ---------- */

export type PackIconKey =
  | 'ai'
  | 'crop'
  | 'tele'
  | 'plastic'
  | 'wallet'
  | 'mental'
  | 'flood'
  | 'social'
  | 'rice'
  | 'cyber'

export interface RrlFields {
  category: RrlCategory
  theme: string
  purpose: string
  method: string
  findings: string
  limitations: string
  relevance: string
}

export interface RrsFields {
  location: string
  objectives: string
  methodology: string
  respondents: string
  instruments: string
  findings: string
  limitations: string
  recommendations: string
  connection: string
}

export interface CuratedSource {
  id: string
  packId?: string
  title: string
  authors: string[]
  year: number
  venue: string
  volume?: string
  issue?: string
  pages?: string
  doi: string
  type: string
  region: string
  abstract: string
  openAccess?: boolean
  citedBy?: number
  rrl: RrlFields
  rrs: RrsFields
}

export interface PackGap {
  type: GapType
  title: string
  detail: string
}

export interface PackQuestion {
  type: 'Descriptive' | 'Comparative' | 'Correlational' | 'Qualitative' | 'Experimental' | 'Mixed Methods'
  question: string
}

export interface TopicPack {
  id: string
  title: string
  shortTitle: string
  field: string
  icon: PackIconKey
  gradient: string
  sdgs: string[]
  regions: string[]
  summary: string
  whyItMatters: string
  keyConcepts: { term: string; definition: string }[]
  gaps: PackGap[]
  questions: PackQuestion[]
  methodology: string[]
  keywords: string[]
  feedIds: string[]
  problemIds: string[]
  sources: CuratedSource[]
}

export type ProblemRegion = 'Philippines' | 'Southeast Asia' | 'Global'

export interface RealWorldProblem {
  id: string
  title: string
  field: string
  packId: string
  region: ProblemRegion
  sdgs: string[]
  severity: 'Critical' | 'High' | 'Emerging'
  summary: string
  whoIsAffected: string
  evidence: string
  researchAngles: string[]
  sampleQuestions: string[]
  keywords: string[]
  feedIds: string[]
  icon: PackIconKey
  gradient: string
}

/* ---------- Feeds ---------- */

export type FeedChannel = 'ai-tech' | 'education' | 'health' | 'environment' | 'philippines'

export interface FeedDef {
  id: string
  title: string
  url: string
  source: string
  channel: FeedChannel
  description: string
  tags: string[]
  site: string
}

export interface FeedItem {
  id: string
  title: string
  link: string
  summary: string
  date: string
  author?: string
  feedId: string
  feedTitle: string
  source: string
  channel: FeedChannel
}

/* ---------- AI Assistant ---------- */

export type AiProvider = 'rules' | 'gemini' | 'anthropic' | 'openai' | 'proxy'

export interface AiConfig {
  provider: AiProvider
  /** Legacy single-key field (kept for backwards compatibility with rm:ai). */
  key: string
  model: string
  keys?: Partial<Record<'gemini' | 'anthropic' | 'openai' | 'proxy', string>>
  /** Which server-side provider /api/chat should prefer when provider is 'proxy'. */
  proxyProvider?: 'gemini' | 'anthropic' | 'openai'
  baseUrl?: string
  temperature?: number
  liveLiterature?: boolean
  liveNews?: boolean
}

export interface AssistantSource {
  id: string
  title: string
  authors: string[]
  year?: number
  venue?: string
  doi?: string
  url?: string
  abstract?: string
  provider: string
  packId?: string
}

export interface AssistantAction {
  label: string
  to?: string
  prompt?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  source?: string
  warning?: string
  sources?: AssistantSource[]
  articles?: { title: string; link: string; source: string; date: string }[]
  actions?: AssistantAction[]
  followUps?: string[]
  createdAt: string
}

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}
