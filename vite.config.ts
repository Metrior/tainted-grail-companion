import { copyFileSync, cpSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const PDFJS_ASSET_DIRS = ['cmaps', 'standard_fonts', 'wasm', 'iccs']
const PAGES_BASE = '/tainted-grail-companion/'

const copyPdfjsAssets = (): Plugin => ({
  name: 'copy-pdfjs-assets',
  buildStart() {
    const source = resolve(import.meta.dirname, 'node_modules/pdfjs-dist')
    const target = resolve(import.meta.dirname, 'public/pdfjs')
    for (const dir of PDFJS_ASSET_DIRS) {
      const from = resolve(source, dir)
      if (existsSync(from)) {
        cpSync(from, resolve(target, dir), { recursive: true })
      }
    }
  },
})

const spaFallbackPage = (): Plugin => ({
  name: 'spa-fallback-page',
  apply: 'build',
  closeBundle() {
    const dist = resolve(import.meta.dirname, 'dist')
    if (existsSync(resolve(dist, 'index.html'))) {
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'))
    }
  },
})

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PAGES_BASE : '/',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [copyPdfjsAssets(), spaFallbackPage(), react()],
}))
