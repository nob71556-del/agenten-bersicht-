const fs = require('fs');
eval(fs.readFileSync(process.argv[2], 'utf8').replace(/\bconst\b/g, 'var').replace(/\blet\b/g, 'var').replace(/^function /gm, 'var __f=0;function '));
let fails = 0; const T = (name, cond, extra = '') => { if (!cond) fails++; console.log((cond ? 'ok   ' : 'FAIL ') + name + (cond ? '' : '  ' + extra)); };
const rules = (st = 720, en = 1200) => Array.from({ length: 7 }, () => ({ enabled: true, start: st, end: en }));
const S = (o = {}) => snapNormalize({ v: 3, plan: rules(), planSaved: false, days: {}, prefs: {}, sessions: [], weights: [], ...o });
const sess = (id, u, extra = {}) => ({ id, v: 2, start: 1000, plannedEnd: 5000 + u, actualEnd: 5000, plannedStart: 1000, target: 100, manual: false, u, ...extra });
const wgt = (id, u, kg = 80) => ({ id, date: 1e12 + u, kg, u });
// 1 Normalisieren
T('ungültiger Text -> null', snapNormalize('kaputt{') === null);
T('leeres Objekt -> null', snapNormalize({}) === null);
const old = snapNormalize({ plan: rules(), planSaved: true, profile: { name: 'Noel', onboarded: true, since: 5 }, sessions: [{ id: 's1', start: 1, plannedEnd: 2 }], weights: [{ id: 'w1', date: 3, kg: 70 }], days: { ov: {}, water: {} }, prefs: { flo: false } });
T('altes Format wird gelesen', old && old.profile.name === 'Noel' && old.sessions.length === 1 && old.prefs.floMode === 'off' && old.meta.t.plan === 0);
T('unbekannte Felder bleiben erhalten', snapNormalize({ plan: rules(), zukunft: { a: 1 } }).extra.zukunft.a === 1);
T('Müll in Listen wird entfernt', S({ sessions: [sess('a', 1), { id: 3 }, null], weights: [wgt('w', 1), { id: 'x', kg: -1, date: 1 }] }).sessions.length === 1);
// 2 Neues Handy: lokal leer, Cloud voll
const cloud = S({ profile: { name: 'Noel', onboarded: true, since: 1 }, planSaved: true, plan: rules(540, 1260), sessions: [sess('s1', 10), sess('s2', 20)], weights: [wgt('w1', 5)], meta: { t: { plan: 50, profile: 50 }, savedAt: 60 } });
const fresh = S();
let m = snapMerge(fresh, cloud);
T('Neues Handy: Profil kommt zurück', m.profile && m.profile.name === 'Noel');
T('Neues Handy: Plan kommt zurück', m.plan[0].start === 540 && m.planSaved);
T('Neues Handy: Verlauf kommt zurück', m.sessions.length === 2 && m.weights.length === 1);
T('Neues Handy: Standardplan ohne Zeitstempel verdrängt gespeicherten Plan nicht', snapMerge(S({ plan: rules(720, 1200), planSaved: false }), S({ plan: rules(540, 1260), planSaved: true })).plan[0].start === 540);
// 3 Zwei Geräte, getrennt benutzt
const A = S({ sessions: [sess('s1', 10), sess('a1', 30)], weights: [wgt('w1', 5)], meta: { t: { plan: 100 } }, plan: rules(600, 1000), planSaved: true, profile: { name: 'A', onboarded: true, since: 1 }, days: { water: { '2026-11-29': 3 } } });
const B = S({ sessions: [sess('s1', 10), sess('b1', 40)], weights: [wgt('w1', 5), wgt('w2', 6)], meta: { t: { plan: 90 } }, plan: rules(700, 1100), planSaved: true, profile: { name: 'B', onboarded: true, since: 1 }, days: { water: { '2026-11-28': 2 } } });
m = snapMerge(A, B);
T('Beide Geräte: alle Phasen vereint', m.sessions.map(x => x.id).sort().join() === 'a1,b1,s1');
T('Beide Geräte: Gewichte vereint', m.weights.length === 2);
T('Beide Geräte: neuerer Plan gewinnt', m.plan[0].start === 600);
T('Beide Geräte: Wasser beider Tage bleibt', m.days.water['2026-11-29'] === 3 && m.days.water['2026-11-28'] === 2);
T('Reihenfolge egal (gleiche Daten)', snapSig(snapMerge(A, B)) === snapSig(snapMerge(B, A)), snapSig(snapMerge(A, B)).slice(0, 80));
T('Zweimal zusammenführen ändert nichts', snapSig(snapMerge(m, B)) === snapSig(m) && snapSig(snapMerge(m, A)) === snapSig(m));
// 4 Gleiche Phase, zwei Stände
const x1 = sess('s9', 10, { actualEnd: 1111 }), x2 = sess('s9', 50, { actualEnd: 2222, manual: true });
T('Neuere Korrektur gewinnt', snapMerge(S({ sessions: [x1] }), S({ sessions: [x2] })).sessions[0].actualEnd === 2222);
T('Neuere Korrektur gewinnt (andere Seite)', snapMerge(S({ sessions: [x2] }), S({ sessions: [x1] })).sessions[0].actualEnd === 2222);
// 5 Löschen
const withW = S({ weights: [wgt('w1', 5), wgt('w2', 6)] });
const deleted = S({ weights: [wgt('w2', 6)], tomb: { w1: Date.now() } });
m = snapMerge(deleted, withW);
T('Gelöschtes Gewicht kommt nicht zurück', m.weights.length === 1 && m.weights[0].id === 'w2');
const rewritten = S({ weights: [wgt('w1', Date.now() + 5000, 99)], tomb: { w1: Date.now() } });
T('Danach neu eingetragen: bleibt', snapMerge(rewritten, deleted).weights.some(w => w.id === 'w1' && w.kg === 99));
// 6 Alles zurücksetzen
const reset = S({ meta: { resetAt: Date.now(), t: {} }, planSaved: false });
m = snapMerge(reset, cloud);
T('Zurücksetzen: Profil weg', m.profile === null && !m.planSaved);
T('Zurücksetzen: Verlauf weg', m.sessions.length === 0 && m.weights.length === 0);
const after = S({ meta: { resetAt: reset.meta.resetAt, t: { profile: Date.now() + 10, plan: Date.now() + 10 } }, profile: { name: 'Neu', onboarded: true, since: 9 }, planSaved: true, plan: rules(1, 2), sessions: [sess('n1', Date.now() + 20)] });
m = snapMerge(after, cloud);
T('Nach Zurücksetzen neu eingerichtet: nur Neues', m.profile.name === 'Neu' && m.sessions.length === 1 && m.sessions[0].id === 'n1');
// 7 Belohnungen
const sa = S({ prefs: { seen: { badges: ['first'], rank: 1 } } }), sb = S({ prefs: { seen: { badges: ['s3'], rank: 2 } } });
m = snapMerge(sa, sb); T('Gesehene Abzeichen vereint', m.prefs.seen.badges.sort().join() === 'first,s3' && m.prefs.seen.rank === 2);
// 8 Zukunftsfähig
const fut = snapNormalize({ v: 9, plan: rules(), neu: { x: 1 }, sessions: [] });
T('Neuere Version: Zusatzfelder bleiben beim Zusammenführen', snapMerge(S(), fut).extra.neu.x === 1 && snapMerge(S(), fut).v === 9);
// 9 Gerätedaten
T('Gerätedaten bleiben lokal', snapMerge(S({ device: { notifyOn: true } }), S()).device.notifyOn === true);
T('Leer-Prüfung', snapIsEmpty(S()) && !snapIsEmpty(cloud));
console.log(fails ? 'FEHLER: ' + fails : 'ALLE BESTANDEN');
process.exit(fails ? 1 : 0);
