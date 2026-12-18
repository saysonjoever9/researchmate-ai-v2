import { LEVELS } from '../../data/catalog'
import type { Profile } from '../../types'
export type Provider = 'rules' | 'gemini' | 'anthropic'
export interface AiConfig { provider: Provider; key: string; model: string }
export const DEFAULT_AI: AiConfig = { provider: 'rules', key: '', model: '' }
export const DEFAULT_MODEL: Record<Provider, string> = { rules: '', gemini: 'gemini-2.5-flash', anthropic: 'claude-sonnet-4-6' }
export const LABEL: Record<Provider, string> = { rules: 'Rule-based guide', gemini: 'Google Gemini', anthropic: 'Anthropic Claude' }
export type Turn = { role: 'user' | 'assistant'; text: string }
export const systemPrompt = (p: Profile) => `You are ResearchMate, a research mentor for a ${LEVELS[p.level]} student in ${p.discipline}${p.interests ? ' interested in ' + p.interests : ''} (${p.experience}).
Match vocabulary and depth to that level. When the request is vague, ask one or two focused follow-up questions before giving a full answer.
Help with topics, titles, problems, objectives, research questions, variables, methodology, frameworks, gaps, RRL/RRS and academic writing.
Never invent authors, titles, DOIs, journals, years or statistics. Do not give citations from memory; tell the student to find and verify sources in the app's Literature Explorer.
Call any research gap a potential gap that needs verification. If the student writes in Cebuano, Filipino or another language, reply in that language.`
export async function askLLM(c: AiConfig, turns: Turn[], system: string): Promise<string> {
  const model = c.model.trim() || DEFAULT_MODEL[c.provider]
  if (c.provider === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model, max_tokens: 1200, system, messages: turns.map(t => ({ role: t.role, content: t.text })) }) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error?.message ?? 'Request failed (' + r.status + ')')
    return j.content.filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('\n')
  }
  if (c.provider === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': c.key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: turns.map(t => ({ role: t.role === 'user' ? 'user' : 'model', parts: [{ text: t.text }] })) }) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error?.message ?? 'Request failed (' + r.status + ')')
    const text = j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('')
    if (!text) throw new Error('The model returned no text.'); return text
  }
  throw new Error('No AI provider selected.')
}
