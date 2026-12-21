import path from 'path';
import { copyFileSync } from 'fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { welcomePreloads } from './components/look/welcomeSlides';

/**
 * Preloads the two latin font files every page uses (Inter and Cormorant Garamond), so the browser fetches them with
 * the CSS rather than after it. Their names carry a content hash, so they are found in the bundle at build time.
 */
const preloadFonts = (): Plugin => ({
  name: 'preload-latin-fonts',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(_html, ctx) {
      const files = Object.keys(ctx.bundle ?? {}).filter((f) => /(inter|cormorant-garamond)-latin-wght-normal-[\w-]+\.woff2$/.test(f));
      return files.map((f) => ({
        tag: 'link',
        attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${f}`, crossorigin: '' },
        injectTo: 'head' as const,
      }));
    },
  },
});

/**
 * Fills in index.html's pre-paint script with the first-visit welcome's photos and srcsets
 * (components/look/welcomeSlides.ts), so it can preload the starting pair before the app's code arrives.
 */
const welcomeSlides = (): Plugin => ({
  name: 'welcome-slides',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace('__SF_WELCOME_SLIDES__', JSON.stringify(welcomePreloads())),
  },
});

/**
 * Writes a copy of the built index.html as app.html before the prerender (scripts/prerender.mjs) turns index.html
 * into the home page. public/_redirects serves app.html for every route that is not prerendered (the 404, admin,
 * lookbooks), so those pages start from an empty shell instead of flashing the home page's HTML.
 */
const appShell = (): Plugin => ({
  name: 'app-shell',
  apply: 'build',
  writeBundle(options) {
    const dir = options.dir ?? 'dist';
    copyFileSync(path.join(dir, 'index.html'), path.join(dir, 'app.html'));
  },
});

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
    // For local development with Netlify CLI, API requests are handled automatically
    // Run: netlify dev (which starts both Vite and functions)
  },
  plugins: [react(), welcomeSlides(), preloadFonts(), appShell()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    }
  },
  build: {
    // Target modern browsers for smaller bundles
    target: 'es2020',
    // Generate source maps for production debugging
    sourcemap: false,
    // Minification settings
    minify: 'esbuild',
    // CSS code splitting
    cssCodeSplit: true,
    // Chunk size warning limit (in KB)
    chunkSizeWarningLimit: 500,
    // Rollup options for chunk splitting
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: {
          // React ecosystem in one chunk
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // UI icons
          'icons': ['lucide-react'],
        },
        // Asset file naming
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.') || [];
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          if (/woff2?|eot|ttf|otf/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        // Chunk file naming
        chunkFileNames: 'assets/js/[name]-[hash].js',
        // Entry file naming
        entryFileNames: 'assets/js/[name]-[hash].js',
      },
    },
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
});
