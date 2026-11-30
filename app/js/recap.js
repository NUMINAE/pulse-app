// Pulse prototype: the month recap. One line draws every day of the month and stays on screen while six cards tell the story; the last card prints a receipt.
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
    const R = this._r = { days, peak, top, habitDays: [...new Set(hrows.map(t => t.d))], subDays: S.subs.filter(s => s.day <= TODAY).map(s => s.day), topDays: Array.from({ length: TODAY }, (_, i) => sum(S.tx.filter(t => t.d === i + 1 && t.cat === top.key).map(t => t.amt))) };
    const card = (n, head, big, sub, foot) => `<section class="rc-card" data-n="${n}"><div class="rc-top"><h2>${head}</h2><div class="rc-big num">${big}</div>${sub}</div><div class="rc-foot">${foot}</div></section>`;
    return `<div class="rc" data-card="0">
      <div class="rc-seg" aria-hidden="true">${Array.from({ length: 6 }, () => '<i><b></b></i>').join('')}</div>
      <button class="rc-x round" data-back aria-label="Close the recap">${icon('x')}</button>
      <svg class="rc-line" aria-hidden="true"></svg>
      ${card(0, `Your ${D.today.month} so far`, moneyParts(total), `<span class="chip ${less >= 0 ? 'good' : 'bad'}">${icon(less >= 0 ? 'down' : 'up')}${Math.abs(Math.round(less * 100))}% ${less >= 0 ? 'less' : 'more'} than October</span>`, `<b>${S.tx.length} spends on ${days.filter(v => v > 0).length} days.</b><br>This line is your month: every peak is a day you spent more.`)}
      ${card(1, 'Most of it went on', moneyParts(top.value), `<span class="rc-lbl" style="${cv(top.key)}"><i></i>${top.name}, ${Math.round(top.value / total * 100)}% of the month</span>`, `<b>${top.count} spends.</b><br>The bars show how much of each day was ${top.short.toLowerCase()}. ${cats[1].name} came second with ${money(cats[1].value)}.`)}
      ${card(2, 'Your busiest day', money(days[peak - 1]), `<span class="rc-lbl">${WDF[wd(peak)]} ${peak} November</span>`, `<b>${peakTx.slice(0, 3).map(t => t.name).join(', ')}.</b><br>Every other day stayed under ${money(Math.ceil(next / 10) * 10, 0)}.`)}
      ${card(3, 'Your habit', hrows.length, `<span class="rc-word">${plural}</span>`, `<b>Each dot is a ${hname.toLowerCase()} day.</b><br>${money(sum(hrows.map(t => t.amt)))} in all. Mostly at ${place}, usually around ${String(Math.floor(med / 60)).padStart(2, '0')}:${String(med % 60).padStart(2, '0')}.`)}
      ${card(4, 'On repeat', moneyParts(subsTotal), `<span class="rc-lbl">a month, for ${S.subs.length} regular payments</span>`, `<b>${up ? up.name + ': ' + up.note[0].toLowerCase() + up.note.slice(1) + '.' : 'Nothing went up this month.'}</b><br>The squares are the days they were charged. That is ${money(subsTotal * 12, 0)} a year.`)}
      <section class="rc-card rc-last" data-n="5"><div class="rc-paper"><h3>Pulse</h3><div class="c">${D.today.month.toUpperCase()} ${D.today.year} · ${D.user.name.toUpperCase()}</div>
        ${cats.map(c => `<p><span>${c.name.toUpperCase()}</span><span>${fmt(c.value)}</span></p>`).join('')}<hr><div class="tot"><span>TOTAL</span>${money(total)}</div><hr>
        <p><span>VS OCTOBER</span><span>${less >= 0 ? '-' : '+'}${Math.abs(Math.round(less * 100))}%</span></p><p><span>SPENDS</span><span>${S.tx.length}</span></p><p><span>${left >= 0 ? 'LEFT TO SPEND' : 'OVER BUDGET'}</span><span>${fmt(left)}</span></p><div class="bars"></div></div>
        <div class="rc-acts"><button class="btn glass" data-rc="again">Watch again</button><button class="btn primary" data-rc="share">${icon('up')}Share</button></div></section>
      <button class="rc-zone prev" data-rc="prev" aria-label="Previous card"></button><button class="rc-zone next" data-rc="next" aria-label="Next card"></button>
    </div>`;
  },
  mount(el) {
    const R = this._r, root = $('.rc', el), svg = $('.rc-line', el), N = 6, DUR = 6500; let n = 0, t0 = 0, held = 0, raf, alive = true;
    const W = root.clientWidth || 390, H = 250, padX = 26, max = Math.max(...R.days);
    const X = d => padX + (d - 1) / (TODAY - 1) * (W - padX * 2), Y = v => H - 22 - v / max * (H - 50);
    const pts = R.days.map((v, i) => `${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<defs><linearGradient id="rcg" x1="0" x2="1"><stop offset="0" stop-color="#7c6cff"/><stop offset="1" stop-color="#ff6a4d"/></linearGradient></defs>
      <g class="ly l1">${R.topDays.map((v, i) => v ? `<rect x="${(X(i + 1) - 3).toFixed(1)}" y="${Y(v).toFixed(1)}" width="6" height="${(H - 22 - Y(v)).toFixed(1)}" rx="3" style="--i:${i}"/>` : '').join('')}</g>
      <polyline class="base" points="${pts}" pathLength="1"/>
      <g class="ly l2"><line x1="${X(R.peak)}" x2="${X(R.peak)}" y1="${Y(max) + 12}" y2="${H - 22}"/><circle class="halo" cx="${X(R.peak)}" cy="${Y(max)}" r="13"/><circle cx="${X(R.peak)}" cy="${Y(max)}" r="6.5"/></g>
      <g class="ly l3">${R.habitDays.map((d, i) => `<circle cx="${X(d).toFixed(1)}" cy="${Y(R.days[d - 1]).toFixed(1)}" r="5.5" style="--i:${i}"/>`).join('')}</g>
      <g class="ly l4">${R.subDays.map((d, i) => `<rect x="${(X(d) - 6).toFixed(1)}" y="${(Y(R.days[d - 1]) - 6).toFixed(1)}" width="12" height="12" rx="3.5" style="--i:${i}"/>`).join('')}</g>
      <g class="axis"><text x="${padX}" y="${H - 4}">1 Nov</text><text x="${W - padX}" y="${H - 4}" text-anchor="end">Today</text></g>`;
    const segs = $$('.rc-seg i b', el);
    const show = k => { n = clamp(k, 0, N - 1); root.dataset.card = n; t0 = performance.now(); held = 0;
      segs.forEach((s, i) => s.style.transform = `scaleX(${i < n ? 1 : 0})`);
      $$('.rc-card', el).forEach(c => { const on = +c.dataset.n === n; c.classList.toggle('on', on); c.setAttribute('aria-hidden', !on); });
      const big = $('.rc-card.on [data-count]', el); if (big) countUp(big); };
    const tick = now => { if (!alive) return; if (!held && n < N - 1) { const k = clamp((now - t0) / DUR); segs[n].style.transform = `scaleX(${k})`; if (k >= 1) show(n + 1); } else if (held) t0 += now - held, held = now;
      raf = requestAnimationFrame(tick); };
    root.addEventListener('pointerdown', () => { held = performance.now(); root.classList.add('hold'); });
    const rel = () => { held = 0; root.classList.remove('hold'); }; root.addEventListener('pointerup', rel); root.addEventListener('pointercancel', rel); root.addEventListener('pointerleave', rel);
    root.addEventListener('click', e => { const b = e.target.closest('[data-rc]'); if (!b) return; const a = b.dataset.rc;
      if (a === 'next') n < N - 1 ? show(n + 1) : 0; else if (a === 'prev') show(n - 1); else if (a === 'again') show(0);
      else if (a === 'share') { const text = `My ${D.today.month} with Pulse: ${money(spent())} across ${S.tx.length} spends.`;
        if (navigator.share) navigator.share({ title: 'Pulse', text }).catch(() => {}); else { navigator.clipboard?.writeText(text).catch(() => {}); toast('Recap copied'); } } });
    this._key = e => { if (e.key === 'ArrowRight') show(n + 1); if (e.key === 'ArrowLeft') show(n - 1); }; addEventListener('keydown', this._key);
    this._stop = () => { alive = false; cancelAnimationFrame(raf); };
    show(+(new URLSearchParams(location.search).get('card') || 0));
    if (!document.documentElement.classList.contains('still') && !reduceMotion()) raf = requestAnimationFrame(tick);
  },
  leave() { this._stop?.(); removeEventListener('keydown', this._key); },
};
