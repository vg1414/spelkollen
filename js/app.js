// Flikarna, siffrorna och listorna.
import { SPEL, sedan } from './spelen.js';
import { hamta, radera } from './data.js';
import { duk, ritaGlas, sprite } from './glas.js';
import { satt } from './bakgrund.js';
import { diagram } from './diagram.js';
const $ = (id) => document.getElementById(id), el = (t, k, s) => { const e = document.createElement(t); if (k) e.className = k; if (s != null) e.textContent = s; return e; }, stilla = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLIKAR = [{ id: 'alla', namn: 'Alla', accent: '#e9edf5', ljus: '#39345c', mork: '#0f0f16' }, ...SPEL], ALLA = FLIKAR[0]; ALLA.farger = SPEL.flatMap((s) => s.farger.slice(0, 3)); ALLA.former = SPEL.flatMap((s) => s.former);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), klart = {}; let vald = FLIKAR.find((f) => f.id === location.hash.slice(1)) || ALLA, nu = Date.now();

function rakna(e, till) { // siffran rullar upp
  if (stilla || !till) { e.textContent = till; return; } const t0 = performance.now(); (function ett(t) { const k = Math.min(1, Math.max(0, (t - t0) / 1000)); e.textContent = Math.round(till * (1 - (1 - k) ** 4)).toLocaleString('sv-SE'); if (k < 1 && e.isConnected) requestAnimationFrame(ett); })(t0);
}
function marke(spel, s) { const c = el('canvas'); c.style.width = c.style.height = s + 'px'; const x = duk(c, s, s), delar = spel.marke || SPEL.map((q, i) => [[[0, 0], [1, 0], [0, 1], [1, 1]].slice(0, 3 + i), i * 1.25, i * 1.1, 0, q.farger[0]]), r = s / (spel.marke ? 3.9 : 4); x.translate(r * 0.35, r * 0.55); for (const [celler, a, b, f, egen] of delar) { x.save(); x.translate(a * r, b * r); ritaGlas(x, celler, r, egen || spel.farger[f], 0.7); x.restore(); } c.setAttribute('aria-hidden', 'true'); return c; }
const panel = (rubrik, under, ...barn) => { const s = el('section', 'panel'), h = el('h2', '', rubrik); if (under) h.append(el('small', '', under)); s.append(h, ...barn); return s; };
const datum = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d * 864e5));

function dagpanel(dagar, spelen) {
  const c = el('canvas', 'diagram'), text = el('p', 'dagtext'), forklaring = el('small'), p = panel('Spelare per dag', '', c, text); p.querySelector('h2').append(forklaring); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Spelare per dag. Idag: ' + dagar.at(-1).delar.reduce((a, b) => a + b, 0));
  p.efter = () => { const per = diagram(c, dagar, spelen.map((s) => s.farger[0]), (d) => { const sum = d.delar.reduce((a, b) => a + b, 0); text.replaceChildren(el('b', '', sum), ` spelare ${datum(d.d)}`, ...(spelen.length > 1 && sum ? [el('span', '', spelen.map((s, i) => `${s.namn} ${d.delar[i]}`).join(' · '))] : [])); }); forklaring.textContent = per === 1 ? 'en bit = en spelare' : `en bit = ${per} spelare`; }; return p;
}
function lista(rader, antal, gor) { const l = el('div', 'lista'); l.append(...rader.slice(0, antal).map(gor)); if (rader.length > antal) { const k = el('button', 'mer', `Visa alla ${rader.length}`); k.onclick = () => { l.replaceChildren(...rader.map(gor)); }; l.append(k); } return l; }
function rad(q) { const r = el('div', 'rad'), t = el('div', 'text'); if (q.del) { const i = el('i', 'lampa ' + (q.nu ? 'nu' : q.del)); i.title = q.nu ? 'Spelar nu' : { pagar: 'Pågår', vantar: 'Väntar', slut: 'Klar' }[q.del]; r.append(i); } t.append(el('b', '', Array.isArray(q.namn) ? q.namn.join(' mot ') : q.namn), el('span', '', q.lage || q.under || '')); r.append(t, el('time', '', sedan(q.tid, nu))); return r; }
function hjalte(total, text, spel) { const h = el('div', 'hjalte'), n = el('strong'), t = el('div'); t.append(n, el('p', '', text)); h.append(t); if (spel) h.append(marke(spel, 132)); h.efter = () => rakna(n, total); return h; }
function brickor(siffror) { const g = el('div', 'brickor'); siffror.forEach(([t, v, puls], i) => { const b = el('div', 'bricka' + (puls && v ? ' puls' : '')), n = el('b'); b.style.setProperty('--i', i); b.append(n, el('span', '', t)); g.append(b); (g.tal ??= []).push([n, v]); }); g.efter = () => g.tal.forEach(([n, v]) => rakna(n, v)); return g; }
function varldar(d) { // Passbits Resan: varje världs egen form, ju fler spelare desto starkare lyser den
  const g = el('div', 'varldar'), max = Math.max(1, ...d.varldar.map((v) => v.antal));
  g.append(...d.varldar.map((v) => { const k = el('div', 'varld' + (v.antal ? '' : ' tom')), c = el('canvas'), f = v.form, r = Math.min(64 / (f.b + 0.6), 72 / (f.h + 0.6)), x = duk(c, 64, 72); c.style.cssText = 'width:100%;max-width:64px;height:auto;aspect-ratio:64/72'; x.translate((64 - f.b * r) / 2, (72 - f.h * r) / 2); x.globalAlpha = v.antal ? 0.45 + 0.55 * (v.antal / max) : 0.16; ritaGlas(x, f.form, r, v.antal ? rgb(v.ljus).map((q) => Math.min(255, q * 1.25 + 82)) : [150, 160, 158], v.antal ? 1 : 0); k.append(c, el('b', '', v.antal), el('span', '', v.namn)); return k; })); return panel('Resan', d.resanStartad ? `${d.resanStartad} spelare är på väg` : 'ingen har börjat än', g);
}
// Meddelanden från spelarna. Vilka som är lästa sparas bara på den här enheten.
const lasta = () => { try { return JSON.parse(localStorage.getItem('kollen-lasta')) || {}; } catch { return {}; } }, olast = (s) => (klart[s.id]?.post || []).filter((m) => m.tid > (lasta()[s.id] || 0)).length;
function inkorg(spelen) {
  const post = spelen.flatMap((s) => (klart[s.id]?.post || []).map((m) => ({ ...m, spel: s }))).sort((a, b) => b.tid - a.tid), nya = spelen.reduce((n, s) => n + olast(s), 0), gor = (m) => { const r = el('div', 'brev' + (m.tid > (lasta()[m.spel.id] || 0) ? ' ny' : '')), h = el('div', 'huvud'); r.style.setProperty('--a', m.spel.accent); h.append(el('b', '', m.namn || 'Utan namn'), el('time', '', (spelen.length > 1 ? m.spel.namn + ' · ' : '') + sedan(m.tid, nu))); const x = el('button', 'kryss', '×'); x.setAttribute('aria-label', 'Ta bort meddelandet'); x.onclick = () => taBort([m]); h.append(x); r.append(h, el('p', '', m.text)); return r; };
  const p = panel('Meddelanden', nya ? `${nya} nya` : String(post.length || ''), post.length ? lista(post, 4, gor) : el('p', 'dagtext', 'Inga meddelanden än.'));
  if (post.length > 1) { const k = el('button', 'mer', 'Rensa alla'); k.onclick = () => taBort(post); p.append(k); } return p;
}
// Larmet ligger överst i alla flikar tills meddelandena är markerade som lästa.
function larma() {
  const nya = SPEL.flatMap((s) => (klart[s.id]?.post || []).filter((m) => m.tid > (lasta()[s.id] || 0)).map((m) => ({ ...m, spel: s }))).sort((a, b) => b.tid - a.tid), l = $('larm'), forr = l.childElementCount; l.hidden = !nya.length; document.title = (nya.length ? `(${nya.length}) ` : '') + 'Spelkollen';
  try { nya.length ? navigator.setAppBadge?.(nya.length)?.catch(() => {}) : navigator.clearAppBadge?.()?.catch(() => {}); } catch { /* siffran på ikonen finns inte överallt */ }
  if (!nya.length) return l.replaceChildren(); const h = el('div', 'larmhuvud'), i = el('i', '', nya.length), k = el('button', 'knapp', 'Jag har läst'); h.append(i, el('b', '', nya.length === 1 ? 'Nytt meddelande' : 'Nya meddelanden')); k.onclick = markera;
  l.replaceChildren(h, ...nya.slice(0, 5).map((m) => { const r = el('div', 'larmbrev'); r.append(el('span', '', `${m.namn || 'Utan namn'} · ${m.spel.namn} · ${sedan(m.tid, nu)}`), el('p', '', m.text)); return r; }), ...(nya.length > 5 ? [el('p', 'larmfler', `och ${nya.length - 5} till, längre ner`)] : []), k); if (!forr) scrollTo({ top: 0, behavior: 'smooth' });
}
function markera() { const l = lasta(); for (const s of SPEL) l[s.id] = Math.max(l[s.id] || 0, ...(klart[s.id]?.post || []).map((m) => m.tid)); localStorage.setItem('kollen-lasta', JSON.stringify(l)); prickar(); rita(); }
// Frågar alltid först. Det som tas bort går inte att få tillbaka.
function taBort(post) {
  const d = $('fraga'), ett = post.length === 1; $('fragaRubrik').textContent = ett ? 'Ta bort meddelandet?' : `Ta bort alla ${post.length} meddelanden?`; $('fragaText').textContent = ett ? `Från ${post[0].namn || 'någon utan namn'} i ${post[0].spel.namn}. Det går inte att ångra.` : 'De försvinner för alltid. Det går inte att ångra.';
  $('fragaNej').onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); };
  $('fragaJa').onclick = async () => {
    $('fragaJa').disabled = true;
    try { for (const s of SPEL) { const ids = post.filter((m) => m.spel === s).map((m) => m.id); if (!ids.length) continue; await radera(s, ids); klart[s.id].post = klart[s.id].post.filter((m) => !ids.includes(m.id)); } d.close(); } catch (e) { $('fragaText').textContent = /permission/i.test(e.message + e.code) ? 'Databasen sa nej. Enheten är inte godkänd för att ta bort.' : 'Det gick inte. Kolla nätet och försök igen.'; }
    $('fragaJa').disabled = false; prickar(); rita();
  };
  d.showModal(); $('fragaNej').focus();
}
function prickar() { larma(); [...$('flikar').querySelectorAll('button')].forEach((k, i) => k.classList.toggle('post', FLIKAR[i] !== ALLA && olast(FLIKAR[i]) > 0)); }
function nekad(spel, uid) { const p = panel('Ingen tillgång än', spel.namn), id = el('code', '', uid), k = el('button', 'knapp', 'Kopiera id'); k.onclick = async () => { try { await navigator.clipboard.writeText(`${spel.id}: ${uid}`); k.textContent = 'Kopierat'; } catch { getSelection().selectAllChildren(id); } }; p.append(el('p', 'dagtext', 'Skicka det här id:t till Claude, så öppnas siffrorna på den här enheten.'), id, k); return p; }

function spelvy(spel) {
  const d = klart[spel.id]; if (!d) return [el('div', 'laddar')]; if (d.fel) return [panel('Gick inte att hämta', spel.namn, el('p', 'dagtext', d.fel))]; if (d.nekad) return [nekad(spel, d.uid)];
  const lank = el('a', 'knapp', 'Öppna spelet'); lank.href = spel.adress; const h = hjalte(d.total, 'spelare totalt', spel); h.firstChild.append(lank);
  return [h, brickor(d.siffror), ...(d.post.length ? [inkorg([spel])] : []), dagpanel(d.perDag.map((p) => ({ d: p.d, delar: [p.antal] })), [spel]), ...(d.varldar ? [varldar(d)] : []), panel(d.rubrik, `${d.rader.filter((r) => r.del === 'pagar').length} pågår`, d.rader.length ? lista(d.rader, 6, rad) : el('p', 'dagtext', 'Inga just nu.')), panel('Spelare med namn', String(d.spelare.length), d.spelare.length ? lista(d.spelare, 6, rad) : el('p', 'dagtext', 'Ingen än.'))];
}
function allavy() {
  const ok = SPEL.filter((s) => klart[s.id]?.perDag), sum = (f) => ok.reduce((a, s) => a + f(klart[s.id]), 0), g = el('div', 'spelkort');
  g.append(...SPEL.map((s, i) => { const d = klart[s.id], k = el('button', 'kort'), t = el('div'), n = el('strong'); k.style.cssText = `--a:${s.accent};--l:${s.ljus};--i:${i}`; k.onclick = () => byt(s); t.append(el('h2', '', s.namn), n, el('span', '', !d ? 'Hämtar …' : d.fel ? 'Gick inte att hämta' : d.nekad ? 'Ingen tillgång än' : `spelare · ${d.idag} idag`)); if (d?.perDag) (g.tal ??= []).push([n, d.total]); k.append(t, marke(s, 104)); return k; })); g.efter = () => g.tal?.forEach(([n, v]) => rakna(n, v));
  if (!ok.length) return [g];
  const rader = ok.flatMap((s) => klart[s.id].rader.map((r) => ({ ...r, lage: `${s.namn} · ${r.lage}` }))).sort((a, b) => b.tid - a.tid);
  return [hjalte(sum((d) => d.total), ok.length > 1 ? 'spelare i alla spel' : 'spelare'), g, inkorg(ok), dagpanel(klart[ok[0].id].perDag.map((p, i) => ({ d: p.d, delar: ok.map((s) => klart[s.id].perDag[i].antal) })), ok), panel('Senast', 'i alla spel', rader.length ? lista(rader, 7, rad) : el('p', 'dagtext', 'Inga partier eller matcher just nu.'))];
}
// Kraschar en vy visas felet. Annars ligger förra flikens siffror kvar under fel spel.
function rita() { let barn; try { barn = vald === ALLA ? allavy() : spelvy(vald); } catch (e) { console.error(e); barn = [panel('Gick inte att visa', vald.namn, el('p', 'dagtext', e.message || String(e)))]; } $('innehall').replaceChildren(...barn); barn.forEach((b, i) => { b.style.setProperty('--i', i); b.efter?.(); }); }
function byt(f, forst) {
  if (f === vald && !forst) return; const hall = FLIKAR.indexOf(f) - FLIKAR.indexOf(vald); vald = f; history.replaceState(null, '', location.pathname + location.search + (f === ALLA ? '' : '#' + f.id));
  const s = document.documentElement.style; s.setProperty('--accent', f.accent); s.setProperty('--ljus', f.ljus); s.setProperty('--mork', f.mork); s.setProperty('--hall', Math.sign(hall)); satt(f);
  [...$('flikar').querySelectorAll('button')].forEach((k, i) => { const ar = FLIKAR[i] === f; k.setAttribute('aria-selected', ar); k.tabIndex = ar ? 0 : -1; if (ar) { $('markor').style.cssText = `transform:translateX(${k.offsetLeft}px);width:${k.offsetWidth}px`; k.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
  if (!forst) scrollTo({ top: 0, behavior: 'instant' }); rita();
}
async function uppdatera() {
  $('uppdatera').disabled = true; $('uppdatera').classList.add('snurrar'); nu = Date.now();
  await Promise.all(SPEL.map(async (s) => { try { const d = await hamta(s); klart[s.id] = d.nekad ? d : await s.bygg(d, nu); } catch (e) { klart[s.id] = { fel: e.message || String(e) }; } }));
  prickar(); rita(); $('hamtad').textContent = 'Uppdaterad ' + new Date(nu).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' }); $('uppdatera').disabled = false; $('uppdatera').classList.remove('snurrar');
}
FLIKAR.forEach((f) => { const k = el('button', '', f.namn); k.setAttribute('role', 'tab'); k.prepend(marke(f, 26)); k.onclick = () => byt(f); $('flikar').append(k); });
$('flikar').onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { byt(FLIKAR[(FLIKAR.indexOf(vald) + d + FLIKAR.length) % FLIKAR.length]); $('flikar').querySelector('[aria-selected=true]').focus(); } };
{ let x0, y0; const m = $('innehall'); m.addEventListener('touchstart', (e) => { x0 = e.target.closest('.diagram') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); m.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) { const f = FLIKAR[FLIKAR.indexOf(vald) - Math.sign(dx)]; if (f) byt(f); } }, { passive: true }); }
$('uppdatera').onclick = uppdatera; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - nu > 30000) uppdatera(); }); setInterval(() => { if (document.visibilityState === 'visible') uppdatera(); }, 3 * 60000); // håller siffrorna färska
 let bredd = innerWidth; addEventListener('resize', () => { if (innerWidth !== bredd) { bredd = innerWidth; byt(vald, true); } });
byt(vald, true); uppdatera();
