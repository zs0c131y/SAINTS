/* Bakes the current schedule from the Google Sheet into schedule.html (between the
   <!-- schedule:start --> and <!-- schedule:end --> markers), using the same parser and
   renderer as the live page (assets/js/schedule-core.js).

   The page does not depend on this: in the browser, assets/js/schedule.js re-reads the sheet
   on every visit and keeps it in sync. The baked copy is what shows for the first instant,
   without JavaScript, or if Google can't be reached. Run `npm run schedule` now and then
   (e.g. before a deploy) to keep it close to the sheet. */
const fs = require('fs');
const path = require('path');
const core = require('../assets/js/schedule-core.js');

const page = path.join(__dirname, '..', 'schedule.html');

(async () => {
  const texts = {};
  await Promise.all(Array.from({ length: core.MAX_TRACKS }, (_, i) => core.tabName(i + 1)).map(async name => {
    const res = await fetch(core.csvUrl(name));
    if (res.ok) texts[name] = await res.text();
  }));
  const data = core.fromCsv(texts);
  if (!data) { console.error('No schedule found in the sheet; schedule.html left unchanged'); process.exit(1); }

  const out = '<!-- schedule:start (baked by `npm run schedule`; the page refreshes it live from the sheet) -->\n' +
    '<script type="application/json" data-sch-baked>' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>\n' +
    '<div data-sch-root>\n' + core.render(data) + '\n</div>\n<!-- schedule:end -->';
  const html = fs.readFileSync(page, 'utf8');
  const re = /<!-- schedule:start[\s\S]*?<!-- schedule:end -->/;
  if (!re.test(html)) { console.error('schedule.html has no schedule:start/end markers'); process.exit(1); }
  fs.writeFileSync(page, html.replace(re, () => out));
  console.log('schedule.html updated: ' + data.tracks.length + ' tracks, ' + data.tracks.reduce((n, t) => n + t.days.length, 0) + ' day panels');
})().catch(e => { console.error(e.message || e); process.exit(1); });
