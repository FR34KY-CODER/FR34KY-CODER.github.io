# Ojasvi Goyal — Engineering Portfolio & Interactive Studio

> **AI & Data Science Engineer · Celebal Technologies · LNMIIT Jaipur ('26)**  
> An interactive, multi-chapter portfolio and creative studio built with Next.js 15, React 19, TypeScript, Tailwind CSS v4, and GSAP — pairing engineering case studies and scroll-driven interactive dioramas with a full 834-track Listening Room, cinema & anime lounge, spiral-bound life archive, Jaipur city guide, and local SQLite CMS.

[![Next.js 15](https://img.shields.io/badge/Next.js-15.3.2-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.1.0-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.1.6-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![GSAP](https://img.shields.io/badge/GSAP-3.13.0-88CE02?style=flat&logo=greensock)](https://greensock.com/gsap/)
[![Node.js 24](https://img.shields.io/badge/Node.js-24_SQLite-339933?style=flat&logo=node.js)](https://nodejs.org/)

---

## Visual Tour

### 1. Home Hero & Interactive Signal Volume (`/`)
A continuous HTML5 Canvas filament sculpture (`SignalVolume`) morphs across four portfolio branches — **01 Client work**, **02 Open source**, **03 AI & ML**, and **04 Software** — with interactive strand plucking, pointer tooltips, role-specific anime avatars, and deep-linked case study evidence.

| Branch 01 · Client Work (Celebal Technologies) | Branch 02 · Open Source (Databricks ORDM) |
| :---: | :---: |
| ![Home Hero Signal Volume](./docs/screenshots/01-hero-signal-volume.png) | ![Home Hero Open Source Branch](./docs/screenshots/02-hero-branch-open-source.png) |

---

### 2. Project Street (`#the-street`)
A horizontal scroll-driven storefront diorama (`ChapterStreet`) where an articulated 2D cyclist (`ScrollDrivenCyclist`) pedals along the road using analytical 2-bone inverse kinematics synced to scroll distance, collecting skill bags from each project storefront.

![Project Street and Cyclist](./docs/screenshots/03-project-street-cyclist.png)

---

### 3. The Skills Factory (`#the-factory`)
A conveyor-belt production floor (`ChapterFactory`) with rotating motor cogs, an animated hydraulic gantry press that stamps open-source module crates as `BUILT` on scroll, project-bag receipts, and a filterable `ModuleLibrary`.

![The Skills Factory Conveyor Floor](./docs/screenshots/04-skills-factory.png)

---

### 4. Along the Way (`#under-the-hood`)
An illustrated career and education journey (`ChapterUnderHood`) walking from Kota and DAV Public School through LNMIIT Jaipur, LICAI Lab research, Celebal Technologies, Databricks Open Retail Data Model, and convocation.

![Experience Journey Along the Way](./docs/screenshots/05-experience-journey.png)

---

### 5. Selected Work Archive & Case Studies (`/work`, `/work/[slug]`)
Split-screen case study archive featuring a numbered project index matrix, role/engagement filter pills (`AI ENG`, `BACKEND`, `DATA SCI`, `ML ENG`, `Client Engagements`, `Open Source`) animated with GSAP Flip, and dedicated case study pages. Client engagements highlight core concepts and business impact under NDA, while open-source builds expose technical breakdowns and repository links.

| Selected Work Archive (`/work`) | Case Study Detail (`/work/open-retail-data-model`) |
| :---: | :---: |
| ![Selected Work Archive](./docs/screenshots/06-work-archive.png) | ![Open Retail Data Model Case Study](./docs/screenshots/07-case-study-ordm.png) |

---

### 6. Co-Curricular Lounge (`/co-curricular`)
A three-part cultural space featuring a 3D-perspective rotating **On Screen** poster drum (25 movies & 11 series with flying-poster IMDb ticket dialogs), a phone-frame **Studio** feed for vocals, guitar, sketchbook art, and travel reels, and a scroll-choreographed **My AniList** showcase (`@ANIM3FR34K`).

![Co-curricular On Screen Poster Drum](./docs/screenshots/08-co-curricular-cinema.png)

| From My Studio (`#studio`) | My AniList (`#anime`) |
| :---: | :---: |
| ![Co-curricular Studio Feed](./docs/screenshots/09-co-curricular-studio.png) | ![Co-curricular Anime Ratings](./docs/screenshots/10-co-curricular-anime.png) |

---

### 7. Listening Room & Fullscreen Audio Stage (`/listening`)
A full music library (`834` tracks from local downloads and curated previews, plus browser-local IndexedDB MP3 imports) featuring a featured-album cover carousel, mood mix shelves, custom playlists, `⌘ / Ctrl K` global track finder, a persistent frosted-glass dock, and an atmospheric fullscreen stage with a Web Audio `BeatRing` visualizer and live synced lyrics via LRCLIB.

| Listening Room & Player Dock (`/listening`) | Fullscreen Stage with BeatRing & LRCLIB Lyrics |
| :---: | :---: |
| ![Listening Room Library](./docs/screenshots/11-listening-room.png) | ![Fullscreen Music Stage with Synced Lyrics](./docs/screenshots/12-music-stage.png) |

---

### 8. Life in Frames, Jaipur City Guide & Contact (`/life`, `/jaipur`, `/contact`)
- **Life in Frames (`/life`)**: A spiral-bound 21-spread photo and film notebook across five chapters (*At Celebal Technologies*, *On two wheels*, *College*, *Convocation*, *Jaipur*) with 3D page-turn transitions.
- **Jaipur · The Pink City (`/jaipur`)**: An editorial city guide spanning Hawa Mahal, Johari Bazaar, cafés, street food, heritage observatories, and Mahindra World City.
- **Correspondence (`/contact`)**: Role-scoped contact console with Zod validation, Nodemailer SMTP + Resend dispatch, and automatic `mailto:` draft support in static exports.

| Life in Frames (`/life`) | Jaipur City Edition (`/jaipur`) |
| :---: | :---: |
| ![Life in Frames Spiral Notebook](./docs/screenshots/13-life-notebook.png) | ![Jaipur The Pink City Guide](./docs/screenshots/14-jaipur-edition.png) |

| Correspondence Console (`/contact`) | Responsive Mobile Viewport (`390×844`) |
| :---: | :---: |
| ![Contact Console](./docs/screenshots/15-contact-console.png) | ![Mobile Responsive View](./docs/screenshots/16-mobile-view.png) |

---

## Core Features

- **Interactive Signal Volume Hero**: Real-time 2D HTML5 Canvas wire-sculpture engine (`SignalVolume` + `stringSculptures.ts`) with 40 interpolated fibers, hover hit-testing, pluck impulses, and `#graph-<branch>-<arm>-<fiber>` URL state restoration.
- **Scroll-Choreographed Scenes**: Custom `useHorizontalScene` hook, 2-bone analytical cycling inverse kinematics (`ScrollDrivenCyclist`), animated bag collection (`RideCargo`), hydraulic gantry crate stamping (`ChapterFactory`), and multi-landmark parallax walking (`ChapterUnderHood` + `JourneyArt`).
- **NDA-Safe Project Archive**: 12 built-in case studies (4 enterprise client engagements + 8 public open-source builds) with GSAP Flip grid filtering and live SQLite extensibility on Node servers.
- **Global Music Player & Listening Room**: Persistent playback state across routes (`localStorage`), `Cmd/Ctrl + K` search modal, Web Audio API `AnalyserNode` spectrum & `BeatRing`, dynamic album-cover aura extraction (`useCoverAccent`), synced LRCLIB lyrics (`LyricSheet`), custom mood/playlist curation, and client-side MP3 import (`music-metadata` + IndexedDB).
- **Zero-API Portfolio Guide**: Floating `DeterministicDevBotCompanion` backed by `devbotEngine.ts` and `archiveGuide.ts`, answering natural-language and keyword queries across projects, skills, education, films, series, anime, tracks, artists, and life chapters.
- **Dual-Mode Architecture (Node.js 24 + Static GitHub Pages)**: Full dynamic capabilities (`/admin`, SQLite persistence, HTTP `206` MP3 range streaming, SMTP/Resend email API) when hosted with Node.js 24, and automatic static export (`output: "export"`) via GitHub Actions for GitHub Pages.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Runtime** | [Next.js 15.3.2](https://nextjs.org/) (App Router + Pages Audio API) · [Node.js 24](https://nodejs.org/) (`node:sqlite`) |
| **UI & Styling** | [React 19](https://react.dev/) · [TypeScript 5.8](https://www.typescriptlang.org/) · [Tailwind CSS v4](https://tailwindcss.com/) · [Lucide React](https://lucide.dev/) |
| **Motion & Graphics** | [GSAP 3.13](https://greensock.com/gsap/) (`ScrollTrigger`, `Flip`) · HTML5 Canvas 2D · Web Animations API · SVG Analytical IK |
| **Audio & Media** | Web Audio API (`AnalyserNode`) · [`music-metadata`](https://github.com/Borewit/music-metadata) · [LRCLIB API](https://lrclib.net/) · IndexedDB |
| **Validation & Mail** | [Zod](https://zod.dev/) · [Nodemailer](https://nodemailer.com/) (SMTP) · [Resend](https://resend.com/) |
| **Media Scripts** | Python 3 · `mutagen` · `Pillow` · Deezer & iTunes Search APIs |

---

## Routes & Project Structure

```text
portfoolio-website/
├── .github/workflows/
│   └── deploy.yml                    # GitHub Pages static build & deploy workflow (Node 24)
├── docs/screenshots/                 # Verified UI screenshots referenced in README
├── public/
│   ├── images/                       # Avatars, city plates, culture art, album covers, life photos, posters
│   ├── life/                         # Convocation video clips
│   ├── music/downloads/              # Playable local MP3 library
│   └── studio/                       # Studio reel MP4s
├── scripts/
│   ├── init-admin.mjs                # One-time local admin initializer (reads password via stdin)
│   ├── import-music.py               # Deduplicated MP3 & cover-art importer (mutagen + Pillow)
│   ├── enrich-music.py               # Deezer / iTunes album art & artist portrait enricher
│   ├── upload-release-audio.mjs      # Resumable GitHub Release uploader for public/music/downloads
│   └── make_transparent.py           # Sprite transparency helper
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Home narrative stack (Hero, Street, Factory, Journey, Finale)
│   │   ├── layout.tsx                # Root layout, fonts (Archivo & JetBrains Mono), global chrome
│   │   ├── work/                     # /work archive & /work/[slug] dynamic case studies
│   │   ├── co-curricular/            # /co-curricular (PosterDrum cinema, Studio feed, AniList)
│   │   ├── listening/                # /listening dedicated Listening Room route
│   │   ├── life/                     # /life spiral-bound personal photo & film journal
│   │   ├── jaipur/                   # /jaipur Pink City editorial guide
│   │   ├── contact/                  # /contact correspondence console
│   │   ├── admin/                    # /admin local SQLite CMS & media uploader
│   │   └── api/
│   │       ├── contact/route.ts      # POST /api/contact (Nodemailer SMTP / Resend)
│   │       └── manage/route.ts       # POST /api/manage (catalog, auth, SQLite CRUD)
│   ├── pages/api/audio/[id].ts       # HTTP Range (206) MP3 streamer from SQLite audio blobs
│   ├── components/
│   │   ├── chrome/                   # Header, Footer, PortfolioPlayer, DeterministicDevBotCompanion, Cursor, Iris
│   │   ├── home/                     # SignalVolume, ChapterTwoSides, ChapterStreet, ScrollDrivenCyclist, ChapterFactory, ChapterUnderHood, etc.
│   │   ├── music/                    # FeaturedAlbums, MoodShelf, MusicBrowser, BeatRing, LyricSheet, ImportMusic, Timeline
│   │   └── work/                     # CaseStudyView
│   ├── context/
│   │   ├── Catalog.tsx               # Merges static data, SQLite catalog, and IndexedDB device music
│   │   └── RoleContext.tsx           # Active role lens, stage mood, hover cards
│   ├── data/                         # profile.ts, roles.ts, projects.ts, factory.ts, life.ts, playback.json, downloads.json, etc.
│   ├── hooks/                        # useHorizontalScene.ts
│   ├── lib/                          # music.ts, musicCollections.ts, deviceMusic.ts, devbotEngine.ts, archiveGuide.ts, emailTemplate.ts
│   └── server/
│       └── database.mjs              # Node 24 built-in SQLite schema & connection (.portfolio/portfolio.sqlite)
├── next.config.ts                    # Switches between Node runtime and GITHUB_ACTIONS static export
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js 24+** (required for built-in `node:sqlite` support in `src/server/database.mjs` and `/admin` routes)
- **npm** (or compatible package manager)

### 1. Clone & Install
```bash
git clone https://github.com/FR34KY-CODER/portfolio-website.git
cd portfolio-website
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Edit `.env.local` for contact form and admin verification email delivery:
```env
# Option 1 (Primary): SMTP via Gmail / Nodemailer
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password_here

# Destination inbox
CONTACT_TO_EMAIL=your_email@gmail.com
CONTACT_FROM_NAME=Ojasvi Goyal Portfolio

# Option 2 (Fallback if SMTP_PASS is not set): Resend API
RESEND_API_KEY=
RESEND_FROM_EMAIL=onboarding@resend.dev

# Optional: Custom private directory for portfolio.sqlite (defaults to ./.portfolio)
PORTFOLIO_DATA_DIR=
```

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Production Build & Node Server
```bash
npm run build
npm run start
```

For a static GitHub Pages export (matching `.github/workflows/deploy.yml`):
```bash
GITHUB_ACTIONS=true npm run build
```
This outputs a standalone static bundle in `./out` and automatically sets `NEXT_PUBLIC_STATIC_CONTACT="true"` so the contact page opens pre-filled `mailto:` drafts.

---

## Local Portfolio Editor (`/admin`)

When running on a local Node.js 24 server, `/admin` lets you manage **Movies**, **Series**, **Projects**, **Songs** (MP3 uploads up to 32 MB), **City & Timezone**, and **Password** directly in `.portfolio/portfolio.sqlite`:

1. Initialize the owner account once by piping an initial password (minimum 12 characters) via `stdin`:
   ```bash
   echo "your-strong-initial-password" | node scripts/init-admin.mjs
   ```
2. Start the server (`npm run dev` or `npm run start`) and open `http://localhost:3000/admin`.
3. Sign in with the owner email (`ojasvigoyal275@gmail.com` in `src/server/database.mjs`) and your initialized password.
4. Subsequent password changes require an active authenticated session and a 6-digit verification code sent via your configured SMTP settings in `.env.local`.
5. Back up `.portfolio/portfolio.sqlite` with the server stopped (or set `PORTFOLIO_DATA_DIR` to store it in another private directory).

---

## Music Library & GitHub Releases Audio Hosting

To import local MP3 files into `public/music/downloads/`, extract embedded cover artwork to `public/images/record-library/`, and update `src/data/downloads.json`:

```bash
pip install mutagen pillow
python scripts/import-music.py /path/to/mp3-folder
python scripts/enrich-music.py
```

`public/music/downloads/` is git-ignored so large MP3 libraries do not exceed GitHub's repository push or GitHub Pages' 1 GB site limits. Locally, tracks play directly from `public/music/downloads/`. For GitHub Pages (`GITHUB_ACTIONS=true`) or checkouts without local downloads, [next.config.ts](next.config.ts) sets `NEXT_PUBLIC_AUDIO_RELEASE_BASE` to stream them from the `audio-library-v1` GitHub Release. After importing new MP3s locally, sync them to the release with:

```bash
node scripts/upload-release-audio.mjs
```

---

## Verification

```bash
# Type-check TypeScript
npx tsc --noEmit

# Lint with ESLint
npm run lint

# Production build
npm run build
```

---

## Author & Links

**Ojasvi Goyal** (`FR34KY-CODER`)  
*AI & Data Science Engineer · Jaipur, India*

- **GitHub**: [@FR34KY-CODER](https://github.com/FR34KY-CODER)
- **LinkedIn**: [Ojasvi Goyal](https://www.linkedin.com/in/ojasvi-goyal-85b82525b)
- **LeetCode**: [DSA_FR34K](https://leetcode.com/u/DSA_FR34K/)
- **Kaggle**: [ojasvigoyal](https://www.kaggle.com/ojasvigoyal)
- **Medium**: [@fr34ky-coder](https://medium.com/@fr34ky-coder)
- **AniList**: [@ANIM3FR34K](https://anilist.co/user/ANIM3FR34K/animelist)

---

## License

This project is open source and available under the [MIT License](LICENSE).
