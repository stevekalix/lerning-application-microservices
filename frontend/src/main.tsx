import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { SessionProvider } from './context/AuthContext'
import { ErrorBoundary } from './components/ui'
import './styles/base.css'
import './styles/public.css'
import './styles/workspace.css'
import './styles/courses.css'
import './styles/learning.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ThemeProvider><ToastProvider><SessionProvider><App /></SessionProvider></ToastProvider></ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)
