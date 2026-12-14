// Nimmt eine App-Vorschau (886x1920) aus der Web-Oberfläche auf. Aufruf: node storevideo.js <webapp.html> <Ausgabeordner>
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const out = process.argv[3]; const fdir = out + '/frames'; fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir, { recursive: true });
  const b = await chromium.launch({ args: ['--lang=de-DE'], env: { ...process.env, LANGUAGE: 'de', LANG: 'de_DE.UTF-8', LC_ALL: 'de_DE.UTF-8' } });
  const ctx = await b.newContext({ viewport: { width: 443, height: 960 }, deviceScaleFactor: 2, hasTouch: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => console.log('JS-FEHLER', e.message));
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const u = await p.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(350); } };
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(800);
  await p.click('#obNext'); await p.waitForTimeout(300); await p.fill('#obName', 'Mia'); await p.click('#obNext'); await p.waitForTimeout(300);
  await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.waitForTimeout(300); await p.click('#obNext'); await p.waitForTimeout(300);
  await p.click('#obFinish'); await p.waitForTimeout(1600); await dismiss();
  await p.evaluate(async () => {
    const real = new Date();
    for (const q of fastPairs(addDays(real, -14), real, state.plan)) await store.putSession({ id: 's_' + dayKey(new Date(q.day)), v: 2, start: q.start, actualEnd: q.end, plannedStart: q.plannedStart, plannedEnd: q.plannedEnd, target: q.target, manual: true });
    for (let k = 14; k >= 0; k--) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).getTime(), kg: Math.round((84 - (14 - k) * 0.15 + Math.sin(k * 1.7) * 0.6) * 10) / 10 }); }
    renderView(false);
  });
  await p.waitForTimeout(1500); await dismiss(); await p.waitForTimeout(400);
  await p.click('a[data-tab="heute"]'); await p.waitForTimeout(600);
  await p.evaluate(() => { const bu = document.getElementById('bubble'); if (bu) bu.style.display = 'none'; window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0) e.scrollTop = 0; }); });
  await p.waitForTimeout(500);
  // Aufnahme starten (Screencast in voller Auflösung)
  const cdp = await ctx.newCDPSession(p); const frames = [];
  cdp.on('Page.screencastFrame', async f => { frames.push({ ts: f.metadata.timestamp, data: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 886, maxHeight: 1920, everyNthFrame: 1 });
  const w = ms => p.waitForTimeout(ms);
  const scroll = async (total, ms) => { const steps = Math.round(ms / 30), d = total / steps; for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, d); await w(30); } };
  const tab = async t => { await p.click(`a[data-tab="${t}"]`); };
  await p.mouse.move(220, 500);
  await w(1800);
  await p.click('[data-water="1"]').catch(() => {}); await w(450); await p.click('[data-water="1"]').catch(() => {}); await w(1000);
  await scroll(500, 2000); await w(500); await scroll(-500, 800); await w(200);
  await tab('plan'); await w(1200);
  await p.click('[data-preset="p16"]').catch(() => {}); await w(1500); await p.click('.sheet [data-close]').catch(() => {}); await w(400);
  await scroll(400, 1800); await w(300);
  await tab('analyse'); await w(1200); await scroll(500, 2000); await w(300);
  await tab('gewicht'); await w(1500);
  await tab('heute'); await w(1400);
  await p.evaluate(() => { const bu = document.getElementById('bubble'); if (bu) bu.style.display = ''; });
  await p.click('.view-host:not([hidden]) .headflo').catch(() => {}); await w(2800);
  await cdp.send('Page.stopScreencast'); await w(300);
  console.log('Frames', frames.length, 'Dauer', (frames[frames.length - 1].ts - frames[0].ts).toFixed(1), 's');
  let list = '';
  frames.forEach((f, i) => { fs.writeFileSync(`${fdir}/f${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')); const dur = i < frames.length - 1 ? Math.max(0.001, frames[i + 1].ts - f.ts) : 0.5; list += `file 'f${String(i).padStart(5, '0')}.jpg'\nduration ${dur.toFixed(4)}\n`; });
  list += `file 'f${String(frames.length - 1).padStart(5, '0')}.jpg'\n`; fs.writeFileSync(fdir + '/list.txt', list);
  execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${fdir}/list.txt -f lavfi -i anullsrc=r=44100:cl=stereo -vf "fps=30,scale=886:1920:flags=lanczos,format=yuv420p" -c:v libx264 -profile:v high -crf 17 -r 30 -c:a aac -b:a 128k -shortest -movflags +faststart ${out}/app-vorschau.mp4`);
  await b.close();
})();
