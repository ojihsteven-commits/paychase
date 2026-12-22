/* Paychase service worker — offline app shell + pay-day notifications */
const CACHE = 'remi-v75';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './sale-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'remi-state' && k !== 'paychase-voice').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') {
      const app = /\/(index\.html)?$/.test(u.pathname);   // only the app itself may refresh the offline copy; pay.html and legal pages keep their own
      if (!app) { e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(u.pathname, cp)); } return res; }).catch(() => caches.match(u.pathname).then(h => h || Response.error()))); return; }
      e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return res; })
        .catch(() => caches.match('./index.html')));
      return;
    }
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
    return;
  }
  if (u.pathname.includes('/storage/v1/object/public/voice/')) {   // recorded voices: offline first
    e.respondWith(caches.open('paychase-voice').then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; }).catch(() => hit)));
  }
});

/* ---------- Pay day ---------- */
// Notification text carries no names or amounts (PRD FUP-2): a shared phone must not expose customer debts.
let CFG = { dailyTime: '08:00', tz: 'Africa/Lagos', body: 'Pay day: you have customers to remind today.' };
const state = { get: async k => { const c = await caches.open('remi-state'); const r = await c.match('/__' + k); return r ? r.text() : null; },
                set: async (k, v) => { const c = await caches.open('remi-state'); await c.put('/__' + k, new Response(String(v))); } };
self.addEventListener('message', e => {
  const d = e.data || {}; if (d.type === 'config') { CFG = { ...CFG, ...d }; state.set('cfg', JSON.stringify(CFG)); }
});
function fmtDay(tz) { try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
function fmtHM(tz) { try { return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()); } catch (e) { return '23:59'; } }
function readRecords() {
  return new Promise(res => {
    const q = indexedDB.open('remi', 1);
    q.onupgradeneeded = () => { q.transaction.abort(); res([]); };
    q.onerror = () => res([]);
    q.onsuccess = () => { try { const g = q.result.transaction('rec', 'readonly').objectStore('rec').getAll(); g.onsuccess = () => res(g.result || []); g.onerror = () => res([]); } catch (e) { res([]); } };
  });
}
/* Same rules as the app: confirmed, non-reversed payments only; latest promise wins; skip people reminded or skipped today */
function dueCount(recs, td) {
  const debts = {}, pays = {}, revs = new Set(), pst = {}, lastRem = {}, fup = {};
  recs.sort((a, b) => a.at - b.at);
  for (const r of recs) {
    if (r.t === 'debt') debts[r.id] = { ...r, bal: r.amount };
    else if (r.t === 'pay') pays[r.id] = r;
    else if (r.t === 'rev') revs.add(r.target);
    else if (r.t === 'pstate') pst[r.payId] = r.state;
    else if (r.t === 'rem') lastRem[r.personId] = r.day;
    else if (r.t === 'fup') fup[r.personId] = r;
  }
  for (const r of recs) if (r.t === 'promise') for (const id of r.debtIds || []) if (debts[id]) debts[id].due = r.due || null;
  for (const r of recs) if (r.t === 'app') {
    const p = pays[r.payId], d = debts[r.debtId]; if (!p || !d || revs.has(p.id) || revs.has(d.id)) continue;
    if ((pst[p.id] || p.state) !== 'Confirmed') continue; d.bal -= r.amount;
  }
  /* Paystack-confirmed payments apply themselves oldest debt first, as in the app */
  const applied = new Set(recs.filter(r => r.t === 'app').map(r => r.payId));
  for (const p of Object.values(pays)) {
    if (p.method !== 'Paystack' || applied.has(p.id) || revs.has(p.id) || (pst[p.id] || p.state) !== 'Confirmed') continue;
    let left = p.amount;
    for (const d of Object.values(debts).filter(d => d.personId === p.personId && !revs.has(d.id) && d.bal > 0).sort((a, b) => ((b.id === p.forDebt) - (a.id === p.forDebt)) || (a.day < b.day ? -1 : 1))) { if (left <= 0) break; const x = Math.min(left, d.bal); d.bal -= x; left -= x; }
  }
  const people = new Set();
  for (const id in debts) { const d = debts[id]; if (revs.has(id) || d.bal <= 0 || !d.due || d.due > td) continue; people.add(d.personId); }
  let n = 0; const now = Date.now();
  for (const pid of people) {
    if (lastRem[pid] === td) continue;
    const f = fup[pid]; if (f && ((f.action === 'skip' && f.day === td) || (f.action === 'later' && f.until > now))) continue;
    n++;
  }
  return n;
}
async function payDay() {
  try { const c = await state.get('cfg'); if (c) CFG = { ...CFG, ...JSON.parse(c) }; } catch (e) {}
  const td = fmtDay(CFG.tz);
  if (fmtHM(CFG.tz) < CFG.dailyTime) return;
  if ((await state.get('notified')) === td) return;
  const wins = await clients.matchAll({ type: 'window' });
  if (wins.some(w => w.visibilityState === 'visible')) return;       // the open app shows its own pop-up
  const n = dueCount(await readRecords(), td); if (!n) return;
  await self.registration.showNotification('Remi', { body: CFG.body, tag: 'remi-payday', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: './#due' } });
  await state.set('notified', td);
}
self.addEventListener('periodicsync', e => { if (e.tag === 'remi-payday') e.waitUntil(payDay()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws[0]; if (w) { w.postMessage({ type: 'due' }); return w.focus(); }
    return clients.openWindow(e.notification.data && e.notification.data.url || './#due');
  }));
});
