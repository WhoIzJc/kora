import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative Pfade: die App läuft unter jeder Adresse (z. B. GitHub Pages /repo-name/)
  base: './',
  plugins: [
    VitePWA({
      // Neue Versionen werden beim Öffnen automatisch geladen.
      // Deine Daten (localStorage) bleiben dabei unberührt.
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Kora – Level & Quests',
        short_name: 'Kora',
        description: 'Quests erledigen, Punkte sammeln, aufleveln – mit Kora dem Quokka.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#0f1115',
        theme_color: '#0f1115',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Alles für den Offline-Betrieb zwischenspeichern (inkl. Kora-Bilder)
        globPatterns: ['**/*.{js,css,html,png,webp,svg,json,bin}'],
        // Push-Benachrichtigungen (public/push-sw.js)
        importScripts: ['push-sw.js'],
      },
    }),
  ],
});
