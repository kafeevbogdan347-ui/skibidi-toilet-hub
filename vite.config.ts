import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';

  return {
    // Относительные пути: сайт работает и в корне, и в подпапке GitHub Pages
    base: './',
    plugins: [react(), tailwindcss()],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    build: {
      target: 'es2020',
      cssTarget: 'safari15',
      // Разделение чанков v2.0: разносим React, иконки и базу данных.
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
                return 'vendor-react';
              }
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('motion')) return 'vendor-motion';
              return 'vendor';
            }
            // ~6000 строк лора и персонажей нужны только в каталоге и чатах.
            if (id.includes('/src/data/')) return 'app-data';
            if (id.includes('/src/i18n/')) return 'app-i18n';
            if (id.includes('/src/utils/') && id.includes('udio')) return 'app-audio';
            return undefined;
          },
        },
      },
      chunkSizeWarningLimit: 900,
      sourcemap: !isProd,
      minify: 'esbuild',
      reportCompressedSize: false,
      assetsInlineLimit: 4096,
    },

    esbuild: isProd
      ? {
          // В релизе вырезаем отладочный вывод
          drop: ['console', 'debugger'],
          legalComments: 'none',
        }
      : undefined,

    optimizeDeps: {
      include: ['react', 'react-dom', 'lucide-react'],
    },

    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
