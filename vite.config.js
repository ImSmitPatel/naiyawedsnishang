import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import en from './src/translations/en.json' with { type: 'json' }
import gu from './src/translations/gu.json' with { type: 'json' }

// Link previews need an absolute image URL. SITE_URL wins, then the host's own variable, then the live domain.
const siteUrl = (
  process.env.SITE_URL ||
  process.env.URL || // Netlify
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://naiyawedsnishang.vercel.app'
).replace(/\/$/, '')

/** Fills in the page title and link-preview text. Apps like WhatsApp read these without running the site. */
const fillHead = (html, language) => {
  const { meta } = { en, gu }[language]
  return html
    .replaceAll('__SITE_URL__', siteUrl)
    .replaceAll('__OTHER_LANGUAGE__', language === 'en' ? 'gu' : 'en')
    .replaceAll('__LANGUAGE__', language)
    .replaceAll('__TITLE__', meta.title)
    .replaceAll('__DESCRIPTION__', meta.description)
    .replaceAll('__PREVIEW__', meta.preview)
}

// The same page twice: index.html previews in English, gu.html (served for /gu links) in Gujarati.
const previewText = {
  name: 'preview-text',
  enforce: 'post',
  transformIndexHtml: (html, { server, originalUrl }) =>
    server ? fillHead(html, /^\/([sd]\/)?gu(\/|\?|$)/.test(originalUrl ?? '') ? 'gu' : 'en') : html,
  generateBundle(_, bundle) {
    const page = bundle['index.html']
    this.emitFile({ type: 'asset', fileName: 'gu.html', source: fillHead(page.source, 'gu') })
    page.source = fillHead(page.source, 'en')
  },
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    previewText,
  ],
})
