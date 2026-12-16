import { dateParts } from '../utils/dateUtils.js'
import { RECEPTION } from './data.js'

/** The date's parts as the reception card writes them: "12th", with the "th" raised, in English. */
export function receptionDate(t, language) {
  const parts = dateParts(RECEPTION.date, language, t)
  return { ...parts, day: <>{parts.day}{language === 'en' && <sup>th</sup>}</> }
}

/** "Friday, 12th February, 2027" */
export default function DateLine({ t, language }) {
  const { weekday, day, month, year } = receptionDate(t, language)
  return <>{weekday}, <span className="whitespace-nowrap">{day} {month}{language === 'en' && ','} {year}</span></>
}
