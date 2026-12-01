import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves project sites from /<repo>/. The deploy workflow sets
// VITE_BASE_PATH to the repository name; local development stays at "/".
const rawBase = process.env.VITE_BASE_PATH || '/';
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
const icon = (file: string) => `${base}icons/${file}`;

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'QR Nhận Tiền',
        short_name: 'QR Nhận Tiền',
        description: 'Tạo mã QR nhận tiền Vietcombank, chạy hoàn toàn trên thiết bị.',
        lang: 'vi',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f4f7f4',
        theme_color: '#007b3f',
        icons: [
          {
            src: icon('icon-192.png'),
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: icon('icon-512.png'),
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: icon('maskable-512.png'),
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
});
