import { LEVELS } from '../../data/catalog'
import type { AiConfig, AiProvider, Profile } from '../../types'
import { fetchWithTimeout } from '../../utils/net'

export type Turn = { role: 'user' | 'assistant'; text: string }

export const PROVIDERS: AiProvider[] = ['rules', 'gemini', 'anthropic', 'openai', 'proxy']

export const PROVIDER_LABEL: Record<AiProvider, string> = {
  rules: 'Built-in Smart Guide',
  gemini: 'Google Gemini',
  anthropic: 'Anthropic Claude',
  openai: 'OpenAI-compatible',
  proxy: 'Server AI (/api/chat)',
}

export const PROVIDER_HELP: Record<AiProvider, string> = {
  rules: 'Works offline with no API key. Uses curated packs, live OpenAlex search and a detailed research guide engine.',
  gemini: 'Google Gemini API. Has a free tier — create a key at aistudio.google.com. The key stays in this browser.',
  anthropic: 'Anthropic Claude API (paid). Create a key at console.anthropic.com. The key stays in this browser.',
  openai: 'Any OpenAI-compatible Chat Completions endpoint (OpenAI, OpenRouter, Groq, local server). Set the base URL if needed.',
  proxy: 'Calls this app\'s own /api/chat endpoint, which reads GEMINI_API_KEY, ANTHROPIC_API_KEY or OPENAI_API_KEY from server environment variables. No key is stored in the browser.',
}

export const DEFAULT_MODEL: Record<AiProvider, string> = {
  rules: '',
  gemini: 'gemini-2.5-flash',
  anthropic: 'claude-sonnet-4-6',
  openai: 'gpt-4o-mini',
  proxy: '',
}

export const DEFAULT_BASE_URL = 'https://api.openai.com/v1'

export const DEFAULT_AI: AiConfig = {
  provider: 'rules',
  key: '',
  model: '',
  keys: {},
  baseUrl: DEFAULT_BASE_URL,
  temperature: 0.4,
  liveLiterature: true,
  liveNews: true,
}

/** Accept old `{provider,key,model}` configs and fill in every newer field safely. */
export function normalizeAiConfig(raw: unknown): AiConfig {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<AiConfig>
  const provider: AiProvider = PROVIDERS.includes(r.provider as AiProvider) ? (r.provider as AiProvider) : 'rules'
  const keys: AiConfig['keys'] = { ...(r.keys ?? {}) }
  // Legacy rm:ai stored a single key next to the provider name.
  if (r.key && (provider === 'gemini' || provider === 'anthropic') && !keys[provider]) keys[provider] = r.key
  if (r.key && provider === 'openai' && !keys.openai) keys.openai = r.key
  const temperature = typeof r.temperature === 'number' && Number.isFinite(r.temperature) ? Math.min(1, Math.max(0, r.temperature)) : DEFAULT_AI.temperature
  return {
    provider,
    key: r.key ?? '',
    model: r.model ?? '',
    keys,
    proxyProvider: r.proxyProvider,
    baseUrl: r.baseUrl || DEFAULT_BASE_URL,
    temperature,
    liveLiterature: r.liveLiterature !== false,
    liveNews: r.liveNews !== false,
  }
}

/** API key for the active direct provider (if any). */
export function activeKey(c: AiConfig): string {
  const p = c.provider
  if (p === 'rules' || p === 'proxy') return ''
  return ((c.keys?.[p] ?? '').trim() || (c.key ?? '').trim())
}

export function isLlmReady(c: AiConfig): boolean {
  if (c.provider === 'rules') return false
  if (c.provider === 'proxy') return true
  return Boolean(activeKey(c))
}

export function modelFor(c: AiConfig): string {
  return c.model.trim() || DEFAULT_MODEL[c.provider]
}

export function providerBadge(c: AiConfig): string {
  if (c.provider === 'rules') return 'Smart Guide · offline'
  if (c.provider === 'proxy') return 'Server AI · /api/chat'
  const model = modelFor(c)
  return model ? `${PROVIDER_LABEL[c.provider]} · ${model}` : PROVIDER_LABEL[c.provider]
}

export interface SystemPromptExtras {
  /** Curated pack knowledge + verified sources + live results, already formatted as text. */
  context?: string
  /** User memory/preferences from their profile. */
  languageHint?: string
}

/** System prompt for real LLM providers. */
export function systemPrompt(p: Profile, extras: SystemPromptExtras = {}): string {
  const level = LEVELS[p.level] ?? 'Undergraduate'
  const lines = [
    `You are ResearchMate AI, a patient and rigorous academic research mentor helping a ${level} student in ${p.discipline}${p.interests ? ` who is interested in ${p.interests}` : ''} (experience: ${p.experience}${p.goal ? `; goal: ${p.goal}` : ''}).`,
    'HOW TO ANSWER:',
    '- Match vocabulary, examples and depth to the student\'s level. For basic levels (elementary to senior high school) use simple words and short examples; for college and graduate levels use precise methodological terms.',
    '- Be detailed and useful: give a direct answer first, then organised sections with bullet points, concrete templates or examples, and finish with one practical next step or a focused question.',
    '- When the request is vague, give a useful general answer with a simple template, then ask one or two focused follow-up questions.',
    '- Reply in the same language the student used (English, Filipino/Tagalog, Cebuano/Bisaya, or any other language).',
    '- Help with: topics and titles, research problems, objectives, research questions, variables and hypotheses, designs and methodology, sampling and sample size, instruments, data analysis, RRL/RRS synthesis, research gaps, theoretical and conceptual frameworks, APA 7 citations, proposal and chapter writing, thesis defence, research ethics, and using AI responsibly.',
    'ACCURACY AND SOURCES (critical):',
    '- Never invent authors, titles, journals, DOIs, years, statistics or quotations.',
    '- Only cite a study if it appears in the CURATED SOURCES or LIVE LITERATURE sections below. Cite it as Author (Year); never add a reference that is not listed there.',
    '- If the sections below contain no relevant source, say plainly that you cannot verify a citation from memory and recommend searching the in-app Literature Explorer (OpenAlex/Crossref) or Google Scholar.',
    '- For sources listed as "Not stated in the abstract", do not guess the missing detail.',
    '- Call every research gap a "potential gap" that must be verified in the literature; never claim a topic is completely unstudied.',
    '- Remind the student to verify AI output and read the original papers when giving citations or statistics.',
    '- Respect research ethics: no fabricated data, no plagiarism, disclose AI assistance according to school policy.',
  ]
  if (extras.languageHint) lines.push(`LANGUAGE NOTE: ${extras.languageHint}`)
  if (extras.context) lines.push('\n===== KNOWLEDGE CONTEXT (use only this for facts and citations) =====\n' + extras.context + '\n===== END KNOWLEDGE CONTEXT =====')
  return lines.join('\n')
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const j = await res.json()
    return j?.error?.message || j?.message || j?.error || `${fallback} (${res.status})`
  } catch {
    return `${fallback} (${res.status})`
  }
}

function clampTurns(turns: Turn[], max = 12): Turn[] {
  return turns.filter((t) => t.text.trim()).slice(-max)
}

/**
 * Send a chat request to the configured provider.
 * Supports Google Gemini, Anthropic Claude, any OpenAI-compatible endpoint and the /api/chat server proxy.
 */
export async function askLLM(c: AiConfig, turns: Turn[], system: string): Promise<string> {
  const config = normalizeAiConfig(c)
  const provider = config.provider
  if (provider === 'rules') throw new Error('No AI provider selected.')
  const model = modelFor(config)
  const temperature = config.temperature ?? 0.4
  const messages = clampTurns(turns)

  if (provider === 'gemini') {
    const key = activeKey(config)
    if (!key) throw new Error('Add your Google Gemini API key in Settings.')
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((t) => ({ role: t.role === 'user' ? 'user' : 'model', parts: [{ text: t.text }] })),
          generationConfig: { temperature, maxOutputTokens: 2048 },
        }),
      },
      45000,
    )
    if (!res.ok) throw new Error(await readError(res, 'Gemini request failed'))
    const j = await res.json()
    const text = j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('').trim()
    if (!text) throw new Error(j.promptFeedback?.blockReason ? `Gemini blocked the response (${j.promptFeedback.blockReason}).` : 'Gemini returned no text.')
    return text
  }

  if (provider === 'anthropic') {
    const key = activeKey(config)
    if (!key) throw new Error('Add your Anthropic API key in Settings.')
    const res = await fetchWithTimeout(
      'https://api.anthropic.com/v1/messages',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model, max_tokens: 2048, temperature, system, messages: messages.map((t) => ({ role: t.role, content: t.text })) }),
      },
      45000,
    )
    if (!res.ok) throw new Error(await readError(res, 'Claude request failed'))
    const j = await res.json()
    const text = (j.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('\n').trim()
    if (!text) throw new Error('Claude returned no text.')
    return text
  }

  if (provider === 'openai') {
    const key = activeKey(config)
    if (!key) throw new Error('Add your API key for the OpenAI-compatible provider in Settings.')
    const base = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '')
    const res = await fetchWithTimeout(
      `${base}/chat/completions`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          temperature,
          messages: [{ role: 'system', content: system }, ...messages.map((t) => ({ role: t.role, content: t.text }))],
        }),
      },
      45000,
    )
    if (!res.ok) throw new Error(await readError(res, 'OpenAI-compatible request failed'))
    const j = await res.json()
    const text = j.choices?.[0]?.message?.content?.trim()
    if (!text) throw new Error('The model returned no text.')
    return text
  }

  if (provider === 'proxy') {
    const res = await fetchWithTimeout(
      '/api/chat',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          provider: config.proxyProvider,
          model: config.model.trim() || undefined,
          system,
          messages: messages.map((t) => ({ role: t.role, content: t.text })),
          temperature,
        }),
      },
      50000,
    )
    if (!res.ok) throw new Error(await readError(res, 'Server AI request failed'))
    const j = await res.json()
    const text = typeof j.text === 'string' ? j.text.trim() : ''
    if (!text) throw new Error('The server AI returned no text.')
    return text
  }

  throw new Error('Unsupported AI provider.')
}

/** Quick connectivity test used by Settings. */
export async function testLLM(c: AiConfig): Promise<string> {
  const config = normalizeAiConfig(c)
  const reply = await askLLM(config, [{ role: 'user', text: 'Reply with the single word OK.' }], 'You are a connectivity test. Reply only with OK.')
  return reply.slice(0, 80) || 'OK'
}
