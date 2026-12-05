// The sample month never goes stale. The data was written for November 2026, with "today" on the 23rd.
// The app shows the current month once its 23rd has arrived, and the month before until then, so
// "today" is never in the future. Month names on screen move with it, and weekdays follow the real calendar.
(function () {
  var D = window.PULSE_DATA, T = D.today;
  var FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var now = new Date(), y = now.getFullYear(), m = now.getMonth();
  if (now.getDate() < T.d) { m -= 1; if (m < 0) { m = 11; y -= 1; } }
  var shift = (y - 2026) * 12 + (m - 10); // months after November 2026
  if (shift < 0) shift = 0;
  window.PULSE_SHIFT = shift;
  var name = function (i) { return FULL[((i % 12) + 12) % 12]; };
  window.PULSE_PREV = name(9 + shift);
  window.msh = function (s) {
    if (!shift) return s;
    return String(s).replace(/\b(October|November|December|OCTOBER|NOVEMBER|DECEMBER|Oct|Nov|Dec)\b/g, function (w) {
      var up = w === w.toUpperCase(), base = w.slice(0, 3).toLowerCase(), i = base === 'oct' ? 9 : base === 'nov' ? 10 : 11;
      var n = name(i + shift), out = w.length === 3 ? n.slice(0, 3) : n;
      return up ? out.toUpperCase() : out;
    });
  };
  if (!shift) return;
  var ty = 2026 + Math.floor((10 + shift) / 12), tm = (10 + shift) % 12;
  T.year = ty;
  T.daysInMonth = new Date(ty, tm + 1, 0).getDate();
  T.firstWeekday = new Date(ty, tm, 1).getDay();
  var done = new WeakMap();
  function fix(n) {
    if (done.get(n) === n.nodeValue) return;
    var v = window.msh(n.nodeValue);
    done.set(n, v);
    if (v !== n.nodeValue) n.nodeValue = v;
  }
  function walk(root) {
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) fix(n);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (r) {
        if (r.type === 'characterData') fix(r.target);
        else r.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
