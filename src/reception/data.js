import { VENUES } from '../data/wedding.js'

// The time, 6:30 PM, is part of the wording in en.json and gu.json.
export const RECEPTION = { date: '2027-02-12', mapUrl: VENUES.find((venue) => venue.id === 'prakruti').mapUrl }

// For the tap-to-call links, in the order of `hosts` in en.json and gu.json.
export const HOST_PHONES = ['+919321780777', '+919978717777']
