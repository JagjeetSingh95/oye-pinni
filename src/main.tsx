import { StrictMode } from 'react'
import { hydrateRoot, createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource/mukta-mahee/gurmukhi-600.css'
import './styles.css'
import { App } from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// The built page already holds the HTML; in development it starts empty.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
