import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Two builds from one source:
 *   vite build                  -> dist/          normal multi-file site
 *   vite build --mode artifact  -> dist-standalone/index.html
 *
 * The standalone build inlines the script, styles, fonts, photos and the
 * background clip as data URIs, so the page is one file that runs with no
 * network access whatsoever — that's what gets shared as a link.
 */
export default defineConfig(({ mode }) => {
  const standalone = mode === 'artifact';

  return {
    plugins: [react(), ...(standalone ? [viteSingleFile()] : [])],
    server: { port: 5173 },
    build: standalone
      ? {
          outDir: 'dist-standalone',
          // Large enough to swallow the background clip (~320 kB).
          assetsInlineLimit: 8 * 1024 * 1024,
          cssCodeSplit: false,
sourcemap: false,
        }
      : {
          outDir: 'dist',
          // One stylesheet, linked in <head>. The variant is loaded through a
          // dynamic import (see src/main.jsx), and with CSS splitting on, its
          // styles became a chunk fetched by the script instead — the page
          // painted unstyled for a beat before they landed.
          cssCodeSplit: false,
        },
  };
});
