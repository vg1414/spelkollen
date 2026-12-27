// Ren logik för meddelandenotiserna, så att den går att testa utan nät.
// Firebase skickar ändringar på olika djup. -> [['spelare/dag-nr', meddelande]]
export function meddelanden(vag, v) {
  const ut = [];
  (function ner(delar, x) {
    if (!x || typeof x !== 'object') return;
    if (delar.length === 2) { if (typeof x.text === 'string' && !String(x.namn || '').startsWith('§')) ut.push([delar.join('/'), x]); return; }
    if (delar.length < 2) for (const [k, y] of Object.entries(x)) ner([...delar, ...k.split('/')], y);
  })(vag.split('/').filter(Boolean), v);
  return ut;
}
// Aldrig själva texten: notisen går via Pushover, och den som skriver har fått veta att bara David läser.
export function notistext(antal) { // antal: { Hörnsten: 1, Passbit: 2 }
  const spel = Object.entries(antal).filter(([, n]) => n > 0), summa = spel.reduce((a, [, n]) => a + n, 0);
  return summa ? { titel: summa === 1 ? 'Nytt meddelande' : `${summa} nya meddelanden`, text: spel.map(([s, n]) => (summa === 1 ? `Någon har skrivit till dig i ${s}` : `${s}: ${n} st`)).join(', ') } : null;
}
export const PAUS = 10 * 60000, PER_DYGN = 15; // skydd mot skräppost: samla ihop, och högst så här många notiser per dygn
export function farSkicka(logg, nu) { const dygn = logg.filter((t) => t > nu - 864e5); return dygn.length < PER_DYGN && nu - (dygn.at(-1) || 0) >= PAUS; }
