import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/melrose-public-school/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['melrose-logo.svg', 'favicon.svg', 'icons.svg'],
      manifest: {
        name: 'Melrose Public School',
        short_name: 'Melrose',
        description: 'Melrose Public School news, admissions and community information.',
        theme_color: '#173b32',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          {
            src: '/melrose-logo.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: './index.html',
        runtimeCaching: [
          {
            urlPattern: /^https?:\/\/.*$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'melrose-pages',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          }
        ]
      }
    })
  ]
})
