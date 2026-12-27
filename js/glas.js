// Glasbitarna från spelen, som färdiga små bilder så att många kan ritas snabbt.
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, morkare = (c) => c.map((v) => Math.round(v * 0.42));
export function duk(c, b, h) { const s = Math.min(2.5, devicePixelRatio || 1); c.width = Math.round(b * s); c.height = Math.round(h * s); const x = c.getContext('2d'); x.setTransform(s, 0, 0, s, 0, 0); return x; }
function kant(celler, r, inn, rad) { // formens ytterkant med rundade hörn
  const har = new Set(celler.map(String)), fran = new Map(), k = (x, y, a, b) => fran.set(`${x},${y}`, [x + a, y + b]);
  for (const [x, y] of celler) { if (!har.has(`${x},${y - 1}`)) k(x, y, 1, 0); if (!har.has(`${x + 1},${y}`)) k(x + 1, y, 0, 1); if (!har.has(`${x},${y + 1}`)) k(x + 1, y + 1, -1, 0); if (!har.has(`${x - 1},${y}`)) k(x, y + 1, 0, -1); }
  const start = fran.keys().next().value, p = []; let n = start; do { p.push(n.split(',').map(Number)); n = String(fran.get(n)); } while (n !== start);
  const h = p.filter((b, i) => { const a = p.at(i - 1), c = p[(i + 1) % p.length]; return !((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1])); }), N = h.length;
  const q = h.map((b, i) => { const a = h[(i + N - 1) % N], c = h[(i + 1) % N], u = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], v = [Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])]; return [b[0] * r + (-u[1] - v[1]) * inn, b[1] * r + (u[0] + v[0]) * inn]; }), v = new Path2D();
  v.moveTo((q[0][0] + q[N - 1][0]) / 2, (q[0][1] + q[N - 1][1]) / 2); q.forEach((b, i) => { const c = q[(i + 1) % N]; v.arcTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2, rad); }); v.closePath(); return v;
}
export function ritaGlas(x, celler, r, f, glod = 1) {
  const m = morkare(f), ut = kant(celler, r, r * 0.045, r * 0.24), inn = kant(celler, r, r * 0.13, r * 0.17), b = Math.max(...celler.map((c) => c[0])) + 1, h = Math.max(...celler.map((c) => c[1])) + 1, q = x.getTransform().a;
  x.save(); if (glod) { x.shadowColor = rgba(f, 0.42 * glod); x.shadowBlur = r * 0.55 * q; } x.fillStyle = rgba(m, 1); x.fill(ut); x.restore();
  let g = x.createLinearGradient(0, 0, b * r, h * r); g.addColorStop(0, rgba(f, 0.98)); g.addColorStop(0.55, rgba(f, 0.74)); g.addColorStop(1, rgba(f, 0.92)); x.fillStyle = g; x.fill(ut);
  x.save(); x.clip(inn); for (const [i, j] of celler) { g = x.createLinearGradient(i * r, j * r, (i + 1) * r, (j + 1) * r); g.addColorStop(0, 'rgba(255,255,255,.32)'); g.addColorStop(0.48, 'rgba(255,255,255,.05)'); g.addColorStop(0.52, rgba(m, 0.12)); g.addColorStop(1, rgba(m, 0.4)); x.fillStyle = g; x.fillRect(i * r, j * r, r, r); } x.restore();
  g = x.createLinearGradient(0, 0, b * r * 0.3, h * r); g.addColorStop(0, 'rgba(255,255,255,.88)'); g.addColorStop(0.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, rgba(m, 0.75)); x.strokeStyle = g; x.lineWidth = Math.max(0.6, r * 0.055); x.stroke(inn);
}
const sparade = new Map();
export function sprite(celler, r, f, glod = 1) { // -> bild med luft runt om (r på varje sida) för skenet
  const k = [celler.join(' '), r.toFixed(1), f, glod].join('|'); if (sparade.has(k)) return sparade.get(k);
  const b = Math.max(...celler.map((c) => c[0])) + 3, h = Math.max(...celler.map((c) => c[1])) + 3, c = document.createElement('canvas'), x = duk(c, b * r, h * r); x.translate(r, r); ritaGlas(x, celler, r, f, glod);
  const ut = { bild: c, b: b * r, h: h * r }; if (sparade.size > 400) sparade.clear(); sparade.set(k, ut); return ut;
}
