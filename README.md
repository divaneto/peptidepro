<p><img src="img/logo-lockup.webp" alt="HPL Peptides" width="240"></p>

# HPL Peptides Calculator

An installable mobile app (PWA) for peptide reconstitution maths and dated protocol schedules. It is plain HTML, CSS and JavaScript with no build step and no server code, it works offline, and all data stays on the device.

## Screens

| Tab | What it does |
|---|---|
| **Calculator** | Peptide presets: 106 research peptides and blends in 12 categories (every powder-vial peptide on the World Peptide Association compound list plus the full HPL Peptides catalogue, marked ★), with common vial sizes as chips, IU support for HGH, HCG and HMG; no pens or cartridges; or custom vial size, bacteriostatic water, amount per dose (mcg/mg) and U-100 syringe size → units to draw, volume, concentration, mcg per unit, doses per vial, syringe diagram, warnings (over syringe capacity, under 2 units, between marks) |
| **Plan** | Start date, 1–3 doses a day at set times, frequency (daily, every other day, every N days, chosen weekdays, 5 on / 2 off), duration in weeks/days/doses, on/off cycles, dose steps every N weeks up to a cap, "use vial within N days" limit → summary of dates, doses, total amount and vials |
| **Doses** | Next-dose card with *Mark done*, progress, month calendar, full dose list with tick-offs, new-vial and dose-step markers, export to calendar (.ics with 10-minute reminders) or CSV, using the phone's share sheet where available |
| **Protocols** | Save, open, duplicate and delete protocols; install instructions |

The HPL Peptides logo sits in the top-left corner of every screen.

**Background:** dark (default), light, or follow the phone's own setting. Switch with the sun/moon button in the header or under *Protocols → Appearance*. The choice is saved on the device. Light mode uses the original navy logo; dark mode uses the white-outlined version.

## Files

```
index.html             The whole app (markup, styles, logic)
manifest.webmanifest   App name, icons, standalone display
sw.js                  Service worker: offline cache
img/                   Logo (original + dark-background variant), app icons, favicon
vercel.json            Headers (no-cache for sw.js) and /calculator.html redirect
```

## Run locally

```bash
npm run dev        # http://localhost:3000
```

The service worker only registers over HTTPS or on localhost, so open it through the dev server rather than as a file.

## Install on a phone

Deploy the folder to any static HTTPS host (for example Vercel: `vercel --prod`), open the URL on the phone, then:

- **iPhone (Safari):** Share → *Add to Home Screen*
- **Android (Chrome):** menu ⋮ → *Install app*, or tap *Install app* in the app header

After the first visit it works offline. When you change `index.html` or the images, bump `CACHE` in `sw.js` (for example `hpl-calc-v2`) so installed copies pick up the update.

## Data

Protocols and the dose log are stored in the browser's `localStorage` on that phone only. Nothing is sent anywhere. Clearing the app's or browser's site data deletes them.

## Disclaimer

**For research use only.** The app performs arithmetic on the values you enter. It does not recommend doses or protocols and is not medical advice. Verify every calculation independently.
