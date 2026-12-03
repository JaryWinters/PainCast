# Privacy

PainCast is designed so that your diary stays under your control. This page describes what a stock deployment does. If you host PainCast for other people, **you** are the one responsible for their data (the diary can contain health information, which is special-category data under the GDPR) and should adapt this text.

## What is stored, and where

| Data | Where | Notes |
|---|---|---|
| Diary entries (pain, fatigue, migraine, symptoms, notes, sleep, activity, medication, hydration, weather of that day) | **Default:** your browser's `localStorage` on your device. **Optional:** a Google Sheet that you own, through your own Apps Script. | Nothing is sent to the PainCast host's server; the host only serves static files. |
| Settings (city, medication list, storage choice, Apps Script URL and token) | Your browser's `localStorage` | The token is readable by anyone with access to that browser profile. |
| Last searched city | Your browser's `localStorage` | |

## Who the browser contacts

| Service | Why | What it sees |
|---|---|---|
| `geocoding-api.open-meteo.com` | Turn a city name into coordinates | The city text, your IP address |
| `api.open-meteo.com` | Weather data | Coordinates, your IP address |
| `script.google.com` (only if you enable Google Sheet storage) | Read/write your diary | Your diary entries, your IP address, Google's own processing |
| Your PainCast host | Serves the app | Standard web-server logs |

There are no analytics, no ads, no cookies, no third-party fonts and no proxy. (Earlier versions routed diary traffic through a public CORS proxy; that is gone.)

## Your rights and controls

- **Export:** Settings -> Your data -> Export JSON / CSV.
- **Delete:** Settings -> Erase browser data. For a Google Sheet, delete rows or the sheet in Google.
- Clearing site data in your browser also removes everything stored locally. Export first if you want to keep it.

## For people hosting PainCast for others

- The default design stores each person's data on their own device, which avoids you holding health data at all. Keep it that way if you can.
- If you add a shared backend, you need a legal basis (explicit consent for health data), a retention policy, access control and a data-processing agreement where relevant. Do not share one Apps Script / Sheet between people.
- Open-Meteo's free API is for non-commercial use; see <https://open-meteo.com/en/terms>.
