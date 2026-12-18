import { Component, type ReactNode } from 'react'
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error) { console.error('[ResearchMate]', error) }
  render() {
    if (!this.state.error) return this.props.children
    return <div className="card p-6 m-8 max-w-lg"><h1 className="font-semibold">This page stopped working</h1><p className="text-sm text-muted mt-1">{this.state.error.message}. Your saved data is safe in this browser.</p>
      <button className="btn mt-4" onClick={() => location.reload()}>Reload page</button></div>
  }
}
