/** Static knowledge used by the offline Smart Guide (no network or API key needed). */

export const GAP_TYPES: { type: string; hint: string }[] = [
  { type: 'Knowledge', hint: 'A concept, mechanism or outcome that studies have not yet explained or measured.' },
  { type: 'Methodological', hint: 'Previous studies used weak or limited designs (e.g., only surveys, small samples, no control group).' },
  { type: 'Population', hint: 'A group (e.g., senior high school learners, TVET trainees, women farmers, PWDs) that is rarely studied.' },
  { type: 'Geographic', hint: 'The study has not been done in your locality, region or country.' },
  { type: 'Technological', hint: 'A new tool or system (e.g., AI tutor, mobile app, sensor) has not been tested or evaluated.' },
  { type: 'Theoretical', hint: 'Existing theories have not been tested or extended in your context.' },
  { type: 'Contradictory findings', hint: 'Studies disagree, so your study can test which result holds in a new setting.' },
]

export const STAT_GUIDE: { goal: string; test: string }[] = [
  { goal: 'Describe the level or extent of a variable (Likert scale)', test: 'Frequency, percentage, mean, standard deviation (weighted mean).' },
  { goal: 'Compare two independent groups', test: 'Independent-samples t-test (Mann–Whitney U if normality is violated).' },
  { goal: 'Compare three or more groups', test: 'One-way ANOVA (Kruskal–Wallis if not normal); post-hoc test to locate differences.' },
  { goal: 'Test relationship between two continuous variables', test: 'Pearson r; Spearman rho for ordinal or non-normal data.' },
  { goal: 'Test relationship between categorical variables', test: 'Chi-square test of independence (Fisher\'s exact for small cells).' },
  { goal: 'Predict an outcome from several variables', test: 'Multiple linear regression (binary outcome: logistic regression; count: Poisson/negative binomial).' },
  { goal: 'Test mediation (X → M → Y)', test: 'PROCESS macro Model 4, SEM, or path analysis with bootstrapped indirect effects.' },
  { goal: 'Check instrument validity and reliability', test: 'Expert content validation, pilot test, Cronbach\'s alpha, item-total correlations, KMO & Bartlett\'s test, EFA or CFA.' },
  { goal: 'Analyse interviews or focus groups', test: 'Thematic analysis or content analysis (coding → categories → themes); Colaizzi for phenomenology; triangulate sources.' },
]

export const METHOD_GUIDE: { ask: string; design: string; note: string }[] = [
  { ask: 'What is the level / extent / profile of something?', design: 'Descriptive survey', note: 'Survey with validated or researcher-made questionnaire; report frequencies, means and SD.' },
  { ask: 'Do groups differ?', design: 'Comparative (ex post facto) design', note: 'Needs a clear grouping variable such as sex, grade level or school type.' },
  { ask: 'Are two or more variables related?', design: 'Descriptive-correlational design', note: 'Correlation is not causation; control or measure confounding variables.' },
  { ask: 'What is the effect of an intervention or programme?', design: 'Experimental or quasi-experimental (pretest–posttest)', note: 'True experiments use random assignment; quasi-experiments use intact groups with a comparison group.' },
  { ask: 'What is the meaning or lived experience of a phenomenon?', design: 'Phenomenology', note: 'Purposive sample (often 5–15 until saturation); in-depth semi-structured interviews.' },
  { ask: 'How does one case work in depth in context?', design: 'Case study (single or multiple)', note: 'Multiple data sources: interviews, documents, observation; within-case and cross-case analysis.' },
  { ask: 'How do people interact or create meaning in a group or culture?', design: 'Ethnography or narrative inquiry', note: 'Prolonged fieldwork or story analysis.' },
  { ask: 'How do I explain survey results more deeply?', design: 'Explanatory sequential mixed methods', note: 'Quantitative phase first, then purposive interviews to explain surprising results.' },
  { ask: 'How do I design and evaluate a product or system?', design: 'Developmental / design and development research', note: 'Add expert evaluation rubric (e.g., ISO 25010 for software) and user testing.' },
]

export const VARIABLE_EXAMPLES: Record<string, string> = {
  'ai-education': 'Example: IV = AI literacy and frequency of generative AI use; DV = academic performance or writing quality; mediator = critical thinking; moderator = teacher feedback. Hypothesis: H₀ — There is no significant relationship between AI literacy and academic performance among college students.',
  'crop-disease': 'Example: IV = use of a mobile plant-disease classifier (or model type: CNN vs. transfer learning); DV = diagnostic accuracy, or farmers\' detection accuracy and yield loss; moderator = farmer experience. Hypothesis: H₀ — There is no significant difference in diagnostic accuracy between the mobile app and farmers\' visual diagnosis.',
  'telemedicine': 'Example: IV = telemedicine awareness, internet connectivity and initial trust; DV = intention to use or utilisation of teleconsultation; moderator = age group. Hypothesis: H₀ — There is no significant relationship between initial trust and intention to use telemedicine among older adults.',
  'plastic-pollution': 'Example: IV = knowledge, attitude and household income; DV = solid waste segregation practice or volume of single-use plastic; mediator = perceived convenience. Hypothesis: H₀ — There is no significant relationship between knowledge and waste segregation practice among coastal households.',
  'ewallet-msme': 'Example (extended TAM/UTAUT): IV = perceived usefulness, perceived ease of use, social influence, trust and facilitating conditions; DV = behavioural intention to use e-wallets; moderator = age or business size. Hypothesis: H₀ — Perceived usefulness has no significant effect on MSME owners\' intention to use e-wallets.',
  'mental-health': 'Example: IV = academic stress (or self-inflicted stress, workload); DV = depression, anxiety and stress symptoms or quality of life; mediator = coping strategies; moderator = year level. Hypothesis: H₀ — Academic stress is not a significant predictor of mental health among undergraduate students.',
  'flood-resilience': 'Example: IV = flood risk perception, prior flood experience and socio-economic status; DV = household disaster preparedness; mediator = social capital. Hypothesis: H₀ — Flood risk perception is not significantly related to household disaster preparedness.',
  'social-media': 'Example: IV = social media multitasking and purpose of use (academic vs. non-academic); mediator = attention control; DV = academic performance (GPA). Hypothesis: H₀ — Attention control does not mediate the relationship between social media multitasking and academic performance.',
  'climate-smart-rice': 'Example: IV = climate change awareness, access to credit, extension contact and farm size; DV = adoption of climate-smart practices (or rice yield/income); moderator = upland vs. lowland farm type. Hypothesis: H₀ — Climate change awareness does not significantly predict the adoption of climate-smart rice farming practices.',
  'cybersecurity': 'Example (Protection Motivation Theory): IV = threat severity, perceived susceptibility, response efficacy and self-efficacy; DV = cybersecurity practices (password hygiene, two-factor authentication, phishing caution); mediator = protection motivation. Hypothesis: H₀ — Cybercrime knowledge is not significantly related to cybersecurity practices among junior high school students.',
}

export const THEORY_BY_PACK: Record<string, string> = {
  'ai-education': 'Technology Acceptance Model (TAM; Davis, 1989) or UTAUT (Venkatesh et al., 2003) for AI adoption; TPACK for teacher knowledge; AI literacy frameworks for student competence.',
  'crop-disease': 'Diffusion of Innovations (Rogers) for farmer adoption of mobile apps; TAM/UTAUT for perceived usefulness and ease of use of the classifier.',
  'telemedicine': 'TAM/UTAUT and initial trust for intention to use telemedicine (as in Gallardo et al., 2024); Andersen\'s behavioural model for access and utilisation.',
  'plastic-pollution': 'Theory of Planned Behaviour (attitude, subjective norm, perceived behavioural control) or KAP framework; Integrated Solid Waste Management as a conceptual model.',
  'ewallet-msme': 'TAM (Davis, 1989) and UTAUT/UTAUT2 (Venkatesh et al., 2003) — both are discussed in this pack; add trust and digital consumer protection for fraud studies.',
  'mental-health': 'Transactional model of stress and coping (Lazarus & Folkman) — stressor → appraisal → coping → outcome; Andersen\'s behavioural model for help-seeking; stressor–strain–outcome thinking.',
  'flood-resilience': 'Protective Action Decision Model (used by Yin et al., 2021) for risk perception → preparedness; community-based disaster risk reduction and climate change adaptation integration (Allen, 2006; Gero et al., 2011).',
  'social-media': 'Self-regulation and attention control (Kokoç, 2021) as the mechanism; Theory of Planned Behaviour for study-habit intentions; media multitasking theory.',
  'climate-smart-rice': 'Diffusion of Innovations or Protection Motivation Theory for adoption; climate-smart agriculture framework linking awareness → adoption → productivity and income (Makate et al., 2019).',
  'cybersecurity': 'Protection Motivation Theory (PMT), Theory of Planned Behaviour, General Deterrence Theory and TAM — the four dominant theories identified in the systematic review by Lebek et al. (2014).',
}

export const APA_EXAMPLES: { kind: string; example: string }[] = [
  { kind: 'Journal article', example: 'Author, A. A., & Author, B. B. (Year). Title of the article in sentence case. Journal Name, Volume(Issue), pages. https://doi.org/xxxx' },
  { kind: 'Book', example: 'Author, A. A. (Year). Title of work: Capital letter also for subtitle. Publisher.' },
  { kind: 'Webpage', example: 'Organization or Author. (Year, Month Day). Title of page. Site Name. URL' },
  { kind: 'Thesis or dissertation', example: 'Author, A. A. (Year). Title of thesis [Unpublished master\'s thesis]. Name of University.' },
  { kind: 'AI tool (check school policy)', example: 'Tool name. (Year, Month Day). Title of chat or prompt [Large language model]. Version. URL — also keep a copy of your prompts and disclose use.' },
]

/** Short Filipino/Cebuano lead-ins shown when the student writes in Filipino or Bisaya. */
export const FIL_LEADS: Record<string, string> = {
  greeting: 'Kumusta! Ako ang iyong ResearchMate AI assistant.',
  capabilities: 'Narito ang mga kayang gawin ng assistant para sa iyong pananaliksik.',
  title: 'Narito ang mga halimbawang pamagat ng pananaliksik. Maaari mong baguhin ang mga ito.',
  topic: 'Narito ang mga halimbawang paksa at pamagat. Maaari mong baguhin ang mga ito.',
  problem: 'Narito ang gabay at template para sa statement of the problem.',
  objectives: 'Narito ang gabay at mga halimbawang layunin ng pag-aaral.',
  questions: 'Narito ang mga halimbawang research questions na naaayon sa iyong antas.',
  variables: 'Narito ang paliwanag tungkol sa mga variable at hypothesis.',
  methodology: 'Narito ang gabay sa pagpili ng research design at methodology.',
  sampling: 'Narito ang gabay sa pagpili ng respondents at sample size.',
  instrument: 'Narito ang gabay sa paggawa at pag-validate ng questionnaire o interview guide.',
  analysis: 'Narito ang gabay sa statistical treatment at data analysis.',
  rrl: 'Narito ang gabay sa pagsulat ng RRL at RRS.',
  gap: 'Narito ang gabay sa paghahanap at pagsulat ng research gap.',
  framework: 'Narito ang gabay sa theoretical at conceptual framework.',
  citation: 'Narito ang mga halimbawa ng APA 7 citation.',
  writing: 'Narito ang gabay sa pagsulat ng bawat bahagi ng pananaliksik.',
  defense: 'Narito ang mga dapat ihanda para sa thesis defense.',
  ethics: 'Narito ang mga ethical considerations bago mangalap ng datos.',
  aitools: 'Narito ang gabay sa responsable at epektibong paggamit ng AI sa pananaliksik.',
  ideas: 'Narito ang mga paksa at real-world problems na maaari mong pag-aralan.',
  concept: 'Narito ang impormasyon mula sa aking curated na kaalaman.',
  literature: 'Narito ang mga sanggunian at paraan upang makahanap ng kaugnay na literatura.',
  news: 'Narito ang mga pinakabagong balita mula sa aking mga news feed.',
  fallback: 'Narito ang aking tugon. Kung gusto mo ng mas detalyadong sagot sa Filipino, magdagdag ng AI key sa Settings.',
}

export const QUICK_PROMPTS: string[] = [
  'Suggest a research title about social media use among Grade 11 students',
  'How do I write a Statement of the Problem?',
  'Find recent studies about AI literacy in education',
  'What are the research gaps in climate-smart rice farming?',
  'What is the latest news about floods in the Philippines?',
  'Qualitative or quantitative: which design fits my question?',
  'How do I compute sample size using Slovin\'s formula?',
  'Give me a conceptual framework for e-wallet adoption',
]
