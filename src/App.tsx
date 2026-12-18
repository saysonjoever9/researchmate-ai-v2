import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import { useLocal } from './hooks/useLocal'
import type { Profile } from './types'
import Onboarding from './pages/Onboarding'; import Overview from './pages/Overview'; import TopicDiscovery from './pages/TopicDiscovery'
import LiteratureExplorer from './pages/LiteratureExplorer'; import ResearchLibrary from './pages/ResearchLibrary'; import MyProjects from './pages/MyProjects'
import Settings from './pages/Settings'; import RRSExplorer from './pages/RRSExplorer'; import QuestionGenerator from './pages/QuestionGenerator'; import Methodology from './pages/Methodology'; import CitationManager from './pages/CitationManager'; import RRLBuilder from './pages/RRLBuilder'; import ResearchGap from './pages/ResearchGap'; import TopicGenerator from './pages/TopicGenerator'; import AcademicResources from './pages/AcademicResources'
import ResearchAssistant from './pages/ResearchAssistant'; import WritingAssistant from './pages/WritingAssistant'; import ProposalBuilder from './pages/ProposalBuilder'; import ExportBackup from './pages/ExportBackup'
export default function App() {
  const [profile, setProfile] = useLocal<Profile | null>('profile', null)
  if (!profile) return <Onboarding onDone={setProfile} />
  return <Routes><Route element={<AppLayout profile={profile} />}>
    <Route index element={<Overview />} />
    <Route path="topics" element={<TopicDiscovery profile={profile} />} />
    <Route path="literature" element={<LiteratureExplorer />} />
    <Route path="questions" element={<QuestionGenerator />} />
    <Route path="methodology" element={<Methodology />} />
    <Route path="citations" element={<CitationManager />} />
    <Route path="rrs" element={<RRSExplorer />} />
    <Route path="library" element={<ResearchLibrary />} />
    <Route path="projects" element={<MyProjects />} />
    <Route path="settings" element={<Settings profile={profile} reset={() => setProfile(null)} />} />
    <Route path="rrl" element={<RRLBuilder />} />
    <Route path="gaps" element={<ResearchGap />} />
    <Route path="generator" element={<TopicGenerator profile={profile} />} />
    <Route path="resources" element={<AcademicResources />} />
    <Route path="assistant" element={<ResearchAssistant profile={profile} />} />
    <Route path="writing" element={<WritingAssistant />} />
    <Route path="proposal" element={<ProposalBuilder />} />
    <Route path="backup" element={<ExportBackup />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes>
}