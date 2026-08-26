import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * The build has to survive being double-clicked.
 *
 * The venue Wi-Fi will be broken, so the demo has to run from the filesystem with
 * no server and no network. Two things stand in the way of that by default:
 *
 *   1. `base` defaults to '/', which resolves to the drive root over file://.
 *      Setting it to './' makes every asset reference relative.
 *   2. Browsers refuse to execute `<script type="module">` from a file:// origin.
 *      A module build produces a page that renders nothing and reports no error.
 *      So the bundle is emitted as a single classic IIFE, and the module
 *      attributes are swapped for `defer`, which keeps the execution timing a
 *      module script gave us for free.
 *
 * `npm run dev` is unaffected; this only shapes the production build.
 */
function fileProtocolSafe() {
  return {
    name: 'file-protocol-safe',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html
          // `defer` replaces the deferred execution that type="module" gave us.
          // Without it the classic script runs before #root exists in the body.
          .replace(/\s+type="module"/g, ' defer')
          .replace(/\s+crossorigin/g, '')
          // modulepreload is inert for a classic script and 404s over file://
          .replace(/<link[^>]+rel="modulepreload"[^>]*>/g, ''),
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), fileProtocolSafe()],
  build: {
    outDir: 'dist',
    target: 'es2019',
    modulePreload: false,
    // Fonts stay as separate files: CSS url() references resolve fine over
    // file://, and inlining them as data URIs would bloat the HTML.
    assetsInlineLimit: 0,
    // One classic script is the whole point here, so the split-chunk advice
    // does not apply. Raised rather than left as a standing false alarm.
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },
  },
});
