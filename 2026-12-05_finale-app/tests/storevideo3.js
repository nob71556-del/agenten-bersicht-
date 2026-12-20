// App-Vorschau "Dein Plan, dein Rhythmus" (886x1920, ca. 29 s): echte App im Rahmen, mit animierten Überschriften.
// Aufruf: node storevideo2.js <webapp.html> <Ausgabeordner>
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const appPath = process.argv[2], out = process.argv[3];
const fonts = fs.readFileSync(appPath, 'utf8').split('\n').slice(5, 13).filter(l => l.startsWith('@font-face')).join('\n');
const page = `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box}html,body{margin:0;width:443px;height:960px;overflow:hidden;background:#06141F;font-family:"Bricolage Grotesque",sans-serif;color:#F4EEDC}
#bg{position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 0%,#12384A 0%,#0B2030 48%,#06141F 100%)}
.star{position:absolute;width:3px;height:3px;border-radius:50%;background:#bfeee8;opacity:.5;animation:tw 3s infinite alternate}
@keyframes tw{from{opacity:.15}to{opacity:.8}}
#intro{position:absolute;left:0;right:0;top:300px;text-align:center;padding:0 24px}
.big{font-weight:800;font-size:44px;line-height:1.12;letter-spacing:-.5px;position:absolute;left:24px;right:24px;opacity:0;transform:translateY(24px)}
.big.in{opacity:1;transform:none;transition:all .7s cubic-bezier(.2,.8,.2,1)} .big.out{opacity:0;transform:translateY(-24px);transition:all .5s}
.a{color:#5fe3d0}
#cap{position:absolute;left:18px;right:18px;top:24px;height:112px;text-align:center;opacity:0}
#cap.in{opacity:1;transition:opacity .35s} #cap.out{opacity:0;transition:opacity .25s}
#capMain{font-weight:800;font-size:25px;line-height:1.16;letter-spacing:-.3px;transform:translateY(14px);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
#cap.in #capMain{transform:none}
#capSub{margin-top:7px;font-family:"Bricolage Grotesque",sans-serif;font-size:15px;color:#9DB8BE;font-weight:600}
#phone{position:absolute;left:36px;top:146px;width:370px;height:796px;border-radius:40px;overflow:hidden;border:2px solid rgba(246,236,200,.38);box-shadow:0 0 50px rgba(95,227,208,.18),0 30px 60px rgba(0,0,0,.5);transform:translateY(900px);background:#06141F}
#phone.up{transform:none;transition:transform .9s cubic-bezier(.2,.85,.2,1)} #phone.away{transform:translateY(40px) scale(.94);opacity:0;transition:all .6s}
#app{width:430px;height:932px;border:0;transform:scale(.8605);transform-origin:0 0;transition:transform .9s cubic-bezier(.3,.7,.2,1)}
#tap{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid #5fe3d0;background:rgba(95,227,208,.28);opacity:0;pointer-events:none;z-index:9}
#tap.go{animation:tp .55s ease-out}
@keyframes tp{0%{opacity:.95;transform:scale(.4)}100%{opacity:0;transform:scale(1.5)}}
#end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;pointer-events:none}
#end.in{opacity:1;transition:opacity .7s}
.flo{width:150px;height:150px;margin-bottom:6px;position:relative;z-index:2}.flo>*,.flo span,.flo img{display:block;width:100%;height:100%;object-fit:contain}.flo img{animation:none !important;transform:none !important}
.moon{width:70px;height:70px;border-radius:50%;margin-top:-34px;background:radial-gradient(circle at 35% 35%,#fff7da,#f6ecc8 55%,#c9b97d);box-shadow:0 0 60px 14px rgba(246,236,200,.35);margin-bottom:34px}
#end h2{margin:0;font-weight:800;font-size:46px;letter-spacing:-.8px}
#end p{margin:14px 0 0;font-size:21px;font-weight:600;color:#bfe9e4;text-align:center;padding:0 30px;line-height:1.3}
.pill{margin-top:38px;padding:15px 30px;border-radius:30px;background:#5fe3d0;color:#052233;font-weight:800;font-size:19px}
.small{margin-top:18px;font-family:"Bricolage Grotesque",sans-serif;font-size:14px;color:#9DB8BE}
.wave{position:absolute;left:-10%;right:-10%;bottom:-30px;height:140px;opacity:.35}
</style><div id="bg"></div><div id="stars"></div>
<div id="intro"><div class="big" id="t1"></div><div class="big" id="t2"></div></div>
<div id="cap"><div id="capMain"></div><div id="capSub"></div></div>
<div id="phone"><iframe id="app" src="file://${appPath}"></iframe></div>
<div id="tap"></div>
<div id="end"><div class="flo" id="flo"></div><div class="moon"></div><h2>FastenWelle</h2><p>Dein Rhythmus.<br>Deine Regeln.</p><div class="pill">7 Tage gratis testen</div><div class="small">Fasten im Takt der Gezeiten</div></div>
<script>
for(let i=0;i<46;i++){const s=document.createElement('div');s.className='star';s.style.left=Math.random()*443+'px';s.style.top=Math.random()*960+'px';s.style.animationDelay=(-Math.random()*3)+'s';document.getElementById('stars').appendChild(s);}
const $=id=>document.getElementById(id);
function big(id,html){const e=$(id);e.innerHTML=html;e.className='big';void e.offsetWidth;e.className='big in';}
function bigOut(id){$(id).className='big out';}
function cap(main,sub){const c=$('cap');c.className='';$('capMain').innerHTML=main;$('capSub').innerHTML=sub||'';void c.offsetWidth;c.className='in';}
function capOut(){$('cap').className='out';}
function zoom(k,ox,oy){const K=.8605*k;$('app').style.transform='translate('+(185-ox*K)+'px,'+(398-oy*K)+'px) scale('+K+')';}
function zoomReset(){$('app').style.transform='scale(.8605)';}
function tap(x,y){const t=$('tap');t.style.left=x+'px';t.style.top=y+'px';t.className='';void t.offsetWidth;t.className='go';}
</script>`;
(async () => {
  const fdir = out + '/frames3'; fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir, { recursive: true });
  fs.writeFileSync(out + '/video3.html', page);
  const b = await chromium.launch({ args: ['--lang=de-DE', '--allow-file-access-from-files'], env: { ...process.env, LANGUAGE: 'de', LANG: 'de_DE.UTF-8', LC_ALL: 'de_DE.UTF-8' } });
  const ctx = await b.newContext({ viewport: { width: 443, height: 960 }, deviceScaleFactor: 2, hasTouch: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => console.log('JS-FEHLER', e.message));
  await p.goto('file://' + out + '/video3.html'); await p.waitForTimeout(1200);
  const fr = p.frames().find(f => f !== p.mainFrame());
  await p.evaluate(() => { $('phone').style.transition = 'none'; $('phone').className = 'up'; });
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const u = await fr.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(350); } };
  await fr.click('#obNext'); await p.waitForTimeout(300); await fr.fill('#obName', 'Mia'); await fr.click('#obNext'); await p.waitForTimeout(300);
  await fr.check('#obAdult'); await fr.check('#obHealth'); await fr.check('#obConsent'); await fr.click('#obNext'); await p.waitForTimeout(300); await fr.click('#obNext'); await p.waitForTimeout(300);
  await fr.click('#obFinish'); await p.waitForTimeout(1600); await dismiss();
  await fr.evaluate(async () => {
    const real = new Date();
    for (const q of fastPairs(addDays(real, -14), real, state.plan)) await store.putSession({ id: 's_' + dayKey(new Date(q.day)), v: 2, start: q.start, actualEnd: q.end, plannedStart: q.plannedStart, plannedEnd: q.plannedEnd, target: q.target, manual: true });
    for (let k = 14; k >= 0; k--) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).getTime(), kg: Math.round((84 - (14 - k) * 0.15 + Math.sin(k * 1.7) * 0.6) * 10) / 10 }); }
    renderView(false);
    const bu = document.getElementById('bubble'); if (bu) bu.style.display = 'none';
  });
  await p.waitForTimeout(1500); await dismiss();
  await fr.click('a[data-tab="plan"]'); await p.waitForTimeout(900);
  await fr.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0) e.scrollTop = 0; }); });
  await p.waitForTimeout(400);
  await p.evaluate(() => { $('phone').className = ''; void $('phone').offsetWidth; });

  await fr.addStyleTag({ content: '.toast{display:none !important}' });
  const flo = await fr.evaluate(() => { const e = document.querySelector('.headflo') || document.querySelector('[data-otter]'); return e ? e.innerHTML : ''; });
  await p.evaluate(h => { $('flo').innerHTML = h; }, flo);
  const cdp = await ctx.newCDPSession(p); const frames = [];
  cdp.on('Page.screencastFrame', async f => { frames.push({ ts: f.metadata.timestamp, data: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 886, maxHeight: 1920, everyNthFrame: 1 });
  const t0 = Date.now(); const until = ms => p.waitForTimeout(Math.max(0, t0 + ms - Date.now()));
  const ev = f => p.evaluate(f);
  const scroll = async (total, ms) => { await p.mouse.move(221, 520); const steps = Math.max(1, Math.round(ms / 30)), d = total / steps; for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, d); await p.waitForTimeout(30); } };
  const tapEl = async loc => { const bx = await loc.boundingBox(); if (bx) await p.evaluate(([x, y]) => tap(x, y), [bx.x + bx.width / 2, bx.y + bx.height / 2]); await p.waitForTimeout(260); };
  const click = async sel => { const l = fr.locator(sel).first(); await tapEl(l); await l.click(); };
  const fill = async (loc, v) => { await tapEl(loc); await loc.fill(v); };

  await until(150); await ev(() => big('t1', 'Jeder Mensch<br>ist <span class="a">einzigartig.</span>'));
  await until(1750); await ev(() => { bigOut('t1'); big('t2', 'Dein Fastenplan<br>darf es <span class="a">auch</span> sein.<div style="font-family:Bricolage Grotesque,sans-serif;font-weight:600;font-size:19px;color:#9DB8BE;margin-top:16px;letter-spacing:0">Ob Frühschicht, Homeoffice<br>oder Familienalltag.</div>'); });
  await until(3350); await ev(() => { bigOut('t2'); const ph = $('phone'); ph.style.transition = ''; void ph.offsetWidth; ph.className = 'up'; });
  await until(4300); await ev(() => cap('Starte mit einem <span class="a">festen Rhythmus</span>', '16:8, 14:10 oder 18:6 – mit deiner Uhrzeit'));
  await until(4900); await click('[data-preset="p16"]');
  await until(6600); await click('.sheet [data-apply="all"]');
  await until(7900); await ev(() => cap('…oder gib <span class="a">jedem Tag</span> eigene Zeiten', 'Schicht, Training, Familie – dein Plan passt sich an'));
  await until(8300); await scroll(380, 800);
  await until(9200); const ti = fr.locator('input[type=time]'); await until(9900);
  await fill(ti.nth(2), '10:00'); await fill(ti.nth(3), '18:00');
  await until(11000); await fill(ti.nth(4), '14:00'); await fill(ti.nth(5), '22:00');
  await until(12300); await fill(ti.nth(6), '09:00'); await fill(ti.nth(7), '17:00');
  await until(13500); await ev(() => zoomReset()); await until(13600); await ev(() => cap('Dein Alltag ändert sich?<br><span class="a">Dein Plan zieht mit.</span>', 'Jede Woche so individuell wie du'));
  await until(14000); await click('a[data-tab="heute"]');
  await until(14800); await scroll(1280, 1600);
  await until(17700); await scroll(-1280, 600);
  await until(18100); await ev(() => cap('Heute ist alles anders?<br><span class="a">Ändere nur diesen Tag.</span>', 'Dein Wochenplan bleibt unverändert'));
  await until(18700); await click('#dayAdjust');
  await until(20000); await fill(fr.locator('#ovStart'), '15:00'); await fill(fr.locator('#ovEnd'), '21:00');
  await until(21700); await click('#ovApply');
  await until(23000); await ev(() => cap('Und du siehst, <span class="a">wie es für dich läuft.</span>', 'Wochenbilanz ohne Druck'));
  await until(23400); await click('a[data-tab="analyse"]');
  await until(26000); await ev(() => { capOut(); $('phone').className = 'away'; });
  await until(26500); await ev(() => $('end').className = 'in');
  await until(29300);
  await cdp.send('Page.stopScreencast'); await p.waitForTimeout(300);
  console.log('Frames', frames.length, 'Dauer', (frames[frames.length - 1].ts - frames[0].ts).toFixed(1), 's');
  let list = '';
  frames.forEach((f, i) => { const n = `f${String(i).padStart(5, '0')}.jpg`; fs.writeFileSync(`${fdir}/${n}`, Buffer.from(f.data, 'base64')); const dur = i < frames.length - 1 ? Math.max(0.001, frames[i + 1].ts - f.ts) : 0.4; list += `file '${n}'\nduration ${dur.toFixed(4)}\n`; });
  list += `file 'f${String(frames.length - 1).padStart(5, '0')}.jpg'\n`; fs.writeFileSync(fdir + '/list.txt', list);
  execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${fdir}/list.txt -f lavfi -i anullsrc=r=44100:cl=stereo -vf "fps=30,scale=886:1920:flags=lanczos,format=yuv420p" -c:v libx264 -profile:v high -crf 17 -r 30 -c:a aac -b:a 128k -shortest -movflags +faststart ${out}/vorschau3.mp4`);
  await b.close();
})();
