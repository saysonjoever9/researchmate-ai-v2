import { LayoutGrid, MessageSquare, Compass, Lightbulb, SearchCheck, BookOpen, Layers, FileSearch, HelpCircle, FlaskConical, FileText, Quote, Library, FolderKanban, PenLine, GraduationCap, Settings, DatabaseBackup, type LucideIcon } from 'lucide-react'
export interface NavItem { to: string; label: string; icon: LucideIcon; built: boolean; desc: string }
export const NAV: NavItem[] = [
 { to:'/', label:'Overview', icon:LayoutGrid, built:true, desc:'' },
 { to:'/topics', label:'Topic Discovery', icon:Compass, built:true, desc:'' },
 { to:'/gaps', label:'Research Gap Finder', icon:SearchCheck, built:true, desc:'Find potential gaps across retrieved sources.' },
 { to:'/literature', label:'Literature Explorer', icon:BookOpen, built:true, desc:'' },
 { to:'/rrl', label:'RRL Builder', icon:Layers, built:true, desc:'Organize literature into thematic matrices.' },
 { to:'/rrs', label:'RRS Explorer', icon:FileSearch, built:true, desc:'Compare related empirical studies.' },
 { to:'/questions', label:'Research Question Generator', icon:HelpCircle, built:true, desc:'Draft descriptive, comparative and correlational questions.' },
 { to:'/methodology', label:'Research Methodology', icon:FlaskConical, built:true, desc:'Choose designs, sampling and instruments.' },
 { to:'/assistant', label:'AI Research Assistant', icon:MessageSquare, built:true, desc:'Ask about titles, problems, methods and sampling.' },
 { to:'/writing', label:'Writing Assistant', icon:PenLine, built:true, desc:'Check tone, long sentences and absolute claims.' },
 { to:'/proposal', label:'Proposal Builder', icon:FileText, built:true, desc:'Draft and download a chapter-by-chapter research proposal.' },
 { to:'/citations', label:'Citation Manager', icon:Quote, built:true, desc:'Format and manage APA 7 citations.' },
 { to:'/library', label:'Research Library', icon:Library, built:true, desc:'' },
 { to:'/projects', label:'My Projects', icon:FolderKanban, built:true, desc:'' },
 { to:'/resources', label:'Academic Resources', icon:GraduationCap, built:true, desc:'Curated guides and official repositories.' },
 { to:'/backup', label:'Export & Backup', icon:DatabaseBackup, built:true, desc:'Download your citations, projects and full workspace backup.' },
 { to:'/settings', label:'Settings', icon:Settings, built:true, desc:'' },
]
