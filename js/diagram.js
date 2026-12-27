// Stapeldiagram byggt av glasbitar som faller på plats. Varje bit är ett visst antal spelare.
import { duk, sprite } from './glas.js';
const stilla = matchMedia('(prefers-reduced-motion: reduce)').matches, steg = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
// dagar: [{ d, delar: [antal per spel] }], farger: en per spel. valj(dag) anropas när en dag pekas ut.
export function diagram(c, dagar, farger, valj) {
  const W = c.clientWidth, H = c.clientHeight, n = Math.min(dagar.length, W < 520 ? 14 : 30), visas = dagar.slice(-n), bredd = W / n, r = Math.min(bredd, 34), rader = Math.floor((H - 26) / r), summa = (p) => p.delar.reduce((a, b) => a + b, 0), max = Math.max(1, ...visas.map(summa)), per = steg.find((s) => max / s <= rader) || Math.ceil(max / rader), golv = H - 24, t0 = performance.now(); let vald = n - 1, ruta = 0;
  const kolumner = visas.map((p) => p.delar.flatMap((a, i) => Array(a ? Math.max(1, Math.round(a / per)) : 0).fill(farger[i])).slice(0, rader));
  function rita(nu) {
    const x = duk(c, W, H), t = stilla ? 1e6 : nu - t0; let ror = false;
    visas.forEach((p, i) => {
      const a = i * bredd + (bredd - r) / 2, ljus = i === vald; if (ljus) { const g = x.createLinearGradient(0, 0, 0, golv); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.11)'); x.fillStyle = g; x.beginPath(); x.roundRect(i * bredd + 1, 0, bredd - 2, golv, 10); x.fill(); }
      if (!kolumner[i].length) { x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.arc(i * bredd + bredd / 2, golv - r * 0.3, 2, 0, 7); x.fill(); }
      kolumner[i].forEach((f, j) => { const k = Math.min(1, Math.max(0, (t - i * 26 - j * 70) / 420)); if (k < 1) ror = true; if (!k) return; const s = sprite([[0, 0]], r, f, ljus ? 1 : 0.35); x.globalAlpha = Math.min(1, k * 3) * (ljus ? 1 : 0.8); x.drawImage(s.bild, a - r, golv - (j + 1) * r - r - (1 - k * k) * 120, s.b, s.h); x.globalAlpha = 1; });
      if (ljus || i === 0 || i === n - 1 || (n - 1 - i) % 7 === 0) { x.font = `${ljus ? 650 : 450} 11.5px system-ui, -apple-system, sans-serif`; x.textAlign = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center'; x.fillStyle = ljus ? '#fff' : 'rgba(255,255,255,.45)'; if (ljus || Math.abs(i - vald) > (W < 520 ? 1 : 2)) x.fillText(i === n - 1 ? 'Idag' : new Date(p.d * 864e5).getUTCDate() + '/' + (new Date(p.d * 864e5).getUTCMonth() + 1), i === 0 ? 2 : i === n - 1 ? W - 2 : i * bredd + bredd / 2, H - 6); }
    });
    ruta = ror ? requestAnimationFrame(rita) : 0;
  }
  const peka = (e) => { const i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - c.getBoundingClientRect().left) / bredd))); if (i !== vald) { vald = i; valj(visas[i]); if (!ruta) ruta = requestAnimationFrame(rita); } };
  c.onpointermove = c.onpointerdown = peka; valj(visas[vald]); rita(t0); return per;
}
