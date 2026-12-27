// Stora glasbitar som svävar långsamt bakom sidan. De byter färg och form när man byter spel.
import { duk, sprite } from './glas.js';
const stilla = matchMedia('(prefers-reduced-motion: reduce)').matches, c = document.getElementById('bakgrund');
let bitar = [], x, W, H, forra = 0, ruta = 0, tema = null;
const slump = (a, b) => a + Math.random() * (b - a);
function ny(i, antal) { const djup = (i + 0.5) / antal; return { x: slump(0, 1), y: (i / antal + slump(0, 0.1)) % 1, djup, r: 15 + djup * 40, v: slump(0, 6.28), sn: slump(-0.09, 0.09), dx: slump(-0.004, 0.004), dy: -slump(0.004, 0.012) * (0.5 + djup), form: tema.former[i % tema.former.length], farg: tema.farger[i % tema.farger.length] }; }
export function satt(nytt) { const gamla = bitar.filter((b) => !b.bort).map((b) => ({ ...b, bort: b.bort ?? 0.0001 })); tema = nytt; bitar = [...gamla, ...Array.from({ length: innerWidth < 700 ? 11 : 18 }, (_, i, a) => ({ ...ny(i, innerWidth < 700 ? 11 : 18), in: 0 }))]; if (!ruta) starta(); }
function rita(dt) {
  x.clearRect(0, 0, W, H);
  bitar = bitar.filter((b) => !(b.bort > 1)).sort((a, b) => a.djup - b.djup);
  for (const b of bitar) {
    b.x += b.dx * dt; b.y += b.dy * dt; b.v += b.sn * dt; if (b.y < -0.2) b.y = 1.15; if (b.x < -0.2) b.x = 1.2; if (b.x > 1.2) b.x = -0.2;
    if (b.bort) b.bort += dt * 1.6; else b.in = Math.min(1, b.in + dt * 0.9);
    const syns = (b.bort ? 1 - b.bort : b.in) * (0.09 + b.djup * 0.2), s = sprite(b.form, b.r, b.farg, 0.6), skala = b.bort ? 1 + b.bort * 0.35 : 0.8 + 0.2 * b.in; if (syns <= 0) continue;
    x.save(); x.globalAlpha = syns; x.translate(b.x * W, b.y * H - scrollY * 0.12 * b.djup); x.rotate(b.v); x.scale(skala, skala); x.drawImage(s.bild, -s.b / 2, -s.h / 2, s.b, s.h); x.restore();
  }
}
function starta() {
  W = innerWidth; H = innerHeight; x = duk(c, W, H); cancelAnimationFrame(ruta); if (stilla) { bitar.forEach((b) => { b.in = 1; }); bitar = bitar.filter((b) => !b.bort); return rita(0); }
  forra = performance.now(); (function ett(nu) { ruta = requestAnimationFrame(ett); const dt = (nu - forra) / 1000; if (dt < 0.028 || document.hidden) return; forra = nu; rita(Math.min(0.1, dt)); })(forra);
}
addEventListener('resize', () => { if (tema) starta(); });
