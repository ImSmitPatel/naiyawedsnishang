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

// Wedding links are /{language}/{guest}; reception links are /reception/{language}/{guest}.
export const buildPath = (language, slug, base = '') => base + '/' + [language, slug].filter(Boolean).join('/')

/**
 * /en/amit-patel   -> Amit Patel, in English
 * /reception/gu/amit-patel -> the reception invitation (base '/reception'), in Gujarati
 * /s/en/amit-patel -> links shared earlier with an /s/ or /d/ prefix: same guest
 * /fr/amit-patel   -> unknown language: English, keeping the guest
 * /amit-patel      -> no language given: English, keeping the guest
 * /                -> English, no guest
 */
export function parsePath(pathname) {
  const segments = pathname.split('/').filter((s) => s && !/^(index|reception)\.html$/.test(s))
  let base = ''
  if (segments[0]?.toLowerCase() === 'reception') {
    segments.shift()
    base = '/reception'
  } else if (['s', 'd'].includes(segments[0]?.toLowerCase())) segments.shift()
  const prefix = segments[0]?.toLowerCase()
  const known = LANGUAGES.includes(prefix)
  const language = known ? prefix : DEFAULT_LANGUAGE
  const slug = (known ? segments[1] : (segments[1] ?? segments[0])) ?? ''
  return { language, slug, guestName: formatGuestName(slug), base, path: buildPath(language, slug, base) }
}
