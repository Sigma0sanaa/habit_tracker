import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Vercel (sets VERCEL=1) serves from the domain root, GitHub Pages from /habit_tracker/.
const base = process.env.VERCEL ? '/' : '/habit_tracker/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: {
        importScripts: ['push-sw.js'],
        globIgnores: ['push-sw.js'],
        runtimeCaching: [{
          urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
          handler: 'CacheFirst',
          options: { cacheName: 'fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
        }],
      },
      manifest: {
        id: base,
        name: 'Habit Tracker',
        short_name: 'Habits',
        description: 'Өдөр бүрийн дадал, нойр, дасгал, хоол, ажил, хичээлээ бүртгэх апп',
        lang: 'mn',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#0f0f10',
        theme_color: '#0f0f10',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
    }),
  ],
  test: { environment: 'node' },
});
