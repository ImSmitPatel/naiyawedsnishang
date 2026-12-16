# Naiya Weds Nishang: wedding invitation

A static, bilingual (English / ગુજરાતી) React + Vite site. No backend.

## Run it

```bash
npm install
npm run dev      # local development
npm test         # guest names, URLs, times, translation parity
npm run build    # production files in dist/
npm run pdf      # detailed PDFs, English and Gujarati
```

## Guest links

The website has one version. Links are `https://naiyawedsnishang.vercel.app/{language}/{guest-name}`:
`/en/amit-patel` (English) and `/gu/amit-patel` (Gujarati).

- Without a name (`/en`, `/gu`) the greeting is general: "Dear Guest," / "સ્નેહી સ્વજન,".
- Names appear in the script used in the link; they are not transliterated.
  For Gujarati script use `/gu/અમિત-પટેલ`.
- Links in an older form (`/s/en/amit-patel`, `/d/en/amit-patel`) open the same website with the guest kept.
  An unknown language falls back to English.

## Reception invitation

A separate invitation at `/reception/{language}/{guest-name}`, for example `/reception/en/amit-patel`.
Neither invitation links to or mentions the other. It has its own page (`reception.html`), link preview
(`public/link-preview-reception.jpg`) and code (`src/reception/`):

| To change | Edit |
|---|---|
| Wording, time and venue | `src/reception/en.json` and `gu.json` |
| Date, directions and phone numbers to call | `src/reception/data.js` |
| Scenes of the film: order, length; plants and when they grow and bloom | `SCENES` and `PLANTS` in `src/reception/ReceptionCover.jsx` |
| Pond, rain, drips off the leaves | `src/reception/pond/pond.js` |
| Colours and motion | `src/reception/reception.css` |
| Music | `src/reception/background.mp3` (the supplied track with its quiet opening raised) |
| Lotus artwork (single petals, so the flowers can open) | `src/reception/art/`, drawn by `scripts/lotus-art.mjs`; put together in `src/reception/pond/plants.js` |

If the date, time or venue changes, also update the `noscript` text in `reception.html` and the preview picture.

## Detailed PDFs

The PDF is the detailed version: the website plus the extended family names.

```bash
npm run pdf
```

This rewrites `Naiya-Nishang-Detailed-English.pdf` and `Naiya-Nishang-Detailed-Gujarati.pdf`.
Both the website and the PDFs read `src/translations/`, so correct wording there once, then run
the command to bring the PDFs up to date. PDF-only layout lives in `scripts/pdf.mjs`.
It needs Google Chrome (set `CHROME_PATH` if it is not in the usual macOS place) and internet access for the map.

## What to edit

| To change | Edit |
|---|---|
| Any wording, ceremony, venue or family name | `src/translations/en.json` and `src/translations/gu.json` (keep both in step) |
| Dates, ceremony times | `src/data/wedding.js` (24-hour IST, used by both languages) |
| Google Maps links | `mapUrl` for each venue in `src/data/wedding.js` |
| The embedded map | `mapEmbedUrl` in the same file |
| Colours and fonts | `@theme` at the top of `src/index.css` |
| Couple's name lettering | `src/assets/lettering.js` (artwork, not text) |
| Lotus and lily pad artwork | `src/assets/pond/` |
| Pond water and sunlight; how the plants are spread | `src/utils/pondWater.js`; `src/utils/pondLayout.js` |
| Background music | `src/assets/music/background.mp3` (about 100 s, arranged from the supplied 17 s clip; loops; volume in `src/utils/useMusic.js`) |
| Link-preview image and icons | `public/` |
| Link-preview message, per language | `meta.preview` in `src/translations/` |

If a date, time or venue changes, also check the `noscript` text in `index.html`, the `meta`,
`invitation.date` and `footer` entries in both translation files,
and `public/link-preview.jpg`.

While a venue's `mapUrl` is `null`, guests see "Map location will be shared soon".

## Deploy

Import the GitHub repository in Netlify or Vercel. Build settings and the rewrite that makes
guest links work on direct open and refresh are included (`netlify.toml`, `public/_redirects`, `vercel.json`).

Link previews (WhatsApp and others) use the host's own address, or `https://naiyawedsnishang.vercel.app`.
For another domain, set the environment variable `SITE_URL` (for example `https://your-domain.com`) and redeploy.

## Artwork

The monogram, Ganesh, Umiya Mata and floral sprig were traced from the supplied `NM1.pdf`.
The original scan of the monogram is in `src/assets/logo/monogram-original-scan.png`.
