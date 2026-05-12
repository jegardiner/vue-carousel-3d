import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    build: isLib
      ? {
          lib: {
            entry: fileURLToPath(new URL('./src/carousel-3d/index.js', import.meta.url)),
            name: 'Carousel3d',
            fileName: (format) => `carousel-3d.${format === 'es' ? 'js' : 'umd.cjs'}`
          },
          rollupOptions: {
            // Externalize peer deps so the lib doesn't bundle Vue
            external: ['vue'],
            output: {
              globals: {
                vue: 'Vue'
              },
              // We export both `default` (the plugin) and named { Carousel3d, Slide }.
              // Tell rollup that's deliberate, so it doesn't emit a warning.
              exports: 'named',
              // Emit CSS as a separate file
              assetFileNames: (assetInfo) => {
                if (assetInfo.name && assetInfo.name.endsWith('.css')) {
                  return 'carousel-3d.css'
                }
                return assetInfo.name
              }
            }
          }
        }
      : {
          outDir: 'dist-demo'
        }
  }
})
