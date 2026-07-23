// GET /api/calendar
// Fetches your Google Calendar's "secret address in iCal format" (set as the
// GOOGLE_CALENDAR_ICS_URL environment variable — never exposed to the
// browser) and returns today's events as { events: [{ time, title }] }.
//
// Note: this is a minimal parser. It reads plain, non-recurring events by
// their DTSTART date. Recurring events (RRULE, e.g. "every Monday") are not
// expanded — only their original start date will show up. Good enough for a
// personal daily-glance dashboard; not a full calendar client.

module.exports = async (req, res) => {
  const icsUrl = process.env.GOOGLE_CALENDAR_ICS_URL;
  if (!icsUrl) {
    res.status(200).json({ events: [], note: 'no calendar connected yet — add GOOGLE_CALENDAR_ICS_URL in your Vercel project settings.' });
    return;
  }

  try {
    const r = await fetch(icsUrl);
    if (!r.ok) {
      res.status(502).json({ error: `Could not fetch calendar feed (status ${r.status})` });
      return;
    }
    const text = await r.text();
    const events = parseTodayEvents(text);
    res.status(200).json({ events });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

function todayStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function parseTodayEvents(ics) {
  const today = todayStamp();
  const blocks = ics.split('BEGIN:VEVENT').slice(1);
  const events = [];

  for (const raw of blocks) {
    const block = raw.split('END:VEVENT')[0];
    const summaryMatch = block.match(/SUMMARY:(.*)/);
    const dtStartMatch = block.match(/DTSTART[^:]*:(\d{8})(T(\d{6}))?/);
    if (!dtStartMatch) continue;

    const dateStr = dtStartMatch[1];
    if (dateStr !== today) continue;

    let time = 'all day';
    if (dtStartMatch[3]) {
      const h = parseInt(dtStartMatch[3].slice(0, 2), 10);
      const m = dtStartMatch[3].slice(2, 4);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      time = `${h12}:${m} ${ampm}`;
    }

    events.push({
      time,
      title: summaryMatch ? summaryMatch[1].trim() : '(untitled event)'
    });
  }

  events.sort((a, b) => (a.time === 'all day' ? -1 : a.time.localeCompare(b.time)));
  return events;
}
