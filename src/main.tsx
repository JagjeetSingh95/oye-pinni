import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/rozha-one/400.css'
import '@fontsource/mukta-mahee/400.css'
import '@fontsource/mukta-mahee/600.css'
import '@fontsource/mukta-mahee/700.css'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
