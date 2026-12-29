import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { fileURLToPath } from 'node:url'

// Library build: bundle everything reachable from src/index.ts into a SINGLE
// ESM file with the SFCs compiled in, plus one stylesheet that sites import.
// The CSS is a real file because styles injected by JS are refused by a strict
// Content-Security-Policy and dropped when Astro's ClientRouter swaps the head.
// Shipping one self-contained module (rather than raw .vue + per-file .mjs) is
// what guarantees a consumer's bundler instantiates the package — and therefore
// the shared store singleton / QOOKIE_KEY — exactly once.
export default defineConfig({
  plugins: [
    vue(),
    dts({ include: ['src'], tsconfigPath: './tsconfig.json' }),
  ],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'index.mjs',
      cssFileName: 'style',
    },
    rollupOptions: {
      // Keep the reactive runtime and the core logic as peer/dep imports.
      external: ['vue', '@qookie-consent/core'],
    },
    minify: false,
    sourcemap: true,
  },
})
