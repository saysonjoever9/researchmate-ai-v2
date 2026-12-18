import type { FeedChannel, FeedDef } from '../types'

export interface ChannelMeta {
  id: FeedChannel
  label: string
  shortLabel: string
  description: string
  /** Tailwind classes for badges/accents (literal strings so Tailwind can scan them). */
  badge: string
  dot: string
}

export const CHANNELS: ChannelMeta[] = [
  { id: 'ai-tech', label: 'AI & Technology', shortLabel: 'AI & Tech', description: 'AI research, computing and innovation news from MIT, Nature, arXiv and more.', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500' },
  { id: 'education', label: 'Education & Learning', shortLabel: 'Education', description: 'Teaching, higher education and learning science coverage.', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  { id: 'health', label: 'Health & Medicine', shortLabel: 'Health', description: 'Global health, clinical research and health policy updates.', badge: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  { id: 'environment', label: 'Environment & Agriculture', shortLabel: 'Environment', description: 'Climate, food, agriculture and conservation reporting.', badge: 'bg-lime-50 text-lime-700 border-lime-200', dot: 'bg-lime-500' },
  { id: 'philippines', label: 'Philippines & Community', shortLabel: 'Philippines', description: 'National news from Rappler, Philstar and Inquirer for local research context.', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
]

export const CHANNEL_MAP: Record<FeedChannel, ChannelMeta> = Object.fromEntries(
  CHANNELS.map((c) => [c.id, c]),
) as Record<FeedChannel, ChannelMeta>

/**
 * Curated catalog of RSS/Atom feeds.
 * Every URL below was checked to return a valid feed with recent items.
 * Dead or bot-protected feeds are deliberately excluded so students do not hit errors.
 */
export const FEEDS: FeedDef[] = [
  /* ---------------- AI & Technology ---------------- */
  {
    id: 'mit-ai', title: 'MIT News — Artificial Intelligence', url: 'https://news.mit.edu/rss/topic/artificial-intelligence2',
    source: 'MIT News', channel: 'ai-tech', site: 'https://news.mit.edu/topic/artificial-intelligence2',
    description: 'Research stories on AI, machine learning and computing from MIT.', tags: ['AI', 'research', 'innovation'],
  },
  {
    id: 'techreview-ai', title: 'MIT Technology Review — AI', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed',
    source: 'MIT Technology Review', channel: 'ai-tech', site: 'https://www.technologyreview.com/topic/artificial-intelligence/',
    description: 'Explainer and analysis articles on AI and society.', tags: ['AI', 'analysis', 'society'],
  },
  {
    id: 'sd-tech', title: 'ScienceDaily — Computers & Math', url: 'https://www.sciencedaily.com/rss/computers_math.xml',
    source: 'ScienceDaily', channel: 'ai-tech', site: 'https://www.sciencedaily.com/news/computers_math/',
    description: 'Accessible summaries of new computing, AI and cybersecurity studies.', tags: ['computing', 'AI', 'cybersecurity'],
  },
  {
    id: 'physorg', title: 'Phys.org', url: 'https://phys.org/rss-feed/',
    source: 'Phys.org', channel: 'ai-tech', site: 'https://phys.org/',
    description: 'Science and technology research news across disciplines.', tags: ['science', 'technology', 'research'],
  },
  {
    id: 'arxiv-ai', title: 'arXiv — Artificial Intelligence (cs.AI)', url: 'https://rss.arxiv.org/rss/cs.AI',
    source: 'arXiv', channel: 'ai-tech', site: 'https://arxiv.org/list/cs.AI/recent',
    description: 'Daily preprints in artificial intelligence. Preprints are not peer-reviewed.', tags: ['preprints', 'AI'],
  },
  {
    id: 'arxiv-lg', title: 'arXiv — Machine Learning (cs.LG)', url: 'https://rss.arxiv.org/rss/cs.LG',
    source: 'arXiv', channel: 'ai-tech', site: 'https://arxiv.org/list/cs.LG/recent',
    description: 'Daily machine learning preprints. Preprints are not peer-reviewed.', tags: ['preprints', 'machine learning'],
  },
  {
    id: 'google-ai', title: 'Google Blog — AI', url: 'https://blog.google/technology/ai/rss/',
    source: 'Google', channel: 'ai-tech', site: 'https://blog.google/technology/ai/',
    description: 'Product and research announcements about Google AI tools such as Gemini.', tags: ['industry', 'AI', 'tools'],
  },
  {
    id: 'openai-news', title: 'OpenAI News', url: 'https://openai.com/news/rss.xml',
    source: 'OpenAI', channel: 'ai-tech', site: 'https://openai.com/news/',
    description: 'Official announcements, safety updates and research from OpenAI.', tags: ['industry', 'AI', 'ChatGPT'],
  },
  {
    id: 'nature', title: 'Nature — Latest Research', url: 'https://www.nature.com/nature.rss',
    source: 'Nature', channel: 'ai-tech', site: 'https://www.nature.com/nature/',
    description: 'Latest papers and news from the journal Nature.', tags: ['science', 'research'],
  },
  {
    id: 'mit-news', title: 'MIT News', url: 'https://news.mit.edu/rss/feed',
    source: 'MIT News', channel: 'ai-tech', site: 'https://news.mit.edu/',
    description: 'All MIT research and campus news.', tags: ['research', 'innovation'],
  },

  /* ---------------- Education ---------------- */
  {
    id: 'sd-edu', title: 'ScienceDaily — Educational Psychology', url: 'https://www.sciencedaily.com/rss/mind_brain/educational_psychology.xml',
    source: 'ScienceDaily', channel: 'education', site: 'https://www.sciencedaily.com/news/mind_brain/educational_psychology/',
    description: 'New studies on learning, memory, motivation and student wellbeing.', tags: ['education', 'psychology', 'learning'],
  },
  {
    id: 'insidehe', title: 'Inside Higher Ed', url: 'https://www.insidehighered.com/rss.xml',
    source: 'Inside Higher Ed', channel: 'education', site: 'https://www.insidehighered.com/',
    description: 'News and opinion on colleges, universities and higher education policy.', tags: ['higher education', 'policy'],
  },
  {
    id: 'edsurge', title: 'EdSurge', url: 'https://www.edsurge.com/articles_rss',
    source: 'EdSurge', channel: 'education', site: 'https://www.edsurge.com/',
    description: 'Reporting on education technology, teaching practice and equity.', tags: ['edtech', 'teaching', 'equity'],
  },
  {
    id: 'conversation', title: 'The Conversation', url: 'https://theconversation.com/articles.atom',
    source: 'The Conversation', channel: 'education', site: 'https://theconversation.com/',
    description: 'Articles written by academics and edited by journalists across fields.', tags: ['analysis', 'research', 'society'],
  },

  /* ---------------- Health ---------------- */
  {
    id: 'who', title: 'WHO News', url: 'https://www.who.int/rss-feeds/news-english.xml',
    source: 'World Health Organization', channel: 'health', site: 'https://www.who.int/news-room',
    description: 'Official global health news, outbreaks and policy statements.', tags: ['global health', 'policy', 'public health'],
  },
  {
    id: 'sd-health', title: 'ScienceDaily — Health & Medicine', url: 'https://www.sciencedaily.com/rss/health_medicine.xml',
    source: 'ScienceDaily', channel: 'health', site: 'https://www.sciencedaily.com/news/health_medicine/',
    description: 'Summaries of new health and medical research.', tags: ['health', 'medicine', 'research'],
  },
  {
    id: 'medicalxpress', title: 'Medical Xpress', url: 'https://medicalxpress.com/rss-feed/',
    source: 'Medical Xpress', channel: 'health', site: 'https://medicalxpress.com/',
    description: 'Medical research news across diseases, public health and treatment.', tags: ['medicine', 'research'],
  },
  {
    id: 'statnews', title: 'STAT News', url: 'https://www.statnews.com/feed/',
    source: 'STAT', channel: 'health', site: 'https://www.statnews.com/',
    description: 'Health, medicine and life sciences journalism.', tags: ['health', 'biotech', 'policy'],
  },
  {
    id: 'kff', title: 'KFF Health News', url: 'https://kffhealthnews.org/feed/',
    source: 'KFF Health News', channel: 'health', site: 'https://kffhealthnews.org/',
    description: 'Non-profit health policy and public health reporting.', tags: ['health policy', 'public health'],
  },

  /* ---------------- Environment & Agriculture ---------------- */
  {
    id: 'sd-earth', title: 'ScienceDaily — Earth & Climate', url: 'https://www.sciencedaily.com/rss/earth_climate.xml',
    source: 'ScienceDaily', channel: 'environment', site: 'https://www.sciencedaily.com/news/earth_climate/',
    description: 'Climate, hazards, oceans and earth science research summaries.', tags: ['climate', 'environment', 'hazards'],
  },
  {
    id: 'sd-plants', title: 'ScienceDaily — Plants & Animals', url: 'https://www.sciencedaily.com/rss/plants_animals.xml',
    source: 'ScienceDaily', channel: 'environment', site: 'https://www.sciencedaily.com/news/plants_animals/',
    description: 'Agriculture, crops, ecology and biology research summaries.', tags: ['agriculture', 'biology', 'crops'],
  },
  {
    id: 'sd-agri', title: 'ScienceDaily — Agriculture & Food', url: 'https://www.sciencedaily.com/rss/plants_animals/agriculture_and_food.xml',
    source: 'ScienceDaily', channel: 'environment', site: 'https://www.sciencedaily.com/news/plants_animals/agriculture_and_food/',
    description: 'Food production, farming technology and crop science research.', tags: ['agriculture', 'food', 'farming'],
  },
  {
    id: 'mongabay', title: 'Mongabay', url: 'https://news.mongabay.com/feed/',
    source: 'Mongabay', channel: 'environment', site: 'https://news.mongabay.com/',
    description: 'Environmental science and conservation news, with strong Asia-Pacific coverage.', tags: ['environment', 'conservation', 'Asia'],
  },
  {
    id: 'carbonbrief', title: 'Carbon Brief', url: 'https://www.carbonbrief.org/feed/',
    source: 'Carbon Brief', channel: 'environment', site: 'https://www.carbonbrief.org/',
    description: 'Data-driven climate science, policy and energy journalism.', tags: ['climate', 'energy', 'policy'],
  },
  {
    id: 'insideclimate', title: 'Inside Climate News', url: 'https://insideclimatenews.org/feed/',
    source: 'Inside Climate News', channel: 'environment', site: 'https://insideclimatenews.org/',
    description: 'Investigative reporting on climate, environment and justice.', tags: ['climate', 'investigation'],
  },
  {
    id: 'unnews', title: 'UN News', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml',
    source: 'United Nations', channel: 'environment', site: 'https://news.un.org/',
    description: 'Global news on development, climate, health and humanitarian issues.', tags: ['global', 'development', 'SDGs'],
  },
  {
    id: 'sd-society', title: 'ScienceDaily — Science & Society', url: 'https://www.sciencedaily.com/rss/science_society.xml',
    source: 'ScienceDaily', channel: 'environment', site: 'https://www.sciencedaily.com/news/science_society/',
    description: 'Research on education, society, economics and public policy.', tags: ['society', 'education', 'policy'],
  },

  /* ---------------- Philippines ---------------- */
  {
    id: 'rappler', title: 'Rappler', url: 'https://www.rappler.com/feed/',
    source: 'Rappler', channel: 'philippines', site: 'https://www.rappler.com/',
    description: 'Independent Philippine news, data journalism and explainers.', tags: ['Philippines', 'news', 'data'],
  },
  {
    id: 'philstar', title: 'Philstar — Nation', url: 'https://www.philstar.com/rss/nation',
    source: 'The Philippine Star', channel: 'philippines', site: 'https://www.philstar.com/nation',
    description: 'National news on government, disaster response, health and education.', tags: ['Philippines', 'nation'],
  },
  {
    id: 'inquirer', title: 'Inquirer', url: 'https://www.inquirer.net/fullfeed',
    source: 'Philippine Daily Inquirer', channel: 'philippines', site: 'https://newsinfo.inquirer.net/',
    description: 'Breaking Philippine news across nation, regions, business and technology.', tags: ['Philippines', 'news'],
  },
]

export const FEED_MAP: Record<string, FeedDef> = Object.fromEntries(FEEDS.map((f) => [f.id, f]))

export function getFeed(id: string): FeedDef | undefined {
  return FEED_MAP[id]
}

export function feedsForChannel(channel: FeedChannel | 'all'): FeedDef[] {
  return channel === 'all' ? FEEDS : FEEDS.filter((f) => f.channel === channel)
}

export function feedsForPack(feedIds: string[]): FeedDef[] {
  return feedIds.map(getFeed).filter((f): f is FeedDef => Boolean(f))
}

/** Hosts that the /api/rss proxy is allowed to fetch (prevents SSRF). */
export const ALLOWED_FEED_HOSTS: string[] = Array.from(new Set(FEEDS.map((f) => new URL(f.url).hostname)))
