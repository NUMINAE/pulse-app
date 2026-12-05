// Pulse prototype: Ask Pulse. Plain questions about the month, answered from the spends on this device. No AI service is called.
S.thread = S.thread || [];
const ASK_HINTS = ['How much on coffee?', 'What is left this month?', 'My biggest spend', 'Transport this week', 'Compare with October', 'What do I pay every month?'];
function askPulse(q) {
  const s = ' ' + q.toLowerCase().replace(/[^a-z0-9$ ]+/g, ' ') + ' ', has = (...w) => w.some(x => s.includes(' ' + x)), total = spent(), cats = catTotals();
  // which days
  let from = 1, to = TODAY, when = 'this month';
  if (has('today')) { from = TODAY; when = 'today'; } else if (has('yesterday')) { from = to = TODAY - 1; when = 'yesterday'; }
  else if (has('week', '7 days', 'seven days')) { from = TODAY - 6; when = 'in the last 7 days'; }
  const inRange = t => t.d >= from && t.d <= to, days = to - from + 1;
  const list = rows => rows.slice().sort((a, b) => b.amt - a.amt).slice(0, 4);
  const chart = rows => Array.from({ length: TODAY }, (_, i) => sum(rows.filter(t => t.d === i + 1).map(t => t.amt)));
  // whole-month questions first
  if (has('left', 'remaining', 'afford', 'budget ') && !has('over')) { const left = budgetTotal() - total;
    return { big: money(Math.abs(left)), title: left >= 0 ? 'left to spend this month' : 'over your budgets this month', text: left >= 0 ? `That is ${money(Math.floor(left / (DIM - TODAY)), 0)} a day for the ${DIM - TODAY} days left. You have spent ${money(total)} of ${money(budgetTotal(), 0)}.` : 'Every extra spend now goes past the limits you set.', to: ['budgets', 'Open budgets'] }; }
  if (has('over', 'limit')) { const over = cats.filter(c => c.value > c.budget);
    return over.length ? { big: money(sum(over.map(c => c.value - c.budget))), title: `over, in ${over.length === 1 ? 'one category' : over.length + ' categories'}`, text: over.map(c => `${c.name} is ${money(c.value - c.budget)} past its ${money(c.budget, 0)} limit.`).join(' '), to: ['budgets', 'Open budgets'] }
      : { big: 'None', title: 'of your budgets are over', text: `The closest is ${cats.slice().sort((a, b) => b.value / b.budget - a.value / a.budget)[0].name}.`, to: ['budgets', 'Open budgets'] }; }
  if (has('biggest', 'largest', 'most expensive', 'highest')) { const rows = S.tx.filter(inRange), t = list(rows)[0];
    return t ? { big: money(t.amt), title: `your biggest spend ${when}`, text: `${t.name} at ${t.at}, ${dayLabel(t.d).toLowerCase()} at ${t.t}.`, rows: list(rows), to: ['transactions', 'See all spends'] } : null; }
  if (has('october', PULSE_PREV.toLowerCase(), 'last month', 'compare', 'compared')) { const d = OCT_TOTAL - total;
    return { big: Math.abs(Math.round(d / OCT_TOTAL * 100)) + '%', title: d >= 0 ? 'less than October so far' : 'more than October so far', text: `${money(total)} this month against ${money(OCT_TOTAL)} in October. ${cats.slice().sort((a, b) => (b.value - b.oct) - (a.value - a.oct))[0].name} grew the most.`, to: ['insights', 'Open insights'] }; }
  if (has('subscription', 'subscriptions', 'every month', 'monthly', 'regular', 'bills', 'repeat')) { const t = sum(S.subs.map(x => x.amt));
    return { big: money(t), title: `a month for ${S.subs.length} regular payments`, text: `${S.subs.map(x => x.name).join(', ')}. That is ${money(t * 12, 0)} a year.`, to: ['subs', 'Open subscriptions'] }; }
  if (has('busiest', 'most on one day', 'worst day', 'which day')) { const d = dayTotals(), i = d.indexOf(Math.max(...d));
    return { big: money(d[i]), title: `on ${WDF[wd(i + 1)]} ${i + 1} November, your busiest day`, text: list(S.tx.filter(t => t.d === i + 1)).map(t => t.name).join(', ') + '.', chart: d, to: ['recap', 'Watch the recap'] }; }
  if (has('average', 'per day', 'a day', 'daily')) return { big: money(total / TODAY), title: 'a day on average this month', text: `${money(total)} over ${TODAY} days. To stay inside your budgets, the rest of the month allows ${money(Math.max(0, budgetTotal() - total) / (DIM - TODAY))} a day.`, chart: dayTotals(), to: ['insights', 'Open insights'] };
  if (has('saved', 'saving', 'savings', 'goal', 'goals')) { const g = S.goals;
    return { big: money(sum(g.map(x => x.saved)), 0), title: `saved across ${g.length} goals`, text: g.map(x => `${x.name}: ${Math.round(x.saved / x.target * 100)}%`).join(', ') + '.', to: ['goals', 'Open goals'] }; }
  // a category or a word in the spend's name or place
  const CATW = { food: ['food', 'eat', 'eating', 'drink', 'drinks', 'restaurant', 'restaurants'], home: ['home', 'household', 'house'], transport: ['transport', 'travel', 'commute', 'getting around'], out: ['going out', 'fun', 'entertainment', 'nights out'], other: ['other', 'shopping'] };
  const ck = Object.keys(CATW).find(k => has(...CATW[k]));
  let rows, label;
  if (ck) { rows = S.tx.filter(t => t.cat === ck && inRange(t)); label = cat(ck).name.toLowerCase(); }
  else { const stop = new Set(['how', 'much', 'many', 'did', 'do', 'i', 'spend', 'spent', 'on', 'in', 'at', 'the', 'a', 'my', 'this', 'month', 'week', 'today', 'yesterday', 'what', 'is', 'was', 'have', 'for', 'me', 'show', 'times', 'often', 'last', 'days', 'of', 'and', 'to', 'all', 'total', 'money', 'pay', 'paid', 'go', 'went', '7']);
    const words = s.trim().split(/\s+/).filter(w => w.length > 1 && !stop.has(w)), stems = words.map(w => w.replace(/(es|s)$/, ''));
    if (words.length) { rows = S.tx.filter(t => inRange(t) && stems.some(w => (t.name + ' ' + t.at).toLowerCase().includes(w))); label = words.join(' '); } }
  if (rows && rows.length) { const t = sum(rows.map(x => x.amt)), places = {}; rows.forEach(x => places[x.at] = (places[x.at] || 0) + 1); const top = Object.entries(places).sort((a, b) => b[1] - a[1])[0];
    return { big: money(t), title: `on ${label} ${when}`, text: `${rows.length === 1 ? `One spend, at ${rows[0].at}` : `${rows.length} spends, ${money(t / rows.length)} each on average${top[1] > 1 ? `, mostly at ${top[0]}` : ''}`}. That is ${Math.round(t / (sum(S.tx.filter(inRange).map(x => x.amt)) || 1) * 100)}% of what you spent ${when}.`, rows: list(rows), chart: days > 1 ? chart(rows) : null, to: ['transactions', 'See all spends'] }; }
  if (rows) return { big: 'Nothing', title: `matches "${label}" ${when}`, text: 'Try a place, a category or a word from a spend, like coffee, taxi or groceries.' };
  return null;
}
SCREENS.ask = {
  bar: false, aurora: 'insights',
  html() {
    const ans = a => a ? `<div class="aans glass"><b class="num abig">${a.big}</b><span class="atitle">${a.title}</span><p class="soft">${a.text}</p>
        ${a.chart ? `<div class="achart" aria-hidden="true">${(m => a.chart.map(v => `<i style="height:${Math.max(4, v / m * 100)}%" class="${v === m ? 'hot' : ''}"></i>`).join(''))(Math.max(...a.chart, 1))}</div>` : ''}
        ${a.rows ? a.rows.map(t => `<button class="arow" data-tx="${t.id}" style="${cv(t.cat)}"><i></i><span>${t.name}<small class="soft"> · ${dayLabel(t.d)}</small></span><b class="num">-${money(t.amt)}</b></button>`).join('') : ''}
        ${a.to ? `<button class="link" data-go="${a.to[0]}">${a.to[1]}</button>` : ''}</div>`
      : `<div class="aans glass"><p class="soft">I can answer questions about this month's spending: a place, a category, what is left, the biggest spend, or how you compare with October.</p></div>`;
    return `${navBar('Ask Pulse')}
    <div class="scroll hasnav asks">
      ${S.thread.length ? S.thread.map((m, i) => `<div class="aq ${i === S.thread.length - 1 ? 'last' : ''}"><span>${m.q}</span></div>${ans(m.a)}`).join('')
        : `<div class="aintro rise"><span class="tile">${icon('spark')}</span><h2>Ask about your money</h2><p class="soft">Plain questions, answered from this month's spends.</p></div>`}
      <div class="ahints rise" style="--d:2">${ASK_HINTS.filter(h => !S.thread.some(m => m.q === h)).slice(0, S.thread.length ? 3 : 6).map(h => `<button class="fchip glass" data-ask="${h}">${h}</button>`).join('')}</div>
      <p class="fine soft center rise" style="--d:3">Answers are worked out on this device from the sample spends. No AI service is called.</p>
    </div>
    <form class="askin glass" autocomplete="off"><input type="text" placeholder="How much on coffee this week?" aria-label="Ask about your spending" enterkeyhint="send" maxlength="80"><button class="round asend" aria-label="Ask">${icon('up')}</button></form>`;
  },
  mount(el) {
    const input = $('input', el), sc = $('.scroll', el);
    const ask = q => { q = q.trim(); if (!q) return; S.thread.push({ q: q.replace(/[<>&]/g, ''), a: askPulse(q) }); if (S.thread.length > 6) S.thread.shift();
      const neo = refresh(el, true); const ns = $('.scroll', neo); ns.scrollTop = ns.scrollHeight; neo.classList.add('answered'); };
    $('form', el).addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });
    if (S.thread.length) sc.scrollTop = sc.scrollHeight;
  },
};
