// Single source of truth for dates, times and map links.
// Both languages read from here, so timings can never differ between them.
// Times are 24-hour IST. Ceremony and venue names live in src/translations/*.json.

export const PRE_WEDDING_DAYS = [
  {
    date: '2027-02-08',
    venue: 'home',
    events: [{ id: 'ganeshSthapana', time: '19:00' }],
  },
  {
    date: '2027-02-09',
    venue: 'varniraj',
    events: [
      { id: 'mandvaMuhurat', time: '09:30' },
      { id: 'carnival', time: '14:30' },
    ],
  },
  {
    date: '2027-02-10',
    venue: 'naiya',
    events: [
      { id: 'mameraAagman', time: '07:30' },
      { id: 'niyaniDaanBhet', time: '08:00' },
      { id: 'mameraUtsav', time: '14:00' },
      { id: 'bhojanSamarambh', time: '18:30' },
      { id: 'fuleku', time: '20:00' },
    ],
  },
]

export const WEDDING_DAY = {
  date: '2027-02-11',
  venue: 'prakruti',
  events: [
    { id: 'jaanAagman', time: '14:00' },
    { id: 'hastmelap', time: '18:00' },
    { id: 'bhojanSamarambh', time: '19:00' },
  ],
}

// Directions links, built from each venue's own Google Maps listing (looked up 15 Dec 2026).
// To replace one, use any Google Maps link. If set to null, guests see
// "Map location will be shared soon".
const directionsTo = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

export const VENUES = [
  { id: 'varniraj', date: '2027-02-09', mapUrl: directionsTo(23.5769784, 72.9794439) },
  { id: 'naiya', date: '2027-02-10', mapUrl: directionsTo(23.5768177, 72.9777637) },
  { id: 'prakruti', date: '2027-02-11', mapUrl: directionsTo(23.5776575, 72.9801869) },
]

// One embedded map, pinned on Naiya Party Plot. The other two plots are beside it but have no pin.
// To change it: Google Maps > the place > Share > Embed a map > copy the src address.
export const mapEmbedUrl = (language) =>
  `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3600!2d72.979!3d23.5772!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395db8a44606fec7%3A0xb1a37e0e07d7d7ea!2sNaiya%20Party%20Plot!5e0!3m2!1s${language}!2sin`
