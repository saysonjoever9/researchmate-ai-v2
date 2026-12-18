import type { AssistantAction, AssistantSource, CuratedSource, FeedItem, Profile, RealWorldProblem, Source, TopicPack } from '../../types'
import { LEVELS } from '../../data/catalog'
import { truncate } from '../../utils/net'
import { apa, realAuthors, surname } from '../../utils/apa'
import {
  APA_EXAMPLES,
  FIL_LEADS,
  GAP_TYPES,
  METHOD_GUIDE,
  QUICK_PROMPTS,
  STAT_GUIDE,
  THEORY_BY_PACK,
  VARIABLE_EXAMPLES,
} from './guideContent'
import { curatedToAssistantSource, type CuratedHit } from './knowledge'

/* ------------------------------------------------------------------ */
/*  Intents                                                            */
/* ------------------------------------------------------------------ */

export type GuideIntent =
  | 'greeting'
  | 'thanks'
  | 'capabilities'
  | 'topic'
  | 'problems'
  | 'problem'
  | 'objectives'
  | 'questions'
  | 'variables'
  | 'methodology'
  | 'sampling'
  | 'instrument'
  | 'analysis'
  | 'rrl'
  | 'rrs'
  | 'gap'
  | 'framework'
  | 'citation'
  | 'literature'
  | 'news'
  | 'writing'
  | 'defense'
  | 'ethics'
  | 'aitools'
  | 'pack'
  | 'concept'
  | 'process'
  | 'general'

const RULES: [GuideIntent, RegExp][] = [
  ['capabilities', /\b(what can you do|how can you help|what do you do|how (do|can) i use (you|this assistant)|what are your (features|capabilities)|ano(ng)? (ang )?(mga )?kaya mo|anong (mga )?tulong|paano ka gamitin)\b/i],
  ['problems', /\b(real[- ]world problems?|social (issues?|problems?)|current (issues?|problems?|events?)|community (issues?|problems?)|problems? (facing|in) (our|the|my|their)|what (problems?|issues?) (can|should|could) i (research|study)|problems? (to|for) (research|study)|researchable problems?|isyung panlipunan|mga problema sa)\b/i],
  ['problem', /\b(statement of the problem|statement of problem|\bsop\b|research problem|background of the (study|problem|research)|how (do|to) (i )?(write|formulate|make).{0,30}(problem|sop)|what is (a|the) research problem)\b/i],
  ['objectives', /\b(objectives?|layunin|general objective|specific objectives?)\b/i],
  ['questions', /\b(research questions?|\brqs?\b|how (do|to) (i )?(write|formulate|make).{0,30}questions?|sample (survey )?questions?|questions? (for|about) (my|the) (study|research)|ano ang (mga )?tanong)\b/i],
  ['variables', /\b(variables?|hypothes[ie]s?|independent variable|dependent variable|mediator|moderator|operational definition|operationali[sz]e|predictor variable|baryabol)\b/i],
  ['sampling', /\b(sample size|sampling|sample|respondents?|participants?|population|slovin|margin of error|how many (respondents|participants|samples)|who (should|will) (i|be) (study|studied|interview)|purposive|stratified|random sampling|convenience sampling|snowball|kalahok|tagasagot|bilang ng respondente)\b/i],
  ['instrument', /\b(questionnaires?|instruments?|validity|reliability|validat(e|ion|ing)|cronbach|likert|interview guide|pilot (test|study)|survey form|rubric|test items|fgd guide|focus group guide)\b/i],
  ['analysis', /\b(statistical|statistics|data analysis|analy[sz](e|ing|is)|pearson|spearman|anova|t-test|t test|chi-square|chi square|regression|thematic analysis|content analysis|weighted mean|standard deviation|treatment of data|pagsusuri ng datos|p-value|significance level|coding|transcri(be|pt|ption))\b/i],
  ['rrl', /\b(rrl|review of related literature|related literature|literature review|review of literature|thematic (matrix|synthesis)|synthesis matrix|synthesi[sz](e|ing)|how (do|to) (i )?(write|make).{0,20}(rrl|literature review))\b/i],
  ['rrs', /\b(rrs|review of related studies|related studies|empirical studies|related study|study matrix|comparison matrix)\b/i],
  ['gap', /\b(research gaps?|knowledge gaps?|gaps? (in|on|about|within|between)|gap in (the )?literature|novelty|originality|undeveloped|understudied|what is missing|what has not been studied|agwat)\b/i],
  ['framework', /\b(frameworks?|theoretical|conceptual|theor(y|ies)|paradigm|ipo model|teorya|balangkas)\b/i],
  ['citation', /\b(apa( 7| style)?|citations?|in-text|cite|how (do|to) (i )?cite|reference list|bibliography|paano mag-cite|pagsipi)\b/i],
  ['literature', /\b(find|search|give|show|list|suggest|recommend|look(ing)? for|get|need|any|more|related|what does the (literature|research|evidence) say)\b[^.!?]{0,40}\b(stud(y|ies)|sources?|references?|papers?|articles?|journals?|literature|books?|evidence)\b|\b(literature|sources?|studies|papers?|research|evidence) (about|on|regarding|related to)\b|\brelated (literature|studies|sources)\b|\bwhat does the (literature|research|evidence) say\b/i],
  ['news', /\b(news|headlines?|current events|latest (news|updates?|happenings?)|what'?s happening|balita|recent (news|happenings|developments)|trending)\b/i],
  ['defense', /\b(defen[cs]e|oral defense|panel(ists?)?|thesis defense|dissertation defense|defend my|mock defense)\b/i],
  ['ethics', /\b(ethic(s|al)?|informed consent|parental consent|assent|confidential(ity)?|anonym(ity|ous)|data privacy|RA 10173|permission (from|to)|ethics committee|\birb\b|research integrity)\b/i],
  ['aitools', /\b(ai detectors?|turnitin|grammarly|quillbot|ai-generated|ai generated|can i use (ai|chatgpt|gemini|claude)|is it (ok|allowed|ethical) to use (ai|chatgpt)|use (ai|chatgpt|gemini|claude) (in|for) (my |our )?(research|thesis|paper|writing|study)|(chatgpt|gemini|claude) (for|in) (my |our )?(research|thesis|paper|writing)|ai tools? (for|in) (research|writing|thesis)|responsible (use of )?ai)\b/i],
  ['writing', /\b(how (do|to|can) (i|we|you) (write|start|improve|revise|edit)|background of the study|significance of the (study|research)|scope and limitation|delimitation|definition of terms|abstract|executive summary|chapter [1-5]|chapter (one|two|three|four|five)|grammar|paraphrase|summari[sz]e|transition words|sentence structure|recommendation chapter|findings chapter|discussion chapter|introduction of (the|my) (study|paper|research)|how to write|paano (magsulat|sumulat)|paano gawin ang)\b/i],
  ['process', /\b(how (do|to) (i )?(start|begin|conduct|do) (a |my |the )?research|research process|steps in (doing )?research|parts of (a )?research|chapters of (a )?thesis|what is research|research cycle|paano (magsimula|gumawa) ng (pananaliksik|research)|saan (ako )?magsisimula)\b/i],
  ['concept', /\b(what is|what are|what does|define|definition of|meaning of|explain|who (is|are|was|were)|difference between|compare|why (is|are|do|does)|how does|ano (ang|ang mga)|ibig sabihin)\b/i],
]

export function detectIntent(text: string): GuideIntent {
  const t = text.trim()
  if (!t) return 'general'
  const words = t.split(/\s+/).length
  if (words <= 5 && /^(hi+|hello+|hey+|hiya|yo|good (morning|afternoon|evening)|kumusta|kamusta|musta|magandang (araw|umaga|hapon|gabi))[\s!,.?]*$/i.test(t)) return 'greeting'
  if (words <= 7 && /^(thanks?|thank you|thank u|salamat|maraming salamat|daghang salamat|ty|thx)\b/i.test(t) && !/\?/.test(t)) return 'thanks'
  for (const [intent, re] of RULES) {
    if (re.test(t)) return intent
  }
  return 'general'
}

const LITERATURE_INTENTS = new Set<GuideIntent>(['literature', 'topic', 'gap', 'pack', 'concept', 'rrl', 'rrs'])
const NEWS_INTENTS = new Set<GuideIntent>(['news', 'pack', 'problems'])

export function needsLiveLiterature(intent: GuideIntent, text: string): boolean {
  if (LITERATURE_INTENTS.has(intent)) return true
  return /\b(find|search|stud(y|ies)|sources?|papers?|literature|evidence)\b/i.test(text)
}

export function needsLiveNews(intent: GuideIntent, text: string): boolean {
  return NEWS_INTENTS.has(intent) || /\b(news|latest|recent|current)\b/i.test(text)
}

/** Strip instruction words to get a clean OpenAlex query. */
export function extractSearchQuery(text: string): string {
  let q = text.trim().replace(/[?!.]+$/g, '')
  q = q.replace(/^(please\s+)?(can you\s+|could you\s+|kindly\s+)?/i, '')
  q = q.replace(/^what does (the )?(literature|research|evidence) say (about|on|regarding)\s+/i, '')
  q = q.replace(/^(find|search( for)?|look(ing)? for|give me|show me|list|suggest|recommend|get|need|any|more|related)\s+/i, '')
  q = q.replace(/^(recent|latest|new|related|some|a few|five|5|ten|10)?\s*(studies|sources|references|papers|articles|journals|literature|books|evidence)\s*(that (are )?(related|relevant) to|about|on|regarding|for|of)?\s*/i, '')
  q = q.replace(/^(literature|research|studies|sources|papers|evidence)\s+(about|on|regarding|related to)\s+/i, '')
  q = q.replace(/^(about|on|regarding|tungkol sa|hinggil sa)\s+/i, '')
  q = q.replace(/\b(that|which) (are )?(related|relevant) to\b/gi, ' ')
  q = q.replace(/\s+/g, ' ').trim()
  if (q.length > 140) q = q.slice(0, 140).replace(/\s+\S*$/, '')
  return q
}

function isFilipino(text: string): boolean {
  const t = text.toLowerCase()
  const fil = t.match(/\b(paano|ano|sino|saan|kailan|bakit|pwede|pwedeng|gusto|kailangan|tulungan|gawin|magsulat|pamagat|paksa|tanong|halimbawa|mga|ang|ng|ako|akin|po|dapat|salamat|kumusta|kamusta|tungkol|hinggil|ba|lang|ninyo|natin)\b/g) ?? []
  const bis = t.match(/\b(unsa|giunsa|ngano|kinsa|asa|palihug|tabang|mahitungod|akong|among|kaayo|dili|wala|naa|kung|ug|sa mga)\b/g) ?? []
  return fil.length + bis.length >= 2 || bis.length >= 1
}

/* ------------------------------------------------------------------ */
/*  Small formatting helpers                                           */
/* ------------------------------------------------------------------ */

function citeOf(cs: Pick<CuratedSource, 'authors' | 'year'>): string {
  const names = realAuthors(cs.authors).map(surname)
  const who = names.length === 0 ? 'Unknown' : names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} & ${names[1]}` : `${names[0]} et al.`
  return `(${who}, ${cs.year})`
}

function shortAuthors(authors: string[]): string {
  const names = realAuthors(authors)
  if (!names.length) return 'Authors unavailable'
  return names.slice(0, 3).map(surname).join(', ') + (names.length > 3 ? ', et al.' : '')
}

function findingBullet(hit: CuratedHit): string {
  return `**${citeOf(hit.source)}** — ${truncate(hit.source.rrl.findings.replace(/\s+/g, ' '), 260)} *(${hit.source.venue}, ${hit.source.year}; doi:${hit.source.doi})*`
}

function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

function levelLabel(level: number): string {
  return LEVELS[level] ?? 'Undergraduate'
}

function defaultRespondents(level: number): string {
  if (level <= 1) return 'Grade 6 pupils'
  if (level === 2) return 'Grade 11 students'
  if (level === 3) return 'TVET trainees'
  if (level === 4) return 'college students'
  if (level === 5) return 'graduate students'
  return 'target participants'
}

function parseTopicRequest(text: string): { k: string; who: string; where: string } {
  let rest = ''
  const m = text.match(/\b(?:about|on|regarding|tungkol sa|hinggil sa)\s+(.+)$/i)
  if (m) rest = m[1].replace(/[?.!]+$/g, '').trim()
  let who = ''
  let where = ''
  let k = rest
  const among = k.match(/^(.*?)\s+(?:among|for)\s+([^,]+?)(?:\s+in\s+(.+))?$/i)
  if (among && among[1].trim().length >= 3) {
    k = among[1].trim()
    who = among[2].trim()
    where = (among[3] ?? '').trim()
  } else {
    const inLoc = k.match(/^(.*?)\s+in\s+([A-Z][\w .'-]+)$/)
    if (inLoc) {
      k = inLoc[1].trim()
      where = inLoc[2].trim()
    }
  }
  if (!who) {
    const forWho = text.match(/\bfor\s+((?:grade|g\d|senior|junior|college|undergrad|student|teacher|pupil|resident|farmer|msme|sari|nurse|patient|respondent|participant|women|youth|adolescen|children|adult|older|rural|urban|public|private|filipino|philippine)[^?.!]*)/i)
    if (forWho) who = forWho[1].trim()
  }
  return { k: k.replace(/\s+/g, ' ').trim(), who: who.replace(/\s+/g, ' ').trim(), where: where.replace(/\s+/g, ' ').trim() }
}

function extractConcept(text: string): string {
  const m = text.match(/\b(?:what (?:is|are)|define|definition of|meaning of|explain(?: to me)?|ano ang|ibig sabihin ng)\s+(?:a |an |the )?(.+?)[?.!]*$/i)
  return (m?.[1] ?? '').replace(/\s+/g, ' ').trim()
}

function trySlovin(text: string): { N: number; e: number; n: number; assumed: boolean } | null {
  const nMatch = text.match(/\bN\s*=\s*([\d,]+)/i) ?? text.match(/\b(?:population|respondents|students?|households?|farmers?|employees?|residents?)\b[^.\d]{0,25}([\d,]{2,})/i) ?? text.match(/\b([\d,]{3,})\s+(?:respondents|students|households|farmers|people|residents|population|participants)\b/i)
  if (!nMatch) return null
  const N = Number(nMatch[1].replace(/,/g, ''))
  if (!Number.isFinite(N) || N < 2) return null
  let e = 0.05
  let assumed = true
  const pct = text.match(/(\d+(?:\.\d+)?)\s*%/g)
  if (pct) {
    for (const p of pct) {
      const val = Number(p.replace('%', '')) / 100
      if (val > 0 && val <= 0.3) { e = val; assumed = false; break }
    }
  }
  const eDec = text.match(/\be\s*=\s*(0?\.\d+)/i)
  if (eDec) { const val = Number(eDec[1]); if (val > 0 && val <= 0.3) { e = val; assumed = false } }
  const n = Math.min(N, Math.ceil(N / (1 + N * e * e)))
  return { N, e, n, assumed }
}

/* ------------------------------------------------------------------ */
/*  Reply shape                                                        */
/* ------------------------------------------------------------------ */

export interface GuideContext {
  text: string
  profile: Profile
  packs: TopicPack[]
  curatedHits: CuratedHit[]
  problems: RealWorldProblem[]
  liveSources: Source[]
  liveArticles: FeedItem[]
  liveLitState: 'ok' | 'empty' | 'error' | 'skipped'
  liveNewsState: 'ok' | 'empty' | 'error' | 'skipped'
}

export interface GuideReply {
  text: string
  sources: AssistantSource[]
  articles: { title: string; link: string; source: string; date: string }[]
  actions: AssistantAction[]
  followUps: string[]
}

interface Draft {
  body: string[]
  actions?: AssistantAction[]
  followUps?: string[]
  /** Hide the source cards (greetings, writing tips, etc.). */
  hideSources?: boolean
}

/* ------------------------------------------------------------------ */
/*  Individual handlers                                                */
/* ------------------------------------------------------------------ */

function handleGreeting(ctx: GuideContext): Draft {
  const name = ctx.profile.name ? `, ${ctx.profile.name}` : ''
  const level = levelLabel(ctx.profile.level)
  return {
    body: [
      `Hello${name}! I'm **ResearchMate AI**, your research assistant. I can see you're at the **${level}** level in **${ctx.profile.discipline}**.`,
      '',
      'Tell me what you are working on — even a rough idea is enough. For example:',
      '- *"Suggest a research title about social media use among Grade 11 students"*',
      '- *"What are the research gaps in climate-smart rice farming?"*',
      '- *"How do I compute sample size using Slovin\'s formula for 350 students?"*',
      '- *"Find recent studies about AI literacy in education"*',
      '',
      'You can also tap one of the suggestions below.',
    ],
    followUps: QUICK_PROMPTS.slice(0, 4),
    hideSources: true,
  }
}

function handleThanks(): Draft {
  return {
    body: [
      'You\'re welcome! Keep going — research gets easier once each step is written down.',
      '',
      'What would you like to work on next? I can help you check a title, draft your Statement of the Problem, find related studies, or choose a methodology.',
    ],
    followUps: ['Give me a title about my topic', 'What are the research gaps in my topic?', 'How do I choose respondents?'],
    hideSources: true,
  }
}

function handleCapabilities(ctx: GuideContext): Draft {
  return {
    body: [
      '## What I can help you with',
      'I am built for the whole research journey, from first idea to final defense:',
      '',
      '- **Topics and titles** — generate level-appropriate titles and check if they are researchable.',
      '- **Real-world problems** — connect your topic to 12 pressing issues in the Philippines, Southeast Asia and the world, with evidence and research angles.',
      '- **Curated research packs** — 10 topics with verified DOI sources, ready-made RRL/RRS notes, potential gaps, research questions and suggested methods.',
      '- **Literature and news** — search live OpenAlex records and read the latest headlines from 33 curated RSS feeds.',
      '- **Problem, objectives and questions** — draft Statements of the Problem, objectives and descriptive, comparative, correlational, qualitative, experimental or mixed-methods questions.',
      '- **Methodology** — variables, hypotheses, designs, sampling and sample size (including Slovin\'s formula), instruments, validity and reliability, and statistical treatment.',
      '- **RRL, RRS and research gaps** — thematic synthesis, comparison matrices and evidence-based potential gaps.',
      '- **Frameworks and theories** — theoretical and conceptual frameworks (IPO, IV–DV, mediation).',
      '- **APA 7 citations** — formats, in-text rules and reference lists from your saved sources.',
      '- **Writing and defense** — chapter-by-chapter guidance, academic tone checks, ethics and common panel questions.',
      '',
      '### Good to know',
      `- Right now I work **offline** with built-in knowledge, ${ctx.curatedHits.length ? 'curated sources' : 'curated packs'}, live OpenAlex search and live RSS news.`,
      '- For open-ended answers in Filipino/Bisaya or any general topic, connect a **free Google Gemini key** (or Claude / OpenAI-compatible / server AI) in **Settings → AI provider**.',
      '- I never invent citations. I only cite the verified sources shown under my answer.',
    ],
    actions: [{ label: 'Browse research packs', to: '/packs' }, { label: 'Explore real-world problems', to: '/problems' }, { label: 'AI settings', to: '/settings' }],
    followUps: QUICK_PROMPTS.slice(0, 4),
    hideSources: true,
  }
}

function handleTopic(ctx: GuideContext): Draft {
  const lv = ctx.profile.level
  const pack = ctx.packs[0]
  const parsed = parseTopicRequest(ctx.text)
  const k = parsed.k || pack?.shortTitle || ''
  if (!k) {
    return {
      body: [
        '## Let\'s find your research title',
        'Tell me the **topic** and **who** you want to study, and I will write several title options matched to your level.',
        '',
        '**Fill in the blanks:**',
        '- Topic or variable: e.g. *social media multitasking, AI literacy, flood preparedness, e-wallet use*',
        '- Respondents: e.g. *Grade 11 students, sari-sari store owners, rice farmers, older adults*',
        '- Setting (optional): e.g. *a public high school in Davao City*',
        '',
        '**Example prompt:** *"Suggest a research title about study habits among Grade 10 students in a public school."*',
        '',
        'You can also browse **Topic Packs** for ready-made titles with verified sources, or use the **Topic Generator** page.',
      ],
      actions: [{ label: 'Open Topic Generator', to: '/generator' }, { label: 'Browse Topic Packs', to: '/packs' }, { label: 'Open Topic Discovery', to: '/topics' }],
      followUps: ['Suggest a research title about social media multitasking among senior high school students', 'Give me a title about AI literacy among college students', 'What makes a good research title?'],
      hideSources: true,
    }
  }
  const who = parsed.who || defaultRespondents(lv)
  const at = parsed.where ? ` in ${parsed.where}` : ''
  const K = capitalize(k)
  const W = who
  const titles: string[] = []
  if (lv <= 1) {
    titles.push(
      `${K} of ${W}${at}: A Descriptive Study`,
      `What ${W} Know About ${K}${at}`,
      `Level of ${K} Among ${W}${at}`,
      `Challenges Experienced by ${W} in ${K}${at}`,
    )
  } else if (lv === 2) {
    titles.push(
      `Level of ${K} Among ${W}${at}`,
      `Relationship Between ${K} and Academic Performance of ${W}${at}`,
      `Differences in ${K} Among ${W} When Grouped by Profile${at}`,
      `Lived Experiences of ${W} on ${K}${at}`,
      `Effect of a ${K}-Based Intervention on ${W}${at}`,
    )
  } else if (lv === 3) {
    titles.push(
      `Level of ${K} Among ${W}${at}`,
      `Factors Influencing ${K} Among ${W}${at}`,
      `Effect of a ${K}-Based Training on ${W}${at}`,
      `Challenges and Coping Strategies of ${W} in ${K}${at}`,
      `A Developmental Study on a ${K} Tool for ${W}${at}`,
    )
  } else {
    titles.push(
      `Level of ${K} Among ${W}${at}`,
      `Relationship Between ${K} and Related Outcomes of ${W}${at}`,
      `Factors Influencing ${K} Among ${W}${at}`,
      `Lived Experiences of ${W} With ${K}${at}`,
      `Effect of a ${K}-Based Intervention on ${W}${at}`,
      `A Mixed-Methods Study of ${K} Among ${W}${at}`,
    )
    if (lv >= 5) titles.push(`Developing a Framework for ${K}: Evidence From ${W}${at}`)
  }
  const body = [
    `## Title ideas: ${K} among ${W}`,
    `Matched to **${levelLabel(lv)}** level${at ? ` · setting: ${at.slice(4)}` : ''}. Use these as drafts, then refine them in the Topic Generator.`,
    '',
    ...titles.map((t) => `- ${t}`),
    '',
    '### What makes a strong title',
    '- **Names the variables or phenomenon** — what exactly are you studying?',
    '- **Names the respondents** — who will answer or participate?',
    '- **Names the setting** — where will the study be done? (add it if your school requires it)',
    '- **10–20 words**, sentence case, no "A Study of…" padding unless your school requires it.',
    '- For quantitative studies, signal the relationship or difference tested (*Relationship Between…*, *Effect of…*).',
    '',
    '### Next steps',
    '- Check whether your topic is already heavily studied in the **Literature Explorer** or ask me *"Find recent studies about …"*.',
    '- Ask me *"What are the research gaps in …?"* or *"What methodology fits this title?"* to keep going.',
    '- Watch out: titles that are too broad (e.g. *"Social Media and Students"*) are hard to finish. Narrow the respondents, variable and place.',
  ]
  if (pack) {
    body.push('', `### Curated pack match: ${pack.title}`, ...pack.questions.slice(0, 3).map((q) => `- *(${q.type})* ${q.question}`), '', `This topic is covered by the **${pack.title}** pack with ${pack.sources.length} verified sources, suggested methods and potential gaps.`)
  }
  if (ctx.curatedHits.length) {
    body.push('', '### Verified sources to check first', ...ctx.curatedHits.slice(0, 3).map((h) => `- ${findingBullet(h)}`))
  }
  if (ctx.liveSources.length) {
    body.push('', '### Recent live records (OpenAlex)', ...ctx.liveSources.slice(0, 3).map((s) => `- ${shortAuthors(s.authors)} (${s.year ?? 'n.d.'}). ${s.title}. *${s.venue ?? 'Venue not stated'}*.${s.citedBy != null ? ` Cited by ${s.citedBy}.` : ''}`))
  }
  return {
    body,
    actions: [
      ...(pack ? [{ label: `Open “${pack.shortTitle}” pack`, to: `/packs/${pack.id}` }] : []),
      { label: 'Refine in Topic Generator', to: '/generator' },
      { label: 'Check literature', to: '/literature' },
    ],
    followUps: [`What are the research gaps in ${k}?`, `What methodology fits a study on ${k}?`, `Find recent studies about ${k}`],
  }
}

function handleProblems(ctx: GuideContext): Draft {
  const list = ctx.problems.length ? ctx.problems : []
  if (!list.length) {
    return {
      body: [
        '## Turning real-world problems into research',
        'A strong research problem is **real, specific and researchable**. I keep 12 curated real-world problems with evidence, affected groups, research angles and sample questions — open **Real-World Problems** to browse them all:',
        '',
        '- **AI literacy divide** and **teacher digital workload** (Education)',
        '- **Student mental health and the help-seeking gap**',
        '- **Flood exposure and household preparedness**',
        '- **Climate-smart rice farming** and **crop disease outbreaks**',
        '- **Plastic waste leakage** and **e-wallet fraud vs. financial inclusion**',
        '- **Telemedicine access in isolated communities** and **health misinformation**',
        '- **Social media multitasking** and **the cybercrime awareness–practice gap**',
        '',
        'To narrow down: name the **who** (who is affected?), the **what** (what goes wrong?), the **where** (which barangay, school, region?) and the **evidence** (news, statistics, studies).',
      ],
      actions: [{ label: 'Open Real-World Problems', to: '/problems' }, { label: 'Browse Topic Packs', to: '/packs' }],
      followUps: ['What real-world problems can I research in education?', 'Suggest a research title about flood preparedness', 'Latest news about floods in the Philippines'],
    }
  }
  const body: string[] = ['## Real-world problems that connect to your question']
  for (const p of list) {
    const pack = ctx.packs.find((x) => x.id === p.packId)
    body.push(
      '',
      `### ${p.title}`,
      `*${p.field} · ${p.region} · ${p.severity} priority · ${p.sdgs.join(', ')}*`,
      p.summary,
      '',
      `**Who is affected:** ${p.whoIsAffected}`,
      '',
      `**Evidence:** ${p.evidence}`,
      '',
      '**Research angles:**',
      ...p.researchAngles.slice(0, 3).map((a) => `- ${a}`),
      '',
      '**Sample research questions:**',
      ...p.sampleQuestions.slice(0, 2).map((q) => `- ${q}`),
      '',
      `**Connected pack:** ${pack ? pack.title : p.packId} — sources, gaps and suggested methods are ready there.`,
    )
  }
  body.push('', '### How to use a real-world problem in your paper', '- Put the problem in the **Background of the Study** with evidence (cite a study or official statistic; news can show local relevance, not replace research).', '- Turn it into a **Statement of the Problem** focused on a specific group and place.', '- Verify what is already known using the connected pack’s curated sources.')
  return {
    body,
    actions: [{ label: 'See all 12 problems', to: '/problems' }, ...(list[0]?.packId ? [{ label: 'Open connected pack', to: `/packs/${list[0].packId}` }] : []), { label: 'Latest related news', to: '/feeds' }],
    followUps: [`Suggest a research title about ${list[0].keywords[0]}`, `What are the research gaps in ${list[0].keywords[0]}?`, 'What is the Statement of the Problem?'],
  }
}

function handleProblemStatement(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const ex = pack ? VARIABLE_EXAMPLES[pack.id] : ''
  const body = [
    '## How to write the Statement of the Problem (SOP)',
    'The SOP states **what is unknown or problematic** and **what your study will find out**. It is usually written as a short introduction followed by a general problem and 3–5 specific problems that match your research questions.',
    '',
    '### Step-by-step',
    '1. **Describe the situation** — 1–2 sentences on what is happening (with a citation or data).',
    '2. **State the general problem** — one sentence naming the phenomenon, respondents and setting.',
    '3. **List the specific problems** — one per variable or research question: profile, level of variable 1, level of variable 2, relationship or difference.',
    '4. **Align** — every specific problem must appear again in your research questions and objectives.',
    '',
    '### Template (quantitative)',
    '> This study aims to determine the level of **[main variable]** among **[respondents]** in **[setting]**. Specifically, it seeks to answer the following questions:',
    '> 1. What is the profile of the respondents in terms of age, sex and **[relevant profile variable]**?',
    '> 2. What is the level of **[variable 1]** of the respondents?',
    '> 3. What is the level of **[variable 2]** of the respondents?',
    '> 4. Is there a significant relationship between **[variable 1]** and **[variable 2]**?',
    '> 5. Based on the findings, what recommendations can be proposed?',
    '',
    '### Template (qualitative)',
    '> This study aims to explore **[phenomenon]** among **[participants]** in **[setting]**. Specifically, it seeks to answer:',
    '> 1. How do **[participants]** describe their experiences with **[phenomenon]**?',
    '> 2. What challenges do they encounter?',
    '> 3. How do they cope with or make sense of these challenges?',
    '',
    '### Common mistakes to avoid',
    '- Writing the SOP as a background essay with no questions.',
    '- Specific problems that do not match your title, variables or methodology.',
    '- Asking "Is there a significant effect…" when the design is only correlational (use **relationship** for correlational designs).',
    '- Yes/no or leading questions that can be answered without data.',
  ]
  if (ex) body.push('', `### Example for this topic (${pack?.shortTitle})`, ex)
  return {
    body,
    actions: [{ label: 'Draft questions', to: '/questions' }, { label: 'Proposal Builder', to: '/proposal' }],
    followUps: ['Give me the objectives for this study', 'How do I write the Background of the Study?', 'What research gap can justify this problem?'],
  }
}

function handleObjectives(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const body = [
    '## Writing your Research Objectives',
    'Objectives are the **actions** your study will take. They must line up one-to-one with your research questions.',
    '',
    '### Structure',
    '- **General objective** — starts with *"This study aims to determine / explore / evaluate…"* and restates the main goal of the title.',
    '- **Specific objectives** — 3–5 measurable statements starting with action verbs.',
    '',
    '### Useful verbs by design',
    '- **Descriptive:** determine, describe, measure, identify, assess the level of',
    '- **Comparative:** compare, determine if there is a significant difference',
    '- **Correlational:** determine the relationship between, test whether … predicts',
    '- **Experimental / quasi-experimental:** evaluate the effect of, test the effectiveness of, compare pretest and posttest scores',
    '- **Qualitative:** explore, describe, understand, examine the lived experiences, interpret',
    '- **Mixed methods:** determine the extent of …, and explain how participants …',
    '',
    '### Example (general → specific)',
    `> **General:** This study aims to ${pack ? `examine ${pack.shortTitle.toLowerCase()} among the target respondents` : 'determine the level of [variable] among [respondents] in [setting]'}.`,
    '> **Specific:**',
    '> 1. To describe the profile of the respondents in terms of age, sex and [profile variable].',
    '> 2. To determine the level of [variable 1].',
    '> 3. To determine the level of [variable 2].',
    '> 4. To determine whether there is a significant relationship between [variable 1] and [variable 2].',
    '> 5. To propose recommendations based on the findings.',
    '',
    '### Quick check',
    '- Each specific objective answers **one** research question.',
    '- No objective uses vague verbs like *know, understand, appreciate* (unless it is a qualitative aim — then justify it).',
    '- Do not add an objective you did not measure or ask about.',
  ]
  if (pack) body.push('', `Sample questions from the **${pack.title}** pack that you can convert into objectives:`, ...pack.questions.slice(0, 4).map((q) => `- *(${q.type})* ${q.question}`))
  return {
    body,
    actions: [{ label: 'Research Question Generator', to: '/questions' }, { label: 'Proposal Builder', to: '/proposal' }],
    followUps: ['How do I write the Statement of the Problem?', 'Give me research questions for my topic', 'What variables should I include?'],
  }
}

function handleQuestions(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const body = [
    '## Writing Research Questions',
    'A good research question is **answerable with data**, **specific** and **aligned with your design**. Here are templates by type:',
    '',
    '| Type | When to use | Template |',
    '| --- | --- | --- |',
    '| **Descriptive** | Level, extent or profile of something | What is the level of **[variable]** among **[respondents]** in **[setting]**? |',
    '| **Comparative** | Whether groups differ | Is there a significant difference in **[variable]** when grouped by **[sex / grade level / type]**? |',
    '| **Correlational** | Whether variables are related | Is there a significant relationship between **[variable 1]** and **[variable 2]**? |',
    '| **Experimental** | Effect of an intervention | What is the effect of **[intervention]** on **[outcome]** among **[respondents]**? |',
    '| **Qualitative** | Meaning and lived experience | How do **[participants]** describe their experiences with **[phenomenon]**? |',
    '| **Mixed methods** | Measure, then explain | To what extent is **[variable 1]** related to **[variable 2]**, and how do participants explain this? |',
    '',
    '### Rules of thumb',
    '- One question = one measurable idea. Avoid double-barrelled questions ("What is the level and effect…").',
    '- Match the wording to your design: **relationship** (correlational), **difference** (comparative/experimental), **effect** (experimental only).',
    '- Add a final "Based on the findings, what recommendations can be proposed?" only when your panel expects it.',
    '- Qualitative studies usually have 1–2 broad questions, not a list of statistical ones.',
  ]
  if (pack) body.push('', `### Sample questions from the **${pack.title}** pack`, ...pack.questions.slice(0, 5).map((q) => `- *(${q.type})* ${q.question}`))
  return {
    body,
    actions: [{ label: 'Question Generator', to: '/questions' }, { label: 'Choose a methodology', to: '/methodology' }],
    followUps: ['What variables should I include?', 'What methodology fits my research question?', 'What is the Statement of the Problem?'],
  }
}

function handleVariables(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const body = [
    '## Variables and Hypotheses',
    'A **variable** is anything that can vary or change and can be measured.',
    '',
    '### Types of variables',
    '- **Independent variable (IV)** — the variable you think influences or predicts the outcome (e.g. AI literacy, academic stress, flood risk perception).',
    '- **Dependent variable (DV)** — the outcome you measure (e.g. academic performance, quality of life, disaster preparedness).',
    '- **Mediator** — explains *why* or *how* the IV affects the DV (e.g. attention control).',
    '- **Moderator** — changes the strength of the relationship (e.g. sex, year level, farm type).',
    '- **Control / confounding** — other factors you hold constant or measure so they do not distort the result.',
    '',
    '### Operational definition',
    'Define each variable in **how you will measure it**. Example: *"Academic stress was measured using the 14-item perceived stress items scored on a 5-point Likert scale (1 = Never to 5 = Always), where a higher mean indicates higher stress."*',
    '',
    '### Hypotheses (quantitative studies)',
    '- **Null hypothesis (H₀):** there is no significant relationship/difference/effect.',
    '- **Alternative hypothesis (H₁ or Ha):** there is a significant relationship/difference/effect.',
    '- Example: *H₀ — There is no significant relationship between [IV] and [DV] among [respondents].*',
    '- Correlational studies may state hypotheses or leave them implied; experimental studies must state them.',
    '',
    '### Hypothesis–test alignment',
    '- Relationship between continuous variables → Pearson *r*',
    '- Difference between two groups → independent-samples *t*-test',
    '- Difference among three or more groups → ANOVA',
    '- Prediction with several IVs → multiple regression',
  ]
  if (pack && VARIABLE_EXAMPLES[pack.id]) body.push('', `### Example for the ${pack.shortTitle} topic`, VARIABLE_EXAMPLES[pack.id], '', `Framework hint: ${THEORY_BY_PACK[pack.id] ?? 'Use a theory that names your IV, mechanism and DV.'}`)
  return {
    body,
    actions: [{ label: 'Question Generator', to: '/questions' }, { label: 'Methodology guide', to: '/methodology' }],
    followUps: ['What statistical test should I use?', 'What methodology fits my variables?', 'How do I write the theoretical framework?'],
  }
}

function handleMethodology(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const lv = ctx.profile.level
  const table = METHOD_GUIDE.map((m) => `| ${m.ask} | **${m.design}** | ${m.note} |`).join('\n')
  const body = [
    '## Choosing your Research Design',
    'The design follows from **your research question**, not from what is easiest. Start with what you want to know:',
    '',
    '| If your question asks… | Consider | Notes |',
    '| --- | --- | --- |',
    table,
    '',
    '### Quantitative or qualitative?',
    '- **Quantitative** — you want numbers, levels, differences, relationships or effects. Uses surveys, tests, scales and statistics.',
    '- **Qualitative** — you want meanings, experiences, processes or context. Uses interviews, focus groups, observation and thematic analysis.',
    '- **Mixed methods** — one approach is not enough (e.g. survey results need explanation through interviews).',
    '',
    '### Sample methodology paragraph',
    '> This study will use a **descriptive-correlational quantitative design**. A researcher-made questionnaire will measure [variables] among [respondents] in [setting]. Data will be analysed using frequency, percentage, mean, standard deviation and Pearson *r* at the 0.05 level of significance.',
    '',
    '### Validity and ethics reminders',
    '- The design must match your SOP: do not ask "effect" if you only measured both variables at one point in time.',
    '- Get informed consent (and parental consent + assent for minors) before collecting data.',
  ]
  if (lv <= 2) body.push('', '*At your level, most school research uses descriptive, comparative or correlational surveys. Experimental designs need teacher supervision and a real intervention.*')
  if (pack?.methodology.length) body.push('', `### Suggested methods for the ${pack.title} pack`, ...pack.methodology.map((m) => `- ${m}`))
  return {
    body,
    actions: [{ label: 'Full methodology guide', to: '/methodology' }, { label: 'Sampling & sample size', to: '/methodology' }],
    followUps: ['How do I choose respondents and sample size?', 'What instrument should I use?', 'What statistical treatment fits my design?'],
  }
}

function handleSampling(ctx: GuideContext): Draft {
  const lv = ctx.profile.level
  const slovin = trySlovin(ctx.text)
  const body = [
    '## Population, Respondents and Sample Size',
    '',
    '### 1. Define your population and sample',
    '- **Population** — the whole group you want to generalize to (e.g. all 1,200 senior high school students of a school).',
    '- **Sample** — the smaller group you actually survey or interview.',
    '- **Respondents vs. participants** — "respondents" usually answer surveys; "participants" are common in qualitative research.',
    '',
    '### 2. Choose a sampling technique',
    '| Technique | Type | Use when |',
    '| --- | --- | --- |',
    '| Simple random | Probability | Everyone in the population has an equal chance (draw lots, random numbers). |',
    '| Stratified random | Probability | You need representation by group (grade level, strand, sex). |',
    '| Cluster | Probability | Population is spread across many classes/barangays; randomly pick clusters. |',
    '| Purposive | Non-probability | Qualitative studies — participants chosen because they have the experience. |',
    '| Convenience / snowball | Non-probability | Hard-to-reach groups; acknowledge the limitation on generalizability. |',
    '',
    '### 3. Justify your sample size',
    '- **Slovin\'s formula** (common in Philippine schools):  n = N / (1 + N·e²), where N = population, e = margin of error (0.05 is typical).',
    '- **Rule of thumb:** at least 30 respondents for correlational surveys; 10–20 participants per variable in regression; 5–15 interviews until saturation in phenomenology; 10–15 per item for pilot testing.',
    '- **Power analysis** (G*Power) — the strongest justification for college/graduate work (e.g. medium effect size, α = .05, power = .80).',
  ]
  if (slovin) {
    const pct = Math.round(slovin.e * 10000) / 100
    body.push(
      '',
      `### Computation for your numbers`,
      `Given **N = ${slovin.N.toLocaleString()}** and **e = ${pct}%**${slovin.assumed ? ' (assumed 5% because no margin of error was given)' : ''}:`,
      `- n = ${slovin.N.toLocaleString()} / [1 + ${slovin.N.toLocaleString()} × (${slovin.e})²]`,
      `- n = ${(slovin.N / (1 + slovin.N * slovin.e * slovin.e)).toFixed(2)} → **${slovin.n.toLocaleString()} respondents** (round up).`,
      '',
      'Add a buffer (e.g. +10–20%) for non-response if your adviser allows it. Slovin assumes simple random sampling.',
    )
  } else {
    body.push('', '### Example', 'If N = 350 and e = 0.05: n = 350 / [1 + 350(0.05)²] = 350 / 1.875 ≈ **187 respondents**.', '', 'Tip: type *"Slovin sample size for 350 population, 5% margin of error"* and I will compute it for you.')
  }
  body.push(
    '',
    '### Writing template',
    '> The respondents of this study will be **[who]** in **[setting]**, selected through **[technique]**. Using Slovin\'s formula with a 5% margin of error, a sample of **[n]** will be drawn from a population of **[N]**.',
  )
  if (lv <= 2) body.push('', '*Keep the population and sample manageable: one school or one barangay is enough for a school research project.*')
  return {
    body,
    actions: [{ label: 'Methodology guide', to: '/methodology' }, { label: 'Instrument checklist', to: '/methodology' }],
    followUps: ['How do I make a valid questionnaire?', 'What statistical test should I use?', 'What is the difference between respondents and participants?'],
  }
}

function handleInstrument(ctx: GuideContext): Draft {
  return {
    body: [
      '## Research Instruments, Validity and Reliability',
      '',
      '### Choosing an instrument',
      '- **Questionnaire** — quantitative surveys; use Likert scales (e.g. 4-point: Strongly Disagree to Strongly Agree, or 5-point) or standardized tests.',
      '- **Standardized scale** — if one exists for your variable (e.g. DASS-21 for depression, anxiety and stress), use it **with permission** and cite it.',
      '- **Interview guide** — qualitative studies; open-ended questions with probes.',
      '- **Observation checklist / rubric** — developmental, experimental or skill-based studies.',
      '',
      '### Validity — does it measure what it claims?',
      '- **Content validity** — experts check that every item matches your variable (document their comments and scores).',
      '- **Construct validity** — statistical evidence that items measure the intended construct (EFA/CFA, factor loadings).',
      '- **Criterion validity** — scores agree with an established measure.',
      '',
      '### Reliability — is it consistent?',
      '- **Pilot test** with 10–20 people who are not your actual respondents.',
      '- **Cronbach\'s alpha** for Likert scales: ≥ .70 acceptable, ≥ .80 good for research.',
      '- **Test–retest** for stability over time; **KR-20** for dichotomous tests.',
      '',
      '### Sample questionnaire items',
      '- *"I can identify at least three signs of phishing messages."* (5-point Likert)',
      '- *"How often do you use social media while studying?"* (Never / Rarely / Sometimes / Often / Always)',
      '- Keep items **short, one idea each**, avoid double negatives and leading wording.',
      '',
      '### Before data collection',
      '- Expert validation sheet → revise items → pilot test → compute reliability → finalize → attach informed consent form.',
    ],
    actions: [{ label: 'Methodology guide', to: '/methodology' }, { label: 'Proposal Builder', to: '/proposal' }],
    followUps: ['What statistical treatment should I use?', 'How do I compute sample size?', 'What are the ethical considerations?'],
  }
}

function handleAnalysis(ctx: GuideContext): Draft {
  const table = STAT_GUIDE.map((s) => `| ${s.goal} | ${s.test} |`).join('\n')
  return {
    body: [
      '## Statistical Treatment and Data Analysis',
      '',
      '### Choose the test by your research question',
      '| Goal | Test / statistic |',
      '| --- | --- |',
      table,
      '',
      '### Reading results correctly',
      '- **p-value < .05** → reject the null hypothesis and conclude a significant relationship, difference or effect at the 5% level.',
      '- **Pearson r** strength: ±.10–.29 weak, ±.30–.49 moderate, ±.50–.69 strong, ±.70+ very strong (state that correlation is not causation).',
      '- Report both **statistic and p-value**, e.g. *r(98) = .42, p < .001*.',
      '- Check assumptions: normality (Shapiro–Wilk), independence, and use non-parametric alternatives (Spearman rho, Mann–Whitney U, Kruskal–Wallis) when violated.',
      '',
      '### Qualitative data analysis (thematic analysis)',
      '1. Transcribe interviews and read them several times.',
      '2. Code meaningful statements (initial codes).',
      '3. Group codes into categories and candidate themes.',
      '4. Review themes against the data; define and name them.',
      '5. Report themes with participant quotations and an audit trail.',
      '',
      '### Mixed methods',
      'Analyse quantitative and qualitative strands separately, then **integrate** in a joint display or discussion to show where findings agree or diverge.',
    ],
    actions: [{ label: 'Methodology guide', to: '/methodology' }, { label: 'Quantitative or qualitative?', to: '/methodology' }],
    followUps: ['How do I present the results in Chapter 4?', 'What statistical treatment should I use for a Likert scale?', 'How do I write the findings?'],
  }
}

function handleRrl(ctx: GuideContext): Draft {
  const body = [
    '## Writing the Review of Related Literature (RRL)',
    '',
    '### RRL vs. RRS',
    '- **RRL (Review of Related Literature)** — concepts, theories, definitions and non-empirical articles that explain your topic.',
    '- **RRS (Review of Related Studies)** — empirical studies with respondents or data; described by location, objectives, methodology, respondents, instruments, findings, limitations and recommendations.',
    '',
    '### Three ways to organize',
    '1. **Thematic** — group sources by theme (most common and clearest).',
    '2. **Chronological** — show how knowledge developed over time.',
    '3. **Theoretical** — organize around theories or frameworks.',
    '',
    '### The synthesis formula (claim–evidence–analysis–link)',
    '> Recent studies consistently show [claim] (Author, Year; Author, Year). For example, [Author] found [finding] among [respondents]. This matters for the present study because [link back to your variables].',
    '',
    '### Do this, not that',
    '- ❌ One paragraph per source, back to back ("According to… Another study by…").',
    '- ✅ Paragraph per **theme**, combining 3–5 sources and explaining how they agree, disagree or leave gaps.',
    '- ❌ Quoting everything. ✅ Paraphrase and cite; quote only exact memorable definitions.',
    '- Cite every claim using APA 7 in-text citations.',
  ]
  if (ctx.curatedHits.length) {
    body.push('', '### Example synthesis from verified sources', ...ctx.curatedHits.slice(0, 4).map((h) => `- ${findingBullet(h)}`), '', '*These are notes from abstracts — read the full paper before quoting details not stated in the abstract.*')
  }
  body.push('', '### Where to write it', 'Use the **RRL Builder** to group saved sources by theme and draft a synthesis. Open a **Topic Pack** to import ready-made RRL rows with verified findings.')
  return {
    body,
    actions: [{ label: 'Open RRL Builder', to: '/rrl' }, { label: 'Browse curated packs', to: '/packs' }, { label: 'Find more sources', to: '/literature' }],
    followUps: ['How do I write the RRS?', 'What are the research gaps in this topic?', 'How do I write a synthesis paragraph?'],
  }
}

function handleRrs(ctx: GuideContext): Draft {
  const body = [
    '## Writing the Review of Related Studies (RRS)',
    'The RRS reviews **empirical studies** — research with respondents, datasets or experiments. Each study is usually described using these fields:',
    '',
    '- **Research location** — where the study was conducted (only if stated in the paper).',
    '- **Objectives** — what the study aimed to find out.',
    '- **Methodology** — design, approach and data-collection procedure.',
    '- **Respondents / dataset** — who or what was studied, and how many.',
    '- **Instruments** — questionnaire, interview guide, test, dataset.',
    '- **Findings** — main results (in your own words).',
    '- **Limitations** — what the authors admit the study could not cover.',
    '- **Recommendations** — what the authors suggest for future research.',
    '- **Connection to your study** — how it supports, differs from or justifies your study.',
    '',
    '### Comparing studies in a matrix',
    'Use the **RRS Explorer → Comparison matrix** so you can see patterns across studies at a glance. Then write:',
    '> Of the [n] reviewed studies, [x] used a descriptive-survey design and found [pattern]. However, most were conducted in [location] among [respondents], leaving [population/setting] underexplored — a potential gap this study addresses.',
    '',
    '### Watch out for',
    '- Do not invent a detail (e.g. sample size) the abstract does not state — write *"not stated in the abstract"* and check the full paper.',
    '- Use "**related**" studies only when they measure the same or closely related variables.',
  ]
  if (ctx.curatedHits.length) {
    body.push('', '### Verified studies that may fit your RRS', ...ctx.curatedHits.slice(0, 4).map((h) => `- **${citeOf(h.source)}** — Method: ${truncate(h.source.rrs.methodology, 160)} Findings: ${truncate(h.source.rrs.findings, 220)}`))
  }
  return {
    body,
    actions: [{ label: 'Open RRS Explorer', to: '/rrs' }, { label: 'Browse curated packs', to: '/packs' }],
    followUps: ['How do I write the RRL?', 'What are the research gaps in this topic?', 'Find related studies about my topic'],
  }
}

function handleGap(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const body = [
    '## Finding and Writing a Research Gap',
    'A research gap is something **not yet sufficiently studied or resolved** in the literature. Treat every gap as a **potential gap** that you must prove with evidence — a low number of search results alone does not prove a topic is unstudied.',
    '',
    '### Seven types of gaps',
    ...GAP_TYPES.map((g) => `- **${g.type}** — ${g.hint}`),
    '',
    '### How to justify a gap with evidence',
    '1. Find the closest studies (Literature Explorer or a Topic Pack).',
    '2. Read their **limitations**, **recommendations for future research** and **context** (who, where, how many).',
    '3. Write the gap as: *"While [Author, Year] examined [X] among [group A] in [place], little is known about [X] among [group B] in [place]; furthermore, their design [limitation]."*',
    '4. Name the gap type and explain how your study fills it.',
    '',
    '### Gap statement template',
    '> Although several studies have examined **[topic]** (Author, Year; Author, Year), most focused on **[population/setting/method]**. This leaves a **[type]** gap regarding **[what is missing]**, which this study addresses by **[your contribution]**.',
  ]
  if (pack) {
    body.push('', `### Potential gaps from the ${pack.title} pack`, ...pack.gaps.map((g) => `- **${g.type} — ${g.title}.** ${g.detail}`))
  }
  if (ctx.curatedHits.length) {
    body.push('', '### Evidence you can point to', ...ctx.curatedHits.slice(0, 4).map((h) => `- **${citeOf(h.source)}** — Limitation: ${truncate(h.source.rrl.limitations, 220)}`))
  }
  if (ctx.liveSources.length) {
    const years = ctx.liveSources.map((s) => s.year).filter((y): y is number => typeof y === 'number')
    body.push('', `### Live literature snapshot (OpenAlex)`, `The search returned records for this topic${years.length ? `, with recent top results from ${Math.min(...years)}–${Math.max(...years)}` : ''}. Skim the most-cited and newest papers to see what is already well established before claiming a gap.`, ...ctx.liveSources.slice(0, 3).map((s) => `- ${shortAuthors(s.authors)} (${s.year ?? 'n.d.'}). ${s.title}. *${s.venue ?? 'Venue not stated'}*.`))
  }
  return {
    body,
    actions: [{ label: 'Open Gap Finder', to: '/gaps' }, ...(pack ? [{ label: `Open “${pack.shortTitle}” pack`, to: `/packs/${pack.id}` }] : []), { label: 'Search literature', to: '/literature' }],
    followUps: ['Suggest a research title based on this gap', 'How do I write the Statement of the Problem?', 'How do I write the RRL?'],
  }
}

function handleFramework(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const body = [
    '## Theoretical and Conceptual Framework',
    '',
    '### Theoretical framework',
    'The **theory** that explains *why* your variables are related. Name the theory, its author(s) and year, its main propositions, and how it applies to your study.',
    '',
    '### Conceptual framework',
    'Your own diagram and explanation of how the variables connect, based on the theory and literature. Common formats:',
    '- **IPO model** — Input → Process → Output (common in developmental and descriptive studies).',
    '- **IV → DV** — direct relationship or difference.',
    '- **Mediation** — IV → Mediator → DV.',
    '- **Moderated** — IV → DV, with a moderator affecting the strength.',
    '',
    '### How to build it in 4 steps',
    '1. Identify your IV(s), DV and any mediator/moderator.',
    '2. Pick a theory that explains the link (see suggestions below).',
    '3. Draw boxes and arrows; label each arrow with the literature-supported relationship.',
    '4. Write one paragraph explaining each box and arrow.',
    '',
    '### Sample paragraph',
    '> The study is anchored on **[Theory]** (Author, Year), which posits that **[core proposition]**. In this study, **[IV]** is hypothesized to influence **[DV]**, with **[mediator/moderator]** as shown in Figure 1.',
  ]
  if (pack && THEORY_BY_PACK[pack.id]) body.push('', `### Suggested theories for ${pack.shortTitle}`, THEORY_BY_PACK[pack.id])
  return {
    body,
    actions: [{ label: 'Draft in Proposal Builder', to: '/proposal' }, ...(pack ? [{ label: `Open “${pack.shortTitle}” pack`, to: `/packs/${pack.id}` }] : [])],
    followUps: ['What variables should I include?', 'Give me research questions for my framework', 'Find studies that used this theory'],
  }
}

function handleCitation(ctx: GuideContext): Draft {
  const sample = ctx.curatedHits[0]?.source
  const body = [
    '## APA 7 Citations and References',
    '',
    '### Reference list examples',
    ...APA_EXAMPLES.map((e) => `- **${e.kind}:** ${e.example}`),
    '',
    '### In-text citation rules',
    '- **1 author:** (Santos, 2024) or Santos (2024) found…',
    '- **2 authors:** (Santos & Reyes, 2024) — use "&" inside parentheses, "and" in narrative text.',
    '- **3+ authors:** (Santos et al., 2024) from the first citation onward.',
    '- **Direct quote:** add the page number: (Santos, 2024, p. 15).',
    '- **No year:** (Santos, n.d.). **No author:** use the title in quotation marks or the organization name.',
    '',
    '### Reference list rules',
    '- Alphabetical by first author surname, hanging indent, double spaced.',
    '- Italicize journal names and volume numbers; use sentence case for article titles.',
    '- Include a DOI as a full link: https://doi.org/xxxx.',
    '- Only include sources you actually cited in the text.',
  ]
  if (sample) {
    body.push('', '### Example from the curated library', `> ${apa({ id: sample.id, title: sample.title, authors: sample.authors, year: sample.year, venue: sample.venue, volume: sample.volume, issue: sample.issue, pages: sample.pages, doi: sample.doi, provider: 'Curated' })}`, '', `In-text: ${citeOf(sample)}`)
  }
  body.push('', '### Format your own list', 'The **Citation Manager** formats every saved reference in APA 7 and exports TXT or CSV. Sources you save from the Literature Explorer or Topic Packs are formatted automatically.')
  return {
    body,
    actions: [{ label: 'Open Citation Manager', to: '/citations' }, { label: 'Open Research Library', to: '/library' }],
    followUps: ['How do I cite a source with 3 authors?', 'Find studies about my topic', 'How do I write the RRL?'],
  }
}

function handleLiterature(ctx: GuideContext): Draft {
  const query = extractSearchQuery(ctx.text)
  const body: string[] = [`## Related literature${query ? `: ${query}` : ''}`]
  const pack = ctx.packs[0]
  if (ctx.curatedHits.length) {
    body.push('', '### Verified sources from the curated packs', ...ctx.curatedHits.slice(0, 5).map((h) => `- ${findingBullet(h)}`), '', '*These come from 10 curated topic packs with DOI-verified metadata. RRL/RRS notes are grounded in the abstracts.*')
  } else {
    body.push('', 'None of the 73 curated sources matches this query closely, so I am relying on live records below. Open a **Topic Pack** if your topic is one of the 10 covered areas.')
  }
  if (ctx.liveSources.length) {
    body.push('', '### Live records from OpenAlex', ...ctx.liveSources.slice(0, 6).map((s) => `- ${shortAuthors(s.authors)} (${s.year ?? 'n.d.'}). ${s.title}. *${s.venue ?? 'Venue not stated'}*.${s.citedBy != null ? ` Cited by ${s.citedBy}.` : ''}${s.doi ? ` doi:${s.doi}` : ''}`), '', '*These are live metadata records. Read the abstract before citing, and do not treat citation counts as quality.*')
  } else if (ctx.liveLitState === 'error') {
    body.push('', 'Live search did not respond this time (network or rate limit). You can retry in the **Literature Explorer**, which also supports DOI lookup on Crossref.')
  } else if (ctx.liveLitState === 'empty') {
    body.push('', 'OpenAlex returned no records for this query. Try broader or alternative keywords (e.g. synonyms, Filipino terms, or the variable you are measuring).')
  }
  body.push('', '### How to use these sources', '- Save relevant records to your **Research Library** from the Literature Explorer or the source cards below.', '- Paste titles or DOIs you find into the Literature Explorer to fetch full metadata and abstracts.', '- Group sources by theme in the **RRL Builder** and extract study details in the **RRS Explorer**.')
  if (pack) body.push('', `*Tip: this query overlaps with the **${pack.title}** pack, which has ${pack.sources.length} curated sources with ready RRL/RRS notes.*`)
  return {
    body,
    actions: [
      { label: 'Open Literature Explorer', to: '/literature' },
      ...(pack ? [{ label: `Open “${pack.shortTitle}” pack`, to: `/packs/${pack.id}` }] : []),
      { label: 'Open Research Library', to: '/library' },
    ],
    followUps: [`What are the research gaps in ${query || 'this topic'}?`, `Suggest a research title about ${query || 'this topic'}`, `How do I write the RRL for ${query || 'this topic'}?`],
  }
}

function handleNews(ctx: GuideContext): Draft {
  const body: string[] = ['## Latest news and updates']
  if (ctx.liveArticles.length) {
    body.push('Here are the newest headlines from the curated feeds most relevant to your question:', '')
    ctx.liveArticles.slice(0, 5).forEach((a) => {
      const date = a.date ? new Date(a.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''
      body.push(`- **[${a.title}](${a.link})** — *${a.source}*${date ? ` · ${date}` : ''}${a.summary ? `\n  ${truncate(a.summary, 180)}` : ''}`)
    })
    body.push(
      '',
      '### How to use news in your research',
      '- Use news to show **local relevance and timeliness** in your Background of the Study or Significance.',
      '- Do **not** cite news as a substitute for peer-reviewed evidence; pair it with studies or official statistics (PSA, DOH, DepEd, WHO, UN).',
      '- Always open the article and verify the figures before quoting.',
    )
  } else if (ctx.liveNewsState === 'error') {
    body.push('The news feeds could not be reached right now. Open the **News & Feeds** page to load the 33 curated feeds (MIT, WHO, ScienceDaily, Rappler, Inquirer, Philstar, Mongabay, UN News and more) — it retries automatically.', '', '### How to use news in your research', '- Use news to show local relevance and timeliness in your Background of the Study.', '- Pair news with peer-reviewed studies or official statistics; never cite a headline as proof of a research gap.')
  } else {
    body.push('No matching headlines were loaded for this question. Open the **News & Feeds** page to browse the 33 curated feeds by channel: AI & Technology, Education, Health, Environment & Agriculture, and Philippines.', '', '### How to use news in your research', '- Use news to show local relevance and timeliness in your Background of the Study.', '- Pair news with peer-reviewed studies or official statistics; never cite a headline as proof of a research gap.')
  }
  return {
    body,
    actions: [{ label: 'Open News & Feeds', to: '/feeds' }, { label: 'Explore real-world problems', to: '/problems' }],
    followUps: ['Suggest a research title based on this news', 'What real-world problems can I research about this?', 'Find studies related to this news'],
  }
}

function handleWriting(ctx: GuideContext): Draft {
  const body = [
    '## Research Writing Guide',
    '',
    '### What goes in each chapter',
    '- **Chapter 1 – Introduction:** Background of the Study, Statement of the Problem, Objectives, Significance, Scope and Limitations, Definition of Terms.',
    '- **Chapter 2 – Review of Related Literature and Studies:** thematic RRL, RRS matrix, synthesis and research gaps, theoretical and conceptual frameworks.',
    '- **Chapter 3 – Methodology:** research design, respondents and sampling, instruments, data collection procedure, data analysis, ethical considerations.',
    '- **Chapter 4 – Results and Discussion:** present tables/themes, then explain what they mean and connect them to the literature.',
    '- **Chapter 5 – Conclusion and Recommendations:** answer each research question, state limitations, and give recommendations for practice and future research.',
    '',
    '### The paragraph pattern that works',
    '1. **Topic sentence** — one claim.',
    '2. **Evidence** — a citation, number or example.',
    '3. **Analysis** — what the evidence means for your study.',
    '4. **Link** — connect to the next idea.',
    '',
    '### Academic tone checklist',
    '- Avoid contractions (*don\'t → do not*) and conversational fillers (*a lot, stuff, really*).',
    '- Use hedging verbs (*suggests, indicates, may*) instead of absolute claims (*proves, always, never*).',
    '- Prefer the passive or third person where your school requires it (*"The data were analysed…"*).',
    '- Keep sentences focused; split sentences over ~35 words.',
    '- Define acronyms at first use.',
    '',
    '### Background of the Study formula',
    '> Global/National context (with citations) → Local situation in your setting → What studies have found → What remains unknown (potential gap) → Purpose of the present study.',
  ]
  if (ctx.curatedHits[0]) body.push('', '### A verified source you can use as evidence', `- ${findingBullet(ctx.curatedHits[0])}`)
  body.push('', 'Paste a draft into the **Writing Assistant** to flag tone issues, long sentences and absolute claims.')
  return {
    body,
    actions: [{ label: 'Open Writing Assistant', to: '/writing' }, { label: 'Open Proposal Builder', to: '/proposal' }],
    followUps: ['How do I write the Background of the Study?', 'How do I write the RRL?', 'How do I write the Significance of the Study?'],
  }
}

function handleDefense(ctx: GuideContext): Draft {
  return {
    body: [
      '## Preparing for Your Thesis Defense',
      '',
      '### What panels usually ask',
      '- **Chapter 1:** Why is this problem important? Who benefits? Why these respondents and this place? What is your gap?',
      '- **Chapter 2:** How did you search for literature? How does your framework explain your variables? How is your study different from [Author, Year]?',
      '- **Chapter 3:** Why this design? How did you compute sample size? How did you establish validity and reliability? How were ethical standards observed?',
      '- **Chapter 4:** What do your data show? What is the most important finding? What surprised you?',
      '- **Chapter 5:** What are the limitations? What can future researchers do differently?',
      '',
      '### Answer strategy (30–60 seconds each)',
      '1. **Direct answer** in one sentence.',
      '2. **Evidence or basis** (citation, methodology, data).',
      '3. **Limitation or boundary** you acknowledge.',
      '4. **Link** back to your contribution.',
      '',
      '### Never say',
      '- "I just found it online." → Instead: cite the database and author.',
      '- "It is proven." → Instead: "The results suggest…"',
      '- "I don\'t know." → Instead: "That is a limitation of the present study; future research could examine…"',
      '',
      '### Practical tips',
      '- Prepare one slide per research question; speak to the panel, not to the screen.',
      '- Know your **limitations** and **sample** better than anyone in the room.',
      '- Rehearse with a classmate and time your presentation.',
    ],
    actions: [{ label: 'Review your proposal', to: '/proposal' }, { label: 'Check your RRL/RRS', to: '/rrl' }],
    followUps: ['What are the common questions about methodology?', 'How do I answer a question I do not know?', 'How do I write the limitations of my study?'],
    hideSources: true,
  }
}

function handleEthics(ctx: GuideContext): Draft {
  return {
    body: [
      '## Research Ethics Checklist',
      '',
      '### Core principles',
      '- **Respect for persons** — voluntary participation and informed consent.',
      '- **Beneficence** — maximize benefits, minimize harm (physical, psychological, social, legal).',
      '- **Justice** — fair selection of participants; share benefits fairly.',
      '',
      '### Before collecting data',
      '1. **Permission** — secure written approval from the school head, barangay captain, or organization and your adviser/ethics committee.',
      '2. **Informed consent** — explain the purpose, what participants will do, time required, risks, benefits, voluntary participation and withdrawal, and how data will be kept confidential. For minors, get **parental/guardian consent + child assent**.',
      '3. **Confidentiality and anonymity** — do not collect names if not needed; use codes (P1, P2…); store files securely with password-protected folders.',
      '4. **Data Privacy Act (RA 10173)** — personal information must be collected for a declared purpose, protected, and deleted or anonymized when no longer needed.',
      '5. **Plagiarism and intellectual honesty** — cite all sources, do not fabricate or falsify data, keep raw data.',
      '6. **AI use** — use AI for brainstorming, grammar and explanations only where your school allows; never submit AI-written text as your own; disclose AI assistance according to policy.',
      '',
      '### Consent form sections',
      '- Title and researchers; purpose; procedures; risks and benefits; voluntary participation and withdrawal; confidentiality; contact person; signature line (plus parent/guardian and assent for minors).',
    ],
    actions: [{ label: 'Proposal Builder', to: '/proposal' }, { label: 'Academic resources', to: '/resources' }],
    followUps: ['How do I write the Definition of Terms?', 'How do I write the Scope and Limitations?', 'Can I use AI for my research?'],
    hideSources: true,
  }
}

function handleAiTools(): Draft {
  return {
    body: [
      '## Using AI Responsibly in Research',
      '',
      '### Good uses',
      '- Brainstorming topics, research questions and alternative titles.',
      '- Explaining concepts, statistics or methodology you do not understand yet.',
      '- Checking grammar and clarity — then rewriting in your own voice.',
      '- Creating a study schedule or outline.',
      '',
      '### Do not do',
      '- Do not let AI write your paper and submit it as your own.',
      '- Do not cite sources an AI "remembers" — AI can invent authors, titles and DOIs. Verify every source in the Literature Explorer, Google Scholar or the publisher site.',
      '- Do not paste personal, confidential or unpublished data about real participants into AI chat tools.',
      '- Do not fake data, interviews or quotations.',
      '',
      '### How to use this assistant well',
      '- I only cite **verified curated sources or live OpenAlex records** and show them under each answer.',
      '- Read every abstract before citing; I tell you when a detail is *"Not stated in the abstract"*.',
      '- Keep a record of prompts and outputs if your school requires AI-use disclosure.',
      '- Check your school\'s AI policy: many allow assistance but require a disclosure statement.',
      '',
      '### AI detectors',
      'No AI detector is perfectly reliable; they produce both false positives and false negatives. The best protection is to keep drafts, notes and version history showing your own writing process.',
    ],
    actions: [{ label: 'AI provider settings', to: '/settings' }, { label: 'Export & Backup', to: '/backup' }],
    followUps: ['What can you do?', 'How do I cite an AI tool in APA?', 'How do I write the RRL in my own words?'],
    hideSources: true,
  }
}

function handlePack(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  if (!pack) return handleGeneral(ctx)
  const hits = ctx.curatedHits.filter((h) => h.pack.id === pack.id)
  const best = hits.length ? hits : pack.sources.map((source) => ({ pack, source, score: 0 }))
  const related = ctx.problems.filter((p) => p.packId === pack.id)
  const body: string[] = [
    `## ${pack.title}`,
    `*${pack.field} · ${pack.regions.join(', ')} · ${pack.sdgs.join(', ')}*`,
    '',
    pack.summary,
    '',
    `**Why it matters:** ${pack.whyItMatters}`,
    '',
    '### Key concepts',
    ...pack.keyConcepts.slice(0, 4).map((c) => `- **${c.term}** — ${c.definition}`),
    '',
    '### What the evidence says',
    ...best.slice(0, 4).map((h) => `- ${findingBullet(h)}`),
    '',
    '### Potential research gaps',
    ...pack.gaps.slice(0, 3).map((g) => `- **${g.type} — ${g.title}.** ${g.detail}`),
    '',
    '### Sample research questions',
    ...pack.questions.slice(0, 3).map((q) => `- *(${q.type})* ${q.question}`),
    '',
    '### Suggested methods',
    ...pack.methodology.slice(0, 3).map((m) => `- ${m}`),
  ]
  if (related.length) body.push('', '### Related real-world problems', ...related.map((p) => `- **${p.title}** (${p.region}) — ${p.summary}`))
  body.push('', `Open the full **${pack.title}** pack for all ${pack.sources.length} sources with grounded RRL/RRS notes, plus import buttons.`)
  return {
    body,
    actions: [{ label: `Open “${pack.shortTitle}” pack`, to: `/packs/${pack.id}` }, { label: 'Real-world problems', to: '/problems' }, { label: 'Related news', to: '/feeds' }],
    followUps: ['What are the research gaps in this topic?', 'Suggest a research title about this topic', 'What methodology fits this topic?'],
  }
}

function handleConcept(ctx: GuideContext): Draft {
  const concept = extractConcept(ctx.text)
  const pack = ctx.packs[0]
  if (pack && (ctx.curatedHits.length >= 1 || pack.keywords.some((k) => concept.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(concept.toLowerCase())))) {
    return handlePack(ctx)
  }
  const body: string[] = [
    `## About “${concept || ctx.text.trim()}”`,
    'I do not have a verified curated source that directly defines this exact concept, so I will not guess a definition or invent a citation. Here is how to get a reliable answer:',
    '',
    '1. **Search the literature** — open the Literature Explorer and search the concept; read the abstract of the top 3–5 records to see how researchers define and measure it.',
    '2. **Check the Topic Packs** — 10 common research areas already have verified definitions (key concepts), RRL/RRS notes and sources.',
    '3. **Ask a cloud AI model** — connect a free Google Gemini key (or Claude/OpenAI/server AI) in Settings, and I can explain general concepts and theories in detail.',
    '',
    '### If it is a research-methods concept',
    'I cover these in depth — just ask: *variables, hypotheses, validity, reliability, sampling, Slovin\'s formula, research design, qualitative vs quantitative, thematic analysis, APA 7, research gap, theoretical framework*.',
  ]
  if (ctx.curatedHits.length) body.push('', '### Closest verified sources I found', ...ctx.curatedHits.slice(0, 3).map((h) => `- ${findingBullet(h)}`))
  if (ctx.liveSources.length) body.push('', '### Live records from OpenAlex', ...ctx.liveSources.slice(0, 4).map((s) => `- ${shortAuthors(s.authors)} (${s.year ?? 'n.d.'}). ${s.title}. *${s.venue ?? 'Venue not stated'}*.`))
  return {
    body,
    actions: [{ label: 'Search Literature Explorer', to: '/literature' }, { label: 'Browse Topic Packs', to: '/packs' }, { label: 'Connect an AI key', to: '/settings' }],
    followUps: ['What real-world problems can I research about this?', 'Suggest a research title about this', 'What can you do?'],
  }
}

function handleProcess(): Draft {
  return {
    body: [
      '## The Research Process, Step by Step',
      '',
      '1. **Find a topic and problem** — start from a real issue (Real-World Problems) or a curated pack. Narrow it to one group and one place.',
      '2. **Read the literature** — search the Literature Explorer (OpenAlex/Crossref) and curated packs. Save sources to your Library.',
      '3. **Identify a potential gap** — compare what studies found and what they could not cover (RRL/RRS + Gap Finder).',
      '4. **Draft Chapter 1** — title, Background, Statement of the Problem, objectives, significance, scope and limitations, definition of terms.',
      '5. **Write Chapter 2** — thematic RRL, RRS matrix, synthesis, theoretical and conceptual frameworks.',
      '6. **Plan Chapter 3** — design, respondents and sampling, instruments, data collection, analysis and ethics.',
      '7. **Defend your proposal** — revise using panel comments, then secure permissions and ethics clearance.',
      '8. **Collect and analyse data** — follow your instrument strictly; keep raw data; compute or code.',
      '9. **Write Chapters 4 and 5** — present results, discuss against literature, conclude and recommend.',
      '10. **Final defense and final paper** — proofread, format references in APA 7, submit.',
      '',
      '### Suggested timeline (school year)',
      '- Weeks 1–3: topic, literature, gap. Weeks 4–6: Chapters 1–3 and proposal defense.',
      '- Weeks 7–10: permissions, pilot test, data collection. Weeks 11–13: analysis and Chapters 4–5.',
      '- Weeks 14–16: revisions, final defense and final copy.',
      '',
      '### Where to do each step in ResearchMate',
      '- Discover: **Real-World Problems, Topic Packs, Topic Discovery**. Research: **Literature Explorer, RRL Builder, RRS Explorer, Gap Finder**. Plan: **Question Generator, Methodology, Proposal Builder**. Finish: **Writing Assistant, Citation Manager, Export & Backup**.',
    ],
    actions: [{ label: 'Start with real-world problems', to: '/problems' }, { label: 'Browse packs', to: '/packs' }, { label: 'Proposal Builder', to: '/proposal' }],
    followUps: ['How do I choose a research topic?', 'What is the first chapter of a research paper?', 'How do I write a research title?'],
    hideSources: true,
  }
}

function handleGeneral(ctx: GuideContext): Draft {
  const pack = ctx.packs[0]
  const body = [
    '## I want to make sure I answer the right question',
    'I could not match your message to a specific research task yet. Here is what I can do immediately:',
    '- **Titles and topics** — *"Suggest a research title about [topic] among [respondents]"*',
    '- **Problems, objectives and questions** — *"How do I write a Statement of the Problem?"*',
    '- **Methodology** — *"Qualitative or quantitative?"*, *"What sample size for 300 students?"*',
    '- **Sources** — *"Find recent studies about [topic]"*, *"What are the research gaps in [topic]?"*',
    '- **News** — *"Latest news about floods in the Philippines"*',
    '- **Citations and writing** — *"APA 7 example for a journal article"*, *"How do I write the RRL?"*',
  ]
  if (pack) body.push('', `Your question seems related to the **${pack.title}** pack — ask me about its sources, gaps, methods or titles, or open the pack to explore it.`)
  if (ctx.liveSources.length) body.push('', '### Live records I found for your query', ...ctx.liveSources.slice(0, 4).map((s) => `- ${shortAuthors(s.authors)} (${s.year ?? 'n.d.'}). ${s.title}. *${s.venue ?? 'Venue not stated'}*.`))
  body.push('', 'If you are asking a general knowledge question outside research methods, the offline Smart Guide may not have a verified answer. Connect a free Google Gemini key in **Settings** for open-ended answers, or rephrase your question with a bit more detail.')
  return {
    body,
    actions: [{ label: 'Browse Topic Packs', to: '/packs' }, { label: 'Real-World Problems', to: '/problems' }, { label: 'AI Settings', to: '/settings' }],
    followUps: QUICK_PROMPTS.slice(0, 4),
  }
}

/* ------------------------------------------------------------------ */
/*  Public entry point                                                 */
/* ------------------------------------------------------------------ */

const FIL_KEY: Partial<Record<GuideIntent, string>> = {
  greeting: 'greeting',
  capabilities: 'capabilities',
  topic: 'title',
  problems: 'ideas',
  problem: 'problem',
  objectives: 'objectives',
  questions: 'questions',
  variables: 'variables',
  methodology: 'methodology',
  sampling: 'sampling',
  instrument: 'instrument',
  analysis: 'analysis',
  rrl: 'rrl',
  rrs: 'rrl',
  gap: 'gap',
  framework: 'framework',
  citation: 'citation',
  literature: 'literature',
  news: 'news',
  writing: 'writing',
  defense: 'defense',
  ethics: 'ethics',
  aitools: 'aitools',
  pack: 'concept',
  concept: 'concept',
  process: 'ideas',
  general: 'fallback',
}

/** Build the final reply using only verified/curated/live sources. */
export function runGuide(ctx: GuideContext): GuideReply {
  const intent = detectIntent(ctx.text)
  let draft: Draft
  switch (intent) {
    case 'greeting': draft = handleGreeting(ctx); break
    case 'thanks': draft = handleThanks(); break
    case 'capabilities': draft = handleCapabilities(ctx); break
    case 'topic': draft = handleTopic(ctx); break
    case 'problems': draft = handleProblems(ctx); break
    case 'problem': draft = handleProblemStatement(ctx); break
    case 'objectives': draft = handleObjectives(ctx); break
    case 'questions': draft = handleQuestions(ctx); break
    case 'variables': draft = handleVariables(ctx); break
    case 'methodology': draft = handleMethodology(ctx); break
    case 'sampling': draft = handleSampling(ctx); break
    case 'instrument': draft = handleInstrument(ctx); break
    case 'analysis': draft = handleAnalysis(ctx); break
    case 'rrl': draft = handleRrl(ctx); break
    case 'rrs': draft = handleRrs(ctx); break
    case 'gap': draft = handleGap(ctx); break
    case 'framework': draft = handleFramework(ctx); break
    case 'citation': draft = handleCitation(ctx); break
    case 'literature': draft = handleLiterature(ctx); break
    case 'news': draft = handleNews(ctx); break
    case 'writing': draft = handleWriting(ctx); break
    case 'defense': draft = handleDefense(ctx); break
    case 'ethics': draft = handleEthics(ctx); break
    case 'aitools': draft = handleAiTools(); break
    case 'pack': draft = handlePack(ctx); break
    case 'concept': draft = handleConcept(ctx); break
    case 'process': draft = handleProcess(); break
    default: draft = handleGeneral(ctx); break
  }

  // Grounded source cards: curated hits first, then live OpenAlex records.
  const sources: AssistantSource[] = []
  const seen = new Set<string>()
  const add = (s: AssistantSource) => {
    const key = (s.doi ?? s.id ?? s.title).toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    sources.push(s)
  }
  if (!draft.hideSources) {
    const packForConcept = intent === 'pack' || (intent === 'concept' && ctx.packs[0])
    if (packForConcept && ctx.packs[0]) {
      const inPack = ctx.curatedHits.filter((h) => h.pack.id === ctx.packs[0].id)
      const chosen = inPack.length ? inPack : ctx.packs[0].sources.slice(0, 4).map((source) => ({ pack: ctx.packs[0], source, score: 0 }))
      chosen.slice(0, 4).forEach((h) => add(curatedToAssistantSource(h.source, h.pack.id)))
    } else {
      ctx.curatedHits.slice(0, 4).forEach((h) => add(curatedToAssistantSource(h.source, h.pack.id)))
    }
    ctx.liveSources.slice(0, intent === 'literature' ? 6 : 3).forEach((s) => add({
      id: s.id,
      title: s.title,
      authors: s.authors,
      year: s.year,
      venue: s.venue,
      doi: s.doi,
      url: s.url ?? (s.doi ? 'https://doi.org/' + s.doi : undefined),
      abstract: s.abstract,
      provider: s.provider,
    }))
  }

  const articles = intent === 'news' || draft.hideSources ? [] : ctx.liveArticles.slice(0, 3).map((a) => ({ title: a.title, link: a.link, source: a.source, date: a.date }))

  let text = draft.body.join('\n').trim()
  if (isFilipino(ctx.text) && FIL_KEY[intent]) {
    const lead = FIL_LEADS[FIL_KEY[intent]]
    if (lead) text = `**${lead}**\n\n${text}`
    if (intent !== 'greeting' && intent !== 'thanks' && draft.hideSources === undefined) {
      text += '\n\n---\n*Tip: The built-in Smart Guide writes detailed answers in English. For a full Filipino or Bisaya answer, connect a free AI provider in Settings.*'
    }
  }

  return {
    text,
    sources,
    articles,
    actions: draft.actions ?? [],
    followUps: draft.followUps ?? [],
  }
}
