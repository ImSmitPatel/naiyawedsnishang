import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import en from './src/translations/en.json' with { type: 'json' }
import gu from './src/translations/gu.json' with { type: 'json' }
import receptionEn from './src/reception/en.json' with { type: 'json' }
import receptionGu from './src/reception/gu.json' with { type: 'json' }

// Link previews need an absolute image URL. SITE_URL wins, then the host's own variable, then the live domain.
const siteUrl = (
  process.env.SITE_URL ||
  process.env.URL || // Netlify
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://naiyawedsnishang.vercel.app'
).replace(/\/$/, '')

// Two separate invitations, each with its own page and link preview.
const PAGES = {
  'index.html': { gu: 'gu.html', words: { en, gu } },
  'reception.html': { gu: 'reception-gu.html', words: { en: receptionEn, gu: receptionGu } },
}

/** Fills in the page title and link-preview text. Apps like WhatsApp read these without running the site. */
const fillHead = (html, { meta }, language) =>
  html
    .replaceAll('__SITE_URL__', siteUrl)
    .replaceAll('__OTHER_LANGUAGE__', language === 'en' ? 'gu' : 'en')
    .replaceAll('__LANGUAGE__', language)
    .replaceAll('__TITLE__', meta.title)
    .replaceAll('__DESCRIPTION__', meta.description)
    .replaceAll('__PREVIEW__', meta.preview)

const isReception = (url) => /^\/reception(\/|\?|$)/.test(url ?? '')
const isGujarati = (url) => /^\/((s|d|reception)\/)?gu(\/|\?|$)/.test(url ?? '')

// The local servers' version of the rewrites in vercel.json and public/_redirects.
const serveReception = (page) => ({ middlewares }) => {
  middlewares.use((req, _, next) => {
    if (isReception(req.url)) req.url = page(req.url)
    next()
  })
}

// Each page twice: once previewing in English, once in Gujarati (served for /gu links).
const previewText = {
  name: 'preview-text',
  enforce: 'post',
  configureServer: serveReception(() => '/reception.html'),
  configurePreviewServer: serveReception((url) => (isGujarati(url) ? '/reception-gu.html' : '/reception.html')),
  transformIndexHtml: (html, { server, originalUrl }) => {
    if (!server) return html
    const language = isGujarati(originalUrl) ? 'gu' : 'en'
    const { words } = PAGES[isReception(originalUrl) ? 'reception.html' : 'index.html']
    return fillHead(html, words[language], language)
  },
  generateBundle(_, bundle) {
    for (const [name, { gu: guName, words }] of Object.entries(PAGES)) {
      const page = bundle[name]
      this.emitFile({ type: 'asset', fileName: guName, source: fillHead(page.source, words.gu, 'gu') })
      page.source = fillHead(page.source, words.en, 'en')
    }
  },
}

export default defineConfig({
  build: { rolldownOptions: { input: Object.keys(PAGES) } },
  plugins: [
    react(),
    tailwindcss(),
    previewText,
  ],
})
