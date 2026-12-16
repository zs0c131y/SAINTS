/* ============================================================
   SAINTS 2027 — Schedule: sheet parser + renderer
   File: assets/js/schedule-core.js

   Shared by the browser (assets/js/schedule.js, live updates) and by
   `npm run schedule` (tools/schedule.js, which bakes the same markup into
   schedule.html so the page paints at once and works without JS).

   Source: the schedule Google Sheet, one tab per track ("Track 1", "Track 2", ...),
   laid out by hand: a "Day N: <date>" row starts each day, a row whose first cell
   is not a time is a session heading ("Plenary Talks Session 1 [Chairperson: X]"),
   every other row is  time | event | venue. Merged venue cells arrive blank in the
   CSV, so a blank venue repeats the one above it.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SaintsSchedule = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SHEET_ID = '1pYibZmDpc9_yK0W0gWH2tROFcEnanRk1fmpLicfGVo4';
  const MAX_TRACKS = 8;
  // headers=0 stops Google from merging the first rows into a header line
  const csvUrl = name => 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:csv&headers=0&sheet=' + encodeURIComponent(name);
  const tabName = n => 'Track ' + n;

  // Same wording as TRACKS_FALLBACK in assets/js/backend.js
  const THEMES = {
    1: 'Materials for Advanced Applications',
    2: 'Frontiers in Life Sciences, Climate Change and Sustainable Technologies',
    3: 'Scalable Mathematical and Statistical Solutions through Modelling, Analysis, and Computation',
    4: 'From Innovation to Implementation: Advancing Next Generation Technologies',
  };
  const DEFAULT_START = '2027-01-06';
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ── CSV ─────────────────────────────────────────────── */
  function parseCSV(text) {
    const rows = []; let row = []; let cell = ''; let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  /* ── Cleaning ────────────────────────────────────────── */
  const FIXES = [['Planery', 'Plenary'], ['Inaugration', 'Inauguration'], ['3th Floor', '3rd Floor'], ['(10 floor)', '(10th Floor)'],
    ['RnD Block', 'R&D Block'], ['Johannesberg', 'Johannesburg'], ['Multipourpose', 'Multipurpose'], ['Asinusoidal', 'A sinusoidal'],
    ['Planary', 'Plenary'], ['Presntation', 'Presentation'], ['Gound floor', 'Ground Floor'], ['Professsor', 'Professor'], ['Phillipines', 'Philippines'],
    ['ofAdvanced', 'of Advanced'], ['Dr Yosuf, Nasser Said Al Husaini', 'Dr Yosuf Nasser Said Al Husaini']];
  function clean(s) {
    s = String(s == null ? '' : s).replace(/[ \t]+/g, ' ').trim();
    FIXES.forEach(([a, b]) => { s = s.split(a).join(b); });
    return s;
  }

  const toMin = (h, m, mer) => { if (mer === 'PM' && h !== 12) h += 12; if (mer === 'AM' && h === 12) h = 0; return h * 60 + m; };

  // "11:30AM to 12:00 noon", "12:00 - 12:45", "07:30 PM Onwards", "12: 15PM" → [start, end?] in minutes
  function parseTime(raw, prevEnd) {
    const s = raw.toUpperCase().replace(/\./g, ':');
    const parts = []; const re = /(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM|NOON)?/g; let m;
    // "noon" only means PM on a 12 o'clock time; "11:45 Noon" is a slip for 11:45 AM
    while ((m = re.exec(s)) && parts.length < 2) parts.push([+m[1], +m[2], m[3] === 'NOON' ? (+m[1] === 12 ? 'PM' : 'AM') : (m[3] || '')]);
    if (!parts.length) return null;
    let out = parts.map(([h, mm, mer], i) => {
      if (!mer) {
        const other = parts.length > 1 ? parts[1 - i][2] : '';
        mer = other || (h === 12 || h < 8 ? 'PM' : 'AM');
        if (i === 0 && other === 'PM' && h >= 9 && h <= 11) mer = 'AM';
      }
      return toMin(h, mm, mer);
    });
    out = out.map(x => (x < 60 ? x + 720 : x));        // "12:00 AM" in a daytime programme is noon
    // ends before it starts: "11:50 PM to 1:10 PM" is a slip for 11:50 AM; "11:00 to 1:00" runs past noon
    if (out.length === 2 && out[1] < out[0]) { if (out[0] >= 720 && out[0] - 720 < out[1]) out[0] -= 720; else out[1] += 720; }
    if (prevEnd != null && out[0] + 720 <= prevEnd + 60 && out[0] < 720) out = out.map(x => x + 720);
    return out;
  }

  function kindOf(t) {
    const l = t.toLowerCase();
    if (!t || /^\d+(\.0)?$/.test(t)) return 'tba';
    if (l.startsWith('registration')) return 'registration';
    if (l.startsWith('inauguration') || l.startsWith('valedictory')) return 'ceremony';
    if (l.startsWith('keynote')) return 'keynote';
    if (l.split(' ').includes('tea')) return 'break';
    if (l.startsWith('lunch') || l.startsWith('gala dinner') || l.startsWith('dinner')) return 'meal';
    if (l.startsWith('cultural')) return 'cultural';
    if (/^(?:oral|paper) presentation/.test(l) || l.startsWith('poster')) return 'presentations';
    return 'talk';
  }

  const AFFIL = /\s(?=(?:The |Monash|Kyoto|Foundation|Jean Rouxel|Scientific Researcher|University|Universiti|Universit|Universidad|Institut|Indian|National|IISER|IIT|Bharathiar|Lancaster|Keele|James Cook|RMIT|Ain Shams|Shinshu|Nanyang|King Fahd|Sultan|IIUM|Gdansk|Waterloo|Ariel|Nazarbayev|Brown|Lund|Griffith|McGill|Yamagata)\b)/;
  // "1 Prof. Raman Singh Monash University, Australia" → name, affiliation
  function splitSpeaker(line) {
    line = line.replace(/^\d+\s+/, '').trim().replace(/\.$/, '').replace(/^((?:Dr|Prof)\.?)\s+\1\s+/i, '$1 ');
    const m = AFFIL.exec(line); const c = line.indexOf(',');
    let name = line, aff = '';
    if (m && (c === -1 || m.index < c)) { name = line.slice(0, m.index); aff = line.slice(m.index); }
    else if (c !== -1) { name = line.slice(0, c); aff = line.slice(c + 1); }
    name = name.replace(/^[\s,]+|[\s,]+$/g, '');
    const role = /\s+((?:Associate |Assistant )?Professor|Director|Dean)$/i.exec(name);
    if (role) { name = name.slice(0, role.index); aff = role[1] + (aff ? ', ' + aff : ''); }
    aff = tidyAff(aff.replace(/^[\s,]+|[\s,]+$/g, '').replace(/^Scientific Researcher\s+/, 'Scientific Researcher, '));
    return { name, aff };
  }
  // " ,KK Consultancy" → ", KK Consultancy"; "WENZHOU-KEAN UNIVERSITY, CHINA" → "Wenzhou-Kean University, China"
  function tidyAff(a) {
    a = a.replace(/\s+,\s*/g, ', ').replace(/\s{2,}/g, ' ');
    if (/[A-Z]{4}/.test(a) && a === a.toUpperCase()) a = a.toLowerCase().replace(/(^|[\s(-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
    return a;
  }
  // a tab or a wide gap in the sheet separates name and affiliation, like a comma
  const speakerLine = raw => clean(String(raw).replace(/\t+|\s{3,}/g, ', '));
  // a title wrapped over several lines: join them, mending "Human- / Centered" into "Human-Centered"
  const joinLines = ls => ls.reduce((acc, l) => (!acc ? l : /\w-$/.test(acc) ? acc + l : acc + ' ' + l), '');

  function sessionOf(text) {
    const m = /^(.*?)\s*\[Chairperson:\s*(.*?)\]\s*$/.exec(text);
    let title = (m ? m[1] : text).replace(/\s+/g, ' ').trim();
    title = title.replace(/\bTalk Session\b/, 'Talks Session').replace(/^(.+?) Session (\d+)$/, '$1 · Session $2')
      .replace(/^Oral Presentations? (\d+)$/, 'Oral Presentations · Session $1');
    return { type: 'session', title, chair: m ? m[2].trim() : '' };
  }

  const ONLINE = /\s*\((?:online|virtual)\)\s*/i;
  const CHAIR = /^Chair(?:person)?\s*:\s*(.+)$/i;
  // "Chief Guest: ...", "Guest of Honor: ...": a short role, a colon, then the person
  const ROLE = /^([A-Za-z][A-Za-z .'-]{1,40}?)\s*:\s*(.+)$/;
  // role + "Prof. Jane Doe, University, Country" → { role, name, aff }
  function guest(role, who) {
    const sp = splitSpeaker(who);
    return { role: clean(role).replace(/\s+/g, ' '), name: sp.name, aff: sp.aff };
  }

  const LABELS = { 'Cultural event': 'Cultural evening', 'Tea': 'Tea break', 'Tea Break': 'Tea break', 'High Tea': 'High tea', 'Gala Dinner': 'Gala dinner' };

  function item(timeCell, eventCell, venueCell, prevEnd) {
    const times = parseTime(timeCell, prevEnd);
    let lines = String(eventCell || '').split('\n').map(s => s.trim()).filter(Boolean);
    const online = lines.some(l => ONLINE.test(l));
    if (online) lines = lines.map(l => l.replace(ONLINE, ' ').trim()).filter(Boolean);
    const text = clean(lines[0] || '');
    const row = { type: 'item', kind: kindOf(text), start: times[0], end: times.length > 1 ? times[1] : null, venue: clean(venueCell) };
    if (row.kind === 'talk') {
      if (/^[A-Za-z]+\d+$/.test(text)) { row.kind = 'tba'; return row; }  // placeholders like "Dieky1"
      const special = /^(Prof\. Sabu Thomas), (International Project Collaboration)$/.exec(text);
      const sp = special ? { name: special[1], aff: '' } : splitSpeaker(speakerLine(lines[0]));
      const rest = lines.slice(1).map(clean);
      // "Name" / "Affiliation" / "Title": with no affiliation on the name line, the next line is it
      if (!special && !sp.aff && rest.length >= 2) sp.aff = tidyAff(rest.shift());
      row.speaker = sp.name; row.affiliation = sp.aff;
      row.title = special ? special[2] : joinLines(rest);
      if (online) row.online = true;
    } else if (row.kind === 'keynote') {
      const sp = splitSpeaker(text.replace(/^Keynote Address by\s*/i, ''));
      row.label = 'Keynote address'; row.speaker = sp.name; row.affiliation = sp.aff; row.chair = '';
      // later lines: "Chairperson: X", anything else is the talk title
      lines.slice(1).map(clean).forEach(l => {
        const c = CHAIR.exec(l);
        if (c) row.chair = c[1]; else if (!row.title) row.title = l;
      });
    } else if (row.kind === 'ceremony') {
      // "Inauguration & Presidential Address by X, Role" then one "Chief Guest: Y, Place" line per guest
      const m = /^(Inauguration|Valedictory)\s*(?:&|and)\s*(.*?\baddress)\s+by\s+(.+)$/i.exec(text);
      row.label = m ? m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() : (text === text.toUpperCase() ? text.charAt(0) + text.slice(1).toLowerCase() : text);
      const guests = [];
      if (m) guests.push(guest(m[2], m[3]));
      lines.slice(1).map(clean).forEach(l => {
        const g = ROLE.exec(l);
        if (g) guests.push(guest(g[1], g[2]));
        else row.detail = row.detail ? row.detail + ' · ' + l : l;
      });
      if (guests.length) row.guests = guests;
    } else if (row.kind !== 'tba') {
      let label = text === text.toUpperCase() ? text.charAt(0) + text.slice(1).toLowerCase() : text;
      if (/^Oral Presentations \(Three/i.test(label)) { label = 'Oral presentations'; row.detail = 'Three parallel sessions, innovation pitch and thesis presentations'; }
      else if (/^Oral Presentations? \d+$/i.test(label)) label = 'Oral presentations';
      else if (/^Paper Presentations?\s*-?\s*([IVX\d]+)$/i.test(label)) label = 'Paper presentations · Session ' + /([IVX\d]+)$/i.exec(label)[1].toUpperCase();
      else if (/^Poster presentation/i.test(label)) label = 'Poster and online presentations';
      row.label = LABELS[label] || label;
    }
    return row;
  }

  function parseDate(s) {
    const m = /(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/.exec(s || '');
    const mi = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
    return mi < 0 ? null : m[3] + '-' + String(mi + 1).padStart(2, '0') + '-' + m[1].padStart(2, '0');
  }

  // CSV rows of one tab → { id, days: [{ day, rows }] }
  function parseTrack(rows, id) {
    const days = []; let day = null; let prevEnd = null; let firstDate = null;
    for (const r of rows) {
      const a = clean(r[0]); const b = clean(r[1]);
      const dm = /^Day\s*(\d+)/i.exec(a);
      if (dm) {
        day = { day: +dm[1], rows: [] }; days.push(day); prevEnd = null;
        if (+dm[1] === 1) firstDate = parseDate(a);
        continue;
      }
      if (!day || (!a && !b) || /^time$/i.test(a)) continue;
      const times = a ? parseTime(a, prevEnd) : null;
      if (!times) {
        // a session heading is one line; a speaker entry left without a time ("10 Dr. X, Place / Title") is not on the programme yet
        const raw = String(a ? r[0] : r[1]).trim();
        if (/\n/.test(raw) || /^\d+\s+(?:Prof|Dr|Mr|Ms|Mrs)\b/i.test(clean(raw))) continue;
        day.rows.push(sessionOf(a || b)); continue;
      }
      const row = item(a, r[1], r[2], prevEnd);
      // the same start as the talk before but ending later: the start was copied down, it begins when that one ends
      const before = day.rows[day.rows.length - 1];
      if (before && before.type === 'item' && before.start === row.start && before.end != null && row.end != null && row.end > before.end &&
        ['talk', 'tba'].includes(row.kind) && ['talk', 'tba'].includes(before.kind)) row.start = before.end;
      prevEnd = row.end != null ? row.end : row.start;
      day.rows.push(row);
    }
    return { id: String(id), firstDate, days: days.filter(d => d.rows.length) };
  }

  // Fill blank (merged) venues: a ceremony takes the venue another track gives it,
  // anything else repeats the venue above it (meals excepted: a blank there means none given).
  function finish(tracks) {
    tracks.forEach(t => t.days.forEach(d => d.rows.forEach(r => {
      if (r.type !== 'item' || r.venue || !['ceremony', 'registration', 'keynote'].includes(r.kind)) return;
      for (const o of tracks) {
        const od = o.days.find(x => x.day === d.day);
        const hit = od && od.rows.find(x => x.type === 'item' && x.start === r.start && x.label === r.label && x.venue);
        if (hit) { r.venue = hit.venue; break; }
      }
    })));
    tracks.forEach(t => t.days.forEach(d => {
      let last = '';
      d.rows.forEach(r => {
        if (r.type !== 'item') return;
        if (r.venue) last = r.venue;
        else if (r.kind !== 'meal') r.venue = last;
      });
    }));
    const start = (tracks[0] && tracks[0].firstDate) || DEFAULT_START;
    return { start, tracks: tracks.map(t => ({ id: t.id, days: t.days })) };
  }

  // { "Track 1": csvText, ... } → data. Tabs that came back as a copy of Track 1 do not exist
  // (gviz answers a missing tab with the first one).
  function fromCsv(texts) {
    const first = texts[tabName(1)];
    const tracks = [];
    for (let n = 1; n <= MAX_TRACKS; n++) {
      const t = texts[tabName(n)];
      if (!t || (n > 1 && t === first)) continue;
      const tr = parseTrack(parseCSV(t), n);
      if (tr.days.length) tracks.push(tr);
    }
    return tracks.length ? finish(tracks) : null;
  }

  /* ── Render ──────────────────────────────────────────── */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const clock = m => ((Math.floor(m / 60) + 11) % 12 + 1) + ':' + pad(m % 60);
  const mer = m => (m >= 720 ? 'PM' : 'AM');
  const icon = name => '<i class="fa-solid fa-' + name + '" aria-hidden="true"></i>';
  const SHARED_KINDS = ['registration', 'ceremony', 'keynote', 'presentations', 'cultural'];

  function dayInfo(start, n) {
    const d = new Date(start + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n - 1);
    const iso = d.toISOString().slice(0, 10);
    return { iso, long: WD[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(),
      wd: WD[d.getUTCDay()].slice(0, 3), short: d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3) };
  }

  function render(data) {
    const { tracks, start } = data;
    const dayNums = Array.from(new Set(tracks.flatMap(t => t.days.map(d => d.day)))).sort((a, b) => a - b);
    const D = {}; dayNums.forEach(n => { D[n] = dayInfo(start, n); });
    const iso = (day, m) => D[day].iso + 'T' + pad(Math.floor(m / 60)) + ':' + pad(m % 60) + '+05:30';
    const theme = id => THEMES[id] || '';

    const shared = (day, row) => SHARED_KINDS.includes(row.kind) && tracks.length > 1 && tracks.every(t =>
      (t.days.find(d => d.day === day) || { rows: [] }).rows.some(r => r.type === 'item' && r.start === row.start &&
        (r.label || '') === (row.label || '') && r.kind === row.kind && r.venue === row.venue));

    function group(rows) {
      const groups = []; let cur = { session: null, items: [] };
      for (const r of rows) {
        if (r.type === 'session') { if (cur.session || cur.items.length) groups.push(cur); cur = { session: r, items: [] }; continue; }
        const last = cur.items[cur.items.length - 1];
        if (r.kind === 'tba' && last && last.kind === 'tba') { last.end = r.end; last.count++; continue; }
        cur.items.push(Object.assign({}, r, r.kind === 'tba' ? { count: 1 } : {}));
      }
      if (cur.session || cur.items.length) groups.push(cur);
      // "Oral Presentations · Session 2" heading over one presentations slot reads better as that one row
      return groups.map(g => {
        const it = g.items[0];
        if (!g.session || !it || it.kind !== 'presentations') return g;
        if (/Session/.test(g.session.title)) it.label = g.session.title.replace(/^Oral Presentations/, 'Oral presentations');
        if (g.session.chair) it.chair = g.session.chair;
        return { session: null, items: g.items };
      });
    }

    const venueLine = v => (v ? '<p class="sch-venue">' + icon('location-dot') + '<span>' + esc(v) + '</span></p>' : '');
    const timeCell = (day, r) => '<div class="sch-time"><time datetime="' + iso(day, r.start) + '">' + clock(r.start) + '<small> ' + mer(r.start) + '</small></time>' +
      (r.end != null ? '<span class="sch-to">to ' + clock(r.end) + ' ' + mer(r.end) + '</span>' : '<span class="sch-to">onwards</span>') + '</div>';
    const chairLine = c => (c ? '<p class="sch-chair">' + icon('user') + ' Chair: ' + esc(c) + '</p>' : '');

    function itemHtml(day, r, sessionVenue) {
      const venue = r.venue && r.venue !== sessionVenue && r.kind !== 'break' ? venueLine(r.venue) : '';
      const sh = shared(day, r);
      const attrs = 'data-start="' + iso(day, r.start) + '" data-end="' + iso(day, r.end != null ? r.end : r.start + 90) + '"';
      if (r.kind === 'break' || r.kind === 'meal') {
        return '<li class="sch-item sch-item--' + r.kind + '" ' + attrs + '>' + timeCell(day, r) + '<div class="sch-body"><p class="sch-label">' +
          esc(r.label) + '</p>' + (r.kind === 'meal' ? venue : '') + '</div></li>';
      }
      let body;
      if (r.kind === 'talk') {
        body = (r.online ? '<span class="sch-tag sch-tag--online">Online</span>' : '') + '<p class="sch-speaker">' + esc(r.speaker) + '</p>' + (r.affiliation ? '<p class="sch-aff">' + esc(r.affiliation) + '</p>' : '') +
          (r.title ? '<p class="sch-title">' + esc(r.title) + '</p>' : '');
      } else if (r.kind === 'keynote') {
        body = '<p class="sch-kicker">' + icon('microphone-lines') + ' ' + esc(r.label) + '</p><p class="sch-speaker">' + esc(r.speaker) + '</p>' +
          (r.affiliation ? '<p class="sch-aff">' + esc(r.affiliation) + '</p>' : '') +
          (r.title ? '<p class="sch-title">' + esc(r.title) + '</p>' : '') + chairLine(r.chair);
      } else if (r.guests && r.guests.length) {
        body = '<p class="sch-ctitle">' + icon('award') + '<span>' + esc(r.label) + '</span></p>' +
          (r.detail ? '<p class="sch-aff">' + esc(r.detail) + '</p>' : '') +
          '<ul class="sch-guests">' + r.guests.map(g => '<li><span class="sch-role">' + esc(g.role) + '</span><b class="sch-gname">' + esc(g.name) +
            '</b>' + (g.aff ? '<span class="sch-gaff">' + esc(g.aff) + '</span>' : '') + '</li>').join('') + '</ul>' + chairLine(r.chair);
      } else if (r.kind === 'tba') {
        body = '<p class="sch-label">Speakers to be announced</p><p class="sch-aff">' + (r.count === 1 ? 'One talk' : r.count + ' talks') + '</p>';
      } else {
        body = '<p class="sch-label">' + esc(r.label) + '</p>' + (r.detail ? '<p class="sch-aff">' + esc(r.detail) + '</p>' : '') + chairLine(r.chair);
      }
      return '<li class="sch-item sch-item--' + r.kind + (r.guests && r.guests.length ? ' has-guests' : '') + (sh ? ' is-shared' : '') + '" ' + attrs + '>' + timeCell(day, r) + '<div class="sch-body">' +
        (sh ? '<span class="sch-tag">All tracks</span>' : '') + body + venue + '</div></li>';
    }

    function panel(track, day, on) {
      const items = day.rows.filter(r => r.type === 'item');
      const talks = items.filter(r => r.kind === 'talk').length;
      const tbas = items.filter(r => r.kind === 'tba').length;
      const counts = {};
      items.forEach(r => { if ((r.kind === 'talk' || r.kind === 'tba') && r.venue) counts[r.venue] = (counts[r.venue] || 0) + 1; });
      const hall = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || '';
      let list = '';
      group(day.rows).forEach(g => {
        let sv = '';
        if (g.session) {
          const vs = Array.from(new Set(g.items.filter(i => i.kind !== 'break' && i.kind !== 'meal').map(i => i.venue).filter(Boolean)));
          sv = vs.length === 1 ? vs[0] : '';
          list += '<li class="sch-session"><h3>' + esc(g.session.title) + '</h3>' + chairLine(g.session.chair) + venueLine(sv) + '</li>';
        }
        list += g.items.map(i => itemHtml(day.day, i, sv)).join('');
      });
      const id = 'd' + day.day + '-t' + track.id;
      return '<article class="sch-panel' + (on ? ' is-on' : '') + '" id="' + id + '" data-sch-panel="' + day.day + '-' + track.id + '" aria-labelledby="' + id + '-h">' +
        '<header class="sch-head"><p class="sch-when">Day ' + day.day + ' &middot; ' + D[day.day].long + '</p>' +
        '<h2 class="sch-h" id="' + id + '-h"><span>Track ' + esc(track.id) + '</span>' + esc(theme(track.id) || 'Track ' + track.id) + '</h2>' +
        '<ul class="sch-meta">' + (hall ? '<li>' + icon('location-dot') + '<span>Track hall: ' + esc(hall) + '</span></li>' : '') +
        '<li>' + icon('microphone-lines') + '<span>' + talks + (talks === 1 ? ' talk' : ' talks') + (tbas ? ' &middot; ' + tbas + ' to be announced' : '') + '</span></li></ul></header>' +
        '<ol class="sch-list">' + list + '</ol></article>';
    }

    const firstDay = dayNums[0]; const firstTrack = tracks[0].id;
    const dayBtns = dayNums.map(n => '<button type="button" class="sch-day" data-sch-day="' + n + '" aria-pressed="' + (n === firstDay) + '"><b>Day ' + n +
      '</b><span>' + D[n].wd + ', ' + D[n].short + '</span></button>').join('');
    const trackBtns = tracks.map(t => '<button type="button" class="sch-track" data-sch-track="' + esc(t.id) + '" aria-pressed="' + (t.id === firstTrack) +
      '" title="Track ' + esc(t.id) + (theme(t.id) ? ': ' + esc(theme(t.id)) : '') + '"><span class="sch-track-n">' + esc(t.id) +
      '</span><span class="sch-track-t"><b>Track ' + esc(t.id) + '</b>' + (theme(t.id) ? '<small>' + esc(theme(t.id)) + '</small>' : '') + '</span></button>').join('');
    const panels = tracks.flatMap(t => t.days.map(d => panel(t, d, d.day === firstDay && t.id === firstTrack))).join('\n');

    return '<div class="sch-bar" data-sch-bar><div class="container mx-auto sch-bar-inner">' +
      '<div class="sch-days" role="group" aria-label="Day">' + dayBtns + '</div>' +
      '<div class="sch-tracks" role="group" aria-label="Track">' + trackBtns + '</div></div></div>\n' +
      '<section class="section sch-section"><div class="container mx-auto"><div class="sch-panels" data-sch-panels aria-live="polite">\n' + panels + '\n</div>' +
      '<p class="sch-note">All times are in Indian Standard Time (IST, UTC+05:30). The programme may change; slots marked &ldquo;to be announced&rdquo; will be filled as speakers confirm.</p>' +
      '</div></section>';
  }

  return { SHEET_ID, MAX_TRACKS, csvUrl, tabName, parseCSV, parseTrack, fromCsv, render };
});
