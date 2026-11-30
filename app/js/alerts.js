// Pulse prototype: the notification inbox and live alerts. Every note is worked out from the data; adding a spend can raise a new one.
S.read = new Set(S._read || []); S.live = S._live || [];
function notes() {
  const cats = catTotals(), total = spent(), out = [], today = S.tx.filter(t => t.d === TODAY), g = S.goals[0], s = S.subs[0], up = S.subs.find(x => x.note);
  const add = (id, kind, ic, c, title, text, when, group, to) => out.push({ id, kind, ic, c, title, text, when, group, to });
  S.live.forEach(n => out.push(n));
  if (S.set.over) cats.filter(c => c.value > c.budget && !S.live.some(n => n.kind === 'over' && n.c === c.key)).forEach(c => add('over-' + c.key, 'over', 'warn', c.key, `${c.name} is over budget`, `${money(c.value - c.budget)} past the ${money(c.budget, 0)} limit`, '18:05', 'Today', 'budgets'));
  if (S.set.daily) add('daily', 'daily', 'clock', 'home', `Today: ${money(sum(today.map(t => t.amt)))}`, `${today.length} spends, the biggest was ${today.slice().sort((a, b) => b.amt - a.amt)[0].name.toLowerCase()}`, '21:00', 'Today', 'transactions');
  add('recap', 'recap', 'pulse', 'food', `Your ${D.today.month} so far is ready`, `${money(total)} across ${S.tx.length} spends, in six cards`, '09:00', 'Today', 'recap');
  if (S.set.over) cats.filter(c => c.value <= c.budget && c.value / c.budget >= .8).forEach(c => add('near-' + c.key, 'near', 'target', c.key, `${c.name} is at ${Math.round(c.value / c.budget * 100)}%`, `${money(c.budget - c.value)} left until the end of the month`, 'Yesterday', 'Earlier', 'budgets'));
  if (S.set.bills) add('bill', 'bill', 'cal', 'out', `${s.name} bills in ${DIM - TODAY + s.day} days`, `${money(s.amt)} from Northwind •• 4417`, 'Sat', 'Earlier', 'subs');
  add('goal', 'goal', 'target', 'transport', `${g.name} passed ${Math.floor(g.saved / g.target * 20) * 5}%`, `${money(g.saved, 0)} of ${money(g.target, 0)} saved`, 'Mon', 'Earlier', 'goals');
  if (up && S.set.bills) add('rise', 'rise', 'up', 'home', `${up.name} costs more now`, up.note, '3 Nov', 'Earlier', 'subs');
  return out;
}
if (!S._read) ['goal', 'rise', 'bill'].forEach(id => S.read.add(id));
const unread = () => notes().filter(n => !S.read.has(n.id)).length;

SCREENS.notifs = {
  bar: false, aurora: 'insights',
  html() {
    const all = notes(), groups = ['Now', 'Today', 'Earlier'].map(g => [g, all.filter(n => n.group === g)]).filter(g => g[1].length); let d = 0;
    const row = n => `<button class="row glass tap rise note ${S.read.has(n.id) ? '' : 'new'}" style="--d:${++d};${cv(n.c)}" data-note="${n.id}"><span class="tile">${icon(n.ic)}</span><span class="rt"><b>${n.title}</b><small class="soft">${n.text}</small></span><span class="when soft">${n.when}</span></button>`;
    return `${navBar('Notifications', `<button class="round glass" data-readall aria-label="Mark all as read">${icon('check')}</button>`)}
    <div class="scroll hasnav">${all.length ? groups.map(([g, list]) => `<div class="sec rise" style="--d:${++d}"><h2>${g}</h2>${g === groups[0][0] && unread() ? `<span class="soft small">${unread()} new</span>` : ''}</div>${list.map(row).join('')}`).join('')
      : `<div class="empty rise"><span class="tile" style="--c:var(--c-home)">${icon('bell')}</span><b>Nothing new</b><p class="soft">Alerts you switch on in your profile show up here.</p></div>`}
      <button class="wide glass tap rise" style="--d:${++d};margin-top:22px" data-go="profile"><span class="tile" style="--c:var(--c-home)">${icon('bell')}</span><span class="rt"><b>Choose your alerts</b><small class="soft">Daily summary, bills and budgets</small></span>${icon('chev', 'soft')}</button></div>`;
  },
  mount(el) {
    el.addEventListener('click', e => {
      if (e.target.closest('[data-readall]')) { notes().forEach(n => S.read.add(n.id)); saveState(); refresh(el, true); toast('All caught up'); return; }
      const b = e.target.closest('[data-note]'); if (!b) return; const n = notes().find(x => x.id === b.dataset.note); if (!n) return;
      S.read.add(n.id); saveState(); b.classList.remove('new'); go(n.to);
    });
  },
};

/* ---------- live alert: a banner drops from the top, the way the phone would show it ---------- */
let bannerT;
function banner(n) {
  $('.banner', device)?.remove(); clearTimeout(bannerT);
  const b = document.createElement('button'); b.className = 'banner glass'; b.setAttribute('role', 'alert'); b.style.cssText = cv(n.c);
  b.innerHTML = `<span class="tile">${icon(n.ic)}</span><span class="rt"><b>${n.title}</b><small class="soft">${n.text}</small></span><span class="when soft">now</span>`;
  device.appendChild(b); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('show')));
  const hide = () => { b.classList.remove('show'); setTimeout(() => b.remove(), 500); };
  b.addEventListener('click', () => { S.read.add(n.id); saveState(); hide(); go(n.to); });
  drag(b, { move(dx, dy) { b.style.transition = 'none'; b.style.transform = `translateY(${Math.min(0, dy)}px)`; }, end(dx, dy) { b.style.transition = ''; b.style.transform = ''; if (dy < -24) hide(); } }, { axis: 'y' });
  bannerT = setTimeout(hide, STILL ? 1e9 : 5200);
}
// Called after a spend is added by hand: did it cross a line worth telling you about?
function checkSpend(key, before, amt) {
  const c = catTotals().find(x => x.key === key), id = 'live-' + Date.now(); let n = null;
  if (S.set.over && before <= c.budget && c.value > c.budget) n = { kind: 'over', ic: 'warn', title: `${c.name} just went over budget`, text: `${money(c.value - c.budget)} past the ${money(c.budget, 0)} limit`, to: 'budgets' };
  else if (S.set.over && before / c.budget < .8 && c.value / c.budget >= .8) n = { kind: 'near', ic: 'target', title: `${c.name} is at ${Math.round(c.value / c.budget * 100)}%`, text: `${money(c.budget - c.value)} left for ${DIM - TODAY} days`, to: 'budgets' };
  else { const rows = S.tx.filter(t => t.cat === key), avg = sum(rows.map(t => t.amt)) / rows.length;
    if (amt > Math.max(40, avg * 3)) n = { kind: 'big', ic: 'spark', title: 'That was a big one', text: `${money(amt)} is ${Math.round(amt / avg)} times your usual ${c.short.toLowerCase()} spend`, to: 'insights' }; }
  if (!n) return false;
  Object.assign(n, { id, c: key, when: 'now', group: 'Now' }); S.live.unshift(n); saveState();
  setTimeout(() => banner(n), STILL ? 0 : 900); return true;
}
