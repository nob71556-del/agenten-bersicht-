// Setzt die Store-Bilder mit Überschrift auf einen Hintergrund (1290x2796). Aufruf: node compose.js <webapp.html> <Ordner mit den PNGs>
const { chromium } = require('playwright'); const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8'); const dir = process.argv[3];
const fonts = html.split('\n').slice(5, 13).filter(l => l.startsWith('@font-face')).join('\n');
const SHOTS = [['1-heute', 'Dein Fasten im Takt der Gezeiten'], ['2-plan', 'Dein Plan, für jeden Tag einzeln'], ['3-analyse', 'Deine Wochenbilanz auf einen Blick'], ['4-gewicht', 'Dein Gewichtstrend, sauber geglättet'], ['5-koerper', 'Sieh, was gerade im Körper passiert']];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1290, height: 2796 }, deviceScaleFactor: 1 });
  for (const [f, cap] of SHOTS) {
    const img = 'data:image/png;base64,' + fs.readFileSync(`${dir}/${f}.png`).toString('base64');
    await p.setContent(`<style>${fonts}
      html,body{margin:0;width:1290px;height:2796px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#14506a 0%,#0a2233 45%,#050d1a 100%);font-family:"Sora",sans-serif}
      h1{margin:0;padding:150px 90px 0;text-align:center;color:#eaf4f3;font-weight:800;font-size:112px;line-height:1.12;letter-spacing:-1px}
      .ph{position:absolute;left:125px;top:560px;width:1040px;border-radius:84px;overflow:hidden;box-shadow:0 0 0 6px rgba(143,220,214,.25),0 50px 120px rgba(0,0,0,.55)}
      .ph img{display:block;width:100%}</style><h1>${cap}</h1><div class="ph"><img src="${img}"></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `${dir}/mit-text-${f}.png` }); console.log('ok', f);
  }
  await b.close();
})();
