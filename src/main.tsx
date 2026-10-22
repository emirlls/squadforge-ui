import '@/shared/lib/zodConfig';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Self-hosted fonts (the CSP allows fonts from 'self' only). Each per-weight file declares every subset by
// unicode-range, so Turkish (ğ, ı, İ, ş: latin-ext) is covered and browsers fetch only the subsets a page uses.
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800.css';
import '@/shared/i18n';
import './index.css';
import { reloadForNewBuild } from '@/shared/lib/staleBuild';
import { App } from './app/App';

// Vite reports a chunk that failed to load (typically a tab opened before a deploy) here; loading the new build
// beats showing an error. The route error page covers imports that do not go through Vite's preload helper.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadForNewBuild()) event.preventDefault();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
