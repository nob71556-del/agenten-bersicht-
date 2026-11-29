
// ================= Sicherung & Abgleich (reine Funktionen, ohne Oberfläche) =================
// Ein „Snapshot“ ist der komplette App-Zustand als JSON. Er liegt (1) als Datei auf dem iPhone, die vom
// iCloud-Backup des iPhones mitgesichert wird, und (2) als Kopie in iCloud (Schlüssel-Wert-Speicher), die sich mit
// anderen Geräten derselben Apple-ID abgleicht. Beide Stände werden bei Bedarf zusammengeführt, nichts wird einfach überschrieben.
//
// Datenformat-Versionen (SNAP_V): 1/2 = alte Dateien ohne „meta“ (werden beim Laden übernommen), 3 = aktuell.
// Neuere Versionen dürfen zusätzliche Felder haben: Unbekanntes wird in „extra“ aufbewahrt und beim Speichern zurückgeschrieben.
const SNAP_V = 3;
const SNAP_PARTS = ['plan', 'profile', 'days', 'prefs'];
const SNAP_KNOWN = new Set(['v', 'meta', 'plan', 'planSaved', 'profile', 'days', 'prefs', 'sessions', 'weights', 'tomb', 'device', 'extra']);
const TOMB_KEEP_MS = 90 * 86400000;

const num = x => (Number.isFinite(+x) ? +x : 0);
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);

function cleanRules(p) {
  if (!Array.isArray(p) || p.length !== 7) return null;
  const out = p.map(r => isObj(r) ? { enabled: !!r.enabled, start: Math.min(1439, Math.max(0, Math.round(num(r.start)))), end: Math.min(1439, Math.max(0, Math.round(num(r.end)))) } : null);
  return out.every(Boolean) ? out : null;
}
function cleanSession(x) {
  if (!isObj(x) || typeof x.id !== 'string' || !Number.isFinite(+x.start) || !Number.isFinite(+x.plannedEnd)) return null;
  return { id: x.id, v: x.v === 2 ? 2 : 1, start: +x.start, plannedEnd: +x.plannedEnd, actualEnd: x.actualEnd == null ? null : num(x.actualEnd),
    plannedStart: x.plannedStart == null ? null : num(x.plannedStart), target: x.target == null ? null : num(x.target), manual: !!x.manual, u: num(x.u) };
}
function cleanWeight(x) {
  if (!isObj(x) || typeof x.id !== 'string' || !Number.isFinite(+x.date) || !(+x.kg > 0)) return null;
  return { id: x.id, date: +x.date, kg: +x.kg, u: num(x.u) };
}
function cleanPrefs(p) {
  const q = isObj(p) ? p : {};
  const seen = isObj(q.seen) && Array.isArray(q.seen.badges) ? { badges: q.seen.badges.filter(b => typeof b === 'string').slice(0, 100), rank: Math.max(0, Math.round(num(q.seen.rank))) } : null;
  return {
    floMode: ['quiet', 'chatty', 'off'].includes(q.floMode) ? q.floMode : (q.flo === false ? 'off' : 'quiet'),
    widgets: Array.isArray(q.widgets) ? q.widgets.filter(w => typeof w === 'string').slice(0, 40) : null,
    lead: q.lead == null ? null : Math.min(120, Math.max(5, Math.round(num(q.lead) || 30))),
    seen,
  };
}
function cleanDays(d) {
  const q = isObj(d) ? d : {}, ov = {}, water = {};
  if (isObj(q.ov)) for (const [k, v] of Object.entries(q.ov)) if (/^\d{4}-\d\d-\d\d$/.test(k) && isObj(v)) ov[k] = { start: Math.min(1439, Math.max(0, Math.round(num(v.start)))), end: Math.min(1439, Math.max(0, Math.round(num(v.end)))) };
  if (isObj(q.water)) for (const [k, v] of Object.entries(q.water)) if (/^\d{4}-\d\d-\d\d$/.test(k) && num(v) > 0) water[k] = Math.min(30, Math.round(num(v)));
  return { ov, water };
}
function cleanProfile(p) {
  return isObj(p) && p.onboarded ? { name: String(p.name || '').slice(0, 30), onboarded: true, since: num(p.since) } : null;
}

/** Macht aus beliebigem Text/Objekt einen sauberen Snapshot (oder null, wenn es keiner ist). */
function snapNormalize(raw) {
  let s = raw;
  if (typeof raw === 'string') { try { s = JSON.parse(raw); } catch (e) { return null; } }
  if (!isObj(s)) return null;
  const hasAny = Array.isArray(s.plan) || Array.isArray(s.sessions) || isObj(s.profile) || isObj(s.days);
  if (!hasAny) return null;
  const meta = isObj(s.meta) ? s.meta : {}, t = isObj(meta.t) ? meta.t : {};
  const tomb = {}; if (isObj(s.tomb)) for (const [k, v] of Object.entries(s.tomb)) if (num(v) > 0) tomb[k] = num(v);
  const extra = isObj(s.extra) ? { ...s.extra } : {};
  for (const [k, v] of Object.entries(s)) if (!SNAP_KNOWN.has(k)) extra[k] = v;
  const rules = cleanRules(s.plan);
  return {
    v: Math.max(SNAP_V, Math.round(num(s.v))),
    meta: { t: { plan: num(t.plan), profile: num(t.profile), days: num(t.days), prefs: num(t.prefs) }, resetAt: num(meta.resetAt), savedAt: num(meta.savedAt) },
    plan: rules, planSaved: !!s.planSaved && !!rules,
    profile: cleanProfile(s.profile), days: cleanDays(s.days), prefs: cleanPrefs(s.prefs),
    sessions: (Array.isArray(s.sessions) ? s.sessions : []).map(cleanSession).filter(Boolean),
    weights: (Array.isArray(s.weights) ? s.weights : []).map(cleanWeight).filter(Boolean),
    tomb, device: isObj(s.device) ? { notifyOn: !!s.device.notifyOn } : null, extra,
  };
}

/** Welche Seite hat bei diesem Teil das Sagen? Die mit dem neueren Zeitstempel. Bei Gleichstand entscheidet ein fester Vergleich der Inhalte,
 *  damit beide Geräte immer zum selben Ergebnis kommen (sonst würden sie sich endlos gegenseitig überschreiben). Ein gespeicherter Plan schlägt den Standardplan. */
function pickPart(a, b, part) {
  const ta = a.meta.t[part], tb = b.meta.t[part];
  if (tb !== ta) return tb > ta ? b : a;
  if (part === 'plan' && a.planSaved !== b.planSaved) return b.planSaved ? b : a;
  return canon(b[part]) > canon(a[part]) ? b : a;
}

/** Führt zwei Stände zusammen (a = dieses Gerät, hat bei Gleichstand Vorrang). Das Ergebnis enthält alles aus beiden Ständen, außer bewusst Gelöschtem. */
function snapMerge(a, b) {
  const eff = Math.max(a.meta.resetAt, b.meta.resetAt);
  const out = { v: Math.max(a.v, b.v), meta: { t: {}, resetAt: eff, savedAt: Math.max(a.meta.savedAt, b.meta.savedAt) }, extra: { ...b.extra, ...a.extra }, device: a.device || b.device };
  for (const p of SNAP_PARTS) out.meta.t[p] = Math.max(a.meta.t[p], b.meta.t[p]);
  const stale = p => eff > 0 && out.meta.t[p] <= eff; // seit dem letzten „Alles zurücksetzen“ nie wieder geändert
  // Plan
  const pp = pickPart(a, b, 'plan'), po = pp === a ? b : a;
  out.plan = stale('plan') ? null : (pp.plan || po.plan); out.planSaved = stale('plan') ? false : (pp.plan ? pp.planSaved : po.planSaved);
  // Profil
  const pf = pickPart(a, b, 'profile'), pfo = pf === a ? b : a;
  out.profile = stale('profile') ? null : (pf.profile || pfo.profile);
  // Tage (Anpassungen und Wasser): je Tag der neuere Stand, sonst Vereinigung
  const dn = pickPart(a, b, 'days'), dold = dn === a ? b : a;
  out.days = stale('days') ? { ov: {}, water: {} } : { ov: { ...dold.days.ov, ...dn.days.ov }, water: { ...dold.days.water, ...dn.days.water } };
  // Einstellungen: neuere Seite, die „gesehenen Belohnungen“ werden vereint (damit nichts erneut gefeiert wird)
  const pr = pickPart(a, b, 'prefs'), pro = pr === a ? b : a;
  const seenB = new Set([...(a.prefs.seen?.badges || []), ...(b.prefs.seen?.badges || [])]);
  const seen = (a.prefs.seen || b.prefs.seen) ? { badges: [...seenB], rank: Math.max(a.prefs.seen?.rank || 0, b.prefs.seen?.rank || 0) } : null;
  out.prefs = stale('prefs') ? { ...cleanPrefs({}), seen } : { floMode: pr.prefs.floMode, widgets: pr.prefs.widgets || pro.prefs.widgets, lead: pr.prefs.lead ?? pro.prefs.lead, seen };
  // Gelöschtes
  const tomb = { ...b.tomb }; for (const [k, v] of Object.entries(a.tomb)) tomb[k] = Math.max(tomb[k] || 0, v);
  const cutoff = Date.now() - TOMB_KEEP_MS; for (const k of Object.keys(tomb)) if (tomb[k] < cutoff) delete tomb[k];
  out.tomb = tomb;
  const keep = x => !(eff > 0 && x.u <= eff) && !(tomb[x.id] && tomb[x.id] >= x.u);
  const mergeList = (la, lb, better) => {
    const m = new Map();
    for (const x of [...lb, ...la]) { const y = m.get(x.id); if (!y || better(x, y)) m.set(x.id, x); }
    return [...m.values()].filter(keep);
  };
  out.sessions = mergeList(a.sessions, b.sessions, (x, y) => x.u > y.u || (x.u === y.u && x.manual && !y.manual)).sort((p, q) => p.plannedEnd - q.plannedEnd);
  out.weights = mergeList(a.weights, b.weights, (x, y) => x.u > y.u).sort((p, q) => p.date - q.date);
  return out;
}

/** JSON mit festgelegter Schlüssel-Reihenfolge, damit gleiche Daten immer gleich aussehen. */
function canon(x) {
  if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  return JSON.stringify(x === undefined ? null : x);
}
/** Vergleichswert: gleich, wenn beide Stände dieselben Daten enthalten (Zeitpunkt des Speicherns und Gerätedaten zählen nicht). */
function snapSig(s) {
  const sorted = l => [...l].sort((x, y) => (x.id < y.id ? -1 : 1));
  return canon({ p: s.plan, ps: s.planSaved, pf: s.profile, d: s.days, pr: s.prefs, s: sorted(s.sessions), w: sorted(s.weights), r: s.meta.resetAt, t: s.tomb, mt: s.meta.t });
}
const snapIsEmpty = s => !s || (!s.profile && !s.sessions.length && !s.weights.length);
const snapSummary = s => ({ name: s?.profile?.name || '', sessions: s?.sessions.length || 0, weights: s?.weights.length || 0 });
