// Ritar ikonen: ett förstoringsglas över ett stigande diagram. Kör: node test/ikon.cjs
const { chromium } = require(require('os').homedir() + '/.local/lib/pw/node_modules/playwright-core');
function rita(storlek) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = storlek; x.scale(storlek / 512, storlek / 512);
  const T = Math.PI * 2, bg = (x, a, b, c) => { const g = x.createRadialGradient(256, 170, 10, 256, 256, 400); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, 512, 512); };
  bg(x, '#a58bff', '#5b3fd6', '#221052'); x.strokeStyle = '#ffd36e'; x.lineCap = 'round'; x.lineWidth = 58; x.save(); x.shadowColor = 'rgba(10,2,40,.6)'; x.shadowBlur = 30; x.shadowOffsetY = 14; x.beginPath(); x.moveTo(338, 338); x.lineTo(424, 424); x.stroke(); x.restore();
  const g = x.createLinearGradient(80, 80, 370, 370); g.addColorStop(0, '#efeaff'); g.addColorStop(1, '#b9a6ff'); x.fillStyle = g; x.beginPath(); x.arc(222, 222, 156, 0, T); x.fill(); const l = x.createRadialGradient(190, 170, 10, 222, 222, 126); l.addColorStop(0, '#3a2394'); l.addColorStop(1, '#1b0d4a'); x.fillStyle = l; x.beginPath(); x.arc(222, 222, 122, 0, T); x.fill();
  [[148, 44], [198, 84], [248, 128]].forEach(([a, h], i) => { x.fillStyle = ['#ff8f7a', '#ffd36e', '#7df0c4'][i]; x.beginPath(); x.roundRect(a, 288 - h, 38, h, 12); x.fill(); }); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 13; x.beginPath(); x.arc(222, 222, 98, Math.PI * 1.08, Math.PI * 1.4); x.stroke();
  return c.toDataURL().split(',')[1];
}
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/chromium' }), s = await b.newPage();
  for (const n of [180, 192, 512]) require('fs').writeFileSync(`${__dirname}/../ikon-${n}.png`, Buffer.from(await s.evaluate(rita, n), 'base64'));
  await b.close();
})();
