import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Menu, PanelLeftClose, PanelLeft, X, BookMarked, Search, Download, WifiOff } from 'lucide-react'
import { NAV } from '../navigation/nav'
import { LEVELS } from '../data/catalog'
import type { Profile } from '../types'
import Toast from '../components/shared/Toast'
import CommandSearch from '../components/shared/CommandSearch'
import InstallApp from '../components/shared/InstallApp'
import ThemeToggle from '../components/shared/ThemeToggle'

function useOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => {
    const up = () => setOnline(true); const down = () => setOnline(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  return online
}

export default function AppLayout({ profile }: { profile: Profile }) {
  const [collapsed, setCollapsed] = useState(false); const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false); const [installOpen, setInstallOpen] = useState(false)
  const online = useOnline()
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeInstall = useCallback(() => setInstallOpen(false), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); return }
      const el = e.target as HTMLElement | null
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
      if (e.key === '/' && !typing && !searchOpen && !installOpen) { e.preventDefault(); setSearchOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchOpen, installOpen])

  const links = (mini: boolean) => <nav className="flex flex-col gap-0.5 p-2">{NAV.map(n => (
    <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)} title={n.label}
      className={({ isActive }) => `flex items-center gap-3 rounded-md px-2.5 py-2 text-sm ${isActive ? 'bg-accent/10 text-accent font-medium' : 'text-muted hover:bg-paper hover:text-ink'}`}>
      <n.icon size={17} className="shrink-0" />{!mini && <span className="truncate">{n.label}</span>}
      {!mini && !n.built && <span className="ml-auto text-[11px] text-muted/70">Planned</span>}
    </NavLink>))}</nav>
  const brand = <div className="flex items-center gap-2 px-4 h-14 border-b border-line font-semibold shrink-0"><BookMarked size={18} className="text-violet" />{!collapsed && 'ResearchMate'}</div>
  return <>
    <div className="flex min-h-screen">
      <aside className={`hidden md:flex flex-col border-r border-line bg-white sticky top-0 h-screen overflow-y-auto ${collapsed ? 'w-16' : 'w-64'}`}>{brand}{links(collapsed)}</aside>
      {open && <div className="fixed inset-0 z-40 md:hidden"><button className="absolute inset-0 bg-black/40 w-full" aria-label="Close menu" onClick={() => setOpen(false)} />
        <aside className="relative w-72 h-full bg-white overflow-y-auto"><div className="flex items-center border-b border-line"><div className="flex-1">{brand}</div><button className="px-4" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button></div>{links(false)}</aside></div>}
      <div className="flex-1 min-w-0">
        <header className="h-14 border-b border-line bg-white flex items-center gap-2 px-3 sm:px-4 sticky top-0 z-30">
          <button className="md:hidden p-1.5" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <button className="hidden md:block text-muted p-1" aria-label="Toggle sidebar" onClick={() => setCollapsed(c => !c)}>{collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}</button>
          <p className="hidden sm:block text-sm text-muted truncate">{LEVELS[profile.level]}, {profile.discipline}</p>
          <div className="ml-auto flex items-center gap-1.5">
            {!online && <span className="text-xs text-amber-700 flex items-center gap-1" title="Offline — saved pages and your data are still available"><WifiOff size={14} /><span className="hidden sm:inline">Offline</span></span>}
            <button className="btn px-2.5" aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)" onClick={() => setSearchOpen(true)}>
              <Search size={16} /><span className="hidden lg:inline">Search</span><kbd className="hidden lg:inline text-[10px] text-muted border border-line rounded px-1">Ctrl K</kbd>
            </button>
            <button className="btn-primary px-2.5" aria-label="Get the app" title="Install mobile or web app" onClick={() => setInstallOpen(true)}>
              <Download size={16} /><span className="hidden sm:inline">Get app</span>
            </button>
            <ThemeToggle />
          </div>
        </header>
        <Toast /><main className="p-4 md:p-8 max-w-6xl"><Outlet /></main>
      </div>
    </div>
    <CommandSearch open={searchOpen} onClose={closeSearch} />
    <InstallApp open={installOpen} onClose={closeInstall} />
  </>
}
