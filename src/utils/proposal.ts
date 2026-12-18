export const PROPOSAL_SECTIONS = [
  'Chapter 1: Introduction',
  'Background of the Study',
  'Statement of the Problem',
  'Research Objectives',
  'Significance of the Study',
  'Scope and Limitations',
  'Definition of Terms',
  'Chapter 2: Review of Related Literature and Studies',
  'Theoretical Framework',
  'Conceptual Framework',
  'Chapter 3: Research Methodology',
]

export function proposalMarkdown(doc: Record<string, string>) {
  return PROPOSAL_SECTIONS.map((s) => `## ${s}\n\n${doc[s] ?? ''}`).join('\n\n')
}

export function proposalText(doc: Record<string, string>) {
  return proposalMarkdown(doc).replace(/## /g, '')
}

export function proposalWordCount(doc: Record<string, string>, text: string) {
  return (text.trim().match(/\S+/g) ?? []).length
}
