const GUJARATI_DIGITS = '૦૧૨૩૪૫૬૭૮૯'

export const localizeDigits = (value, language) =>
  language === 'gu' ? String(value).replace(/\d/g, (d) => GUJARATI_DIGITS[d]) : String(value)

const gujaratiDayPart = (hour) =>
  hour < 12 ? 'સવારે' : hour < 16 ? 'બપોરે' : hour < 20 ? 'સાંજે' : 'રાત્રે'

/** '18:30' -> "6:30 PM" or "સાંજે ૦૬-૩૦ કલાકે" (the style of the printed card). */
export function formatTime(time, language) {
  const [hour, minute] = time.split(':')
  const h24 = Number(hour)
  const h12 = h24 % 12 || 12
  if (language === 'gu') {
    const clock = localizeDigits(`${String(h12).padStart(2, '0')}-${minute}`, 'gu')
    return `${gujaratiDayPart(h24)} ${clock} કલાકે`
  }
  return `${h12}:${minute} ${h24 < 12 ? 'AM' : 'PM'}`
}

/** Calendar parts of a YYYY-MM-DD date, independent of the visitor's time zone. */
export function dateParts(isoDate, language, t) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  return {
    day: localizeDigits(date.getUTCDate(), language),
    month: t.dates.february,
    year: localizeDigits(date.getUTCFullYear(), language),
    weekday: t.dates.weekdays[date.getUTCDay()],
  }
}

/** Whole days, hours, minutes and seconds from `now` to `target` (both in ms), or null once it has passed. */
export function timeLeft(target, now) {
  const seconds = Math.ceil((target - now) / 1000)
  if (seconds <= 0) return null
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  }
}

export const sortByTime = (events) => [...events].sort((a, b) => a.time.localeCompare(b.time))
