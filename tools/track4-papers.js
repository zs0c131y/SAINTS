/* Generates assets/data/track4-papers.json from the organisers' Track 4 paper presentation
   workbook ("SAINTS 2027 Track 4 paper Presentation Schedule.xlsx"):

     node tools/track4-papers.js "/path/to/SAINTS 2027 Track 4 paper Presentation Schedule.xlsx"

   Reads the sheets named "Day N details" (columns: Paper ID, Presenter, Paper title, Venue,
   Time (PM), Session, Institution) and writes one record per row, values exactly as in the file.
   Paper titles are deliberately left out: they are not shown on the site and must not ship.
   The workbook itself stays out of the repository for the same reason.

   No dependencies: an .xlsx is a zip of XML files, read here with Node's own zlib.
   The schedule page groups and renders these rows (assets/js/schedule-core.js); a Google Sheet
   with the same columns can later replace this file without touching that code. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, '..', 'assets', 'data', 'track4-papers.json');
const COLUMNS = ['Paper ID', 'Presenter', 'Paper title', 'Venue', 'Time (PM)', 'Session', 'Institution'];

// ── a minimal zip reader (central directory → entries) ──
function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip / xlsx file');
  const files = {};
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = buf.readUInt16LE(eocd + 10); n > 0; n--) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad zip central directory');
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    files[name] = method === 8 ? zlib.inflateRawSync(raw) : method === 0 ? raw : null;
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

const unxml = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&amp;/g, '&');
const textOf = xml => unxml((xml.match(/<t\b[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<t\b[^>]*>|<\/t>/g, '')).join(''));
const colIndex = ref => ref.replace(/\d+/g, '').split('').reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

function readWorkbook(file) {
  const z = unzip(fs.readFileSync(file));
  const get = n => { if (!z[n]) throw new Error('missing ' + n + ' in workbook'); return z[n].toString('utf8'); };
  const shared = z['xl/sharedStrings.xml'] ? (get('xl/sharedStrings.xml').match(/<si>[\s\S]*?<\/si>/g) || []).map(textOf) : [];
  const rels = {};
  (get('xl/_rels/workbook.xml.rels').match(/<Relationship\b[^>]*>/g) || []).forEach(r => {
    const id = /Id="([^"]+)"/.exec(r)[1], target = /Target="([^"]+)"/.exec(r)[1];
    rels[id] = target.startsWith('/') ? target.slice(1) : 'xl/' + target;
  });
  return (get('xl/workbook.xml').match(/<sheet\b[^>]*>/g) || []).map(s => {
    const name = unxml(/name="([^"]*)"/.exec(s)[1]);
    const rid = /r:id="([^"]+)"/.exec(s)[1];
    const rows = (get(rels[rid]).match(/<row\b[\s\S]*?<\/row>/g) || []).map(row => {
      const cells = [];
      (row.match(/<c\b[^>]*\/>|<c\b[\s\S]*?<\/c>/g) || []).forEach(c => {
        const ref = /r="([A-Z]+\d+)"/.exec(c), type = (/t="([^"]+)"/.exec(c) || [])[1];
        const v = (/<v>([\s\S]*?)<\/v>/.exec(c) || [])[1];
        let val = '';
        if (type === 's') val = shared[+v];
        else if (type === 'inlineStr') val = textOf(c);
        else if (v != null) val = unxml(v);
        cells[ref ? colIndex(ref[1]) : cells.length] = val;
      });
      return Array.from(cells, x => (x == null ? '' : String(x)));
    });
    return { name, rows };
  });
}

const file = process.argv[2];
if (!file) { console.error('usage: node tools/track4-papers.js <workbook.xlsx>'); process.exit(1); }

const records = [];
const perDay = {};
readWorkbook(file).forEach(sheet => {
  const m = /^Day\s+(\d+)\s+details$/i.exec(sheet.name.trim());
  if (!m) return;
  const day = +m[1];
  const [head, ...body] = sheet.rows;
  const ix = {};
  COLUMNS.forEach(c => { ix[c] = (head || []).findIndex(h => h.trim() === c); if (ix[c] < 0) throw new Error('"' + sheet.name + '" has no "' + c + '" column'); });
  body.forEach((r, i) => {
    if (!r.some(c => c.trim())) return;
    const v = c => (r[ix[c]] || '').trim();
    const rec = { day, id: v('Paper ID'), presenter: v('Presenter'), institution: v('Institution'), venue: v('Venue'), time: v('Time (PM)'), session: v('Session') };
    if (!rec.id || !rec.presenter || !rec.venue || !rec.session || !/^\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}$/.test(rec.time)) {
      throw new Error('"' + sheet.name + '" row ' + (i + 2) + ' is incomplete or has an unreadable time: ' + JSON.stringify(rec));
    }
    records.push(rec);
    perDay[day] = (perDay[day] || 0) + 1;
  });
});
if (!records.length) { console.error('No "Day N details" sheets with rows found'); process.exit(1); }

const out = {
  source: 'SAINTS 2027 Track 4 paper Presentation Schedule.xlsx (generated by tools/track4-papers.js; edit the workbook and re-run, not this file)',
  track: '4',
  times: 'PM, IST',
  rows: records,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
// one record per line, so a re-run shows up in a diff as the rows that changed
const head = JSON.stringify(Object.assign({}, out, { rows: [] }), null, 2).replace(/\[\]\n\}$/, '[');
fs.writeFileSync(OUT, head + '\n' + records.map(r => '    ' + JSON.stringify(r)).join(',\n') + '\n  ]\n}\n');
console.log(path.relative(process.cwd(), OUT) + ': ' + records.length + ' rows (' + Object.keys(perDay).sort().map(d => 'day ' + d + ': ' + perDay[d]).join(', ') +
  '), ' + new Set(records.map(r => r.id)).size + ' unique paper IDs');
