# Fieldline Ballistics — Ballistic Calculator

A mobile-first, installable ballistic calculator for long-range sporting use. The app provides G1/G7 trajectory solutions, atmospheric corrections, a draggable 360° wind-source control, saved rifle profiles, a trajectory chart, visual target aim points, and CSV range-card export. Its scope view includes selectable Arken, Bushnell, Schmidt & Bender, and Swarovski reticles with native MIL/MOA holds and five target types, including 10-inch and 7-inch round plates. Reticle drawings and target sizes are schematic; verify exact subtensions and second-focal-plane reference magnification with the manufacturer.

## Run

```sh
npm install
npm run dev
```

Create and serve the production build:

```sh
npm run build
npm run preview
```

## iPhone, iPad and Mac app

The app ships as a native iOS app through Capacitor (`ios/`). The interface and solver are bundled inside the app, so it works fully offline. The same build runs on:

- **iPhone and iPad** (iOS 14 or later).
- **Mac with Apple silicon** (M1 or newer), as a "Designed for iPad" app. This is switched on in the Xcode project (`SUPPORTS_MAC_DESIGNED_FOR_IPHONE_IPAD = YES`). In Xcode, pick the **My Mac (Designed for iPad)** run destination. In App Store Connect, leave the app available on Mac.

You need a Mac with Xcode 16 or later and CocoaPods (`brew install cocoapods`). iOS builds can't be produced on Linux or Windows.

```sh
npm install
npm run native:ios        # builds the web bundle, syncs it into ios/, opens Xcode
```

In Xcode, open **App → Signing & Capabilities**, choose your development team (and change the bundle ID `com.fieldline.ballistics` if you need to), then run on a simulator, an iPhone, or "My Mac (Designed for iPad)". To release, use **Product → Archive** and upload it to App Store Connect / TestFlight.

After any change to `src/`, run `npm run native:sync` again before building in Xcode. The range-card export opens the iOS/macOS share sheet.

### Without the App Store

The web build is also an installable offline PWA. Serve `dist/` over HTTPS (`npm run build`), then:
- on iPhone, open it in Safari → Share → **Add to Home Screen**;
- on a Mac, open it in Safari → File → **Add to Dock**.

### Android

An Android project is kept in `android/` as well: `npm run native:android` opens it in Android Studio. The application ID is `com.fieldline.ballistics`.

## Structure

- `src/pages/Home.tsx` — calculator, range-card, and profile views
- `src/lib/ballistics.ts` — solver adapter and input validation
- `src/lib/units.ts` — canonical-unit storage and display conversion
- `src/lib/scopes.ts` — manufacturer, scope-model, and reticle library
- `src/components/` — form controls, scope reticles, target views, and trajectory chart
- `src/sw.ts` — offline asset cache and network-first navigation for the web/PWA build
- `capacitor.config.ts` — native app identity and bundled web-directory configuration
- `android/` and `ios/` — native Android and iPhone projects

Profiles, conditions, and settings persist in browser `localStorage`; they do not sync across devices. The PWA uses an injected service-worker manifest, excludes HTML from precache, and handles navigations network-first.

## Model and limits

The `js-ballistics` engine supplies a point-mass G1/G7 trajectory with zero finding, wind, incline, and atmosphere. Target and range-card distances are **line-of-sight** ranges (what a rangefinder reads); on an incline the solver works out the horizontal distance from them. Drop is measured perpendicular to the sight line. Wind direction is where the wind comes **from**, relative to the shooter: 0° = front (headwind), 90° = left, 180° = rear (tailwind), 270° = right. Incline is limited to ±60°.

### Exact ranges

- **Range unit is separate from IMP/MET.** Use the **yd / m** switch on the Shot section or the Range card. For example, keep imperial for velocity, wind and atmosphere and enter ranges in meters straight from a metric rangefinder. IMP/MET moves the range unit with it, and you can override it afterwards.
- **Any whole number works** (110, 115, 347 …). The value is kept exactly, so 115 m still shows as 115 m after a reload. Switching yd ↔ m converts values exactly and never rounds them (100 yd shows as 91.4 m and back as 100 yd).
- **Range card → My distances:** type the exact distances you want rows for, separated by commas or spaces (up to 100). **Even steps** gives a start/end/step table with any values you choose; rows begin exactly at the start value (start 110, step 15 → 110, 125, 140 …). Spin drift, Coriolis, and custom drag curves are not enabled. Starter profiles are illustrative and must be replaced with the user's verified data. Confirm every solution through a safe zero and live-fire validation.
