// Prüft: Die App stellt keine Netzwerkanfragen und die eingebetteten Schriften werden geladen.
// Aufruf: node offlinetest.js <pfad zu ios/FastFlow/Web/webapp.html>
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const net = []; p.on('request', r => { if (!/^(file|data|blob|about):/.test(r.url())) net.push(r.url()); });
  await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => state.ready === true); await p.waitForTimeout(800);
  const f = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family.replace(/"/g, '') + ' ' + x.weight); });
  const ok = net.length === 0 && ['Sora', 'Nunito Sans', 'JetBrains Mono'].every(n => f.some(x => x.startsWith(n)));
  console.log((ok ? 'ok   ' : 'FAIL ') + 'Keine Netzwerkanfragen (' + net.length + '), Schriften geladen: ' + f.join(', ')); if (net.length) console.log(net.join('\n'));
  await b.close(); process.exit(ok ? 0 : 1); })();
