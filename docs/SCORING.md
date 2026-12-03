# How the scores work

PainCast turns daily weather values from [Open-Meteo](https://open-meteo.com/) into two 0-100 scores. **These are heuristics, not clinical findings.** Research on weather and pain is mixed, and people differ a lot in what affects them. Treat the scores as a prompt to pay attention, and use your diary's Trends tab to see what actually correlates for you.

The code is in [`js/scoring.js`](../js/scoring.js) and is covered by `tests/scoring.test.js`.

## Joint & muscle pain score

Points are added per factor and capped at 100.

| Factor | Points |
|---|---|
| Mean surface pressure | <995 hPa: 35 · <1000: 28 · <1005: 20 · <1010: 12 · <1015: 5 |
| Mean humidity | >90 %: 25 · >80: 18 · >70: 10 · >60: 4 |
| Rain | >20 mm: 20 · >10: 15 · >5: 10 · >1: 5 · >0: 2 |
| Day temperature swing (max-min) | >16 °C: 10 · >12: 7 · >8: 4 · >4: 2 |
| Pressure drop vs. previous day | >8 hPa: 10 · >5: 7 · >3: 4 · >1: 2 |

## Migraine score

| Factor | Points |
|---|---|
| Absolute pressure change vs. previous day | >10 hPa: 35 · >7: 27 · >5: 18 · >3: 10 · >1: 4 |
| Mean pressure | <998: 20 · <1005: 13 · <1010: 7 · <1015: 3 |
| Max temperature | >30 °C: 15 · >27: 10 · >24: 5 |
| Max wind | >60 km/h: 15 · >40: 10 · >25: 5 |
| Thunderstorm / severe weather code | WMO ≥95: 10 · ≥80: 5 |
| Humidity extremes | >88 % or <30 %: 5 · >80 %: 2 |

## Levels

| Score | Pain level |
|---|---|
| 0-19 | Minimal |
| 20-39 | Moderate |
| 40-64 | High risk |
| 65-100 | Severe |

Migraine labels use the same cut-offs (20 / 40 / 65).

## Known limitations

- Weights and thresholds are hand-picked, not fitted to data.
- Daily means hide intra-day swings; the app does not use hourly pressure.
- The first day in the window has no "previous day", so no pressure change is computed for it.
- Nothing is personalised yet. Planned: reweight using each user's own diary.

Want to improve the model? Open an issue with a source and a test case.
