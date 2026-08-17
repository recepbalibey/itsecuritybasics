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
import './labs/class-2/styles.css'
import './labs/class-3/styles.css'
import './labs/class-4/styles.css'
import './labs/class-5/styles.css'
import './labs/class-6/styles.css'
import './labs/class-7/styles.css'
import './labs/class-8/styles.css'
import './styles/interactive.css'
import './styles/hologram.css'
import './styles/ambient.css'
import './styles/depth.css'
import './styles/fx.css'
import './styles/polish.css'
import './styles/premium.css'
import './styles/grain.css'
import './styles/glow.css'
import './styles/spark.css'
import './styles/aura.css'
import './styles/edge.css'
import './styles/neo.css'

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