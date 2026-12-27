
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
    plugins: [
        react(),

        VitePWA({
            registerType: 'autoUpdate',

            includeAssets: [
                'chai-chew.png',
                'chai-chew-192.png',
                'chai-chew-512.png',
            ],

            manifest: {
                id: '/customer',

                name: 'Chai Chew Tea',
                short_name: 'Chai Chew',

                description:
                    'Order your favourite tea, snacks and drinks at Chai Chew Tea.',

                theme_color: '#101a14',
                background_color: '#101a14',

                display: 'standalone',
                display_override: [
                    'standalone',
                    'minimal-ui',
                ],

                orientation: 'portrait',

                start_url: '/customer',
                scope: '/',

                icons: [
                    {
                        src: '/chai-chew-192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any',
                    },
                    {
                        src: '/chai-chew-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any',
                    },
                    {
                        src: '/chai-chew-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'maskable',
                    },
                ],
            },

            workbox: {
                navigateFallback: '/index.html',

                cleanupOutdatedCaches: true,

                clientsClaim: true,

                skipWaiting: true,
            },

            devOptions: {
                enabled: false,
            },
        }),
    ],
})
