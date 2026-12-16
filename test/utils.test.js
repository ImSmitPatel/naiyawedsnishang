import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { PRE_WEDDING_DAYS, WEDDING_DAY } from '../src/data/wedding.js'
import { RECEPTION } from '../src/reception/data.js'
import { dateParts, formatTime, timeLeft } from '../src/utils/dateUtils.js'
import { formatGuestName, parsePath } from '../src/utils/guestName.js'

const load = (l) => JSON.parse(readFileSync(new URL(`../src/translations/${l}.json`, import.meta.url)))

test('guest names', () => {
  assert.equal(formatGuestName('amit-patel'), 'Amit Patel')
  assert.equal(formatGuestName('RAHUL--shah-'), 'RAHUL Shah')
  assert.equal(formatGuestName(encodeURIComponent('અમિત-પટેલ')), 'અમિત પટેલ')
  assert.equal(formatGuestName('%E0%A4%A'), '')
  assert.equal(formatGuestName('amit-and-family'), 'Amit and Family')
  assert.equal(formatGuestName('---'), '')
  assert.equal(formatGuestName('%3Cscript%3E'), 'Script')
})

test('paths', () => {
  const expected = {
    '/en/amit-patel': '/en/amit-patel',
    '/gu/amit-patel': '/gu/amit-patel',
    '/EN/amit-patel/': '/en/amit-patel',
    '/s/en/amit-patel': '/en/amit-patel',
    '/d/gu/amit-patel': '/gu/amit-patel',
    '/amit-patel': '/en/amit-patel',
    '/fr/amit-patel': '/en/amit-patel',
    '/s/fr/amit-patel': '/en/amit-patel',
    '/s/amit-patel': '/en/amit-patel',
    '/en': '/en',
    '/gu': '/gu',
    '/s/gu': '/gu',
    '/s': '/en',
    '/': '/en',
    '/reception': '/reception/en',
    '/reception/gu': '/reception/gu',
    '/reception/gu/amit-patel': '/reception/gu/amit-patel',
    '/reception/amit-patel': '/reception/en/amit-patel',
  }
  for (const [from, to] of Object.entries(expected)) assert.equal(parsePath(from).path, to, from)
  assert.equal(parsePath('/en/amit-patel').guestName, 'Amit Patel')
  const reception = parsePath('/reception/gu/amit-patel')
  assert.deepEqual([reception.base, reception.language, reception.guestName], ['/reception', 'gu', 'Amit Patel'])
})

test('times and weekdays', () => {
  assert.equal(formatTime('18:30', 'en'), '6:30 PM')
  assert.equal(formatTime('09:30', 'gu'), 'સવારે ૦૯-૩૦ કલાકે')
  assert.equal(formatTime('20:00', 'gu'), 'રાત્રે ૦૮-૦૦ કલાકે')
  assert.equal(dateParts(RECEPTION.date, 'en', load('en')).weekday, 'Friday')
  const days = [...PRE_WEDDING_DAYS, WEDDING_DAY].map((d) => dateParts(d.date, 'en', load('en')).weekday)
  assert.deepEqual(days, ['Monday', 'Tuesday', 'Wednesday', 'Thursday'])
})

test('countdown', () => {
  const target = Date.parse('2027-02-11T18:00+05:30')
  const at = (iso) => timeLeft(target, Date.parse(iso))
  assert.deepEqual(at('2027-02-10T16:58:57+05:30'), { days: 1, hours: 1, minutes: 1, seconds: 3 })
  assert.deepEqual(at('2027-02-11T17:59:59+05:30'), { days: 0, hours: 0, minutes: 0, seconds: 1 })
  assert.deepEqual(at('2027-02-11T12:30:00Z'), null)
  assert.equal(at('2027-02-12T00:00:00+05:30'), null)
})

test('both languages cover the same content', () => {
  // Subtitles only explain the Gujarati headings in English.
  const shape = (v) =>
    Array.isArray(v) ? v.map(shape)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'subtitle').map(([k, x]) => [k, shape(x)]))
        : typeof v
  assert.deepEqual(shape(load('gu')), shape(load('en')))
  const reception = (l) => JSON.parse(readFileSync(new URL(`../src/reception/${l}.json`, import.meta.url)))
  assert.deepEqual(shape(reception('gu')), shape(reception('en')))
})
