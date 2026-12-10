import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// Static multi-page site: each page is an index.html in its own folder, so the URL
// is the folder (/ and /inequalities/). Add a page = add a folder + an entry below.
export default defineConfig({
  plugins: [svelte()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        inequalities: resolve(import.meta.dirname, 'inequalities/index.html'),
      },
    },
  },
})
