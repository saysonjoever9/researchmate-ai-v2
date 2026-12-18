import { useState } from 'react'
const M = [
 { n:'Descriptive survey', a:'Quantitative', use:'Describe the level or extent of something in a group.', s:'Random or stratified sampling; size from a formula your school accepts.', i:'Questionnaire with Likert scales.', d:'Frequency, percentage, mean, standard deviation.' },
 { n:'Correlational', a:'Quantitative', use:'Check whether two variables are related, without manipulating them.', s:'Random sampling; larger samples give more stable correlations.', i:'Validated scales for each variable.', d:'Pearson r or Spearman rho.' },
 { n:'Comparative', a:'Quantitative', use:'Compare groups on a variable.', s:'Comparable groups of reasonable size.', i:'Same instrument for all groups.', d:'t-test, ANOVA, or non-parametric equivalents.' },
 { n:'Experimental / quasi-experimental', a:'Quantitative', use:'Test the effect of an intervention.', s:'Random assignment (true) or intact groups (quasi).', i:'Pretest and posttest.', d:'Paired t-test, ANCOVA.' },
 { n:'Case study', a:'Qualitative', use:'Study one case in depth in its real context.', s:'Purposive selection of an information-rich case.', i:'Interviews, documents, observation.', d:'Thematic analysis, triangulation.' },
 { n:'Phenomenology', a:'Qualitative', use:'Understand the lived experience of a phenomenon.', s:'Purposive; often 5–15 participants until saturation.', i:'Semi-structured interview guide.', d:'Colaizzi or interpretative phenomenological analysis.' },
 { n:'Explanatory sequential', a:'Mixed Methods', use:'Explain survey results through follow-up interviews.', s:'Survey sample, then purposive interview subset.', i:'Questionnaire plus interview guide.', d:'Statistics, then thematic analysis, then integration.' },
 { n:'Developmental', a:'Mixed Methods', use:'Design and evaluate a product, system or material.', s:'Expert evaluators and target users.', i:'Evaluation rubrics such as ISO 25010 for software.', d:'Weighted mean of evaluation scores plus feedback.' },
]
export default function Methodology() {
  const [a, setA] = useState('')
  return <div><h1 className="text-2xl font-semibold">Research Methodology</h1>
    <p className="text-sm text-muted mt-1 max-w-2xl">No design fits every study. Start from your research question, then choose the design that can answer it with the time and respondents you actually have.</p>
    <div className="flex flex-wrap gap-2 mt-5">{['', 'Quantitative', 'Qualitative', 'Mixed Methods'].map(x => <button key={x} className={`btn ${a === x ? 'border-accent text-accent' : ''}`} onClick={() => setA(x)}>{x || 'All'}</button>)}</div>
    <div className="grid md:grid-cols-2 gap-3 mt-4">{M.filter(m => !a || m.a === a).map(m => <div key={m.n} className="card p-4 text-sm"><h2 className="font-medium text-base">{m.n}</h2><p className="text-xs text-muted">{m.a}</p>
      <dl className="grid gap-1.5 mt-3">{[['Use when', m.use], ['Sampling', m.s], ['Instruments', m.i], ['Analysis', m.d]].map(([k, v]) => <div key={k}><dt className="font-medium inline">{k}: </dt><dd className="inline text-muted">{v}</dd></div>)}</dl></div>)}</div>
    <div className="card p-4 mt-4 text-sm"><h2 className="font-medium">Ethical considerations for any design</h2><p className="text-muted mt-1">Get informed consent (and parental consent for minors), keep responses confidential, let participants withdraw anytime, and get ethics or adviser approval before collecting data.</p></div></div>
}
