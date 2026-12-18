import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import ErrorBoundary from './components/shared/ErrorBoundary'
import { initPwa } from './pwa'
import './styles/index.css'
initPwa()
const router = { v7_startTransition: true, v7_relativeSplatPath: true } as const
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><ErrorBoundary><BrowserRouter future={router}><App /></BrowserRouter></ErrorBoundary></React.StrictMode>)
