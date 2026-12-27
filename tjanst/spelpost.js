// Körs på Pi:n som användartjänsten spelpost. Lyssnar på meddelanden från spelarna och skickar en notis till Davids mobil (Pushover via hemmaserver).
// Bara utgående trafik. Var Pi:n avstängd när något kom skickas notisen när den startar igen.
import fs from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import { farSkicka, meddelanden, notistext, PAUS } from './post.js';
const notis = createRequire(import.meta.url)(os.homedir() + '/hemmaserver/oversikt/notis.js');
const MAPP = os.homedir() + '/.config/spelkollen', FIL = MAPP + '/spelpost.json', SIDA = 'https://vg1414.github.io/spelkollen/', SPEL = { Hörnsten: 'hornsten', Passbit: 'passbit' }, vanta = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(MAPP, { recursive: true, mode: 0o700 });
const h = fs.existsSync(FIL) ? JSON.parse(fs.readFileSync(FIL)) : { konton: {}, sedda: {}, logg: [], vantar: {} };
const spara = () => { fs.writeFileSync(FIL + '.ny', JSON.stringify(h), { mode: 0o600 }); fs.renameSync(FIL + '.ny', FIL); };

const inne = {};
async function logga(spel, config) { // tjänsten har ett eget konto per spel, som måste godkännas under admin/
  if (inne[spel]?.till > Date.now()) return inne[spel].token;
  const post = async (url, data) => { const s = await fetch(`${url}?key=${config.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(15000) }), j = await s.json(); if (!s.ok) throw new Error('inloggning: ' + j.error?.message); return j; };
  let token; if (h.konton[spel]) token = (await post('https://securetoken.googleapis.com/v1/token', { grant_type: 'refresh_token', refresh_token: h.konton[spel].refresh })).id_token;
  else { const j = await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp', { returnSecureToken: true }); token = j.idToken; h.konton[spel] = { uid: j.localId, refresh: j.refreshToken }; spara(); }
  inne[spel] = { token, till: Date.now() + 50 * 60000 }; return token;
}
let timer = 0;
async function skicka() { // samlar det som kommit och skickar när spärren tillåter
  timer = 0; const n = notistext(h.vantar); if (!n) return;
  if (!farSkicka(h.logg, Date.now())) { timer = setTimeout(skicka, PAUS); return; }
  const skickat = { ...h.vantar }; h.logg = [...h.logg.filter((t) => t > Date.now() - 864e5), Date.now()];
  try { const svar = await notis.skicka({ ...n, lank: { url: SIDA, titel: 'Öppna Spelkollen' }, prioritet: 'hog' }); if (!svar?.skickad) throw new Error(svar?.orsak || svar?.fel || 'inte skickad'); // annars skulle meddelandet räknas som aviserat
    for (const [s, a] of Object.entries(skickat)) h.vantar[s] -= a; console.log('notis skickad:', n.titel); } catch (e) { console.log('notis misslyckades:', e.message); timer = setTimeout(skicka, PAUS); }
  spara();
}
function nya(namn, vag, v) {
  let antal = 0; const sedda = h.sedda[namn] ??= {};
  for (const [id, m] of meddelanden(vag, v)) if (!sedda[id]) { sedda[id] = +m.tid || Date.now(); antal++; }
  if (!antal) return; h.vantar[namn] = (h.vantar[namn] || 0) + antal; spara(); console.log(namn, antal, 'nya'); if (!timer) timer = setTimeout(skicka, 1500);
}
async function lyssna(namn, config) {
  const stopp = new AbortController(); let vakt; const levande = () => { clearTimeout(vakt); vakt = setTimeout(() => stopp.abort(), 90000); }; levande(); // servern hörs var 30:e sekund
  try {
    const s = await fetch(`${config.databaseURL}/meddelanden.json?auth=${await logga(namn, config)}`, { headers: { Accept: 'text/event-stream' }, signal: stopp.signal });
    if (!s.ok) throw new Error(s.status === 401 ? `inte godkänd än, id ${h.konton[namn].uid}` : 'svar ' + s.status);
    console.log('lyssnar på', namn); let buf = '';
    for await (const bit of s.body.pipeThrough(new TextDecoderStream())) {
      levande(); buf += bit; const delar = buf.split('\n\n'); buf = delar.pop();
      for (const d of delar) { const typ = d.match(/^event: (.*)$/m)?.[1], data = d.match(/^data: (.*)$/m)?.[1]; if (typ === 'auth_revoked' || typ === 'cancel') { delete inne[namn]; return; } if (typ === 'put' || typ === 'patch') { const { path, data: v } = JSON.parse(data); nya(namn, path, v); } }
    }
  } finally { clearTimeout(vakt); }
}
for (const [namn, mapp] of Object.entries(SPEL)) (async () => {
  for (let paus = 5000; ;) { const t = Date.now(); try { const { default: config } = await import(`../../${mapp}/js/firebase-config.js`); await lyssna(namn, config); } catch (e) { if (e.name !== 'AbortError') console.log(namn, e.message); } paus = Date.now() - t > 60000 ? 5000 : Math.min(paus * 2, 300000); await vanta(paus); }
})();
if (notistext(h.vantar)) timer = setTimeout(skicka, 5000); // sådant som inte hann skickas före en omstart
