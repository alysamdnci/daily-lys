# the daily lys

Your personal morning dashboard. Static site + two tiny serverless functions
that keep your Anthropic API key on the server (never in the page source).

## What's in here

```
index.html         the whole dashboard (HTML/CSS/JS, no build step)
api/ask.js          serverless function → calls Claude for news/recs/events
api/calendar.js      serverless function → reads your Google Calendar feed
package.json
```

## 1. Get an Anthropic API key

1. Go to https://console.anthropic.com → **API Keys** → **Create Key**.
2. Add a small amount of credit (Settings → Billing). Daily refreshes across
   all the AI sections in this dashboard should cost well under $5/month
   unless you're refreshing constantly.
3. Copy the key (starts with `sk-ant-...`). You'll paste it into Vercel in
   step 3 below — never into any file in this project.

## 2. (Optional) Get your Google Calendar secret iCal link

This lets the calendar card show real events without any OAuth login flow.

1. Open Google Calendar on desktop → hover your calendar in the left
   sidebar → **⋮ → Settings and sharing**.
2. Scroll to **Integrate calendar** → copy the **Secret address in iCal
   format** (looks like `https://calendar.google.com/calendar/ical/.../basic.ics`).
3. Keep this link private — anyone with it can see your calendar. It only
   ever gets read server-side by `api/calendar.js`, never sent to the
   browser.

If you skip this step, the calendar card will just say "no calendar
connected yet" instead of erroring.

## 3. Deploy to Vercel

**Easiest path — no terminal needed:**

1. Push this folder to a new GitHub repo (or use GitHub's "upload files" in
   the browser to create one — you don't need git installed).
2. Go to https://vercel.com → **Add New → Project** → import that repo.
3. Before the first deploy, expand **Environment Variables** and add:
   - `ANTHROPIC_API_KEY` = the key from step 1
   - `GOOGLE_CALENDAR_ICS_URL` = the link from step 2 (optional)
4. Click **Deploy**. Vercel gives you a URL like
   `the-daily-lys.vercel.app` — bookmark that, or add it to your phone's
   home screen so it opens like an app.

**If you prefer the CLI:**

```bash
npm i -g vercel
cd daily-lys-vercel
vercel
vercel env add ANTHROPIC_API_KEY
vercel env add GOOGLE_CALENDAR_ICS_URL   # optional
vercel --prod
```

## How it works / what's real-time vs manual

- **Weather** — calls Open-Meteo directly from your browser (free, no key).
  Real-time, works out of the box.
- **Calendar** — `api/calendar.js` fetches your iCal feed server-side.
  Real, but simple: it reads plain events by date and does **not** expand
  recurring events (a "every Monday" meeting will only show on its original
  start date). Fine for a daily-glance view, not a full calendar client.
- **News, event-finding, recommendations, trends** — each "refresh" button
  calls `api/ask.js`, which calls Claude with web search on your behalf.
  These cost a small amount per call (part of your API billing), so they're
  refresh-on-demand rather than auto-polling in the background.
- **Turkish word of the day / Quran verse of the day** — fully static,
  curated lists baked into the page, rotate automatically by date, no cost.
- **Tasks, reading list, shows, books, authors, moodboard, artist list** —
  saved in your browser's local storage. This means they're per-device: if
  you open the dashboard on your phone and your laptop, each will have its
  own separate lists. If you want these synced across devices, that would
  need a small database (e.g. Vercel KV) added later — happy to build that
  next if you want it.

## Costs

- Vercel free tier: plenty for personal use.
- Anthropic API: pay-as-you-go, only charged when you tap a refresh button.
- Google Calendar: free.
