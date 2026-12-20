// Prüft: Am Seitenende liegt der letzte Inhalt vollständig über Flos Sprechblase (auch bei langen Texten), auf mehreren Handygrößen.
const { chromium } = require('playwright');
(async () => { try {
  const b = await chromium.launch(); let bad = 0;
  for (const [w, h] of (process.argv[3] ? JSON.parse(process.argv[3]) : [[320, 568], [375, 667]])) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(6000);
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + process.argv[2]); await p.waitForTimeout(600);
    await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1200);
    const line = [];
    for (const t of ['heute', 'plan', 'analyse', 'gewicht', 'profil']) {
      await p.click(`a[data-tab="${t}"]`); await p.waitForTimeout(600);
      for (const text of ['Kurz.', 'Das ist eine sehr lange Nachricht von Flo, damit die Sprechblase über viele Zeilen läuft und wir sehen, ob am Seitenende wirklich genug Platz bleibt, auch wenn Flo einmal richtig ausholt und noch einen Satz anhängt.']) {
        const r = await p.evaluate(async txt => {
          floSay(txt, { user: true }); await new Promise(r => setTimeout(r, 2600));
          window.scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 250));
          const host = document.querySelector('.view-host:not([hidden])'); let last = host; while (last.lastElementChild && !last.matches('.card, .day, button, .tiles')) last = last.lastElementChild;
          const lastBottom = host.getBoundingClientRect().bottom, bub = document.getElementById('bubble').getBoundingClientRect(), tab = document.getElementById('tabbar').getBoundingClientRect();
          const res = { gap: Math.round(bub.top - lastBottom), bubbleH: Math.round(bub.height), bubbleAboveTab: bub.bottom <= tab.top + 1, bubbleInView: bub.top >= 0 };
          floHide(); await new Promise(r => setTimeout(r, 500)); return res;
        }, text);
        if (r.gap < 6 || !r.bubbleAboveTab || !r.bubbleInView) { bad++; line.push(`✗ ${t}: Abstand ${r.gap}px, Blase ${r.bubbleH}px`); } else line.push(`${t} ${r.gap}px`);
      }
      // ohne Blase: letzter Inhalt frei über der Leiste
      const free = await p.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); const host = document.querySelector('.view-host:not([hidden])'); return Math.round(document.getElementById('tabbar').getBoundingClientRect().top - host.getBoundingClientRect().bottom); });
      if (free < 100) { bad++; line.push(`✗ ${t}: nur ${free}px frei`); }
    }
    console.log(`${w}x${h}: ` + line.join(' | ') + (errs.length ? ' JS-FEHLER ' + errs.join(';') : ''));
    await p.close();
  }
  console.log(bad ? 'FEHLER: ' + bad : 'ALLES FREI');
  await b.close();
} catch (e) { console.log('FAIL', String(e.message).split('\n').slice(0, 5).join('\n')); process.exit(1); } })();
