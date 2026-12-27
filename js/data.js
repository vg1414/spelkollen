// Hämtar siffrorna från varje spels egen databas. Läser bara, ändrar ingenting.
import { idagNr } from './spelen.js';
const SDK = 'https://www.gstatic.com/firebasejs/10.12.0/', TEST = new URLSearchParams(location.search).has('test');
let moduler; const appar = {};
export async function hamta(spel) { // -> { nekad, uid } eller rådata
  if (TEST) return (window.__test ??= (await import('../test/demo.js')).default())[spel.id];
  moduler ??= Promise.all(['app', 'auth', 'database'].map((m) => import(`${SDK}firebase-${m}.js`))); const [F, A, D] = await moduler;
  const q = appar[spel.id] ??= (async () => { const app = F.initializeApp((await import(spel.adress + 'js/firebase-config.js')).default, 'kollen-' + spel.id), auth = A.getAuth(app); await auth.authStateReady(); return { uid: (auth.currentUser || (await A.signInAnonymously(auth)).user).uid, db: D.getDatabase(app) }; })();
  const { uid, db } = await q.catch((e) => { delete appar[spel.id]; throw e; }), las = async (vag) => (await D.get(D.ref(db, vag))).val(), tyst = (vag) => las(vag).catch(() => null);
  if (await tyst('admin/' + uid) !== true) return { nekad: true, uid };
  const idag = idagNr(), [dagar, ...rest] = await Promise.all([Promise.all(Array.from({ length: 30 }, async (_, i) => [idag - i, await tyst(`dagar/${idag - i}`)])), ...spel.las.map((v) => (['besok', 'meddelanden'].includes(v) ? tyst(v) : las(v)))]);
  return { dagar: Object.fromEntries(dagar), ...Object.fromEntries(spel.las.map((v, i) => [v, rest[i]])) };
}
// Tar bort just de här meddelandena, aldrig hela listan: då försvinner inget som hunnit komma in under tiden.
export async function radera(spel, ids) {
  if (TEST) { for (const id of ids) { const [u, k] = id.split('/'); delete window.__test[spel.id].meddelanden[u][k]; } return; }
  const [, , D] = await moduler, { db } = await appar[spel.id]; await D.update(D.ref(db, 'meddelanden'), Object.fromEntries(ids.map((id) => [id, null])));
}
