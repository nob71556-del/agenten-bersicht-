// Prüft Flos Sätze: nie negativ. Erzeugt Sätze in vielen Lagen und sucht verbotene Wörter, außerdem alle festen Texte im Quellcode.
const { chromium } = require('playwright'); const fs = require('fs');
const BAD = /leider|\bnur\b|verfehl|versag|schlecht|fehler|zu wenig|verpasst|achtung|falsch|problem|schwach|faul|schuld|niederlage|rückschlag|gescheitert|nicht geschafft|nicht eingehalten|abgebrochen|nicht erreicht|zu kurz|zu spät|aufgeben|keine chance|ungenügend|enttäusch|peinlich|schade/i;
(async () => { try {
  let bad = 0; const seen = new Set();
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.setDefaultTimeout(8000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-11-18T09:30:00Z') });
  await p.goto('file://' + process.argv[2]); await p.clock.runFor(700);
  await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.click('#obNext'); await p.click('#obNext'); await p.click('#obFinish'); await p.clock.runFor(1200);
  const collect = async label => {
    const lines = await p.evaluate(() => { const out = []; for (const v of ['heute', 'plan', 'analyse', 'gewicht', 'profil']) for (const per of ['week', 'month']) { analysePeriod = per; const { pri, pool } = floLines(v); out.push(...pri, ...pool); } return out; });
    for (const t of lines) { seen.add(t); if (BAD.test(t)) { bad++; console.log('✗ [' + label + '] ' + t); } }
  };
  const setNow = async iso => p.evaluate(iso => { now = new Date(iso); }, iso);
  const times = ['2026-11-18T03:00', '2026-11-18T07:30', '2026-11-18T11:00', '2026-11-18T12:30', '2026-11-18T14:00', '2026-11-18T19:40', '2026-11-18T22:30', '2026-11-21T10:00', '2026-11-22T21:00'];
  const states = {
    'frisch': () => {},
    'Beispieldaten': async () => { await p.evaluate(async () => { const real = new Date(); let n = 0; for (const q of fastPairs(addDays(real, -14), real, state.plan)) { n++; await store.putSession({ id: 's_' + dayKey(new Date(q.day)), v: 2, start: q.start, actualEnd: n % 2 ? q.end - 4 * 3600000 : q.end + 3600000, plannedStart: q.plannedStart, plannedEnd: q.plannedEnd, target: q.target, manual: true }); } for (let k = 6; k >= 0; k--) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: d.getTime(), kg: 80 + k * 0.4 }); } }); },
    'viele verfehlt': async () => { await p.evaluate(async () => { for (const s of [...state.sessions]) await store.putSession({ ...s, actualEnd: s.start + 3600000, manual: true }); }); },
    'Anpassung heute': async () => { await p.evaluate(async () => { state.days.ov[dayKey(new Date())] = { start: 600, end: 1000 }; state.days.water[dayKey(new Date())] = 8; }); },
    'Plan mit Hinweisen': async () => { await p.evaluate(() => { state.plan[1] = { enabled: true, start: 600, end: 600 }; state.plan[2] = { enabled: true, start: 360, end: 1260 }; state.plan[3] = { enabled: true, start: 1000, end: 1380 }; state.plan[4] = { enabled: false, start: 0, end: 0 }; }); },
  };
  for (const [name, fn] of Object.entries(states)) { await fn(); for (const t of times) { await setNow(t); await collect(name + ' ' + t); } }
  // feste Texte im Quellcode (alle Sätze in floSay-Aufrufen und Rückmeldungen)
  const src = ['partA.js', 'partB.js', 'partCD.js', 'partE.js', 'engine_part.js'].map(f => fs.readFileSync(f, 'utf8')).join('\n');
  const lits = []; for (const m of src.matchAll(/(?:floSay\(|text:|short:|tip:)\s*`([^`]*)`/g)) lits.push(m[1]);
  for (const m of src.matchAll(/floSay\(\s*'([^']*)'/g)) lits.push(m[1]);
  for (const t of lits) if (BAD.test(t)) { bad++; console.log('✗ [Quelltext] ' + t); }
  // Meldungen nach Aktionen
  console.log('Sätze geprüft:', seen.size, 'feste Texte:', lits.length, '| Verstöße:', bad, '| JS-Fehler:', errs.length ? errs : 'keine');
  await b.close(); process.exit(bad ? 1 : 0);
} catch (e) { console.log('FAIL', String(e.message).split('\n').slice(0, 6).join('\n')); process.exit(1); } })();
