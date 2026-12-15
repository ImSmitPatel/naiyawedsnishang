export const LANGUAGES = ['en', 'gu']
export const DEFAULT_LANGUAGE = 'en'
const MAX_NAME_LENGTH = 80

const safeDecode = (value) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return ''
  }
}

/** "amit-patel" -> "Amit Patel". Returns '' when nothing displayable is left. */
export function formatGuestName(slug) {
  if (!slug) return ''
  const words = safeDecode(slug)
    .normalize('NFC')
    .replace(/[-_+\s]+/g, ' ')
    // Letters, marks and digits of any script (incl. Gujarati), joiners, and & . ' ’
    .replace(/[^\p{L}\p{M}\p{N}‌‍&.'’ ]/gu, '')
    .replace(/ +/g, ' ')
    .trim()
  if (!/[\p{L}\p{N}]/u.test(words)) return ''
  return [...words]
    .slice(0, MAX_NAME_LENGTH)
    .join('')
    .trim()
    .split(' ')
    .map((word, i) => {
      if (i > 0 && word.toLowerCase() === 'and') return 'and'
      const [first, ...rest] = [...word]
      return first.toUpperCase() + rest.join('')
    })
    .join(' ')
}

// Guest links are /{language}/{guest}.
export const buildPath = (language, slug) => '/' + [language, slug].filter(Boolean).join('/')

/**
 * /en/amit-patel   -> Amit Patel, in English
 * /s/en/amit-patel -> links shared earlier with an /s/ or /d/ prefix: same guest
 * /fr/amit-patel   -> unknown language: English, keeping the guest
 * /amit-patel      -> no language given: English, keeping the guest
 * /                -> English, no guest
 */
export function parsePath(pathname) {
  const segments = pathname.split('/').filter((s) => s && s !== 'index.html')
  if (['s', 'd'].includes(segments[0]?.toLowerCase())) segments.shift()
  const prefix = segments[0]?.toLowerCase()
  const known = LANGUAGES.includes(prefix)
  const language = known ? prefix : DEFAULT_LANGUAGE
  const slug = (known ? segments[1] : (segments[1] ?? segments[0])) ?? ''
  return { language, slug, guestName: formatGuestName(slug), path: buildPath(language, slug) }
}
