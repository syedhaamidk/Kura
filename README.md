<div align="center">

<img src="docs/icon.svg" alt="Kura wax seal" width="112" height="112" />

# Kura <sub>蔵</sub>

### A private vault for the papers that matter.

*Kura* (蔵) is the Japanese word for a storehouse. Keep your IDs, medical records and certificates in one place,
encrypted on your device with AES-256 before anything is stored or synced.

<br />

[![License: MIT](https://img.shields.io/badge/license-MIT-E8641E?style=for-the-badge&labelColor=3A0F0A)](LICENSE)
[![React](https://img.shields.io/badge/React-18-F6EBD3?style=for-the-badge&logo=react&logoColor=3A0F0A&labelColor=3A0F0A)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-r149-F6EBD3?style=for-the-badge&logo=threedotjs&logoColor=F6EBD3&labelColor=3A0F0A)](https://threejs.org)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-F2A65A?style=for-the-badge&labelColor=3A0F0A)](https://web.dev/progressive-web-apps)
[![CI](https://img.shields.io/badge/CI-lint%20%C2%B7%2088%20unit%20%C2%B7%2012%20e2e-8FD3A8?style=for-the-badge&labelColor=3A0F0A)](.github/workflows/ci.yml)

[**Live demo**](https://vault-id-pearl.vercel.app) &nbsp;·&nbsp; [Report a bug](https://github.com/syedhaamidk/Kura/issues) &nbsp;·&nbsp; [Request a feature](https://github.com/syedhaamidk/Kura/issues)

<br />

<img src="docs/screenshots/landing-hero.png" alt="Kura landing page: 3D passports, an identity card and a wax seal under the headline “your papers, Kura”" width="100%" />

</div>

<br />

## ✦ Why Kura

Most document apps ask you to trust a server. Kura doesn't have one to trust. Your passphrase derives a key **in your browser**, your documents are sealed with it, and only ciphertext is ever stored or synced. Lose the passphrase (and your recovery key) and nobody, including us, can open the vault. That is the point.

<table>
<tr>
<td width="50%" valign="top">

### 🗄️ Drawers, not folders

Documents live in colour-coded drawers that expand in place. Numbers are masked by default and clear themselves when the vault locks.

</td>
<td width="50%" valign="top">

### 🔏 A lock you can feel

The wax seal turns as you type your passphrase. On the site, a 3D card seals itself with a stamp so you can see what "encrypted" means.

</td>
</tr>
</table>

<div align="center">
<img src="docs/screenshots/landing-locked.png" alt="A 3D identity card sealed with a wax stamp" width="49%" />
<img src="docs/screenshots/vault-dark.png" alt="The vault: colour-coded drawers with an open Medical drawer" width="49%" />
</div>

<br />

## ✦ Features

| | Feature | What it does |
|---|---|---|
| 🔐 | **AES-256-GCM** | Keys derived on-device with PBKDF2-SHA256 (600,000 iterations) and held as non-extractable `CryptoKey`s. |
| 🧠 | **Two ways to scan** | Read a document with on-device OCR (Tesseract.js, self-hosted, so it works offline and loads nothing from a CDN), or opt in to Groq AI. You choose each time. |
| 🗂️ | **Drawers** | Identity, Medical, Financial, Property and Legal, with live counts and expiry status. |
| ⏰ | **Expiry alerts** | A gooey alerts bubble flags documents that have expired or are close to it. |
| 🚨 | **Emergency card** | A medical ID with a QR code generated locally. No third-party QR service. |
| 🕓 | **Version history** | Every edit is kept. Restore any earlier version of a document. |
| 📜 | **Audit log** | Each unlock, edit and deletion, recorded *inside* your encrypted vault. |
| 🗝️ | **Recovery key** | Optionally generate a recovery key when you create your passphrase, as a way back in if you forget it. |
| ☁️ | **Optional sync** | Supabase sync that only ever carries encrypted bytes. Off unless you configure it. |
| 📱 | **Installable PWA** | Works offline, with safe-area support and 44 px touch targets. |
| ✅ | **Document validation** | Checksum validation for common ID formats, including Aadhaar (Verhoeff) and PAN. |

<br />

## ✦ How it works

```mermaid
flowchart LR
    A["🔑 Passphrase<br/><sub>never leaves the device</sub>"] -->|PBKDF2 · 600k rounds| B["🧩 Key-encryption key"]
    B -->|unwraps| C["🔐 Vault key<br/><sub>AES-256 · non-extractable</sub>"]
    C -->|AES-256-GCM| D["📦 Encrypted vault blob"]
    D --> E[("💾 localStorage<br/><sub>ciphertext only</sub>")]
    D -.->|optional| F[("☁️ Supabase<br/><sub>ciphertext only</sub>")]
    G["📄 Documents · images<br/>emergency card"] --> C
```

| Layer | Detail | Where it runs |
|---|---|---|
| Encryption | AES-256-GCM via the Web Crypto API | Your device |
| Key derivation | PBKDF2-SHA256, 600,000 iterations | Your device |
| Key storage | Non-extractable `CryptoKey`, session memory only | Your device |
| Data at rest | Encrypted blob in `localStorage` | Your device |
| Cloud sync | Encrypted blob only, owner-only row-level security | Supabase *(optional)* |
| Scanning | On-device OCR (engine served from this app's own origin), or Groq AI **if you choose it** | Your device, or Groq |
| Page security | Enforced Content-Security-Policy: scripts, workers, fonts and images from this origin only | Browser |

> [!IMPORTANT]
> **Be precise about scanning.** On-device OCR never sends an image anywhere. If you choose **Scan with Groq AI**, the unencrypted image is sent to this app's `/api/scan` function, which forwards it to Groq and does not save it. How long Groq keeps it is governed by Groq's own terms. Everything else stays zero-knowledge.

<br />

## ✦ Design

Kura's look comes from a printed-matter palette (oxblood, orange and cream) with pill shapes, a serif display face and one handwritten accent.

| | Token | Hex |
|---|---|---|
| ![](https://img.shields.io/badge/%20%20%20%20%20-3A0F0A?style=flat-square) | Oxblood | `#3A0F0A` |
| ![](https://img.shields.io/badge/%20%20%20%20%20-E8641E?style=flat-square) | Orange *(actions)* | `#E8641E` |
| ![](https://img.shields.io/badge/%20%20%20%20%20-F2A65A?style=flat-square) | Apricot | `#F2A65A` |
| ![](https://img.shields.io/badge/%20%20%20%20%20-F6EBD3?style=flat-square) | Cream | `#F6EBD3` |
| ![](https://img.shields.io/badge/%20%20%20%20%20-1560B0?style=flat-square) | Blue *(Medical)* | `#1560B0` |

**Type:** [Young Serif](https://fontsource.org/fonts/young-serif) for display · [Poppins](https://fontsource.org/fonts/poppins) for UI · [Nothing You Could Do](https://fontsource.org/fonts/nothing-you-could-do) for the handwritten accent · [Shippori Mincho](https://fontsource.org/fonts/shippori-mincho) for 蔵. All self-hosted, so the app works offline.

<div align="center">
<img src="docs/screenshots/vault-light.png" alt="The vault in light mode" width="49%" />
<img src="docs/screenshots/document-light.png" alt="A document's detail view in light mode, number masked by default" width="49%" />
</div>

<div align="center">
<br />
<img src="docs/screenshots/mobile-lock.png" alt="Mobile lock screen with the wax seal" width="24%" />
<img src="docs/screenshots/mobile-vault.png" alt="Mobile vault with drawers and the floating dock" width="24%" />
</div>

<br />

## ✦ Quick start

**Requirements:** Node.js `20.19+` or `22.12+`, and npm.

```bash
git clone https://github.com/syedhaamidk/Kura.git
cd Kura
npm install
cp .env.example .env     # add GROQ_API_KEY only if you want AI scanning
npm run dev
```

```bash
npm run build            # production build into dist/
npm run preview          # serve the production build locally
npm test                 # unit tests (Vitest)
npm run lint             # ESLint, including no-undef
npm run test:e2e         # end-to-end tests in a real browser (Playwright)
npm run test:all         # all of the above
```

### Configuration

| Variable | Required | Purpose |
|---|---|---|
| `GROQ_API_KEY` | For AI scan | **Server-side** key for the `/api/scan` proxy. It has no `VITE_` prefix on purpose, so it never reaches the browser. |
| `VITE_SUPABASE_URL` | No | Supabase project URL. Enables cloud sync. |
| `VITE_SUPABASE_ANON_KEY` | No | Supabase anon key. Enables cloud sync. |
| `VITE_DEMO_MODE` | No | `true` shows a demo PIN hint on the lock screen. Never enable in production. |
| `GROQ_VISION_MODEL` | No | Override the Groq vision model. |
| `APP_ORIGIN` | No | Comma-separated origins allowed to call `/api/scan`. |

<br />

## ✦ Project structure

```text
src/
├── main.jsx                    entry point, fonts, service worker
├── App.jsx                     routes: landing ↔ vault ↔ privacy
├── crypto.js                   AES-256-GCM, PBKDF2, vault format, key wrapping
├── sync.js · supabaseClient.js optional encrypted sync
├── pages/
│   ├── LandingPage.jsx         the site: 3D scene + sample drawers
│   ├── VaultApp.jsx            vault state and handlers
│   └── PrivacyPolicy.jsx
├── kura/
│   ├── scene.js                Three.js scene (passports, card, wax seal), fully disposable
│   ├── landing.css             scoped to .kl
│   └── app.css                 scoped to .kx
├── components/
│   ├── kura/KuraShell.jsx      drawers (FLIP), dock, alerts bubble, "More" sheet
│   ├── vault/                  LockScreen, DocumentModal, Modals
│   ├── PassphraseSetup.jsx
│   └── InstallHelpSheet.jsx
└── utils/                      validation, OCR, install hook, modal focus manager

api/scan.js                     serverless Groq proxy (rate-limited, no storage)
e2e/                            Playwright end-to-end and policy tests
scripts/copy-tesseract.mjs      copies the OCR engine into public/ at build time
.github/workflows/ci.yml        lint, unit, build, audit, e2e (Chromium, mobile, Safari)
public/                         manifest, service worker, icons, offline page
docs/                           README assets
```

<br />

## ✦ Tests

```bash
npm test            # 88 unit tests
npm run test:e2e    # 12 end-to-end tests, on a desktop and a phone-sized viewport
```

**Unit tests** cover encryption round-trips, wrong-key and tamper detection, IV uniqueness, v1 → v2 migration, passphrase change and recovery slots, sync conflict handling, passphrase and document-number validation, and the scan proxy.

**End-to-end tests** drive the real app in a real browser through a real encrypted vault: create, add documents, drawers and masking, the alerts bubble, the Add form preview, editing the emergency card, and locking, a wrong passphrase, then unlocking again. Every key screen is also checked with axe-core. Each crash bug fixed so far has a regression test, verified to fail on the old code.

A separate **policy test** runs the app under the exact Content-Security-Policy from `vercel.json`, including the 3D scene and on-device OCR with every outside request blocked, and fails on any violation.

**CI** (`.github/workflows/ci.yml`) runs lint, unit tests, build and `npm audit` on every push and pull request, then the end-to-end suite on Chromium, a Pixel-sized viewport, and Safari's engine (WebKit). The Safari job is allowed to fail until it has run once on real CI.

<br />

## ✦ Accessibility

- Keyboard-operable end to end, with a skip link, visible focus rings, and focus that moves into dialogs and returns when they close.
- Colour contrast and landmarks checked with [axe-core](https://github.com/dequelabs/axe-core) across 11 UI states (landing, lock, vault in dark and light, drawers, and each modal) with no violations at the time of writing.
- Escape closes any dialog; save confirmations are announced to screen readers.
- Respects `prefers-reduced-motion`. The 3D scene falls back to a still image when WebGL is unavailable or the device is low-powered.

Automated checks catch only part of what matters. Screen-reader testing (VoiceOver, TalkBack) is still welcome.

<br />

## ✦ Performance and security

| Measure | Result |
|---|---|
| Lighthouse (landing page, simulated mid-range phone on a slow connection) | Performance **96**, Accessibility **100**, Best Practices **100**, SEO **100** |
| Largest paint · blocking time | 2.0 s · 190 ms |
| Weight of the landing page | about 290 KB (the 3D scene is loaded on demand, after the page is interactive) |
| Production dependency advisories | 0 (`npm audit`) |

The Lighthouse run used software-rendered WebGL, so real phones with a GPU should do better. It is not a substitute for testing on real devices.

Security measures beyond the encryption itself: an **enforced** Content-Security-Policy; the OCR engine, WebAssembly core and language data are served from this app's own origin; copied document numbers and emergency details are cleared from the clipboard after a short delay; and CI audits dependencies on every change.

<br />

## ✦ Known limitations

- **PIN vaults are weaker.** A 6-digit PIN can be brute-forced by someone who copies your data. The app nudges PIN users to upgrade to a passphrase, which is much stronger.
- **A forgotten passphrase can't be reset.** The only way back in is the recovery key you can generate when you create the passphrase. Without it, nobody can open the vault. That's the trade-off of zero-knowledge.
- **Share links aren't in the UI yet.** The encrypted, expiring share-link code exists in `src/crypto.js` (`createShareLink`), but no screen uses it.
- **Real-device testing is still open.** CI covers desktop Chromium, a phone-sized viewport and Safari's engine, but nobody has yet run it on a physical iPhone or Android phone.
- **On-device scan defaults.** The scan parser still fills in some India-specific values (for example an issuing authority for passports). It needs generalising for a global audience.
- **Service worker cache** is named `kura-v3` in `public/sw.js`. Bump it on every visual release so installed apps drop old assets.

<br />

## ✦ Contributing

Contributions are welcome.

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-idea`
3. Commit your changes and make sure `npm test` passes
4. Push and open a pull request

Please don't commit secrets. `.env` is git-ignored for a reason.

<br />

## ✦ License

Released under the **[MIT License](LICENSE)**. You're free to use, modify and distribute it, including commercially, as long as the copyright notice stays.

<div align="center">
<br />

<sub>蔵 &nbsp;·&nbsp; built with [React](https://react.dev), [Vite](https://vite.dev), [Three.js](https://threejs.org) and the [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)</sub>

</div>
