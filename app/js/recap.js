// Pulse prototype: the month recap. Six aurora cards, one big number each, and the last one prints a receipt.
SCREENS.recap = {
  bar: false, aurora: 'recap',
  html() {
    const total = spent(), cats = catTotals().sort((a, b) => b.value - a.value), top = cats[0], less = (OCT_TOTAL - total) / OCT_TOTAL;
    const days = dayTotals(), peak = days.indexOf(Math.max(...days)) + 1, peakTx = S.tx.filter(t => t.d === peak).sort((a, b) => b.amt - a.amt);
    const next = Math.max(...days.filter((_, i) => i + 1 !== peak));
    const names = {}; S.tx.forEach(t => (names[t.name] = names[t.name] || []).push(t));
    const [hname, hrows] = Object.entries(names).sort((a, b) => b[1].length - a[1].length)[0];
    const places = {}; hrows.forEach(t => places[t.at] = (places[t.at] || 0) + 1);
    const place = Object.entries(places).sort((a, b) => b[1] - a[1])[0][0];
    const times = hrows.map(t => parseInt(t.t) * 60 + +t.t.split(':')[1]).sort((a, b) => a - b), med = times[times.length >> 1];
    const subsTotal = sum(S.subs.map(s => s.amt)), up = S.subs.find(s => s.note), left = budgetTotal() - total;
    const plural = hname.toLowerCase() + (/s$/.test(hname) ? '' : 's');
    const habitTotal = sum(hrows.map(t => t.amt)), maxDay = Math.max(...days);
    const glass = (html) => `<div class="rc-note glass">${html}</div>`;
    const card = (n, head, big, sub, vis, foot) => `<section class="rc-card" data-n="${n}"><div class="rc-top"><h2>${head}</h2><div class="rc-big num">${big}</div>${sub}</div><div class="rc-vis">${vis}</div>${glass(foot)}</section>`;
    const spark = `<svg class="rc-spark" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rcg" x1="0" x2="1"><stop offset="0" stop-color="#b9adff"/><stop offset="1" stop-color="#ff8a5c"/></linearGradient></defs><polyline pathLength="1" points="${days.map((v, i) => `${(i / (TODAY - 1) * 300).toFixed(1)},${(84 - v / maxDay * 76).toFixed(1)}`).join(' ')}"/></svg>`;
    const bars = `<ul class="rc-bars">${cats.map((c, i) => `<li style="${cv(c.key)};--i:${i}"><span>${c.short}</span><div><i style="--w:${(c.value / top.value * 100).toFixed(1)}%"></i></div><b class="num">${money(c.value, 0)}</b></li>`).join('')}</ul>`;
    const cal = `<div class="rc-cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<small>${d}</small>`).join('')}${Array.from({ length: D.today.firstWeekday }, () => '<span></span>').join('')}${Array.from({ length: DIM }, (_, i) => { const v = days[i] || 0, d = i + 1; return `<i class="${d === peak ? 'peak' : ''}${d > TODAY ? ' later' : ''}" style="--o:${(.12 + v / maxDay * .7).toFixed(2)};--i:${i}">${d}</i>`; }).join('')}</div>`;
    const cups = `<div class="rc-cups">${hrows.map((_, i) => `<i style="--i:${i}">${icon('coffee')}</i>`).join('')}</div>`;
    const subs = `<div class="rc-subs">${S.subs.map((s, i) => `<div class="glass" style="--c:${s.color};--i:${i}"><span class="tile">${s.name[0]}</span><span class="rt"><b>${s.name}</b><small>${s.what}</small></span><b class="num">${money(s.amt)}</b></div>`).join('')}</div>`;
    return `<div class="rc" data-card="0">
      <div class="rc-aur" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="rc-seg" aria-hidden="true">${Array.from({ length: 6 }, () => '<i><b></b></i>').join('')}</div>
      <button class="rc-x round" data-back aria-label="Close the recap">${icon('x')}</button>
      ${card(0, `Your ${D.today.month} so far`, moneyParts(total), `<span class="chip ${less >= 0 ? 'good' : 'bad'}">${icon(less >= 0 ? 'down' : 'up')}${Math.abs(Math.round(less * 100))}% ${less >= 0 ? 'less' : 'more'} than October</span>`, spark, `<b>${S.tx.length} spends on ${days.filter(v => v > 0).length} days.</b> Tap through to see where it went.`)}
      ${card(1, 'Most of it went on', moneyParts(top.value), `<span class="rc-lbl" style="${cv(top.key)}"><i></i>${top.name}, ${Math.round(top.value / total * 100)}% of the month</span>`, bars, `<b>${top.count} spends on ${top.short.toLowerCase()}.</b> ${cats[1].name} came second with ${money(cats[1].value)}.`)}
      ${card(2, 'Your busiest day', money(days[peak - 1]), `<span class="rc-lbl">${WDF[wd(peak)]} ${peak} November</span>`, cal, `<b>${peakTx.slice(0, 3).map(t => t.name).join(', ')}.</b> Every other day stayed under ${money(Math.ceil(next / 10) * 10, 0)}.`)}
      ${card(3, 'Your habit', hrows.length, `<span class="rc-word">${plural}</span>`, cups, `<b>${money(habitTotal)} in all.</b> Mostly at ${place}, usually around ${String(Math.floor(med / 60)).padStart(2, '0')}:${String(med % 60).padStart(2, '0')}.`)}
      ${card(4, 'On repeat', moneyParts(subsTotal), `<span class="rc-lbl">a month, for ${S.subs.length} regular payments</span>`, subs, `<b>${up ? up.name + ': ' + up.note[0].toLowerCase() + up.note.slice(1) + '.' : 'Nothing went up this month.'}</b> That is ${money(subsTotal * 12, 0)} a year.`)}
      <section class="rc-card rc-last" data-n="5"><div class="rc-paper"><h3>Pulse</h3><div class="c">${D.today.month.toUpperCase()} ${D.today.year} · ${D.user.name.toUpperCase()}</div>
        ${cats.map(c => `<p><span>${c.name.toUpperCase()}</span><span>${fmt(c.value)}</span></p>`).join('')}<hr><div class="tot"><span>TOTAL</span>${money(total)}</div><hr>
        <p><span>VS OCTOBER</span><span>${less >= 0 ? '-' : '+'}${Math.abs(Math.round(less * 100))}%</span></p><p><span>SPENDS</span><span>${S.tx.length}</span></p><p><span>${left >= 0 ? 'LEFT TO SPEND' : 'OVER BUDGET'}</span><span>${fmt(left)}</span></p><div class="bars"></div></div>
        <div class="rc-acts"><button class="btn glass" data-rc="again">Watch again</button><button class="btn primary" data-rc="share">${icon('up')}Share</button></div></section>
      <button class="rc-zone prev" data-rc="prev" aria-label="Previous card"></button><button class="rc-zone next" data-rc="next" aria-label="Next card"></button>
    </div>`;
  },
  mount(el) {
    const root = $('.rc', el), N = 6, DUR = 6500; let n = 0, t0 = 0, held = 0, raf, alive = true;
    const segs = $$('.rc-seg i b', el);
    const show = k => { n = clamp(k, 0, N - 1); root.dataset.card = n; t0 = performance.now(); held = 0;
      segs.forEach((s, i) => s.style.transform = `scaleX(${i < n ? 1 : 0})`);
      $$('.rc-card', el).forEach(c => { const on = +c.dataset.n === n; c.classList.toggle('on', on); c.setAttribute('aria-hidden', !on); }); };
    const tick = now => { if (!alive) return; if (!held && n < N - 1) { const k = clamp((now - t0) / DUR); segs[n].style.transform = `scaleX(${k})`; if (k >= 1) show(n + 1); } else if (held) t0 += now - held, held = now;
      raf = requestAnimationFrame(tick); };
    root.addEventListener('pointerdown', () => { held = performance.now(); root.classList.add('hold'); });
    const rel = () => { held = 0; root.classList.remove('hold'); }; root.addEventListener('pointerup', rel); root.addEventListener('pointercancel', rel); root.addEventListener('pointerleave', rel);
    root.addEventListener('click', e => { const b = e.target.closest('[data-rc]'); if (!b) return; const a = b.dataset.rc;
      if (a === 'next') n < N - 1 ? show(n + 1) : 0; else if (a === 'prev') show(n - 1); else if (a === 'again') show(0);
      else if (a === 'share') { const text = msh(`My ${D.today.month} with Pulse: ${money(spent())} across ${S.tx.length} spends.`);
        if (navigator.share) navigator.share({ title: 'Pulse', text }).catch(() => {}); else { navigator.clipboard?.writeText(text).catch(() => {}); toast('Recap copied'); } } });
    this._key = e => { if (e.key === 'ArrowRight') show(n + 1); if (e.key === 'ArrowLeft') show(n - 1); }; addEventListener('keydown', this._key);
    this._stop = () => { alive = false; cancelAnimationFrame(raf); };
    show(+(new URLSearchParams(location.search).get('card') || 0));
    if (!document.documentElement.classList.contains('still') && !reduceMotion()) raf = requestAnimationFrame(tick);
  },
  leave() { this._stop?.(); removeEventListener('keydown', this._key); },
};
