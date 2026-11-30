// Pulse prototype on a wide screen: a sidebar replaces the tab bar, the current screen fills the middle, and a rail on the right keeps today in view.
(function () {
  if (EMBED) return;
  const html = document.documentElement, PHONE = Q.has('phone');
  const NAV = [['home', 'home', 'Home'], ['categories', 'pie', 'Categories'], ['transactions', 'swap', 'Transactions'], ['budgets', 'wallet', 'Budgets'], ['insights', 'chart', 'Insights'], ['ask', 'spark', 'Ask Pulse'], ['subs', 'repeat', 'Subscriptions'], ['goals', 'target', 'Goals'], ['cards', 'card', 'Cards']];
  const side = document.createElement('aside'); side.id = 'side'; side.className = 'glass'; side.setAttribute('aria-label', 'Pulse');
  const rail = document.createElement('aside'); rail.id = 'rail'; rail.setAttribute('aria-label', 'Today');
  document.body.prepend(side); document.body.append(rail);
  const SOLO = new Set(['onboard', 'link']);                 // the intro stays a phone
  function mode() {
    const w = innerWidth, wide = w >= 860 && !PHONE, solo = SOLO.has(device.dataset.screen);
    html.classList.toggle('desk', wide && !solo); html.classList.toggle('rail', wide && !solo && w >= 1200);
    html.classList.toggle('framed', !wide && w >= 600 || wide && solo);
    if (wide && !solo) { drawSide(); drawRail(); }
  }
  function drawSide() {
    const cur = stack[0]?.name === 'home' && stack.length > 1 ? stack[1].name : stack[0]?.name, n = unread();
    side.innerHTML = `<div class="sbrand"><span class="tile">${icon('pulse')}</span><b>Pulse</b></div>
      <nav>${NAV.map(([k, i, l]) => `<button data-side="${k}" class="${cur === k ? 'on' : ''}" ${cur === k ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></button>`).join('')}</nav>
      <button class="btn primary sadd" data-side="+add" aria-label="Add a spend">${icon('plus')}<span>Add a spend</span></button>
      <button data-side="notifs" class="sfoot ${cur === 'notifs' ? 'on' : ''}">${icon('bell')}<span>Notifications</span>${n ? `<i class="badge num">${n}</i>` : ''}</button>
      <button data-side="profile" class="sfoot ${cur === 'profile' ? 'on' : ''}"><span class="ava">M</span><span>${D.user.full}</span></button>`;
  }
  function drawRail() {
    if (!html.classList.contains('rail')) return;
    const today = S.tx.filter(t => t.d === TODAY).slice(0, 5), left = budgetTotal() - spent(), ns = notes().filter(n => !S.read.has(n.id)).slice(0, 3);
    rail.innerHTML = `<div class="glass rcardd"><small class="soft">Left to spend</small><b class="num rbig">${moneyParts(Math.abs(left))}</b>${tubeBar(spent() / budgetTotal(), left < 0)}<small class="soft">${left >= 0 ? `${money(Math.floor(Math.max(0, left) / (DIM - TODAY)), 0)} a day for ${DIM - TODAY} days` : 'Over budget'}</small></div>
      <div class="rsec"><h2>Today</h2><button class="link" data-go="transactions" data-side-go="transactions">See all</button></div>
      ${today.map(t => `<button class="row glass tap" style="${cv(t.cat)}" data-tx="${t.id}"><span class="tile">${icon(cat(t.cat).icon)}</span><span class="rt"><b>${t.name}</b><small class="soft">${cat(t.cat).name}, ${t.t}</small></span><span class="a num">-${money(t.amt)}</span></button>`).join('')}
      <button class="wide glass tap recapcard" data-go="recap"><span class="tile">${icon('pulse')}</span><span class="rt"><b>Your ${D.today.month} so far</b><small class="soft">Six cards on where the month went</small></span>${icon('play', 'soft')}</button>
      ${ns.length ? `<div class="rsec"><h2>New alerts</h2></div>${ns.map(n => `<button class="row glass tap note new" style="${cv(n.c)}" data-side="notifs"><span class="tile">${icon(n.ic)}</span><span class="rt"><b>${n.title}</b><small class="soft">${n.text}</small></span></button>`).join('')}` : ''}`;
  }
  // a sidebar item replaces whatever was open, the way a desktop app would
  function open(name) {
    if (name === '+add') return openSheet('add');
    if (busy) return; closeSheet();
    if (SCREENS[name].tab) { if (stack.length > 1 || stack[0].name !== name) { stack.length > 1 && stack[0].name === name ? rootSwitch('home', {}) : 0; go(name); } return; }
    hist.on = false; rootSwitch('home', {}); stack[0].el.style.visibility = 'hidden'; push(name, {}, true); hist.on = true;
    const el = topScreen().el; el.animate([{ opacity: 0, transform: 'scale(1.015)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-side]'); if (b) open(b.dataset.side); });
  let t; const later = () => { clearTimeout(t); t = setTimeout(mode, 80); };
  new MutationObserver(later).observe(device, { attributes: true, attributeFilter: ['data-screen'] });
  addEventListener('click', () => setTimeout(later, 250), true); addEventListener('resize', later);
  mode();
})();
