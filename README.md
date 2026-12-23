# 🌬️ Saans — Breathe Smart

**Personalised air-quality & heat safety guidance for Pakistan.**

[![CI](https://github.com/scrapyard333/saans/actions/workflows/ci.yml/badge.svg)](https://github.com/scrapyard333/saans/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-2.0.0-0F766E)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Vite](https://img.shields.io/badge/Vite-5-646CFF)
![PWA](https://img.shields.io/badge/PWA-installable-0F766E)
![Live](https://img.shields.io/badge/live-saans--eight.vercel.app-success)

🔗 **Live app:** https://saans-eight.vercel.app

Saans turns live AQI + weather into clear, personal decisions — for who you are and where you are. A student at school, an outdoor worker in a market, and a patient at home get different guidance from the same sky.

## ✨ Features

- 🎯 **Personal Health Risk Score** (0–100) from AQI, heat, role and location
- 🤖 **AI safety advisory** (Gemini) with instant rule-based fallback — it never hangs
- 💬 **Ask SAANS** AI chat in English or Urdu, with honest fallback answers
- 🗺️ **Pakistan AQI map** — live air quality for 20 cities, tap to switch city
- 🏙️ **Compare cities** side by side and find the cleanest air
- ⏰ **Best time to go out** from hourly forecast scoring
- 😷 **Protection guide** — mask, indoor/outdoor, school/work and hydration decisions
- 🇵🇰 **Urdu / English** toggle with voice read-aloud
- 📸 **Shareable safety card** (PNG / Web Share) for WhatsApp & LinkedIn
- 📱 **Installable PWA** with offline last-data support
- 🚨 Emergency contacts, quick city check, activity history, season guide

## Screenshots

> Add captures to `docs/screenshots/`: `onboarding.png`, `dashboard.png`, `map.png`, `ask-saans.png`, `advisory.png`

| Dashboard | Pakistan Map | Ask SAANS |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Map](docs/screenshots/map.png) | ![Ask](docs/screenshots/ask-saans.png) |

## 🏗️ Architecture

```
Browser (React + Vite + Tailwind, PWA)
   │  profile + last data in localStorage
   ▼
Vercel Serverless API (keys never reach the browser)
   ├─ /api/aqi        → WAQI (World Air Quality Index)
   ├─ /api/cities     → WAQI batch, 20 cities, cached
   ├─ /api/weather    → OpenWeatherMap current
   ├─ /api/forecast   → OpenWeatherMap hourly forecast
   ├─ /api/geocode    → OpenWeatherMap reverse geocoding
   ├─ /api/advisory   → Gemini 2.5 Flash + validated fallback
   └─ /api/chat       → Gemini + fallback answers
```

Reliability: upstream timeouts, input validation/length limits, schema-validated AI JSON, no debug data leaked to clients, per-IP rate limiting on AI endpoints, and missing AQI is shown as unavailable — never as a fake “0 / Good”.

## 🚀 Run locally

```bash
git clone https://github.com/scrapyard333/saans.git
cd saans
npm install
cp .env.example .env   # fill the three keys below
vercel dev             # serves app + /api functions at http://localhost:3000
```

> Plain `npm run dev` (Vite only) does **not** run the `/api/*` functions, so live data/AI need `vercel dev` or the deployed site.

Environment variables (server-side only):

| Variable | Used for |
|---|---|
| `WAQI_API_TOKEN` | Live AQI (waqi.info) |
| `OPENWEATHER_API_KEY` | Weather, forecast, geocoding |
| `GEMINI_API_KEY` | AI advisory + Ask SAANS |

## 🧪 Quality

```bash
npm run lint   # ESLint
npm test       # Vitest unit tests (classification, risk score, fallback, best-time)
npm run build  # production build
```

GitHub Actions runs lint + tests + build on every push/PR.

## 📁 Structure

```
api/            Vercel serverless functions (+ _shared.js helpers)
src/pages/      Dashboard, MapPage, AskPage, Insights, Activity, Settings, About
src/components/ Advisory, risk/protection/best-time cards, onboarding, quick check…
src/constants.js  Cities, roles, AQI/heat classification, risk score, fallback logic
src/i18n.js     English / Urdu strings
public/         PWA manifest, service worker, icons
```

Roles: Student, Office Professional, Business Owner, Doctor / Healthcare Worker, Patient / Vulnerable Person, Outdoor Worker, Other.

## ⚠️ Limitations & disclaimer

- AQI comes from the nearest WAQI station, which may not be your exact street; readings can lag.
- “Community/activity” data is stored locally in your browser only — there are no accounts or cloud sync yet.
- Saans gives general safety guidance, **not medical advice**. If you feel seriously unwell, contact a doctor or emergency services (Rescue 1122).

## 🗺️ Roadmap

Push smog/heat alerts · historical trends · accounts & cloud reports · more languages.

## 👨‍💻 Author

Built by **Kian (Kousar Abbas)** — [@scrapyard333](https://github.com/scrapyard333)
