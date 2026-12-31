/* ============================================================
   SAINTS 2027 — Schedule page
   File: assets/js/schedule.js   (needs assets/js/schedule-core.js first)

   Live: the programme is read from the schedule Google Sheet on every
   visit, again every POLL_MS while the tab is visible and when it regains
   focus, so an edit in the sheet shows up without a deploy. Until the
   sheet answers, the page shows the newest copy it has: the last good
   fetch saved in this browser, else the copy baked into the HTML by
   `npm run schedule`. If Google can't be reached, that copy stays.

   It also picks which day/track panel shows, keeps the choice in the
   address bar (?day=2&track=3, so a view can be shared), and during the
   conference marks the slot that is running now.
   ============================================================ */
(function () {
  'use strict';

  const core = window.SaintsSchedule;
  const mount = document.querySelector('[data-sch-root]');
  if (!core || !mount) return;

  const POLL_MS = 60000;
  const MIN_GAP = 10000;
  const TIMEOUT = 8000;
  // Bump when the data's shape changes (v2: presenter lists), so a copy saved by older code,
  // which lacks the new parts, is not painted over the newer copy baked into the page.
  // v3: Track 4 paper presentations.
  const CACHE_KEY = 'saints_schedule_v3';
  try { localStorage.removeItem('saints_schedule_v1'); localStorage.removeItem('saints_schedule_v2'); } catch (e) { /* private mode */ }
  // Track 4 paper presentations: rows in a data file for now. To move them to a Google Sheet tab with the
  // same columns, change only loadPapers() so it resolves to { rows: [...] } in the same shape.
  const PAPERS_URL = 'assets/data/track4-papers.json';

  document.documentElement.classList.add('js-sch');

  const store = {
    get() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(v)); } catch (e) { /* private mode / full */ } },
  };

  let shownSig = '';
  const baked = document.querySelector('[data-sch-baked]');
  try { if (baked) shownSig = JSON.stringify(JSON.parse(baked.textContent)); } catch (e) { /* ignore */ }

  const params = new URLSearchParams(location.search);
  const state = { day: params.get('day'), track: params.get('track') };
  let firstShow = true;
  let shownAt = -1;

  const $$ = sel => Array.from(mount.querySelectorAll(sel));
  const days = () => $$('[data-sch-day]').map(b => b.dataset.schDay);
  const tracks = () => $$('[data-sch-track]').map(b => b.dataset.schTrack);

  // During the conference, open on today's programme; otherwise the first day.
  function today() {
    const ds = days();
    const t0 = mount.querySelector('.sch-panel [data-start]');
    if (!t0) return ds[0];
    const ist = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
    const diff = Math.round((Date.parse(ist) - Date.parse(t0.dataset.start.slice(0, 10))) / 864e5);
    return ds[diff] || ds[0];
  }

  function show(scroll) {
    const ds = days(), ts = tracks();
    if (!ds.includes(state.day)) state.day = firstShow ? today() : ds[0];
    if (!ts.includes(state.track)) state.track = ts[0];
    // Slide the new panel in from the side the reader moved towards (day first, then track).
    const order = ds.indexOf(state.day) * ts.length + ts.indexOf(state.track);
    if (!firstShow && shownAt !== order) mount.setAttribute('data-sch-dir', order > shownAt ? 'next' : 'prev');
    shownAt = order;
    firstShow = false;

    $$('.sch-panel').forEach(p => p.classList.toggle('is-on', p.dataset.schPanel === state.day + '-' + state.track));
    const onPanel = mount.querySelector('.sch-panel.is-on');
    if (onPanel) onPanel.querySelectorAll('.sch-list > li').forEach((li, i) => li.style.setProperty('--i', i));
    $$('[data-sch-day]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.schDay === state.day)));
    $$('[data-sch-track]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.schTrack === state.track)));

    const q = new URLSearchParams(location.search);
    q.set('day', state.day); q.set('track', state.track);
    history.replaceState(history.state, '', location.pathname + '?' + q.toString() + location.hash);
    markNow();

    const bar = mount.querySelector('[data-sch-bar]');
    const box = mount.querySelector('[data-sch-panels]');
    // If the reader is already down in the list, bring the top of the new panel into view.
    if (scroll && bar && box) {
      const offset = bar.getBoundingClientRect().bottom + 12;
      const top = box.getBoundingClientRect().top;
      if (top < offset) window.scrollBy({ top: top - offset, behavior: 'smooth' });
    }
    // keep the chosen track chip visible in the scrollable row on phones
    const chip = mount.querySelector('[data-sch-track][aria-pressed="true"]');
    if (chip && chip.parentElement.scrollWidth > chip.parentElement.clientWidth) {
      chip.parentElement.scrollTo({ left: chip.offsetLeft - chip.parentElement.offsetLeft - 16, behavior: scroll ? 'smooth' : 'auto' });
    }
  }

  // One set of listeners on the mount, so they survive a re-render.
  mount.addEventListener('click', e => {
    const d = e.target.closest('[data-sch-day]');
    const t = e.target.closest('[data-sch-track]');
    if (d && d.dataset.schDay !== state.day) { state.day = d.dataset.schDay; show(true); }
    if (t && t.dataset.schTrack !== state.track) { state.track = t.dataset.schTrack; show(true); }
  });
  // Arrow keys move between the buttons of a group.
  mount.addEventListener('keydown', e => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const btn = e.target.closest('[data-sch-day], [data-sch-track]');
    if (!step || !btn) return;
    e.preventDefault();
    const group = Array.from(btn.parentElement.children);
    const next = group[(group.indexOf(btn) + step + group.length) % group.length];
    next.focus(); next.click();
  });

  function paint(data) {
    const sig = JSON.stringify(data);
    if (sig === shownSig) return;
    const focused = document.activeElement && mount.contains(document.activeElement) ? document.activeElement : null;
    const refocus = focused && (focused.dataset.schDay ? '[data-sch-day="' + focused.dataset.schDay + '"]' :
      focused.dataset.schTrack ? '[data-sch-track="' + focused.dataset.schTrack + '"]' : null);
    mount.innerHTML = core.render(data);
    shownSig = sig;
    show(false);
    if (refocus) { const el = mount.querySelector(refocus); if (el) el.focus({ preventScroll: true }); }
  }

  // Highlight the slot in progress (only matters on the conference days).
  function markNow() {
    const now = Date.now();
    $$('.sch-item.is-now').forEach(li => li.classList.remove('is-now'));
    const on = mount.querySelector('.sch-panel.is-on');
    if (!on) return;
    on.querySelectorAll('.sch-item[data-start]').forEach(li => {
      if (Date.parse(li.dataset.start) <= now && now < Date.parse(li.dataset.end)) li.classList.add('is-now');
    });
  }
  setInterval(markNow, 60000);

  /* ── Live data ─────────────────────────────────────── */
  async function getTab(name, tq) {
    const ctl = 'AbortController' in window ? new AbortController() : null;
    const timer = ctl && setTimeout(() => ctl.abort(), TIMEOUT);
    try {
      const res = await fetch(core.csvUrl(name, tq), { cache: 'no-store', signal: ctl && ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.text();
    } finally { if (timer) clearTimeout(timer); }
  }
  // Several tabs, a few at a time with retries: Google answers a burst of sheet requests with
  // 429 Too Many Requests. Rejects if a tab still can't be read, so nothing half-loaded is shown.
  async function getTabs(names, tq) {
    const out = new Array(names.length); let next = 0;
    async function worker() {
      while (next < names.length) {
        const i = next++;
        for (let attempt = 0; ; attempt++) {
          try { out[i] = await getTab(names[i], tq); break; } catch (e) {
            if (attempt >= 2) throw e;
            await new Promise(r => setTimeout(r, 800 * (attempt + 1)));
          }
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(6, names.length) }, worker));
    return out;
  }

  let papers = null;
  async function loadPapers() {
    const res = await fetch(PAPERS_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return { rows: core.paperRows(await res.json()) };
  }

  let lastFetch = 0, busy = false, failures = 0, timer = null;
  async function refresh(force) {
    if (busy || (!force && Date.now() - lastFetch < MIN_GAP)) return;
    busy = true; lastFetch = Date.now();
    try {
      // Ask for the tracks already known plus one more, to notice a newly added "Track N" tab;
      // keep going while the extra one turns out to exist (a missing tab comes back as Track 1).
      const texts = {};
      let want = Math.max(1, tracks().length) + 1, have = 0;
      while (have < want && have < core.MAX_TRACKS) {
        const names = []; for (let n = have + 1; n <= Math.min(want, core.MAX_TRACKS); n++) names.push(core.tabName(n));
        const got = await Promise.all(names.map(n => getTab(n).catch(() => null)));
        names.forEach((n, i) => { if (got[i] != null) texts[n] = got[i]; });
        have += names.length;
        const last = texts[names[names.length - 1]];
        if (last && last !== texts[core.tabName(1)]) want++;
      }
      if (texts[core.tabName(1)] == null) throw new Error('sheet unreachable');
      // Presenter tabs (oral, poster, online, thesis pitch): read just the first row of every name they
      // may have, then fetch in full only those that exist (a missing tab answers with Track 1's row).
      const extra = core.extraTabNames();
      const probes = await getTabs([core.tabName(1)].concat(extra), 'limit 1');
      const found = extra.filter((n, i) => probes[i + 1] !== probes[0]);
      const full = await getTabs(found);
      found.forEach((n, i) => { texts[n] = full[i]; });
      const data = core.fromCsv(texts);
      if (!data) throw new Error('no schedule in sheet');
      // keep the last good copy of the paper rows if the file can't be read this time
      papers = await loadPapers().catch(() => papers || (JSON.parse(baked ? baked.textContent : '{}').papers || null));
      if (papers && papers.rows.length) data.papers = papers;
      store.set({ t: Date.now(), data });
      failures = 0;
      paint(data);
    } catch (e) {
      failures++;   // keep what is on screen; poll less often while Google is failing
    } finally {
      busy = false;
      schedule();
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (document.visibilityState !== 'visible') return;
    timer = setTimeout(() => refresh(true), Math.min(POLL_MS * Math.pow(2, failures), 5 * POLL_MS));
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(false); else clearTimeout(timer); });
  window.addEventListener('focus', () => refresh(false));

  // Shadow under the picker once it is stuck to the top.
  if ('IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    mount.parentNode.insertBefore(sentinel, mount);
    new IntersectionObserver(([e]) => {
      const bar = mount.querySelector('[data-sch-bar]');
      if (bar) bar.classList.toggle('is-stuck', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(sentinel);
  }

  const cached = store.get();
  if (cached && cached.data) paint(cached.data);
  show(false);
  refresh(true);
})();
