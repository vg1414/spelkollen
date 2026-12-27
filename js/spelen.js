// Spelen som sidan följer. Ett nytt spel: lägg till en post här med adress, tema och en funktion som räknar ihop siffrorna.
// Reglerna hämtas från spelens egna filer, så att de alltid stämmer med den publicerade versionen.
export const idagNr = (ms = Date.now()) => Date.parse(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm' }).format(new Date(ms)) + 'T00:00:00Z') / 864e5;
const poster = (v) => Object.entries(v && typeof v === 'object' ? v : {}), HEM = new URL('../../', import.meta.url).href, D = 864e5;

export function besokare({ besok, dagar }, nu) { // samma räknare i alla spel: besok/<spelare> och dagar/<dag>/<spelare>
  const b = poster(besok), idag = idagNr(nu), aktiva = (i) => Object.keys(dagar?.[idag - i] || {}), under = (n) => new Set(Array.from({ length: n }, (_, i) => aktiva(i)).flat()).size;
  return { har: b.length > 0, ids: b.map(([u]) => u), idag: under(1), vecka: under(7), nya: b.filter(([, q]) => q.forst > nu - 7 * D).length, app: b.filter(([, q]) => q.app).length, notis: b.filter(([, q]) => q.notis).length, perDag: Array.from({ length: 30 }, (_, i) => ({ d: idag - 29 + i, antal: aktiva(29 - i).length })) };
}
export const brev = (m) => poster(m).flatMap(([u, l]) => poster(l).map(([k, q]) => ({ ...q, id: `${u}/${k}` }))).filter((q) => q?.text && !String(q.namn || '').startsWith('§')).map((q) => ({ text: String(q.text).slice(0, 500), namn: String(q.namn || '').slice(0, 14), tid: +q.tid || 0, id: q.id }));
export const SPEL = [
  { id: 'hornsten', namn: 'Hörnsten', adress: HEM + 'hornsten/', text: 'Bygg hörn mot hörn', las: ['besok', 'meddelanden', 'rum'], accent: '#86b6ff', ljus: '#2a3b5c', mork: '#101216',
    farger: [[134, 182, 255], [243, 176, 74], [244, 124, 107], [63, 205, 178]], former: [[[0, 0], [1, 0], [1, 1], [1, 2]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]]], marke: [[[[0, 0], [0, 1], [0, 2]], 0, 0, 0], [[[0, 0], [0, 1], [0, 2]], 2, 0, 1], [[[0, 0]], 1, 1, 2]],
    async bygg(data, nu) {
      const [R, P] = await Promise.all([import(HEM + 'hornsten/js/regler.js'), import(HEM + 'hornsten/js/partier.js')]), v = besokare(data, nu), spelare = new Map(), alla = new Set(v.ids), online = new Set(), rader = [];
      for (const [kod, r] of poster(data.rum)) try {
        if (!r || P.arTest(r) || (!r.spel && !poster(r.spelare).length)) continue;
        const tid = r.senast || r.skapad || 0; for (const [u, ar] of poster(r.online)) if (ar === true) online.add(u);
        for (const [u, q] of poster(r.spelare)) { alla.add(u); if (q?.namn && tid >= (spelare.get(u)?.tid || 0)) spelare.set(u, { namn: String(q.namn).slice(0, 14), tid }); }
        const l = R.lasRum(r), namn = l ? l.deltagare.map((q) => String(q.namn) + (q.dator ? ' (dator)' : '')) : poster(r.spelare).map(([, q]) => String(q?.namn ?? '?')); if (!namn.length) continue;
        if (l?.spel.klar) { const s = R.resultat(l.spel).filter((q) => q.plats === 1).map((q) => l.deltagare[q.deltagare].namn); rader.push({ kod, namn, tid, del: 'slut', lage: s.length > 1 ? 'Delad seger' : `${s[0]} vann` }); } else rader.push({ kod, namn, tid, del: l ? 'pagar' : 'vantar', lage: l ? `${l.tur.namn} står på tur · ${l.nr} drag` : 'Väntar på start', nu: poster(r.online).some(([, q]) => q === true) });
      } catch { rader.push({ kod, namn: ['Rum ' + kod], tid: 0, del: 'vantar', lage: 'Går inte att läsa' }); }
      const antal = (d) => rader.filter((q) => q.del === d).length;
      return { total: alla.size, idag: v.idag, perDag: v.perDag, post: brev(data.meddelanden), rubrik: 'Partier', rader: rader.sort((a, b) => b.tid - a.tid), spelare: [...spelare.values()].sort((a, b) => b.tid - a.tid),
        siffror: [['Spelar just nu', online.size, 1], ['Idag', v.idag], ['Senaste 7 dagarna', v.vecka], ['Nya på 7 dagar', v.nya], ['Pågående partier', antal('pagar')], ['Väntar på start', antal('vantar')], ['På hemskärmen', v.app], ['Har notiser på', v.notis]] };
    } },
  { id: 'passbit', namn: 'Passbit', adress: HEM + 'passbit/', text: 'Alla bitar har en plats', las: ['besok', 'meddelanden', 'matcher', 'topplista'], accent: '#bad65c', ljus: '#27503f', mork: '#0e1614',
    farger: [[186, 214, 92], [244, 146, 176], [104, 198, 236], [240, 206, 142], [178, 160, 244]], former: [[[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [1, 1], [0, 1], [0, 2]]], marke: [[[[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], 0, 0, 0], [[[0, 0], [1, 0], [0, 1], [1, 1]], 1.25, -0.25, 1]],
    async bygg(data, nu) {
      const [A, R] = await Promise.all([import(HEM + 'passbit/js/adminlogik.js'), import(HEM + 'passbit/js/resa.js')]), b = A.bygg(data, nu), s = Object.fromEntries(b.siffror), v = besokare(data, nu);
      return { total: s['Spelare totalt'], idag: s.Idag, perDag: b.perDag, post: brev(data.meddelanden), rubrik: 'Matcher', rader: b.matcher.map((m) => ({ ...m, tid: m.skapad })), spelare: b.spelare.map((p) => ({ namn: p.namn, tid: p.senast, under: p.niva ? `Resan nivå ${p.niva}` : '' })),
        siffror: [...b.siffror.filter(([t]) => t !== 'Spelare totalt'), ['Pågående matcher', b.matcher.filter((m) => m.del === 'pagar').length]], varldar: b.varldar.map((q, i) => ({ ...q, form: R.varldsform(q.nr ?? i), ljus: R.VARLDAR[(q.nr ?? i) % 10].ljus })), resanStartad: b.resanStartad };
    } },
];
export function sedan(ms, nu) { const m = Math.max(0, Math.round((nu - ms) / 6e4)); if (!ms) return ''; if (m < 1) return 'nyss'; if (m < 60) return `${m} min sedan`; const t = Math.round(m / 60); if (t < 24) return `${t} tim sedan`; const d = Math.round(t / 24); return d === 1 ? 'igår' : `${d} dagar sedan`; }
