import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Calculadora de puntaje DS1',
        short_name: 'Puntaje DS1',
        description: 'Estima tu puntaje de postulación al subsidio DS1 (independiente, no es del Minvu).',
        lang: 'es-CL',
        theme_color: '#14286f',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: './',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg}'],
        // La UF se pide a la red primero y, sin internet, se usa la última copia guardada.
        runtimeCaching: [{ urlPattern: /uf\.csv$/, handler: 'NetworkFirst', options: { cacheName: 'uf', networkTimeoutSeconds: 4 } }],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.js'] },
});
