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
// Track 4 paper presentations: a data file for now (see tools/track4-papers.js), the same one the live page loads
const papersFile = path.join(__dirname, '..', 'assets', 'data', 'track4-papers.json');

(async () => {
  const texts = {};
  const names = Array.from({ length: core.MAX_TRACKS }, (_, i) => core.tabName(i + 1)).concat(core.extraTabNames());
  // A few at a time with retries: Google answers a burst of requests with 429 Too Many Requests,
  // and a tab that silently failed would be baked as missing. Any tab still failing stops the bake.
  let next = 0;
  const worker = async () => {
    while (next < names.length) {
      const name = names[next++];
      for (let attempt = 0; ; attempt++) {
        const res = await fetch(core.csvUrl(name)).catch(e => ({ ok: false, status: e.message }));
        if (res.ok) { texts[name] = await res.text(); break; }
        if (attempt >= 3) throw new Error('Could not read tab "' + name + '" (' + res.status + '); schedule.html left unchanged');
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  const data = core.fromCsv(texts);
  if (!data) { console.error('No schedule found in the sheet; schedule.html left unchanged'); process.exit(1); }
  const papers = core.paperRows(JSON.parse(fs.readFileSync(papersFile, 'utf8')));
  if (papers.length) data.papers = { rows: papers };

  const out = '<!-- schedule:start (baked by `npm run schedule`; the page refreshes it live from the sheet) -->\n' +
    '<script type="application/json" data-sch-baked>' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>\n' +
    '<div data-sch-root>\n' + core.render(data) + '\n</div>\n<!-- schedule:end -->';
  const html = fs.readFileSync(page, 'utf8');
  const re = /<!-- schedule:start[\s\S]*?<!-- schedule:end -->/;
  if (!re.test(html)) { console.error('schedule.html has no schedule:start/end markers'); process.exit(1); }
  fs.writeFileSync(page, html.replace(re, () => out));
  const ex = data.extras || [];
  console.log('schedule.html updated: ' + data.tracks.length + ' tracks, ' + data.tracks.reduce((n, t) => n + t.days.length, 0) + ' day panels, ' +
    ex.length + ' presenter blocks (' + ex.reduce((n, b) => n + b.entries.length, 0) + ' presenters), ' + papers.length + ' Track 4 papers');
})().catch(e => { console.error(e.message || e); process.exit(1); });
