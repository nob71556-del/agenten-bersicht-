// Store-Bilder zur Story "Jeder Mensch ist einzigartig": 402x874 @3x = 1206x2622 (iPhone 6,3 Zoll), mit Beispieldaten.
// Aufruf: node storeshots3.js <webapp.html> <Ausgabeordner>
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[3];
  const b = await chromium.launch({ args: ['--lang=de-DE'], env: { ...process.env, LANGUAGE: 'de', LANG: 'de_DE.UTF-8', LC_ALL: 'de_DE.UTF-8' } });
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => console.log('JS-FEHLER', e.message));
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const u = await p.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(350); } };
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(800);
  await p.addStyleTag({ content: '.toast{display:none !important}' });
  await p.click('#obNext'); await p.waitForTimeout(300); await p.fill('#obName', 'Mia'); await p.click('#obNext'); await p.waitForTimeout(300);
  await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.waitForTimeout(300); await p.click('#obNext'); await p.waitForTimeout(300);
  await p.click('#obFinish'); await p.waitForTimeout(1600); await dismiss();
  await p.evaluate(async () => {
    const real = new Date();
    for (const q of fastPairs(addDays(real, -14), real, state.plan)) await store.putSession({ id: 's_' + dayKey(new Date(q.day)), v: 2, start: q.start, actualEnd: q.end, plannedStart: q.plannedStart, plannedEnd: q.plannedEnd, target: q.target, manual: true });
    for (let k = 14; k >= 0; k--) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).getTime(), kg: Math.round((84 - (14 - k) * 0.15 + Math.sin(k * 1.7) * 0.6) * 10) / 10 }); }
    renderView(false);
  });
  await p.waitForTimeout(1500); await dismiss();
  // Individueller Plan: jeder Tag andere Zeiten
  await p.click('a[data-tab="plan"]'); await p.waitForTimeout(800);
  const ti = p.locator('input[type=time]');
  const set = async (i, a, e) => { await ti.nth(2 * i).fill(a); await ti.nth(2 * i + 1).fill(e); await p.waitForTimeout(150); };
  await set(1, '11:00', '19:00'); await set(2, '13:00', '21:00'); await set(3, '11:00', '19:00'); await set(5, '10:00', '16:00'); await set(6, '13:00', '19:00');
  await p.waitForTimeout(500);
  const clean = async (y = 0, anchor = '', off = 70) => { await dismiss(); await p.evaluate(([y, anchor, off]) => { document.querySelectorAll('.ripple, .confetti, .pearlburst').forEach(x => x.remove()); const bu = document.getElementById('bubble'); if (bu) bu.style.display = 'none'; window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0) e.scrollTop = 0; });
    if (anchor) { const el = [...document.querySelectorAll('h2,h3')].find(h => h.textContent.includes(anchor)); if (el) { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -off); } } else if (y) window.scrollTo(0, y); }, [y, anchor, off]); await p.waitForTimeout(350); };
  const shot = async (name, y, anchor, off) => { await clean(y, anchor, off); await p.screenshot({ path: `${out}/${name}.png` }); console.log('ok', name); };
  await shot('1-plan', 0, 'Montag', 110);
  await clean(); await p.click('[data-preset="p16"]'); await p.waitForTimeout(1300); await p.screenshot({ path: `${out}/2-rhythmus.png` }); console.log('ok 2-rhythmus');
  await p.click('.sheet [data-close]'); await p.waitForTimeout(500);
  await p.click('a[data-tab="heute"]'); await p.waitForTimeout(900); await shot('3-heute');
  await p.click('#dayAdjust'); await p.waitForTimeout(1300); await p.screenshot({ path: `${out}/4-heute-anders.png` }); console.log('ok 4-heute-anders');
  await p.click('.sheet [data-close]'); await p.waitForTimeout(500);
  await shot('5-woche', 0, 'Gezeiten-Woche', 20);
  await p.click('a[data-tab="analyse"]'); await p.waitForTimeout(1200); await shot('6-analyse');
  await p.click('a[data-tab="gewicht"]'); await p.waitForTimeout(1000); await shot('7-gewicht');
  await b.close();
})();
