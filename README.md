# MeghVault Landing Page

> **Your files, beautifully together.**  
> A clean, responsive, interactive landing page for **MeghVault**—a personal cloud storage workspace for organizing, previewing, sharing, and importing files from **Google Drive**, **Google Photos**, and **GitHub**.

---

## UI Showcase

![MeghVault Landing Page UI Showcase](./public/assets/UI/UI.png)

---

## Highlights & Interactive Features

- **Zero-Build Static Architecture:** Plain HTML, modular CSS (`@import` partials), and modular vanilla JavaScript with no bundler or runtime CDN dependencies.
- **GSAP Smooth Scrolling & Motion:** Locally bundled **GSAP 3.15.1** (`gsap.min.js`, `ScrollTrigger.min.js`, `ScrollSmoother.min.js`) powering smooth scrolling, `power3.inOut` section/top glides, scrubbed depth parallax, 3D pointer tilt on the hero dashboard preview, ambient floats, and staggered scroll reveals.
- **Responsive Header & Mobile Hamburger Menu:** Three-column centered navigation on desktop that collapses into a single-row bar with a frosted-glass dropdown drawer at `<= 760px`, supporting keyboard focus, `Escape` dismissal, outside click close, and resize cleanup.
- **Playable Features Bento Grid:** Interactive **Organize**, **Preview**, **Import**, and **Share** cards with hover lifts and tactile click micro-animations.
- **Interactive 3-Step Cloud Import Simulator:**
  1. **Choose a provider** (*Google Drive*, *Google Photos*, or *GitHub*—syncing with the hero provider quick-jump buttons and step icons).
  2. **Pick what to import** (checkable provider-specific folders, albums, or repositories that update the **Free plan** `500 MiB` storage meter live).
  3. **Access in MeghVault** (animated progress bar and organized summary chips with full reset support).
- **Local Typography & Assets:** Bundled Inter variable font (`400–800`), vector icons, and transparent 3D illustrations under `public/assets/`.

---

## Project Structure

```text
MeghVault-Landing/
├── index.html
├── README.md
├── styles/
│   ├── index.css             # Entrypoint importing modular section styles
│   ├── base.css              # Font face, CSS tokens, resets, shared buttons & layout
│   ├── header.css            # Top bar, brand mark, desktop nav & mobile drawer
│   ├── hero.css              # Hero layout, 3D dashboard figure & provider strip
│   ├── features.css          # Bento grid & responsive feature cards
│   ├── cloud-import.css      # 3-step guide, interactive import modal & free-plan strip
│   └── footer.css            # Closing CTA banner & responsive footer
├── scripts/
│   ├── index.js              # Application bootstrap
│   ├── utils/
│   │   ├── dom.js            # Pointer query, hash cleanup & click helpers
│   │   └── smooth-scroll.js  # ScrollSmoother setup & smooth section/top scrolling
│   └── modules/
│       ├── navbar.js         # Responsive hamburger drawer & anchor/brand links
│       ├── cloud-import.js   # 3-stage import simulator & live 500 MiB storage meter
│       └── animations.js     # GSAP entrances, tilt, hover springs & ScrollTriggers
└── public/
    └── assets/
        ├── UI/               # UI.png design showcase
        ├── fonts/            # Inter variable font & OFL.txt
        ├── images/           # Background, dashboard, illustrations & SVG icons
        ├── logo/             # MeghVault logo
        └── vendor/gsap/      # Local GSAP, ScrollTrigger & ScrollSmoother 3.15.1
```

---

## Getting Started

Because all styles, fonts, images, and GSAP vendor scripts are bundled locally:

- **Direct preview:** Open `index.html` in your browser.
- **Local static server (recommended):** Serve the root folder with any static server—for example:
  - VS Code **Live Server** (`index.html`)
  - `npx serve .`
  - `python -m http.server 4173`

---

## Pending Integrations

- `/signup` — Placeholder call-to-action route for account creation.
- `/privacy` and `/terms` — Placeholder footer routes for published legal pages.
- **Cloud Import Backend:** The Cloud Import preview (`Continue`, `Back`, item selection, and progress bar) runs as a client-side simulation; OAuth provider authentication and live transfers are not wired yet.

---

## Licenses & Credits

- **Inter Font:** SIL Open Font License (`public/assets/fonts/OFL.txt`).
- **GSAP (`3.15.1`):** GreenSock Standard "No Charge" License (`https://gsap.com/standard-license`).
