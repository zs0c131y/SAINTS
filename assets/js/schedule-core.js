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
  // tq: an optional gviz query, e.g. 'limit 1' to read just a tab's first row
  const csvUrl = (name, tq) => 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:csv&headers=0&sheet=' + encodeURIComponent(name) + (tq ? '&tq=' + encodeURIComponent(tq) : '');
  const tabName = n => 'Track ' + n;

  // Presenter lists kept in their own tabs, hung off the track programmes. Tracks 3 and 4 have no
  // tabs yet: their presentation slots say "to be announced" until a tab with one of these names
  // appears. Google matches tab names whatever the case, but spaces must be exact, so a stray
  // space before or after a name (" Oral Presentation Track 2", "Thesis Pitch ") is tried too.
  const EXTRA_TABS = [1, 2, 3, 4].map(n => ({ name: 'Oral Presentation Track ' + n, kind: 'oral', tracks: [n] })).concat([
    { name: 'Poster Presentation Track 1 and 2', kind: 'poster', tracks: [1, 2] },
    { name: 'Poster Presentation Track 3 and 4', kind: 'poster', tracks: [3, 4] },
    { name: 'Online Track 1 & 2', kind: 'online', tracks: [1, 2] },
    { name: 'Online Track 3 & 4', kind: 'online', tracks: [3, 4] },
    { name: 'Thesis Pitch', kind: 'thesis', tracks: null },             // null: every track
  ]);
  const variants = name => [name, ' ' + name, name + ' '];
  const extraTabNames = () => EXTRA_TABS.flatMap(t => variants(t.name));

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
    ['ofAdvanced', 'of Advanced'], ['Dr Yosuf, Nasser Said Al Husaini', 'Dr Yosuf Nasser Said Al Husaini'],
    ['4rd Floor', '4th Floor'], ['R and D Block', 'R&D Block'], ['R & D Block', 'R&D Block'], ['SEMINAR HALL', 'Seminar Hall'], ['PANEL ROOM', 'Panel Room']];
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
    a = a.replace(/\s+,\s*/g, ', ').replace(/,(?=[^\s\d])/g, ', ').replace(/([a-z])\(/gi, '$1 (').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\s{2,}/g, ' ');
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
    title = title.replace(/\bTalk Session\b/, 'Talks Session').replace(/ Parallel Session (\d+)$/i, ' · Parallel session $1').replace(/^(.+?) Session (\d+)$/, '$1 · Session $2')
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

  /* ── Presenter tabs (oral, poster, online, thesis pitch) ── */
  // "OP1", "PP 12", and Track 3's "OP-T3-001"
  const CODE = /^(?:OP|PP|TP|IP)(?:\s*-?\s*[A-Z]{2,4})?(?:\s*-?\s*T\d+)?\s*-?\s*\d+$/i;  // OP14, OP-T3-001, OP-SH-T3-001 (room part)
  const KIND_TITLE = { oral: 'Oral presentations', poster: 'Poster presentations', online: 'Online talks', thesis: 'Thesis pitch presentations' };
  // "SREELAKSHMI DILEEP" → "Sreelakshmi Dileep", "Dr.R K SUNIL KUMAR" → "Dr.R K Sunil Kumar": all-caps words of 3+ letters
  const nameCase = s => (/[A-Z]{3}/.test(s) && s === s.toUpperCase()
    ? s.toLowerCase().replace(/(^|[\s.(-])([a-z])/g, (m, p, c) => p + c.toUpperCase())
    : s.replace(/\b[A-Z]{3,}\b/g, w => w.charAt(0) + w.slice(1).toLowerCase()));
  // "Oral Presentations · Session 1" → "Oral presentations · Session 1"
  const sentence = t => t.split(' · ').map((x, i) => (i ? x : x.charAt(0).toUpperCase() + x.slice(1).toLowerCase())).join(' · ');
  // an all-caps paper title reads as shouting: "A FACILE ... SYNTHESIS" → "A facile ... synthesis"
  const titleCase = t => (t.length > 24 && /[A-Z]{4}/.test(t) && t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t);
  const venueOf = v => clean(String(v || '').replace(/\s*\n\s*/g, ' ')).replace(/[,\s]+$/, '');

  // CSV rows of one presenter tab → blocks: one per session heading, each { date, title, chair, tracks, venue, start, end, entries, open }.
  // Days go by the date in the "Day N: 07 January ..." row (the N and the year are not reliable there);
  // a time range on that row ("2:00 to 4:00 PM") is the block's time when its rows have none.
  // Two row layouts: "time? | OP1 | name | affiliation | title | venue", or, as in the track tabs,
  // "time | name, affiliation <newline> title | venue". A code with no name is a slot still open.
  function parseExtra(rows, spec) {
    const blocks = []; let date = null, span = null, b = null, prevEnd = null;
    const block = heading => {
      // chairs in brackets: "Oral Presentations Session 1 (CHAIR: Dr X and Dr Y)", "... Session 2 (Dr X and Dr Y)"
      let chair = '';
      const cm = /\s*\(\s*(?:chair(?:person)?s?\s*:\s*)?((?:Dr|Prof)\b[^)]*|[^)]*)\)\s*$/i.exec(heading || '');
      if (cm && (/chair/i.test(cm[0]) || /^(?:Dr|Prof)\b/i.test(cm[1]))) { chair = cm[1].trim(); heading = heading.slice(0, cm.index); }
      const s = heading ? sessionOf(heading) : { title: KIND_TITLE[spec.kind], chair: '' };
      if (chair && !s.chair) s.chair = chair;
      let title = s.title, tracks = spec.tracks;
      const tm = /\s*\bTrack\s*-?\s*(\d+)\b/i.exec(title);
      if (tm) { tracks = [+tm[1]]; title = title.replace(tm[0], '').trim(); }
      title = sentence(title || KIND_TITLE[spec.kind]);
      if (spec.kind === 'online' && !/^online/i.test(title)) title = 'Online ' + title.charAt(0).toLowerCase() + title.slice(1);
      b = { date, span, title, chair: s.chair, tracks, venue: '', start: null, end: null, entries: [], open: 0 };
      blocks.push(b); prevEnd = null;
      return b;
    };
    const timed = times => {
      if (!times) return;
      const end = times[1] != null ? times[1] : times[0];
      prevEnd = end;
      b.start = b.start == null ? times[0] : Math.min(b.start, times[0]);
      b.end = b.end == null ? end : Math.max(b.end, end);
    };
    for (const r of rows) {
      const cells = r.map(c => String(c == null ? '' : c));
      if (!cells.some(c => c.trim())) continue;
      const a = clean(cells[0]);
      const dm = /^Day\s*\d+\s*:?\s*(\d{1,2})\s+([A-Za-z]+)/i.exec(a);
      if (dm) {
        const mi = MONTHS.indexOf(dm[2].toLowerCase());
        date = mi < 0 ? null : { d: +dm[1], m: mi };
        const tr = /(\d{1,2}[:.]\d{2})\s*(AM|PM)?\s*(?:to|-|–)\s*(\d{1,2}[:.]\d{2})\s*(AM|PM)?/i.exec(a.slice(dm[0].length));
        span = tr ? parseTime(tr[0]) : null; b = null;
        continue;
      }
      if (!date || /^time$/i.test(a)) continue;
      const ci = cells.slice(0, 2).findIndex(c => CODE.test(c.trim()));
      if (ci >= 0) {
        if (!b) block('');
        const f = cells.slice(ci + 1).map(c => clean(c.replace(/\s*\n\s*/g, ' ')));
        const times = ci > 0 && a ? parseTime(a, prevEnd) : null;
        timed(times);
        const venue = venueOf(cells[ci + 4]);
        if (venue && !b.venue) b.venue = venue;
        const name = nameCase(f[0]);
        if (!name) { b.open++; continue; }
        b.entries.push({ code: cells[ci].replace(/\s/g, '').toUpperCase(), start: times ? times[0] : null,
          name, aff: tidyAff(f[1] || ''), title: titleCase(f[2] || '') });
        continue;
      }
      const times = a ? parseTime(a, prevEnd) : null;
      if (!times) {
        if (a && !cells.slice(1).some(c => c.trim())) { block(a); continue; }   // a session heading
        if (!a && cells[1].trim()) {                                             // a speaker with no time yet
          if (!b) block('');
          const lines = cells[1].split('\n').map(x => x.trim()).filter(Boolean);
          const sp = splitSpeaker(speakerLine(lines[0]));
          b.entries.push({ code: '', start: null, name: sp.name, aff: sp.aff, title: joinLines(lines.slice(1).map(clean)) });
        }
        continue;
      }
      if (!b) block('');
      const row = item(a, cells[1], cells[2], prevEnd);
      timed(times);
      if (row.venue && !b.venue) b.venue = venueOf(cells[2]);
      if (row.kind === 'talk') b.entries.push({ code: '', start: row.start, name: row.speaker, aff: row.affiliation, title: row.title, online: spec.kind === 'online' || undefined });
      else if (row.kind === 'tba') b.open++;
    }
    blocks.forEach(x => { if (x.start == null && x.span) { x.start = x.span[0]; x.end = x.span[1] != null ? x.span[1] : null; } });
    return blocks.filter(x => x.date && (x.entries.length || x.open));
  }

  // { d: 7, m: 0 } → conference day number (6 Jan 2027 is day 1); the sheet's year is ignored
  function dayOfDate(start, date) {
    const y = +start.slice(0, 4);
    const n = Math.round((Date.UTC(y, date.m, date.d) - Date.UTC(y, +start.slice(5, 7) - 1, +start.slice(8, 10))) / 864e5) + 1;
    return n >= 1 && n <= 14 ? n : null;
  }

  // { "Track 1": csvText, "Oral Presentation Track 1": csvText, ... } → data. Tabs that came back as a
  // copy of Track 1 do not exist (gviz answers a missing tab with the first one).
  function fromCsv(texts) {
    const first = texts[tabName(1)];
    const tracks = [];
    for (let n = 1; n <= MAX_TRACKS; n++) {
      const t = texts[tabName(n)];
      if (!t || (n > 1 && t === first)) continue;
      const tr = parseTrack(parseCSV(t), n);
      if (tr.days.length) tracks.push(tr);
    }
    if (!tracks.length) return null;
    const data = finish(tracks);
    const extras = [];
    EXTRA_TABS.forEach(spec => {
      const name = variants(spec.name).find(v => texts[v] && texts[v] !== first);
      if (!name) return;
      parseExtra(parseCSV(texts[name]), spec).forEach(x => {
        const day = dayOfDate(data.start, x.date);
        if (!day) return;
        extras.push({ kind: spec.kind, day, tracks: x.tracks ? x.tracks.map(String) : null, title: x.title, chair: x.chair, venue: x.venue,
          start: x.start, end: x.end, entries: x.entries, open: x.open });
      });
    });
    if (extras.length) data.extras = extras;
    return data;
  }

  /* ── Render ──────────────────────────────────────────── */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const clock = m => ((Math.floor(m / 60) + 11) % 12 + 1) + ':' + pad(m % 60);
  const mer = m => (m >= 720 ? 'PM' : 'AM');
  // assets/styles/fa-subset.css holds only the icons the site uses; calendar is in the regular style only
  const icon = (name, style) => '<i class="fa-' + (style || 'solid') + ' fa-' + name + '" aria-hidden="true"></i>';
  const SHARED_KINDS = ['registration', 'ceremony', 'keynote', 'presentations', 'cultural'];

  function dayInfo(start, n) {
    const d = new Date(start + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n - 1);
    const iso = d.toISOString().slice(0, 10);
    return { iso, long: WD[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(),
      wd: WD[d.getUTCDay()].slice(0, 3), short: d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3) };
  }

  /* ── Track 4 paper presentations ─────────────────────────
     Rows come from assets/data/track4-papers.json today (generated from the organisers' workbook
     by tools/track4-papers.js); a Google Sheet with the same columns can replace that source later.
     Only the loading changes then: from here on it is all grouping and rendering.

     @typedef {Object} PaperRow   one row of the workbook, values exactly as given (no paper title)
     @property {number} day         1, 2 or 3 (the date comes from the conference day)
     @property {string} id          paper ID, e.g. "OP059"
     @property {string} presenter
     @property {string} institution
     @property {string} venue       hall, e.g. "815, Central Block"
     @property {string} time        "3:00–3:10", always PM (IST)
     @property {string} session     session name */
  const PAPER_TRACK = '4';
  const PAPER_TIME = /^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})$/;
  // Which programme card each paper session joins, by day and the session's first slot (minutes
  // from midnight, IST). A string names an existing card; an object adds a card of its own, placed
  // before the card it names. A session matching no rule joins the card it overlaps most.
  const PAPER_HOSTS = [
    { day: 1, from: 900, to: 980, host: 'Paper presentations · Session I' },
    { day: 1, from: 980, to: 1080, host: 'Paper presentations · Session II' },
    { day: 2, from: 900, to: 990, host: 'Paper presentations · Session IV' },
    { day: 2, from: 990, to: 1080, host: 'Paper presentations · Session V' },
    { day: 3, from: 840, to: 900, host: { label: 'Paper presentations', start: 840, end: 900, before: 'Poster and online presentations' } },
  ];
  const HALL_ORDER = ['Campus View', '815', '809'];
  const hallRank = v => { const i = HALL_ORDER.findIndex(h => v.startsWith(h)); return i < 0 ? HALL_ORDER.length : i; };

  /** Keeps only well-formed rows (all text, a known day and a PM time range), as given otherwise.
      @param {*} json  the parsed data file  @returns {PaperRow[]} */
  function paperRows(json) {
    const rows = json && Array.isArray(json.rows) ? json.rows : [];
    const str = v => typeof v === 'string' && v.trim() !== '';
    return rows.filter(r => r && Number.isInteger(r.day) && r.day > 0 && ['id', 'presenter', 'institution', 'venue', 'time', 'session'].every(k => typeof r[k] === 'string') &&
      str(r.id) && str(r.presenter) && str(r.venue) && str(r.session) && PAPER_TIME.test(r.time.trim()));
  }

  /** One presenter block per day + session + hall, ordered by first slot then hall; rows by time then paper ID.
      Every row is kept: papers sharing a slot each get their own line. */
  function paperBlocks(rows) {
    const pm = (h, m) => ((+h % 12) + 12) * 60 + +m;
    const groups = new Map();
    rows.forEach(r => {
      const t = PAPER_TIME.exec(r.time.trim());
      const key = r.day + '\u0000' + r.session + '\u0000' + r.venue;
      if (!groups.has(key)) groups.set(key, { kind: 'paper', day: r.day, tracks: [PAPER_TRACK], title: r.session, chair: '', venue: r.venue, entries: [], open: 0 });
      groups.get(key).entries.push({ code: r.id, start: pm(t[1], t[2]), end: pm(t[3], t[4]), name: r.presenter, aff: r.institution });
    });
    return Array.from(groups.values()).map(b => {
      b.entries.sort((x, y) => x.start - y.start || (x.code < y.code ? -1 : x.code > y.code ? 1 : 0));
      b.start = b.entries[0].start;
      b.end = Math.max.apply(null, b.entries.map(e => e.end));
      const rule = PAPER_HOSTS.find(h => h.day === b.day && b.start >= h.from && b.start < h.to);
      if (rule) b.host = rule.host;
      return b;
    }).sort((x, y) => x.day - y.day || x.start - y.start || hallRank(x.venue) - hallRank(y.venue));
  }

  function render(data) {
    const { tracks, start } = data;
    const extras = (data.extras || []).concat(paperBlocks(paperRows(data.papers)));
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
      // a card holding paper lists in other halls: each list names its hall, so the card's own venue would contradict them
      const papersElsewhere = r.blocks && r.blocks.some(b => b.kind === 'paper' && b.venue !== r.venue);
      const venue = r.venue && r.venue !== sessionVenue && r.kind !== 'break' && !papersElsewhere ? venueLine(r.venue) : '';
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
        if (r.kind === 'presentations') body += r.blocks ? presHtml(day, r) : '<p class="sch-pres-tba">' + icon('calendar', 'regular') + ' List of presenters to be announced</p>';
      }
      const all = sh || r.allTracks;
      return '<li class="sch-item sch-item--' + r.kind + (r.guests && r.guests.length ? ' has-guests' : '') + (all ? ' is-shared' : '') + '" ' + attrs + '>' + timeCell(day, r) + '<div class="sch-body">' +
        (all ? '<span class="sch-tag">All tracks</span>' : '') + body + venue + '</div></li>';
    }

    // The presenter lists under a presentations slot: one collapsible list per session/room
    const noun = (b, n) => n + ' ' + (b.kind === 'online' ? 'talk' : 'presentation') + (n === 1 ? '' : 's');
    const span = (s, e) => clock(s) + ' ' + mer(s) + (e != null ? '–' + clock(e) + ' ' + mer(e) : '');
    function presHtml(day, host) {
      // parallel sessions in different rooms: name every room, the item's own included
      const rooms = new Set(host.blocks.map(b => b.venue).filter(Boolean)).size;
      return '<div class="sch-pres-list">' + host.blocks.map(b => {
        const meta = [];
        if (b.venue && (b.venue !== host.venue || rooms > 1 || b.kind === 'paper')) meta.push(icon('location-dot') + '<span>' + esc(b.venue) + '</span>');
        if (b.start != null && b.kind !== 'paper' && (b.start !== host.start || b.end !== host.end)) meta.push(icon('calendar', 'regular') + '<span>' + span(b.start, b.end) + '</span>');
        const head = '<span class="sch-pres-t">' + esc(host.solo ? (b.kind === 'online' ? 'Speakers' : 'Presenters') : b.title) + '</span>' +
          (meta.length ? '<span class="sch-pres-m">' + meta.map(m => '<span>' + m + '</span>').join('') + '</span>' : '');
        if (!b.entries.length) {
          return '<div class="sch-pres is-tba"><div class="sch-pres-s">' + head + '<span class="sch-pres-n">To be announced</span></div></div>';
        }
        const items = b.entries.map(e => '<li><span class="sch-p-k">' + (e.code ? '<b>' + esc(e.code) + '</b>' : '') +
          (e.start == null ? '' : e.end != null
            ? '<span class="sch-p-when"><time datetime="' + iso(day, e.start) + '">' + clock(e.start) + (mer(e.start) !== mer(e.end) ? ' ' + mer(e.start) : '') + '</time>–<time datetime="' + iso(day, e.end) + '">' + clock(e.end) + ' ' + mer(e.end) + '</time></span>'
            : '<time datetime="' + iso(day, e.start) + '">' + clock(e.start) + ' ' + mer(e.start) + '</time>') + '</span>' +
          '<span class="sch-p-b"><span class="sch-p-name">' + esc(e.name) + '</span>' + (e.aff ? '<span class="sch-p-aff">' + esc(e.aff) + '</span>' : '') +
          (e.title ? '<span class="sch-p-title">' + esc(e.title) + '</span>' : '') + '</span></li>').join('');
        return '<details class="sch-pres"><summary class="sch-pres-s">' + head + '<span class="sch-pres-n">' + noun(b, b.entries.length) +
          icon('chevron-down') + '</span></summary>' + (b.chair ? chairLine(b.chair) : '') + '<ol class="sch-pres-items">' + items + '</ol>' +
          (b.open ? '<p class="sch-pres-more">' + b.open + ' more ' + (b.open === 1 ? 'slot' : 'slots') + ' to be announced</p>' : '') + '</details>';
      }).join('') + '</div>';
    }

    // Presenter blocks for one track's day: each joins the presentations slot it overlaps most;
    // the rest (online talks, thesis pitches at other times) become "Parallel sessions" at the end.
    function placeExtras(track, day) {
      const rows = day.rows.map(r => (r.type === 'item' ? Object.assign({}, r) : r));
      const mine = extras.filter(b => b.day === day.day && (!b.tracks || b.tracks.includes(track.id)));
      const parallel = [];
      const hostFor = h => {
        if (typeof h === 'string') return rows.find(r => r.type === 'item' && r.kind === 'presentations' && r.label === h) || null;
        let card = rows.find(r => r.added && r.label === h.label && r.start === h.start);
        if (!card) {
          card = { type: 'item', kind: 'presentations', added: true, label: h.label, start: h.start, end: h.end, venue: '' };
          const at = rows.findIndex(r => r.type === 'item' && r.label === h.before);
          const i = at >= 0 ? at : rows.findIndex(r => r.type === 'item' && r.start > h.start);
          rows.splice(i < 0 ? rows.length : i, 0, card);
        }
        return card;
      };
      mine.forEach(b => {
        const named = b.host ? hostFor(b.host) : null;
        if (named) { (named.blocks = named.blocks || []).push(b); return; }
        let best = null, most = 0;
        rows.forEach(r => {
          if (r.type !== 'item' || r.kind !== 'presentations' || r.added) return;
          const ov = b.start == null ? 1 : Math.min(b.end != null ? b.end : b.start + 60, r.end != null ? r.end : r.start + 60) - Math.max(b.start, r.start);
          if (ov > most) { most = ov; best = r; }
        });
        if (best) (best.blocks = best.blocks || []).push(b); else if (b.start != null) parallel.push(b);
      });
      return { rows, parallel: parallel.sort((x, y) => x.start - y.start), count: mine.reduce((n, b) => n + b.entries.length, 0) };
    }

    function panel(track, day, on) {
      const placed = placeExtras(track, day);
      const items = day.rows.filter(r => r.type === 'item');
      const talks = items.filter(r => r.kind === 'talk').length;
      const tbas = items.filter(r => r.kind === 'tba').length;
      const counts = {};
      items.forEach(r => { if ((r.kind === 'talk' || r.kind === 'tba') && r.venue) counts[r.venue] = (counts[r.venue] || 0) + 1; });
      const hall = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || '';
      let list = '';
      group(placed.rows).forEach(g => {
        let sv = '';
        if (g.session) {
          const vs = Array.from(new Set(g.items.filter(i => i.kind !== 'break' && i.kind !== 'meal').map(i => i.venue).filter(Boolean)));
          sv = vs.length === 1 ? vs[0] : '';
          list += '<li class="sch-session"><h3>' + esc(g.session.title) + '</h3>' + chairLine(g.session.chair) + venueLine(sv) + '</li>';
        }
        list += g.items.map(i => itemHtml(day.day, i, sv)).join('');
      });
      if (placed.parallel.length) {
        list += '<li class="sch-session"><h3>Parallel sessions</h3><p class="sch-aff">Alongside the track programme</p></li>' +
          placed.parallel.map(b => itemHtml(day.day, { type: 'item', kind: 'presentations', start: b.start, end: b.end, venue: b.venue, label: b.title,
            chair: b.chair, blocks: [b], solo: true, allTracks: !b.tracks }, '')).join('');
      }
      const id = 'd' + day.day + '-t' + track.id;
      return '<article class="sch-panel' + (on ? ' is-on' : '') + '" id="' + id + '" data-sch-panel="' + day.day + '-' + track.id + '" aria-labelledby="' + id + '-h">' +
        '<header class="sch-head"><p class="sch-when">Day ' + day.day + ' &middot; ' + D[day.day].long + '</p>' +
        '<h2 class="sch-h" id="' + id + '-h"><span>Track ' + esc(track.id) + '</span>' + esc(theme(track.id) || 'Track ' + track.id) + '</h2>' +
        '<ul class="sch-meta">' + (hall ? '<li>' + icon('location-dot') + '<span>Track hall: ' + esc(hall) + '</span></li>' : '') +
        '<li>' + icon('microphone-lines') + '<span>' + talks + (talks === 1 ? ' talk' : ' talks') + (tbas ? ' &middot; ' + tbas + ' to be announced' : '') + '</span></li>' +
        (placed.count ? '<li>' + icon('chalkboard') + '<span>' + placed.count + (placed.count === 1 ? ' presentation' : ' presentations') + '</span></li>' : '') + '</ul></header>' +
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

  return { SHEET_ID, MAX_TRACKS, csvUrl, tabName, extraTabNames, parseCSV, parseTrack, fromCsv, paperRows, paperBlocks, render };
});
