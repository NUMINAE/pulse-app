// Pulse prototype: what you change stays changed. Added spends, budgets, goals, switches and read alerts are kept on this device.
const STORE_KEY = 'pulse-state-v1';
const _orig = JSON.stringify({ tx: S.tx, budgets: S.budgets, goals: S.goals, subs: S.subs, set: S.set });
const _noStore = (() => { const q = new URLSearchParams(location.search); return q.has('frame') || q.has('still'); })();   // the case study and screenshots always start clean
let _saveT;
function saveState() {
  if (_noStore) return; clearTimeout(_saveT);
  _saveT = setTimeout(() => { try {
    const o = JSON.parse(_orig), base = Object.fromEntries(o.tx.map(t => [t.id, JSON.stringify(t)]));
    const data = { added: S.tx.filter(t => !base[t.id]), changed: S.tx.filter(t => base[t.id] && base[t.id] !== JSON.stringify(t)),
      budgets: S.budgets, goals: S.goals, subs: S.subs.map(s => s.remind), set: S.set, read: [...(S.read || [])], live: S.live || [] };
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch (_) {} }, 120);
}
function loadState() {
  if (_noStore) return false;
  try { const d = JSON.parse(localStorage.getItem(STORE_KEY)); if (!d) return false;
    (d.changed || []).forEach(c => { const i = S.tx.findIndex(t => t.id === c.id); if (i >= 0) S.tx[i] = c; });
    S.tx.unshift(...(d.added || [])); Object.assign(S.budgets, d.budgets || {});
    (d.goals || []).forEach((g, i) => S.goals[i] && Object.assign(S.goals[i], g));
    (d.subs || []).forEach((r, i) => S.subs[i] && (S.subs[i].remind = r)); Object.assign(S.set, d.set || {});
    S._read = d.read; S._live = d.live; return true;
  } catch (_) { return false; }
}
function resetState() { try { localStorage.removeItem(STORE_KEY); localStorage.removeItem('pulse-seen'); } catch (_) {} location.href = location.pathname; }
const hasChanges = () => { try { return !!localStorage.getItem(STORE_KEY); } catch (_) { return false; } };
loadState();
// anything tapped may have changed something: save shortly after every tap and every finished drag
addEventListener('click', saveState, true); addEventListener('pointerup', saveState, true);
