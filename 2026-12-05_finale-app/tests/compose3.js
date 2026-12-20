// Bilder mit Überschrift auf Hintergrund, 1206x2622. Aufruf: node compose3.js <webapp.html> <Ordner>
const { chromium } = require('playwright'); const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8'); const dir = process.argv[3];
const fonts = html.split('\n').slice(5, 13).filter(l => l.startsWith('@font-face')).join('\n');
const SHOTS = [['1-plan', 'Jeder Mensch ist einzigartig. <span class="a">Dein Plan auch.</span>'], ['2-rhythmus', 'Starte mit einem <span class="a">festen Rhythmus</span>'], ['3-heute', 'Ebbe und Flut <span class="a">im Blick</span>'],
  ['4-heute-anders', 'Heute ist alles anders? <span class="a">Ändere nur diesen Tag.</span>'], ['5-woche', 'Deine Woche, <span class="a">so individuell wie du</span>'], ['6-analyse', 'Deine Bilanz <span class="a">ohne Druck</span>'], ['7-gewicht', 'Dein Gewichtstrend, <span class="a">sauber geglättet</span>']];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1206, height: 2622 }, deviceScaleFactor: 1 });
  for (const [f, cap] of SHOTS) {
    const img = 'data:image/png;base64,' + fs.readFileSync(`${dir}/${f}.png`).toString('base64');
    await p.setContent(`<style>${fonts}
      html,body{margin:0;width:1206px;height:2622px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#12384A 0%,#0B2030 45%,#06141F 100%);font-family:"Bricolage Grotesque",sans-serif}
      h1{margin:0;padding:140px 80px 0;text-align:center;color:#F4EEDC;font-weight:800;font-size:100px;line-height:1.13;letter-spacing:-1px} .a{color:#5fe3d0}
      .ph{position:absolute;left:128px;top:540px;width:950px;border-radius:78px;overflow:hidden;box-shadow:0 0 0 6px rgba(246,236,200,.25),0 50px 120px rgba(0,0,0,.55)}
      .ph img{display:block;width:100%}</style><h1>${cap}</h1><div class="ph"><img src="${img}"></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `${dir}/mit-text-${f}.png` }); console.log('ok', f);
  }
  await b.close();
})();
