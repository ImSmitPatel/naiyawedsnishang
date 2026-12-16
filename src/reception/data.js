import { VENUES } from '../data/wedding.js'

// The time, 7 PM, is part of the wording in en.json and gu.json.
export const RECEPTION = { date: '2027-02-12', mapUrl: VENUES.find((venue) => venue.id === 'prakruti').mapUrl }
