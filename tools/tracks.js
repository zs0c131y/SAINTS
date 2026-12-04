/* Prerenders one page per track (track-1.html, track-2.html, ...) from track.html, so search engines
   and link previews (WhatsApp, LinkedIn, X) get the right title, description, canonical URL, themes and
   speakers without running JavaScript. nginx serves /track?track=N from track-N.html.
   The track list and themes come from backend.js (TRACKS_FALLBACK, TRACK_TOPICS), the speakers from
   assets/js/snapshot.js, so there is one source for each. backend.js still runs on these pages and
   swaps in live sheet data. Run via `npm run tracks` (the Docker build runs it; the output is not committed). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const SITE = 'https://saints.christuniversity.in/';
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// constants from backend.js
const backend = read('assets/js/backend.js');
function constant(name) {
  const m = backend.match(new RegExp('const ' + name + ' = ([\\[{][\\s\\S]*?\\n  [\\]}]);'));
  if (!m) throw new Error('backend.js: ' + name + ' not found');
  return vm.runInNewContext('(' + m[1] + ')');
}
const TRACKS_FALLBACK = constant('TRACKS_FALLBACK');
const TRACK_TOPICS = constant('TRACK_TOPICS');
const LOCAL_PHOTOS = constant('LOCAL_PHOTOS');

// last saved copy of the sheet
const sandbox = { window: {} };
vm.runInNewContext(read('assets/js/snapshot.js'), sandbox);
const snap = sandbox.window.SAINTS_SNAPSHOT || {};
const rows = (tab) => (snap[tab] && Array.isArray(snap[tab].rows) ? snap[tab].rows : []);
const siteName = (rows('site_options').find((r) => r.option_key === 'site_fullname') || {}).option_value || 'SAINTS 2027';

// same rules as getTracks() in backend.js
const splitTopics = (v) => String(v || '').split(/\r?\n|;/).map((x) => x.trim()).filter(Boolean);
let tracks = rows('tracks').length
  ? rows('tracks').map((r) => ({ id: r.track_id, title: r.track_title || 'Track ' + r.track_id, theme: r.track_theme || '', topics: splitTopics(r.track_topics) }))
  : TRACKS_FALLBACK.map((t) => ({ ...t }));
tracks.forEach((t) => { if (!t.topics || !t.topics.length) t.topics = (TRACK_TOPICS[t.id] || []).slice(); });
tracks.sort((a, b) => Number(a.id) - Number(b.id));
const speakers = rows('speakers');

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad2 = (n) => String(n).padStart(2, '0');
const sized = (url, w) => (/\/image\/upload\//.test(url) ? url.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_' + w + '/') : url);
const AVATAR = '<svg viewBox="0 0 88 88" class="speaker-avatar" aria-hidden="true"><circle cx="44" cy="35" r="16"></circle><path d="M8 92c0-21 16-35 36-35s36 14 36 35z"></path></svg>';

function photoUrl(s) {
  const v = String(s.speaker_image || '').trim();
  if (/^https?:\/\//i.test(v)) return sized(v, 160);
  const local = LOCAL_PHOTOS.find((p) => p[0].test(s.speaker_fullname || ''));
  return local ? local[1] : '';
}

function speakersHtml(list) {
  const groups = new Map();
  list.forEach((s) => { const k = s.speaker_category || ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); });
  let out = '';
  groups.forEach((members, cat) => {
    out += '<div class="cm-group">' + (cat ? '<h3 class="cm-role">' + esc(cat) + '</h3>' : '') + '<div class="speaker-grid">';
    members.forEach((s, i) => {
      const u = photoUrl(s);
      const photo = u
        ? '<div class="speaker-photo"><img src="' + esc(u) + '" alt="' + esc(s.speaker_fullname) + '" loading="lazy" decoding="async"></div>'
        : '<div class="speaker-photo no-photo">' + AVATAR + '</div>';
      out += '<article class="speaker" data-reveal style="--d:' + (i % 4) * 70 + 'ms">' + photo +
        '<div class="speaker-text"><h4 class="speaker-name">' + esc(s.speaker_fullname) + '</h4><p class="speaker-aff">' + esc(s.speaker_affiliation) + '</p></div></article>';
    });
    out += '</div></div>';
  });
  return out;
}

function trackCard(x) {
  return '<a class="track" href="/track?track=' + encodeURIComponent(x.id) + '"><span class="track-no">' + pad2(Number(x.id) || x.id) + '</span>' +
    '<h3>' + esc(x.title) + '</h3>' + (x.theme ? '<p>' + esc(x.theme) + '</p>' : '') +
    '<span class="track-go">View track <i class="fa-solid fa-arrow-right"></i></span></a>';
}

// Google shows about 155-160 characters; list as many themes as fit.
function description(t) {
  const lead = siteName + ' ' + t.title + ', CHRIST University, Bangalore (6–8 Jan 2027). Themes: ';
  const picked = [];
  for (const name of t.topics) {
    const next = lead + [...picked, name].join(', ') + (picked.length + 1 < t.topics.length ? ' and more.' : '.');
    if (next.length > 160) break;
    picked.push(name);
  }
  if (!picked.length) return t.title + ': ' + t.theme + '. ' + siteName + ', CHRIST University, Bangalore, 6–8 January 2027.';
  return lead + picked.join(', ') + (picked.length < t.topics.length ? ' and more.' : '.');
}

function replaceOnce(s, from, to, label) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error('track.html: expected one "' + label + '", found ' + n);
  return s.replace(from, () => to);
}
const metaRe = (attr, name) => new RegExp('<meta ' + attr + '="' + name + '" content="[^"]*" />');
function setMeta(s, attr, name, value) {
  if (!metaRe(attr, name).test(s)) throw new Error('track.html: no ' + name);
  return s.replace(metaRe(attr, name), () => '<meta ' + attr + '="' + name + '" content="' + esc(value) + '" />');
}

const template = read('track.html');
const written = [];
tracks.forEach((t) => {
  const url = SITE + 'track?track=' + encodeURIComponent(t.id);
  // same title backend.js sets
  const title = t.title + (t.theme ? ': ' + t.theme : '') + ' | ' + siteName;
  const desc = description(t);
  const spk = speakers.filter((s) => s.speaker_track === t.id);
  let h = template;

  h = h.replace(/<title>[^<]*<\/title>/, () => '<title>' + esc(title) + '</title>');
  h = setMeta(h, 'name', 'description', desc);
  h = setMeta(h, 'property', 'og:title', title);
  h = setMeta(h, 'property', 'og:description', desc);
  h = setMeta(h, 'name', 'twitter:title', title);
  h = setMeta(h, 'name', 'twitter:description', desc);
  h = h.replace(/<link rel="canonical" href="[^"]*" \/>/, () => '<link rel="canonical" href="' + url + '" />');
  h = replaceOnce(h, '<meta property="og:type" content="website" />',
    '<meta property="og:url" content="' + url + '" />\n  <meta property="og:type" content="website" />', 'og:type');
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: t.title + (t.theme ? ': ' + t.theme : ''), item: url },
    ],
  };
  h = replaceOnce(h, '</head>', '  <script type="application/ld+json">\n' + JSON.stringify(crumbs, null, 2) + '\n  </script>\n</head>', '</head>');

  // tells backend.js the head already describes this track
  h = h.replace(/<body data-own-meta/, () => '<body data-prerendered="' + esc(t.id) + '" data-own-meta');

  h = replaceOnce(h, '<span data-tp="crumb">Track</span>', '<span data-tp="crumb">' + esc(t.title) + '</span>', 'crumb');
  h = replaceOnce(h, 'data-tp="title">&nbsp;</h1>', 'data-tp="title">' + esc(t.title) + '</h1>', 'title');
  h = replaceOnce(h, 'data-tp="theme"></p>', 'data-tp="theme">' + esc(t.theme) + '</p>', 'theme');

  if (t.topics.length) {
    h = replaceOnce(h, 'data-tp-section="topics" hidden>', 'data-tp-section="topics">', 'topics section');
    const items = t.topics.map((name, i) => '<li class="topic" data-reveal style="--d:' + (i % 4) * 60 + 'ms"><span class="topic-n">' + pad2(i + 1) +
      '</span><span class="topic-name">' + esc(name) + '</span></li>').join('');
    h = replaceOnce(h, 'data-tp="topics"></ol>', 'data-tp="topics">' + items + '</ol>', 'topics');
  }
  if (spk.length) {
    h = replaceOnce(h, 'data-tp-section="speakers" hidden>', 'data-tp-section="speakers">', 'speakers section');
    h = replaceOnce(h, 'data-tp="speakers"></div>', 'data-tp="speakers">' + speakersHtml(spk) + '</div>', 'speakers');
  }
  h = replaceOnce(h, 'data-tp="others"></div>', 'data-tp="others">' + tracks.filter((x) => x.id !== t.id).map(trackCard).join('') + '</div>', 'others');

  const file = 'track-' + t.id + '.html';
  if (!/^track-[0-9]+\.html$/.test(file)) throw new Error('unexpected track id: ' + t.id);
  fs.writeFileSync(path.join(root, file), h);
  written.push(file + ' (' + spk.length + ' speakers, ' + t.topics.length + ' themes)');
});
console.log('prerendered ' + written.join(', '));
