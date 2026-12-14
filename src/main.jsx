import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LangProvider } from './lib/i18n.jsx'
import { AppProvider } from './state/AppContext.jsx'
import App from './App.jsx'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/pages.css'
import './styles/admin.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </LangProvider>
  </StrictMode>,
)
