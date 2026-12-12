import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// Static multi-page site: each page is an index.html in its own folder, so the URL
// is the folder (/, /inequalities/, /expenditure/). French is at the root, each other language
// repeats the folders under its prefix (/nl/, /nl/inequalities/…).
// Add a page = add its path below + one folder per language.
const SITE = 'https://enchiffres.be'
const PAGES = ['', 'inequalities/', 'expenditure/']
const LANGS = { fr: '', nl: 'nl/', en: 'en/' }

const input = Object.values(LANGS).flatMap((prefix) =>
  PAGES.map((page) => resolve(import.meta.dirname, `${prefix}${page}index.html`)),
)

/** tells search engines which pages are translations of each other */
const alternateLinks = {
  name: 'alternate-links',
  transformIndexHtml(_, { path }) {
    const page = path.replace(/^\/(?:(?:nl|en)\/)?/, '').replace(/index\.html$/, '')
    if (!PAGES.includes(page)) return
    return [...Object.entries(LANGS), ['x-default', '']].map(([hreflang, prefix]) => ({
      tag: 'link',
      attrs: { rel: 'alternate', hreflang, href: `${SITE}/${prefix}${page}` },
    }))
  },
}

export default defineConfig({
  plugins: [svelte(), alternateLinks],
  build: { rollupOptions: { input } },
})
