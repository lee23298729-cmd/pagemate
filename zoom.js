/* zoom.js - 사진 클릭 확대 (라이트박스). 외부 라이브러리 없음.
   자동 대상: 본문 사진(img). 제외: alt="", 링크/버튼/header/nav/footer 안, .svg, 화면 폭 120px 미만, data-nozoom.
   강제 포함: data-zoom. 큰 원본: data-full="큰사진.jpg". 이미지 파일로 가는 링크(.jpg/.png/.webp)도 라이트박스로 연다.
   묶음(이전/다음): 가장 가까운 [data-gallery] 또는 section 안의 사진끼리. */
(function () {
  if (window.__pmZoom) return; window.__pmZoom = 1;
  var css = '.pmz-on{cursor:zoom-in}.pmz-on:focus-visible{outline:3px solid #fff;outline-offset:-3px;box-shadow:0 0 0 6px rgba(0,0,0,.55)}'
    + '.pmz{position:fixed;inset:0;z-index:2147483000;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;color:inherit;background:rgba(10,12,14,.94);display:flex;flex-direction:column;opacity:0;transition:opacity .22s ease;-webkit-tap-highlight-color:transparent}'
    + '.pmz.show{opacity:1}.pmz[hidden]{display:none}.pmz::backdrop{background:transparent}'
    + '.pmz-st{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:56px 16px 16px;overscroll-behavior:contain}'
    + '.pmz-st img{display:block;max-width:100%;max-height:calc(100vh - 140px);max-height:calc(100dvh - 140px);width:auto;height:auto;margin:auto;border-radius:4px;box-shadow:0 18px 60px rgba(0,0,0,.5);transform:scale(.97);transition:transform .25s ease,opacity .2s;cursor:zoom-in;user-select:none;-webkit-user-drag:none}'
    + '.pmz.show .pmz-st img{transform:none}.pmz-st img.ld{opacity:.25}'
    + '.pmz.tall .pmz-st{align-items:flex-start}.pmz.tall .pmz-st img{max-height:none;width:min(100%,520px)}'
    + '.pmz.big .pmz-st{align-items:flex-start;justify-content:flex-start}.pmz.big .pmz-st img{max-width:none;max-height:none;width:auto;cursor:zoom-out}'
    + '.pmz-bar{position:absolute;top:0;left:0;right:0;height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 18px;color:#e9ecef;font:600 14px/1 system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;background:linear-gradient(rgba(10,12,14,.85),rgba(10,12,14,0));pointer-events:none}'
    + '.pmz-bar>*{pointer-events:auto}.pmz-x{margin-left:auto}.pmz-n{letter-spacing:.04em;opacity:.8}'
    + '.pmz button{appearance:none;border:0;background:rgba(255,255,255,.1);color:#fff;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;cursor:pointer;transition:background .15s}'
    + '.pmz button:hover{background:rgba(255,255,255,.22)}.pmz button:focus-visible{outline:2px solid #fff;outline-offset:2px}'
    + '.pmz button svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '.pmz-pv,.pmz-nx{position:absolute;top:50%;margin-top:-24px}.pmz-pv{left:12px}.pmz-nx{right:12px}.pmz.one .pmz-pv,.pmz.one .pmz-nx,.pmz.one .pmz-n{display:none}'
    + '.pmz-cap{color:#dfe3e6;text-align:center;font:400 14px/1.5 system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;padding:10px 64px 18px;min-height:20px;word-break:keep-all}'
    + '@media (max-width:640px){.pmz-pv,.pmz-nx{top:auto;bottom:10px;margin:0}.pmz-cap{padding:12px 70px 20px}.pmz-st{padding:56px 8px 8px}}'
    + '@media (prefers-reduced-motion:reduce){.pmz,.pmz-st img{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var IMG_RE = /\.(jpe?g|png|webp|avif|gif)(\?.*)?$/i;
  function ok(img) {
    if (img.hasAttribute('data-zoom')) return true;
    if (img.hasAttribute('data-nozoom') || img.closest('[data-nozoom],a,button,header,nav,footer,label,[aria-hidden="true"],.pmz')) return false;
    if (img.getAttribute('alt') === '' || /\.svg(\?|$)/i.test(img.getAttribute('src') || '')) return false;
    var w = img.getBoundingClientRect().width;
    return !w || w >= 120;
  }
  function full(img) {
    var s = img.getAttribute('data-full') || img.currentSrc || img.src;
    if (/images\.unsplash\.com/.test(s)) s = s.split('?')[0] + '?auto=format&q=85&w=2000';
    return s;
  }
  function group(el) {
    var box = el.closest('[data-gallery]') || el.closest('section') || document.body;
    return [].filter.call(box.querySelectorAll('img.pmz-on,a.pmz-on'), function (n) {
      return (n.closest('[data-gallery]') || n.closest('section') || document.body) === box;
    });
  }
  function mark() {
    // measure every photo first, then write: mixing the two forces a layout per photo
    [].filter.call(document.querySelectorAll('img:not(.pmz-on)'), ok).forEach(function (img) {
      img.classList.add('pmz-on'); img.tabIndex = 0; img.setAttribute('role', 'button');
      img.setAttribute('aria-label', (img.alt || '사진') + ' 크게 보기');
    });
    [].forEach.call(document.querySelectorAll('a[href]:not(.pmz-on)'), function (a) {
      if (IMG_RE.test(a.getAttribute('href')) && !a.hasAttribute('data-nozoom')) a.classList.add('pmz-on');
    });
  }

  var ico = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var box, pic, cap, num, list = [], idx = 0, back = null, sx = 0, sy = 0;
  function build() {
    box = document.createElement('dialog'); box.className = 'pmz'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '사진 크게 보기');
    box.innerHTML = '<div class="pmz-st"><img alt=""></div><p class="pmz-cap"></p>'
      + '<div class="pmz-bar"><span class="pmz-n"></span><button type="button" class="pmz-x" aria-label="닫기">' + ico('M6 6l12 12M18 6L6 18') + '</button></div>'
      + '<button type="button" class="pmz-pv" aria-label="이전 사진">' + ico('M15 5l-7 7 7 7') + '</button>'
      + '<button type="button" class="pmz-nx" aria-label="다음 사진">' + ico('M9 5l7 7-7 7') + '</button>';
    document.body.appendChild(box);
    box.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    pic = box.querySelector('.pmz-st img'); cap = box.querySelector('.pmz-cap'); num = box.querySelector('.pmz-n');
    box.querySelector('.pmz-x').onclick = close;
    box.querySelector('.pmz-pv').onclick = function () { go(-1); };
    box.querySelector('.pmz-nx').onclick = function () { go(1); };
    box.addEventListener('click', function (e) {
      if (e.target === pic) { if (!box.classList.contains('tall')) box.classList.toggle('big'); return; }
      if (e.target.closest('button')) return;
      close();
    });
    pic.addEventListener('load', function () {
      pic.classList.remove('ld');
      box.classList.toggle('tall', pic.naturalHeight / pic.naturalWidth > 2.2);
    });
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { sx = null; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (sx === null || box.classList.contains('big') || (window.visualViewport && visualViewport.scale > 1.05)) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5 && !box.classList.contains('tall')) close();
    });
  }
  function show() {
    var el = list[idx], isA = el.tagName === 'A';
    var im = isA ? el.querySelector('img') : el;
    box.classList.remove('big', 'tall');
    pic.classList.add('ld');
    pic.src = isA ? el.href : full(el);
    pic.alt = (im && im.alt) || el.getAttribute('aria-label') || el.textContent.trim();
    if (isA && !im) { var sec = el.closest('article,figure,section'), h = sec && sec.querySelector('h2,h3,figcaption'); if (h) pic.alt = h.textContent.trim() + ' · ' + pic.alt; }
    cap.textContent = el.getAttribute('data-caption') || (el.closest('figure') && el.closest('figure').querySelector('figcaption') ? el.closest('figure').querySelector('figcaption').textContent : pic.alt);
    num.textContent = (idx + 1) + ' / ' + list.length;
    box.querySelector('.pmz-st').scrollTo(0, 0);
    if (list.length > 1) {
      var n = list[(idx + 1) % list.length];
      new Image().src = n.tagName === 'A' ? n.href : full(n);
    }
  }
  function open(el) {
    if (!box) build();
    list = group(el); idx = Math.max(0, list.indexOf(el));
    box.classList.toggle('one', list.length < 2);
    back = document.activeElement;
    show();
    box.hidden = false;
    if (box.showModal && !box.open) box.showModal();
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { box.classList.add('show'); });
    box.querySelector('.pmz-x').focus({ preventScroll: true });
  }
  function close() {
    if (!box || box.hidden) return;
    box.classList.remove('show');
    document.documentElement.style.overflow = '';
    setTimeout(function () { if (box.classList.contains('show')) return; box.hidden = true; if (box.open) box.close(); pic.removeAttribute('src'); }, 200);
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  function go(d) { if (list.length < 2) return; idx = (idx + d + list.length) % list.length; show(); }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.pmz-on');
    if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(el);
  });
  document.addEventListener('keydown', function (e) {
    if (box && !box.hidden) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab') {
        var f = [].filter.call(box.querySelectorAll('button'), function (b) { return b.offsetParent; });
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pmz-on') && e.target.tagName === 'IMG') {
      e.preventDefault(); open(e.target);
    }
  });
  // once loaded, sizes are already known: measuring earlier forces an extra layout
  if (document.readyState === 'complete') mark(); else window.addEventListener('load', mark);
})();
