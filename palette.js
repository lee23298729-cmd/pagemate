/* pagemate82 색 조합 비교: /designs/colors/ 안에서 열렸을 때만 동작 */
(function () {
  if (window.top === window) return;
  var OK = /^https:\/\/(www\.)?pagemate82\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  var RE = /#([0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)/gi;
  var recs = null, map = null, base = [];

  function hex(h) { if (h.length == 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function toHex(c) { return '#' + c.map(function (v) { return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2); }).join(''); }
  function hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, s, l];
  }
  function rgb(x) {
    var h = x[0], s = x[1], l = x[2], c = (1 - Math.abs(2 * l - 1)) * s, X = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, k = Math.floor(h / 60) % 6;
    var p = [[c, X, 0], [X, c, 0], [0, c, X], [0, X, c], [X, 0, c], [c, 0, X]][k];
    return p.map(function (v) { return (v + m) * 255; });
  }
  function cl(v) { return Math.max(0, Math.min(1, v)); }

  function conv(c) {
    var key = toHex(c);
    if (map[key]) return hex(map[key].slice(1));
    if (c[0] > 249 && c[1] > 249 && c[2] > 249 || c[0] < 6 && c[1] < 6 && c[2] < 6) return c;
    var best = null, bd = 1e9;
    base.forEach(function (b) { var d = Math.hypot(c[0] - b.o[0], c[1] - b.o[1], c[2] - b.o[2]); if (d < bd) { bd = d; best = b; } });
    if (!best || bd > 60) return c;
    var x = hsl(c);
    return rgb([best.n[0], cl(best.n[1] + x[1] - best.oh[1]), cl(best.n[2] + x[2] - best.oh[2])]);
  }
  function swap(v) {
    return v.replace(RE, function (all, h, r, g, b, a) {
      var c = conv(h ? hex(h.toLowerCase()) : [+r, +g, +b]);
      if (h) return toHex(c);
      c = c.map(Math.round);
      return a != null ? 'rgba(' + c.join(', ') + ', ' + a + ')' : 'rgb(' + c.join(', ') + ')';
    });
  }

  function collect() {
    recs = [];
    function style(s) {
      for (var i = 0; i < s.length; i++) {
        var p = s[i], v = s.getPropertyValue(p);
        RE.lastIndex = 0;
        if (RE.test(v)) recs.push({ s: s, p: p, v: v, pr: s.getPropertyPriority(p) });
      }
    }
    function rules(list) {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (r.style) style(r.style);
        if (r.cssRules) rules(r.cssRules);
      }
    }
    for (var i = 0; i < document.styleSheets.length; i++) {
      try { rules(document.styleSheets[i].cssRules); } catch (e) { }
    }
    document.querySelectorAll('[style]').forEach(function (el) { style(el.style); });
    document.querySelectorAll('[fill],[stroke],[stop-color]').forEach(function (el) {
      ['fill', 'stroke', 'stop-color'].forEach(function (a) {
        var v = el.getAttribute(a);
        RE.lastIndex = 0;
        if (v && RE.test(v)) recs.push({ el: el, a: a, v: v });
      });
    });
  }

  function apply(m) {
    if (!recs) collect();
    map = {}; base = [];
    Object.keys(m || {}).forEach(function (k) {
      var o = k.toLowerCase(), n = String(m[k]).toLowerCase();
      if (!/^#[0-9a-f]{6}$/.test(o) || !/^#[0-9a-f]{6}$/.test(n) || o == n) return;
      map[o] = n;
      var oc = hex(o.slice(1)), nc = hex(n.slice(1));
      base.push({ o: oc, oh: hsl(oc), n: hsl(nc) });
    });
    var on = base.length > 0;
    recs.forEach(function (r) {
      var v = on ? swap(r.v) : r.v;
      if (r.el) r.el.setAttribute(r.a, v); else r.s.setProperty(r.p, v, r.pr);
    });
  }

  addEventListener('message', function (e) {
    if (!OK.test(e.origin) || !e.data || e.data.type != 'pm-palette') return;
    apply(e.data.map);
  });
  function ready() { parent.postMessage({ type: 'pm-palette-ready' }, '*'); }
  if (document.readyState == 'complete') ready(); else addEventListener('load', ready);
})();
