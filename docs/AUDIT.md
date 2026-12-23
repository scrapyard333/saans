# SAANS Deep Audit — Round 2

## Weak points found (live + code)
1. **Chat was not intelligent**: single-turn, tiny context (city/AQI/temp only), 2–4 sentence cap, dumb fallback repeating AQI band, no history, no forecast/season/role depth, no Roman Urdu, no follow-ups, no voice.
2. **Advisory often "instant" not AI**: 9s×2 model attempts too slow, label honest but AI rarely won.
3. **Map coverage 5/20 cities**: WAQI name-search fails for most Pakistani cities.
4. **Urdu partial**: nav/headings only; Ask page, protection labels, best-time, map text stayed English.
5. **Best-time flat scores**: identical 96/100 slots — scoring ignored hour, humidity, wind, condition.
6. **Theme plain**: flat sand background, white cards, hero same colour regardless of danger.
7. **No chat persistence/typing/context chips**; advisory/chat no shared context.
8. Community notes local-only (naming), no routing/deep links, no alerts/history trends, screenshots pending — roadmap.

## Fixed in round 2
- Intelligent multi-turn chat: Gemini + Google Search grounding, rich live context (AQI, category, temp, humidity, condition, wind, station, role, location, risk score, season, 8-slot forecast), history, EN/Urdu/Roman-Urdu matching, follow-up chips, smart intent fallback (mask/child/school/walk/rain/tomorrow/heat/smog), voice input + read-aloud, persisted history, typing indicator, live context chips.
- Advisory: 7s Gemini-first timeout, honest AI/instant label kept.
- Map: WAQI geo-feed by city coordinates + name fallback, station shown, coverage count.
- Urdu: main pages strings completed (Ask, Map, Protection, Best Time, Hero, risk).
- Best-time: hour-of-day, humidity, wind-dispersion, rain condition scoring.
- Theme: climate gradient (deep teal → sky, amber/danger by AQI band in hero), glass cards, gradient risk card.

## Remaining / roadmap
- Alerts (push), history trends, real community backend, URL routing, full Urdu body text on Insights/Activity/Settings/About, screenshots in README, station-distance display.
