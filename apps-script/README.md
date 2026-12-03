# Optional: store the diary in your own Google Sheet

By default PainCast keeps diary entries in the browser only. If you want them in a Google Sheet (to use on several devices, or to analyse yourself):

1. Create a new Google Sheet.
2. **Extensions → Apps Script**, replace the contents with [`Code.gs`](Code.gs).
3. **Project Settings → Script properties → Add**: `TOKEN` = a long random string (recommended; anyone with the URL can otherwise read and write your diary).
4. **Deploy → New deployment → Web app**. *Execute as:* Me. *Who has access:* Anyone. Copy the `/exec` URL.
5. In PainCast open **Settings**, choose *Google Sheet*, paste the URL and the same token, and save.

The `Diary` tab is created automatically. Saving the same date twice replaces that row.

**Privacy:** the sheet holds health data. Keep it private (don't share the Sheet), keep the token secret, and note that the token is stored in the browser and visible to anyone who can open that browser's developer tools.

**Migrating from the old version:** the column names are unchanged (including the historic `OwalBottles`, which now simply means "number of bottles"), so an existing Diary sheet keeps working.
