# ☁ PainCast

Weather-based forecast for joint pain, muscle aches and migraine, plus a private symptom diary that shows how the weather relates to *your* days.

- **Forecast:** past 3 days and the next 7, with pressure, humidity, rain, wind and temperature swing turned into a pain and a migraine risk score, and a heads-up banner for tomorrow.
- **Diary:** pain, fatigue and migraine sliders, symptom tags, sleep, activity, medication (and whether it helped), hydration, notes. Each entry is stamped with that day's weather.
- **Trends:** chart and plain-language insights (pressure, sleep, weekday, medication, hydration).
- **Private by default:** entries stay in your browser. Optionally sync to a Google Sheet you own. No accounts, no tracking, no third-party fonts or proxies.
- **Installable & offline:** works as a PWA once opened.

> **Not medical advice.** The scores are rough, unvalidated heuristics ([how they work](docs/SCORING.md)).

## Run it

PainCast is a static site: there is nothing to compile.

**Quickest:** serve the folder with any static server.

```bash
npx serve .          # or: python3 -m http.server 8080
```

**Docker:**

```bash
docker compose up -d     # http://localhost:8080
```

**Static hosting:** upload the folder as-is to GitHub Pages, Netlify, Cloudflare Pages, S3, or nginx (an example [`nginx.conf`](nginx.conf) with security headers is included). Use HTTPS so the service worker and geolocation work.

## Configure

| What | How |
|---|---|
| Default city, medication list, hydration bottle, storage backend | Edit [`js/config.js`](js/config.js), or override in `js/config.local.js` (with Docker, mount it as a volume - see `docker-compose.yml`) |
| The same, per person | **Settings** tab in the app (stored in that person's browser) |
| Store the diary in your own Google Sheet | [`apps-script/README.md`](apps-script/README.md) |
| Back up / move data | Settings -> Export / Import (JSON, CSV) |

## Project layout

```
index.html            app shell
css/                  styles, self-hosted font declarations
js/config.js          defaults (edit me)
js/scoring.js         weather -> risk scores (unit-tested)
js/weather.js         Open-Meteo access
js/storage/           local (default) and Google Sheets adapters
js/forecast.js        forecast tab
js/diary.js           diary, history, trends
js/settings-ui.js     settings, export/import
sw.js, manifest.json  PWA
apps-script/          optional Google Sheets backend
docs/SCORING.md       how scores are computed
tests/                node --test
```

## Privacy

See [PRIVACY.md](PRIVACY.md). Short version: diary data never leaves your device unless you turn on Google Sheet storage, and then it goes only to your own sheet.

## Credits & license

Weather data: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0, free for non-commercial use; commercial deployments need their paid API). Fonts: DM Sans and Playfair Display (SIL OFL), bundled in `fonts/`. Code: [MIT](LICENSE). Contributions welcome - see [CONTRIBUTING.md](CONTRIBUTING.md).
