import { Link } from 'react-router-dom'
import { Compass, BookOpen, Library, FolderKanban, DatabaseBackup, MessageSquare } from 'lucide-react'
import { TOTAL } from '../data/catalog'
import { useLocal } from '../hooks/useLocal'
import type { Source, Project, Topic } from '../types'
export default function Overview() {
  const [refs] = useLocal<Source[]>('refs', []); const [projects] = useLocal<Project[]>('projects', []); const [favs] = useLocal<Topic[]>('favs', [])
  const actions = [['/topics', Compass, 'Discover research topics', `Browse ${TOTAL.toLocaleString()} template-generated topics by level and discipline.`], ['/literature', BookOpen, 'Find academic sources', 'Search live OpenAlex records or look up a DOI on Crossref.'], ['/assistant', MessageSquare, 'Ask the research assistant', 'Get guidance on titles, problems, methods and sampling.'], ['/library', Library, 'Open your library', 'Copy or download APA 7 citations from saved references.'], ['/projects', FolderKanban, 'Manage projects', 'Keep a topic and notes for each study.'], ['/backup', DatabaseBackup, 'Export and back up your work', 'Download citations, project notes or a full workspace backup.']] as const
  return <div><h1 className="text-2xl font-semibold">Start your research</h1>
    <p className="text-muted mt-1">{projects.length} projects, {refs.length} saved references, {favs.length} saved topics on this device.</p>
    <div className="grid sm:grid-cols-2 gap-3 mt-6">{actions.map(([to, I, t, d]) => <Link key={to} to={to} className="card p-5 hover:border-accent"><I size={20} className="text-accent" /><h2 className="font-medium mt-3">{t}</h2><p className="text-sm text-muted mt-1">{d}</p></Link>)}</div></div>
}
