import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Self-hosted rather than pulled from Google Fonts: the standalone build has no
// network at all, and the app build gets one less third-party dependency.
import '@fontsource/anton/latin-400.css';
import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import './styles.css';

// Two designs live side by side. VITE_VARIANT=livenation builds the
// ticketing-site layout (carousel + date listing); anything else builds the
// original one-page design.
//
// Loaded through a branch rather than two static imports so the variant that
// isn't being built gets dropped. Importing both pulled the original design's
// background clip — ~2.3 MB of MP4 and WebM — into the Live Nation build, which
// has no background video at all. VITE_VARIANT is substituted at build time, so
// the condition folds to a constant and only one branch survives.
const load =
  import.meta.env.VITE_VARIANT === 'livenation'
    ? () => import('./livenation/LNApp')
    : () => import('./App');

load().then(({ default: Root }) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Root />
    </StrictMode>
  );
});
