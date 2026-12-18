import type { Topic } from '../types'
// Virtual catalog: every record is decoded on demand from its index, so the full set is never held in memory.
export const LEVELS = ['Elementary','Junior High School','Senior High School','Technical-Vocational','Undergraduate','Graduate','Doctoral','Professional Researcher']
const POPS = [['Grade 5 pupils','classmates','families'],['Grade 8 students','teachers','parents'],['Grade 12 students','SHS teachers','local residents'],['TVET trainees','trainers','employers'],['college students','faculty members','alumni'],['working professionals','graduate students','administrators'],['institutions','policy makers','practitioners'],['organizations','communities','industry experts']]
export const DISCIPLINES: Record<string,string[]> = {
 'Computer Science':['mobile learning apps','password habits','online misinformation','chatbot use'],
 'Information Technology':['help-desk systems','internet connectivity','cloud storage use','digital record keeping'],
 'Artificial Intelligence':['AI writing tools','image recognition apps','recommendation systems','voice assistants'],
 'Software Engineering':['code review practices','agile routines','app usability','bug reporting'],
 'Healthcare':['handwashing practices','telemedicine use','vaccine awareness','sleep habits'],
 'Nursing':['patient handover','nurse fatigue','medication safety','health teaching'],
 'Education':['reading comprehension','modular learning','classroom feedback','study habits'],
 'Agriculture':['organic fertilizer use','crop yield','urban gardening','irrigation methods'],
 'Engineering':['flood control structures','renewable energy use','material recycling','road safety design'],
 'Business Administration':['social media marketing','micro-enterprise savings','customer loyalty','e-wallet adoption'],
 'Psychology':['academic stress','screen time','peer support','self-esteem'],
 'Social Sciences':['community participation','migration decisions','local traditions','youth volunteerism'],
 'Environmental Science':['plastic waste','air quality','mangrove protection','water conservation'],
 'Communication':['news consumption','short-video platforms','public speaking anxiety','local radio'],
 'Hospitality Management':['service quality','food safety practices','tourist satisfaction','online reviews'],
 'Criminal Justice':['crime prevention programs','community policing','cybercrime awareness','barangay justice'],
 'Mathematics':['problem-solving strategies','math anxiety','manipulatives use','financial literacy'],
 'Natural Sciences':['plant growth conditions','soil quality','insect diversity','water clarity'],
 'Information Systems':['enterprise system adoption','data privacy compliance','dashboard use','inventory systems'],
 'Communication Arts':['campus journalism','podcast listening','visual storytelling','advertising appeals'],
}
type T = { t: string; a: Topic['approach']; d: string; min: number; q: string[] }
const TPL: T[] = [
 { t:'What {pop} know about {s}', a:'Quantitative', d:'Descriptive survey', min:0, q:['What do {pop} know about {s}?','Which aspects of {s} are least understood?'] },
 { t:'How {pop} experience {s}', a:'Qualitative', d:'Descriptive interview study', min:0, q:['How do {pop} describe their experience with {s}?'] },
 { t:'Comparing {s} between two groups of {pop}', a:'Quantitative', d:'Comparative design', min:1, q:['Is there a difference in {s} between the two groups?'] },
 { t:'The relationship between {s} and academic performance of {pop}', a:'Quantitative', d:'Correlational design', min:2, q:['Is {s} significantly related to the performance of {pop}?'] },
 { t:'Lived experiences of {pop} with {s}', a:'Qualitative', d:'Phenomenology', min:4, q:['What meanings do {pop} attach to {s}?'] },
 { t:'Effect of an intervention on {s} among {pop}', a:'Quantitative', d:'Quasi-experimental', min:4, q:['Is there a significant difference in {s} before and after the intervention?'] },
 { t:'Factors influencing {s}: a mixed-methods study of {pop}', a:'Mixed Methods', d:'Explanatory sequential', min:5, q:['Which factors predict {s}?','How do {pop} explain these factors?'] },
 { t:'Toward a framework for {s}: evidence from {pop}', a:'Mixed Methods', d:'Grounded theory with survey validation', min:6, q:['What theoretical model explains {s} among {pop}?'] },
]
const SETTINGS = ['in a public school','in an urban community','in a rural community','in a private institution','in online settings']
type Slot = { lv: number; ds: string; si: number; ti: number; pi: number; st: number }
const slots: { lv: number; tpls: number[] }[] = LEVELS.map((_, lv) => ({ lv, tpls: TPL.map((t, i) => t.min <= lv ? i : -1).filter(i => i >= 0) }))
const DKEYS = Object.keys(DISCIPLINES)
const per = (lv: number) => DKEYS.length * 4 * slots[lv].tpls.length * 3 * SETTINGS.length
export const TOTAL = LEVELS.reduce((s, _, lv) => s + per(lv), 0)
function decode(i: number): Slot {
  let lv = 0; while (i >= per(lv)) { i -= per(lv); lv++ }
  const st = i % 5; i = Math.floor(i / 5); const pi = i % 3; i = Math.floor(i / 3)
  const n = slots[lv].tpls.length; const ti = slots[lv].tpls[i % n]; i = Math.floor(i / n)
  const si = i % 4; const ds = DKEYS[Math.floor(i / 4)]
  return { lv, ds, si, ti, pi, st }
}
export function getTopic(i: number): Topic {
  const { lv, ds, si, ti, pi, st } = decode(i); const s = DISCIPLINES[ds][si], pop = POPS[lv][pi], tp = TPL[ti]
  const f = (x: string) => x.replace('{s}', s).replace('{pop}', pop)
  const title = f(tp.t) + ' ' + SETTINGS[st]
  return { id: 'T' + i.toString().padStart(6, '0'), title: title[0].toUpperCase() + title.slice(1), level: LEVELS[lv], discipline: ds, approach: tp.a, design: tp.d,
    difficulty: lv < 3 ? 'Introductory' : lv < 5 ? 'Moderate' : 'Advanced', respondents: pop, questions: tp.q.map(f), keywords: [s, ds, tp.d] }
}
export interface Filter { q: string; level: string; discipline: string; approach: string }
export function search(f: Filter, page: number, size = 12, sort: 'id' | 'title' | 'difficulty' = 'id') {
  const q = f.q.toLowerCase().trim(); const out: Topic[] = []; let count = 0
  if (sort !== 'id') { const all: Topic[] = []; for (let i = 0; i < TOTAL; i++) { const t = getTopic(i); if ((f.level && t.level !== f.level) || (f.discipline && t.discipline !== f.discipline) || (f.approach && t.approach !== f.approach) || (q && !t.title.toLowerCase().includes(q))) continue; all.push(t) }
    const rank = { Introductory: 0, Moderate: 1, Advanced: 2 }; all.sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : rank[a.difficulty] - rank[b.difficulty]); return { items: all.slice(page * size, page * size + size), count: all.length } }
  for (let i = 0; i < TOTAL; i++) {
    const t = getTopic(i)
    if ((f.level && t.level !== f.level) || (f.discipline && t.discipline !== f.discipline) || (f.approach && t.approach !== f.approach)) continue
    if (q && !t.title.toLowerCase().includes(q)) continue
    if (count >= page * size && out.length < size) out.push(t)
    count++
  }
  return { items: out, count }
}
