
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.ico',
        'apple-touch-icon.png',
      ],

      manifest: {
        name: 'Chai Chew Tea',
        short_name: 'Chai Chew',
        description: 'Order your favourite tea, snacks and drinks.',
        theme_color: '#101a14',
        background_color: '#101a14',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',

        icons: [
  {
    src: '/chai-chew.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'any',
  },
],
      },
    }),
  ],
})
