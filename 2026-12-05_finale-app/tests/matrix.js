// Prüft alle Ansichten auf vielen Handygrößen: nichts ragt aus dem Bildschirm, kein Text abgeschnitten, keine Überlappung von Feldern.
const { chromium } = require('playwright');
const SIZES = { 'iPhone SE 1 (320x568)': [320, 568], 'Android klein (360x640)': [360, 640], 'Android (360x780)': [360, 780], 'iPhone SE/8 (375x667)': [375, 667],
  'iPhone mini (375x812)': [375, 812], 'iPhone 14/15 (390x844)': [390, 844], 'iPhone 16 (393x852)': [393, 852], 'Pixel (412x915)': [412, 915],
  'iPhone Max (430x932)': [430, 932], 'iPad (768x1024)': [768, 1024], 'Querformat (844x390)': [844, 390], 'Mini-Fenster (280x653)': [280, 653] };
const AUDIT = () => {
  document.querySelectorAll('.ripple, .confetti, .pearlburst').forEach(x => x.remove());
  const vw = window.innerWidth, out = new Set();
  const desc = el => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' "' + (el.textContent || '').trim().slice(0, 24) + '"');
  const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]') && (!el.checkVisibility || el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })) && !el.closest('details:not([open]) > :not(summary)'); };
  if (document.documentElement.scrollWidth > vw + 1) out.add('SEITE zu breit: ' + document.documentElement.scrollWidth + ' > ' + vw);
  const roots = [...document.querySelectorAll('#app, .sheet, #obPanel, .tabbar, #buddy, .unlock, .toast')].filter(vis);
  for (const root of roots) for (const el of root.querySelectorAll('*')) {
    if (!(el instanceof HTMLElement) || !vis(el)) continue;
    const r = el.getBoundingClientRect(), scroller = el.closest('.stagechips, .hsrow, .chartbox');
    if (!scroller && (r.right > vw + 1.5 || r.left < -1.5)) out.add('RAGT RAUS: ' + desc(el) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
    const cs = getComputedStyle(el);
    if (!scroller && el.scrollWidth > el.clientWidth + 2 && ['hidden', 'clip'].includes(cs.overflowX) && cs.textOverflow !== 'ellipsis' && !el.matches('.tf, .track, .waves .clip, .hsw, .xpbar, .bar, .balbar, .hsbar, button, .unlockcard, .sheetwrap')) out.add('ABGESCHNITTEN: ' + desc(el));
    if (el.matches('button:not(.otterbtn), a.btn, .tabbar a') && (el.scrollWidth > el.clientWidth + 2)) out.add('KNOPFTEXT zu lang: ' + desc(el));
    if (el.matches('button:not(.link):not(.mini):not(.otterbtn), .tabbar a, .tf, input[type=number], input[type=text]') && r.height < 34) out.add('ZU KLEIN zum Tippen (' + Math.round(r.height) + 'px): ' + desc(el));
  }
  // Felder dürfen sich nicht überlappen und müssen in ihrer Karte bleiben
  const fields = [...document.querySelectorAll('.tf, input[type=number], input[type=text], .switch')].filter(vis);
  for (let i = 0; i < fields.length; i++) {
    const a = fields[i].getBoundingClientRect();
    const card = fields[i].closest('.card, .day, .sheet, .obtime, #obPanel');
    if (card) { const c = card.getBoundingClientRect(); if (a.right > c.right + 1 || a.left < c.left - 1) out.add('FELD ragt aus Karte: ' + desc(fields[i])); }
    for (let j = i + 1; j < fields.length; j++) { if (fields[i].closest('.sheet') !== fields[j].closest('.sheet')) continue; const b = fields[j].getBoundingClientRect(); if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.add('ÜBERLAPPUNG: ' + desc(fields[i]) + ' / ' + desc(fields[j])); }
  }
  for (const inp of document.querySelectorAll('.tf input')) { if (!vis(inp)) continue; const a = inp.getBoundingClientRect(), w = inp.parentElement.getBoundingClientRect(); if (Math.abs(a.width - w.width) > 3) out.add('ZEITFELD füllt Rahmen nicht: ' + Math.round(a.width) + ' vs ' + Math.round(w.width)); }
  const rt = document.getElementById('ringTime'); if (rt && vis(rt)) { const ring = document.getElementById('ringCard').getBoundingClientRect(); if (rt.getBoundingClientRect().width > ring.width * 0.92) out.add('COUNTDOWN zu breit'); }
  return [...out];
};
(async () => {
  const only = process.argv[3] ? process.argv[3].split(',') : null, hostile = process.argv[4] === 'hostile';
  const b = await chromium.launch(); let total = 0;
  for (const [name, [w, h]] of Object.entries(SIZES)) {
    if (only && !only.some(o => name.includes(o))) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
    const p = await ctx.newPage(); p.setDefaultTimeout(7000);
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    const issues = {};
    const check = async label => { const r = await p.evaluate(AUDIT); if (r.length) issues[label] = r; };
    const dismiss = async () => { for (let i = 0; i < 5; i++) { const u = await p.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(350); } };
    try {
      await p.goto('file://' + process.argv[2]); await p.waitForTimeout(700);
      // iOS-ähnlich: Zeitfelder mit großer Eigenbreite simulieren
      if (hostile) await p.addStyleTag({ content: 'input[type=time],input[type=date],input[type=datetime-local]{min-width:230px !important}' });
      await check('Einrichtung 1'); await p.click('#obNext'); await p.waitForTimeout(300);
      await p.fill('#obName', 'Maximilian-Alexander'); await check('Einrichtung 2 (Name)'); await p.click('#obNext'); await p.waitForTimeout(300);
      await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await check('Einrichtung 3 (18+)'); await p.click('#obNext'); await p.waitForTimeout(300);
      await check('Einrichtung 4 (Rhythmus)'); if (name.includes('320') || name.includes('430')) await p.screenshot({ path: `m_${w}_ob4.png`, fullPage: false });
      await p.click('#obNext'); await p.waitForTimeout(300); await check('Einrichtung 5'); await p.click('#obFinish'); await p.waitForTimeout(1600);
      await check('Heute'); if ([320, 430, 844, 768, 280].includes(w)) await p.screenshot({ path: `m_${w}_heute.png`, fullPage: true });
      await p.click('#dayAdjust'); await p.waitForTimeout(450); await check('Sheet Heute anpassen'); if (w === 320) await p.screenshot({ path: `m_${w}_daysheet.png` });
      await p.click('.sheet [data-close]'); await p.waitForTimeout(400);
      await p.click('#widgetsEdit'); await p.waitForTimeout(450);
      for (const wd of ['rank', 'badge', 'moon', 'weight', 'records', 'tip', 'reminders']) { await p.click(`[data-op="add"][data-w="${wd}"]`); }
      await check('Sheet Widgets'); await p.click('.sheet > [data-close]'); await p.waitForTimeout(450);
      await p.click('[data-water="1"]'); await p.waitForTimeout(200); await check('Heute mit allen Widgets');
      await p.click('.view-host:not([hidden]) .headflo'); await p.waitForTimeout(1800); await check('Flo spricht'); if ([320, 390].includes(w)) await p.screenshot({ path: `m_${w}_flo.png` });
      await p.click('#bubble'); await p.waitForTimeout(450);
      await p.click('a[data-tab="plan"]'); await p.waitForTimeout(800); await check('Plan'); if ([320, 390, 430].includes(w)) await p.screenshot({ path: `m_${w}_plan.png`, fullPage: false });
      await p.click('[data-preset="p16"]'); await p.waitForTimeout(450); await check('Sheet Vorlage'); await p.click('.sheet [data-close]'); await p.waitForTimeout(400);
      await p.click('[data-preset="pweek"]'); await p.waitForTimeout(350); await p.click('#psFixed'); await p.waitForTimeout(900); await check('Plan Woche & Wochenende');
      await p.click('a[data-tab="analyse"]'); await p.waitForTimeout(700); await check('Analyse leer');
      // Testdaten direkt einfügen (die App selbst hat keine Beispieldaten-Funktion mehr)
      await p.evaluate(async () => { const real = new Date(); let n = 0; for (const q of fastPairs(addDays(real, -14), real, state.plan)) { n++; await store.putSession({ id: 's_' + dayKey(new Date(q.day)), v: 2, start: q.start, actualEnd: n % 5 === 0 ? q.end - 3 * 3600000 : q.end, plannedStart: q.plannedStart, plannedEnd: q.plannedEnd, target: q.target, manual: true }); }
        for (let k = 14; k >= 0; k--) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).getTime(), kg: Math.round((84 - (14 - k) * 0.15 + Math.sin(k * 1.7) * 0.6) * 10) / 10 }); } renderView(false); });
      await p.waitForTimeout(1500); await dismiss(); await p.waitForTimeout(600);
      await check('Analyse mit Daten'); await p.evaluate(() => document.querySelectorAll('.sess details').forEach(d => d.open = true)); await check('Analyse Zeiten korrigieren');
      if ([320, 430].includes(w)) await p.screenshot({ path: `m_${w}_analyse.png`, fullPage: true });
      await p.click('[data-period="year"]'); await p.waitForTimeout(500); await check('Analyse Jahr');
      await p.click('a[data-tab="gewicht"]'); await p.waitForTimeout(700); await check('Gewicht'); if (w === 320) await p.screenshot({ path: `m_${w}_gewicht.png`, fullPage: true });
      await p.click('a[data-tab="profil"]'); await p.waitForTimeout(700); await check('Profil'); if ([320].includes(w)) await p.screenshot({ path: `m_${w}_profil.png`, fullPage: true });
      await p.click('a[data-tab="heute"]'); await p.waitForTimeout(900); await dismiss(); await check('Heute mit Daten');
    } catch (e) { issues['ABBRUCH'] = [String(e.message).split('\n')[0]]; }
    const n = Object.values(issues).reduce((a, x) => a + x.length, 0) + errs.length; total += n;
    console.log((n ? '✗ ' : '✓ ') + name + (hostile ? ' [iOS-Simulation]' : '') + (n ? '' : ' – keine Auffälligkeiten'));
    for (const [k, v] of Object.entries(issues)) for (const x of v.slice(0, 6)) console.log('    ' + k + ': ' + x);
    for (const e of errs) console.log('    JS-FEHLER: ' + e);
    await ctx.close();
  }
  console.log('SUMME', total);
  await b.close();
})();
