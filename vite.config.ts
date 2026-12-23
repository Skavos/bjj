import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';
import pkg from './package.json' with { type: 'json' };
import { APP_NAME } from './src/config.ts';

// On GitHub the path follows the repository name, so renaming the repository needs no edit here.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? pkg.name;

/** The browser itself guarantees that nothing leaves the phone. Only in the build, Vite's dev server needs inline scripts. */
function contentSecurityPolicy(): Plugin {
  const csp = [
    "default-src 'self'", "script-src 'self'", "connect-src 'self'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'",
  ].join('; ');
  return {
    name: 'csp',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
  };
}

const icon = (src: string, sizes: string, purpose?: 'maskable') => ({ src, sizes, type: 'image/png', ...(purpose ? { purpose } : {}) });

export default defineConfig(({ mode }) => {
  /** The trial build runs from any folder, without service worker. */
  const demo = mode === 'demo';
  const base = demo ? './' : `/${repo}/`;
  return {
    base,
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    build: { outDir: demo ? 'dist-demo' : 'dist' },
    plugins: [
      react(),
      tailwindcss(),
      ...(demo ? [] : [contentSecurityPolicy()]),
      { name: 'app-name', transformIndexHtml: (html: string) => html.replaceAll('%APP_NAME%', APP_NAME) },
      ...(demo ? [] : [VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'theme.js'],
        manifest: {
          id: base,
          name: APP_NAME,
          short_name: APP_NAME,
          description: 'Trainingstagebuch für Brazilian Jiu-Jitsu.',
          lang: 'de',
          start_url: base,
          scope: base,
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#1d3279',
          theme_color: '#1d3279',
          icons: [icon('icon-192.png', '192x192'), icon('icon-512.png', '512x512'), icon('icon-maskable-512.png', '512x512', 'maskable')],
          shortcuts: [{ name: 'Training eintragen', short_name: 'Eintragen', url: `${base}?neu=training`, icons: [icon('icon-192.png', '192x192')] }],
        },
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: `${base}index.html` },
      })]),
    ],
    test: { include: ['src/**/__tests__/**/*.test.ts'], environment: 'node', css: { include: [/tokens\.css/] } },
  };
});
