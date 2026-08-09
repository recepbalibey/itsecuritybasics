import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { PreferencesProvider } from './state/preferences'
import { I18nProvider } from './i18n'
import './styles/tokens.css'
import './styles/global.css'
import './styles/buttons.css'
import './styles/panels.css'
import './styles/widgets.css'
import './styles/shell.css'
import './styles/pages.css'
import './labs/class-1/styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferencesProvider>
      <I18nProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </I18nProvider>
    </PreferencesProvider>
  </StrictMode>,
)