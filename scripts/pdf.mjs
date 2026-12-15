// Creates the detailed PDFs from the same components and text as the website: npm run pdf
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, preview } from 'vite'

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const FILES = { en: 'Naiya-Nishang-Detailed-English.pdf', gu: 'Naiya-Nishang-Detailed-Gujarati.pdf' }

// An A4 page at the print scale below, in CSS pixels.
const PAGE = { width: 934, height: 1318 }
const SCALE = 0.85

const CSS = `
@page { margin: 0 }
html, body { background: #fff }
#root > header, .hero-text a, .toran { display: none !important }
main > section { box-sizing: border-box; height: ${PAGE.height}px !important; min-height: 0 !important; display: flex !important; flex-direction: column; justify-content: center; break-after: page; padding: 40px 56px !important; overflow: hidden }
main > section > .wrap { width: 100%; padding-top: 0 !important }
.hero { --fan: 780px !important; --names: 540px !important }
/* The website's cover texture stays off paper; it also makes Chrome hang while printing. */
.hero::before, .hero::after { display: none !important }
.hero-frame { inset: 32px !important }
.hero-text p { text-wrap: balance }
.wedding-card { box-shadow: none !important }
.invite-card { padding-inline: 6.5rem !important }
.venue-card { padding-inline: 8px !important }
#events { padding-block: 28px !important }
#events .wrap > header { margin-bottom: 14px !important }
#events .wrap > header > * { margin-top: 8px !important }
#events .divider i:last-child { transform: none; background: linear-gradient(270deg, transparent, var(--color-gold)) }
.journey { width: 100% }
.journey-day + .journey-day { margin-top: 1.75rem !important }
.journey-date { padding-bottom: .5rem !important }
.medallion { width: 13rem !important }
.medallion h3 { font-size: 1.05rem }
.medallion-number { font-size: 3.1rem !important }
.stop { padding-top: 2rem !important }
.stop-picture { width: 6.25rem !important; height: 6.25rem; box-shadow: 0 0 0 5px var(--color-beige) !important }
.ceremony-ganesh { height: 4.5rem !important }
#family { justify-content: flex-start !important; padding-top: 44px !important; padding-bottom: 20px !important }
#family header { margin-bottom: 26px !important }
#family .space-y-14 > * { margin-block: 0 22px !important }
.card-art { background: none !important; -webkit-mask: none !important; mask: none !important }
.card-art svg { width: 100%; height: 100%; display: block }`

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Runs in the page: swaps the live map for its picture and lays the sections out as A4 pages. */
async function layOut({ css, map, box, pageHeight }) {
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`)

  // The last pre-wedding day, with the most ceremonies, has a page of its own.
  const days = document.querySelector('#events')
  const lastDay = days.cloneNode(true)
  days.after(lastDay)
  days.querySelector('.journey-day:last-child').remove()
  lastDay.querySelectorAll('.wrap > header, .journey-day:not(:last-child)').forEach((e) => e.remove())

  // The family names continue on a second page, which also carries the footer.
  const first = document.querySelector('#family')
  const second = first.cloneNode(true)
  first.after(second)
  first.querySelectorAll('.space-y-14 > :nth-child(n+6)').forEach((e) => e.remove())
  second.querySelectorAll('.space-y-14 > :nth-child(-n+5), header').forEach((e) => e.remove())
  second.style.setProperty('justify-content', 'center', 'important')
  second.style.breakAfter = 'auto'
  second.style.setProperty('height', `${pageHeight - document.querySelector('footer').offsetHeight}px`, 'important')

  const shot = new Image()
  shot.src = `data:image/png;base64,${map}`
  await shot.decode()
  const k = shot.naturalWidth / innerWidth
  const canvas = Object.assign(document.createElement('canvas'), { width: box.width * k, height: box.height * k })
  canvas.getContext('2d').drawImage(shot, box.x * k, box.y * k, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height)
  const frame = document.querySelector('#venues iframe')
  const link = document.createElement('a')
  link.href = 'https://www.google.com/maps/search/?api=1&query=Naiya+Party+Plot+Himatnagar'
  link.className = frame.className
  link.style.overflow = 'hidden'
  link.innerHTML = `<img style="width:100%;height:100%;object-fit:cover;display:block" src="${canvas.toDataURL('image/jpeg', 0.9)}">`
  frame.replaceWith(link)

  // Masks print as bitmaps, so put the artwork in as vectors.
  for (const art of document.querySelectorAll('.card-art')) {
    const url = art.style.getPropertyValue('--art').match(/url\("(.*)"\)/)[1]
    art.innerHTML = await (await fetch(url)).text()
  }
  await document.fonts.ready
  return [...document.querySelectorAll('main > section')].filter((e) => e.scrollHeight > e.offsetHeight + 1).map((e) => e.id)
}

async function openChrome(profile) {
  const chrome = spawn(CHROME, ['--headless=new', '--force-device-scale-factor=2', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
  let failure
  chrome.on('error', (error) => (failure = error))
  for (let i = 0; i < 75; i++) {
    if (failure) throw new Error(`Google Chrome could not start (${failure.message}). Set CHROME_PATH.`)
    try {
      const port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]
      const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
      if (page) return { chrome, url: page.webSocketDebuggerUrl }
    } catch {
      // Not ready yet.
    }
    await wait(200)
  }
  chrome.kill()
  throw new Error('Google Chrome did not become ready.')
}

async function connect(url) {
  const socket = new WebSocket(url)
  await new Promise((resolve, reject) => Object.assign(socket, { onopen: resolve, onerror: reject }))
  const pending = new Map()
  let id = 0
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    const call = pending.get(message.id)
    if (!call) return
    pending.delete(message.id)
    if (message.error) call.reject(new Error(message.error.message))
    else call.resolve(message.result)
  }
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params }))
    })
  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  return { send, run, close: () => socket.close() }
}

const temp = mkdtempSync(join(tmpdir(), 'naiya-nishang-pdf-'))
let server, browser, page
try {
  const common = { root: ROOT, mode: 'pdf', logLevel: 'warn' }
  await build({ ...common, build: { outDir: join(temp, 'site'), emptyOutDir: true } })
  server = await preview({ ...common, build: { outDir: join(temp, 'site') }, preview: { port: 4390, host: '127.0.0.1' } })
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`

  browser = await openChrome(join(temp, 'chrome'))
  page = await connect(browser.url)
  await page.send('Page.enable')
  await page.send('Emulation.setDeviceMetricsOverride', { width: PAGE.width, height: PAGE.height, deviceScaleFactor: 2, mobile: false })
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })

  for (const [language, file] of Object.entries(FILES)) {
    await page.send('Page.navigate', { url: `${origin}/${language}` })
    await wait(2500)
    // Show the map at its final width, give it time to load, then photograph it.
    const box = await page.run(`(async () => {
      document.querySelector('#root > header').style.display = 'none'
      document.querySelector('#venues').style.paddingInline = '56px'
      const map = document.querySelector('#venues iframe')
      map.scrollIntoView({ block: 'center', behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 7000))
      const b = map.getBoundingClientRect()
      return { x: b.x + 1, y: b.y + 1, width: b.width - 2, height: b.height - 2 }
    })()`)
    const { data: map } = await page.send('Page.captureScreenshot', { format: 'png' })
    const tooTall = await page.run(`(${layOut})(${JSON.stringify({ css: CSS, map, box, pageHeight: PAGE.height })})`)
    const { data } = await page.send('Page.printToPDF', { printBackground: true, paperWidth: 8.2677, paperHeight: 11.6929, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, scale: SCALE })
    writeFileSync(join(ROOT, file), Buffer.from(data, 'base64'))
    console.log(`Created ${file}`)
    if (tooTall.length) {
      console.warn(`  Text is cut off on: ${tooTall.join(', ')}. Adjust the spacing in scripts/pdf.mjs.`)
      process.exitCode = 1
    }
  }
} finally {
  page?.close()
  if (browser) {
    const closed = new Promise((resolve) => browser.chrome.once('exit', resolve))
    browser.chrome.kill()
    await closed
  }
  await server?.close()
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
