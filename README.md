# 🌬️ SAANS — Complete Project Handoff

## PROJECT IDENTITY
**Project Name:** Saans (سانس — "breath")
**Type:** AI-powered Progressive Web App
**Concept:** A personalized weather and air-quality safety assistant for Pakistan. Combines live AQI and temperature data with AI reasoning to tell each user — based on who they are and where they currently are — exactly what to do, across all four seasons.
**Live App:** [paste your deployed Vercel URL here]
**GitHub:** [paste your repo URL here]
**Student:** [your name] ([your roll number])

## THE PROBLEM & WHO IT'S FOR
Existing air quality and weather apps in Pakistan show raw numbers — an AQI value, a temperature — and stop there. But a "Moderate" AQI or a "38°C" reading means something very different for a student walking to school than for a doctor in a crowded hospital ward, an elderly patient at home, or a vendor working outdoors all day. Saans is the first tool that reasons across **live conditions + season + role + location** at once, and answers one question directly: *what should I actually do, right now?*

**Who it's for:** students, office professionals, business owners, doctors/healthcare workers, patients or vulnerable individuals, and outdoor workers, in any city across Pakistan, year-round — not just during smog season.

## TECH STACK
**Frontend:**
- React 18 + Vite
- Tailwind CSS (custom design tokens — see Theme below)
- lucide-react (icon system — no emojis anywhere in the UI)

**Backend (serverless):**
- Vercel Serverless Functions (`/api/aqi.js`, `/api/weather.js`, `/api/advisory.js`)
- All API keys live only on the server; the browser never sees them

**External APIs:**
- WAQI (World Air Quality Index) — live AQI data
- OpenWeatherMap — live temperature / feels-like data
- Google Gemini API (`gemini-flash-latest (Google's auto-updating alias)`) — the AI reasoning feature

**Hosting & Version Control:**
- Vercel (deployment)
- GitHub (public repository)

## PROJECT STRUCTURE
```
saans/
├── api/
│   ├── aqi.js          ← live AQI proxy (WAQI)
│   ├── weather.js       ← live temperature proxy (OpenWeatherMap)
│   └── advisory.js      ← AI advisory generator (Gemini)
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── NavTabs.jsx          ← 5-tab navigation bar
│   │   ├── Onboarding.jsx
│   │   ├── Hero.jsx
│   │   ├── RiskBadge.jsx        ← AQI badge
│   │   ├── HeatBadge.jsx        ← temperature/heat badge
│   │   ├── AdvisoryCard.jsx     ← AI-generated recommendations
│   │   ├── CommunityReports.jsx ← local notes feature
│   │   ├── IconFor.jsx          ← shared icon renderer
│   │   ├── EmergencyBanner.jsx     ← Pakistan emergency helplines, shown in severe conditions
│   ├── LocateButton.jsx        ← geolocation + reverse-geocoding
│   ├── QuickCheck.jsx          ← one-off location lookup
│   └── Footer.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx  ← today's AQI, heat, and AI advisory
│   │   ├── Insights.jsx   ← educational AQI/heat scale explainer
│   │   ├── Activity.jsx   ← all logged notes across every city checked
│   │   ├── Settings.jsx   ← edit city/role/location anytime
│   │   └── About.jsx      ← the full project story
│   ├── constants.js     ← cities, roles, locations, risk classification logic
│   ├── App.jsx           ← page routing, state, data fetching
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
├── vercel.json
└── .env.example
```

## THEME
```js
// tailwind.config.js — design tokens
ink:        '#0B2027'   // headings, primary text
teal:       '#0F766E'   // brand primary — buttons, active states, good-risk
teal-dark:  '#0B5A54'
teal-light: '#E6F3F1'   // backgrounds for calm/positive states
sand:       '#FAF9F6'   // app background
amber:      '#F59E0B'   // moderate-risk indicators only
danger:     '#DC2626'   // high-risk indicators only
sage:       '#A7D7C5'   // accent, hero signature line
```
Fonts: **Sora** (display/headings), **Inter** (body). Icons: **lucide-react** exclusively — no emoji is used anywhere in the interface, including in AI-generated content (the AI is constrained to a fixed icon-name list).

## FEATURES

**Navigation:**
- ✅ 5-tab structure: Today (dashboard), Insights, Activity, Settings, About
- ✅ Persistent header + tab bar, consistent across every page


**Onboarding:**
- ✅ Free-text city input (any city in Pakistan) with fast-select chips for major cities
- ✅ Role selection (Student / Office Professional / Business Owner / Doctor / Patient / Outdoor Worker / Other with free text)
- ✅ Location selection (Home / Office / School / Hospital / Market / Playground / Other with free text)
- ✅ Selections persist locally — no login required

**Live Data:**
- ✅ Real-time AQI fetched per city (WAQI)
- ✅ Real-time temperature + feels-like fetched per city (OpenWeatherMap)
- ✅ Color-coded risk badges (green/amber/red) for both

**AI Feature (Gemini):**
- ✅ Reasons across AQI + heat + season + role + location simultaneously
- ✅ Flags combined risk when both heat and air quality are elevated together
- ✅ Returns 3–4 tailored recommendations, each with a real icon (not emoji)
- ✅ Full system prompt below

**Secondary feature:**
- ✅ Local notes — users can log quick observations about conditions in their area (stored per-device)

**Polish:**
- ✅ Fully responsive, mobile-first
- ✅ Loading skeletons and friendly error states throughout
- ✅ Distinctive hero section with a signature "breath wave" graphic

## THE AI FEATURE — FULL SYSTEM PROMPT

```
You are Saans, a personalized weather and air-quality safety assistant for people in Pakistan.

You will receive: current_date, city, aqi (reading and category), tempC, feelsLikeC,
heat_category, user_role, and current_location_type.

Your job:
1. Infer the current season in Pakistan from the date (Dec-Feb winter, Mar-Apr spring,
   May-Aug summer, Sep-Nov autumn), and adjust your read of it using the actual
   temperature if conditions are unusual for that time of year.
2. Consider BOTH risks together: air quality and heat. If both are elevated at once,
   say so plainly, since combined heat and pollution stress is more dangerous than
   either alone.
3. Give 3-4 specific, actionable recommendations tailored to BOTH the user's role
   and their current location type.
4. Keep tone calm, warm, and practical — this is safety guidance, not a medical
   diagnosis. For patients or vulnerable users, add a gentle note to consult a
   doctor if symptoms are serious.
5. Never invent data not provided to you.
6. For each recommendation, choose the single most fitting icon name from a fixed
   allowed list (Wind, Droplets, Sun, CloudRain, ThermometerSun, Snowflake,
   ShieldCheck, Stethoscope, Home, School, Clock, AlertTriangle, Glasses, Users,
   HeartPulse, Umbrella, Activity).

Respond ONLY with valid JSON: { seasonNote, combinedRiskNote, recommendations: [{icon, text}] }
```

## HOW TO RUN LOCALLY

### Prerequisites
- Node.js v18+
- Free API keys:
  - WAQI token: https://aqicn.org/data-platform/token/
  - Gemini key: https://aistudio.google.com/apikey
  - OpenWeatherMap key: https://openweathermap.org/api

### Setup
```bash
git clone <your-repo-url>
cd saans
npm install
cp .env.example .env
# then edit .env and paste your three real keys
```

Because this app uses Vercel serverless functions, run it locally with:
```bash
npm install -g vercel
vercel dev
```
This serves the frontend and all `/api` routes together at `http://localhost:3000`.

### Deploying
1. Push to a **public** GitHub repository
2. Import the repo at vercel.com
3. In **Settings → Environment Variables**, add: `WAQI_API_TOKEN`, `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`
4. Deploy, then test the live URL in an incognito window

## LATEST ADDITIONS
- ✅ Emergency alert banner — automatically shows Pakistan emergency helplines (Rescue 1122, Edhi 115, Al-Khidmat 1030) when heat or air quality reaches dangerous levels
- ✅ Voice read-aloud — the AI advisory can be read aloud on-device, no extra API, useful for elderly users or anyone who can't look at a screen right now
- ✅ Share to WhatsApp — turns the personalized advisory into a message people actually forward to family
- ✅ Installable as an app — Saans has a web manifest and icon, so it can be added to a phone's home screen like a native app

## MAJOR UPGRADE — LOCATION, DEPTH & FLEXIBILITY
- ✅ "Use my current location" — one-tap browser geolocation, reverse-geocoded to your nearest
  city via OpenWeatherMap's geocoding API (no Google Maps dependency, no billing risk)
- ✅ Expanded city list — 20 major Pakistani cities as quick-picks, plus free-text entry for any city
- ✅ "Check another location" — a one-off lookup on the dashboard that fetches AQI, heat, and a
  full AI advisory for any city, without altering your saved profile
- ✅ Full regional Seasons guide — Winter, Spring, Summer, and Monsoon/Autumn broken down by
  how they actually play out in Punjab, Karachi/coastal Sindh, KPK/Islamabad, and the northern
  areas, plus how people in each region adapt
- ✅ Activity tab rebuilt — manual refresh, delete individual notes, clear all notes per city,
  and auto-refresh when the tab regains focus

## ROADMAP (not yet built — noted honestly rather than rushed)
- 24-hour outlook using forecast data, so the AI can suggest the best time window to go outside
- Multi-city comparison view
- Full Urdu-language interface toggle
- Shared, cross-device community reports (currently per-device via localStorage)

## SCREENSHOTS
_(Add at least 3 before submitting — onboarding, dashboard with live AQI+heat+AI advisory, and the local notes section.)_

## PROJECT STATUS
```
UI Screens:          ████████████████ 100% ✅
Onboarding:          ████████████████ 100% ✅
Live AQI Data:        ████████████████ 100% ✅
Live Weather Data:    ████████████████ 100% ✅
AI Advisory:          ████████████████ 100% ✅
Icon System:          ████████████████ 100% ✅ (no emojis)
Responsiveness:       ████████████████ 100% ✅
Local Notes Feature:  ████████████████ 100% ✅
Deployment:           ░░░░░░░░░░░░░░░░   0% ⏳ (deploy before submission)
Screenshots:          ░░░░░░░░░░░░░░░░   0% ⏳ (add before submission)
```
