// 페이지 안에서 도는 구현 품질 점검. tools/audit.js가 각 화면 폭에서 실행한다.
// 브라우저 콘솔이나 내장 브라우저 javascript 도구에 그대로 붙여 넣어도 된다 (결과 JSON 반환).
(async () => {
  const $$ = s => [...document.querySelectorAll(s)];
  const cs = e => getComputedStyle(e);
  const vis = e => { const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0) || cs(e).visibility === 'hidden' || r.right <= 0 || r.left >= innerWidth || e.closest('[inert],[aria-hidden=true],dialog:not([open])')) return false;
    for (let n = e; n && n !== document.body; n = n.parentElement) if (+cs(n).opacity === 0) return false; return true; };
  const meta = n => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || '';
  const out = []; const add = (id, label, pass, detail = '', level = 'fail') => out.push({ id, label, pass: !!pass, level: pass ? 'ok' : level, detail });
  const W = innerWidth;

  // 보이는 글자 요소 (직접 글자 노드를 가진 것)
  const texts = $$('body *').filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));

  // 1. 가로 넘침
  const sw = document.documentElement.scrollWidth;
  const wide = sw > W ? $$('body *').filter(e => e.getBoundingClientRect().right > W + 1 && vis(e)).slice(0, 5).map(e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')) : [];
  add('overflow', '가로 넘침 없음', sw <= W, sw > W ? `${sw - W}px 넘침: ${wide.join(', ')}` : '');

  // 2. head
  const vp = meta('viewport');
  add('viewport', 'viewport 정상, 확대 막지 않음', /width=device-width/.test(vp) && !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/.test(vp), vp);
  add('lang', 'html lang="ko"', /^ko/.test(document.documentElement.lang), document.documentElement.lang);
  const t = document.title; add('title', 'title 10~40자', t.length >= 10 && t.length <= 40, `${t.length}자: ${t}`);
  const d = meta('description'); add('desc', 'description 60~140자', d.length >= 60 && d.length <= 140, `${d.length}자`);
  const og = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:locale', 'twitter:card'].filter(k => !meta(k));
  add('og', 'og 태그 7종', !og.length, og.length ? '없음: ' + og.join(', ') : '');
  add('og-abs', 'og:image, og:url 절대 주소', /^https:\/\//.test(meta('og:image')) && /^https:\/\//.test(meta('og:url')), meta('og:image'));
  add('canonical', 'canonical', !!document.querySelector('link[rel=canonical]'));
  add('icon', 'favicon + apple-touch-icon', !!document.querySelector('link[rel~=icon]') && !!document.querySelector('link[rel=apple-touch-icon]'), '', 'warn');
  add('theme', 'theme-color', !!meta('theme-color'), '', 'warn');
  const ld = $$('script[type="application/ld+json"]').map(s => { try { return JSON.parse(s.textContent); } catch (e) { return { '@type': '깨진 JSON' }; } });
  const ldTypes = ld.map(x => x['@type']).flat();
  add('jsonld', 'JSON-LD 가게 정보 (LocalBusiness 계열, 전화, 주소)', ld.some(x => x.telephone && x.address), ldTypes.join(', ') || '없음');

  // 3. 구조
  const h1 = $$('h1').length; add('h1', 'h1 정확히 1개', h1 === 1, `${h1}개`);
  const hs = $$('h1,h2,h3,h4,h5,h6').map(h => +h.tagName[1]); let skip = 0; hs.forEach((h, i) => { if (i && h > hs[i - 1] + 1) skip++; });
  add('heading-order', '제목 단계 건너뛰지 않음', !skip, skip ? `${skip}곳` : '', 'warn');
  add('landmarks', 'header, main, footer', $$('header').length && $$('main').length === 1 && $$('footer').length, `header ${$$('header').length} / main ${$$('main').length} / footer ${$$('footer').length}`);
  add('skip', '본문 바로가기 링크', !!document.querySelector('a[href="#main"],a[href="#content"],a.skip'), '', 'warn');

  // 4. 이미지
  const imgs = $$('img'); const fold = innerHeight;
  const noAlt = imgs.filter(i => !i.hasAttribute('alt'));
  const badAlt = imgs.filter(i => /이미지|사진|배너|image|photo|img|banner|hero|carousel|slide|untitled|^\s*\S+\.(jpe?g|png|webp)\s*$/i.test(i.alt || '') && (i.alt || '').length < 20);
  const altCount = {}; imgs.filter(i => i.alt).forEach(i => altCount[i.alt] = (altCount[i.alt] || 0) + 1); const dupAlt = Object.entries(altCount).filter(([, n]) => n > 1);
  add('alt', '모든 img에 alt (의미 있는 문장, 같은 alt 반복 없음)', !noAlt.length && !badAlt.length && !dupAlt.length, `alt 없음 ${noAlt.length}, 성의 없는 alt ${badAlt.length}${badAlt.length ? ' (' + badAlt.slice(0, 2).map(i => i.alt).join(', ') + ')' : ''}, 같은 alt 반복 ${dupAlt.map(([a, n]) => a.slice(0, 12) + ' x' + n).join(', ') || 0}`);
  const brokenImg = imgs.filter(i => i.complete && i.currentSrc && !i.naturalWidth && !i.dataset.envStub);
  add('img-broken', '안 뜨는 이미지 없음', !brokenImg.length, brokenImg.slice(0, 3).map(i => (i.currentSrc || i.src).split('/').pop().slice(0, 40)).join(', '));
  const squashed = imgs.filter(i => vis(i) && i.naturalWidth && /^(fill)$/.test(cs(i).objectFit)).filter(i => { const r = i.getBoundingClientRect(); return Math.abs((r.width / r.height) / (i.naturalWidth / i.naturalHeight) - 1) > .04; });
  add('img-squash', '사진 찌그러짐 없음 (object-fit)', !squashed.length, squashed.slice(0, 3).map(i => (i.currentSrc || i.src).split('/').pop().slice(0, 30)).join(', '));
  const noWH = imgs.filter(i => !(i.getAttribute('width') && i.getAttribute('height')) && cs(i).aspectRatio === 'auto');
  add('img-wh', '모든 img에 width/height (화면 밀림 방지)', !noWH.length, noWH.slice(0, 3).map(i => (i.currentSrc || i.src).split('/').pop().slice(0, 40)).join(', '));
  const below = imgs.filter(i => i.getBoundingClientRect().top > fold * 1.2);
  const eager = below.filter(i => i.loading !== 'lazy');
  add('lazy', '첫 화면 아래 이미지 loading=lazy', !eager.length, `${eager.length}/${below.length} 장이 lazy 아님`);
  const lcp = imgs.filter(i => i.getBoundingClientRect().top < fold && vis(i)).sort((a, b) => b.width * b.height - a.width * a.height)[0];
  add('lcp-lazy', '첫 화면 큰 이미지에 loading=lazy 없음', !lcp || lcp.loading !== 'lazy', lcp ? (lcp.currentSrc || lcp.src).split('/').pop().slice(0, 40) : '첫 화면 이미지 없음');
  add('lcp-img', '첫 화면 큰 이미지 fetchpriority=high', !lcp || lcp.fetchPriority === 'high', lcp ? (lcp.currentSrc || lcp.src).split('/').pop().slice(0, 40) : '첫 화면 이미지 없음', 'warn');
  const big = imgs.filter(i => vis(i) && i.naturalWidth && i.naturalWidth > i.getBoundingClientRect().width * devicePixelRatio * 2.2 && i.naturalWidth > 900);
  add('img-oversize', '보이는 크기보다 과하게 큰 이미지 없음 (srcset)', !big.length, big.slice(0, 3).map(i => `${i.naturalWidth}px→${Math.round(i.getBoundingClientRect().width)}px`).join(', '), 'warn');
  const bgPhotos = $$('body *').filter(e => /url\((?!["']?data:)[^)]*\.(jpe?g|png|webp)/i.test(cs(e).backgroundImage));
  add('bg-photo', 'CSS 배경 사진 없음 (img로)', !bgPhotos.length, `${bgPhotos.length}곳`, 'warn');
  const res = performance.getEntriesByType('resource');
  const imgRes = res.filter(r => r.initiatorType === 'img' || /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(r.name));
  const heavy = imgRes.filter(r => (r.encodedBodySize || r.transferSize) > 300 * 1024);
  add('img-weight', '이미지 장당 300KB 이하', !heavy.length, heavy.map(r => r.name.split('/').pop().slice(0, 30) + ' ' + Math.round((r.encodedBodySize || r.transferSize) / 1024) + 'KB').join(', '));
  const pngPhoto = imgs.filter(i => /\.png(\?|$)/i.test(i.currentSrc || i.src) && i.naturalWidth > 600);
  add('img-format', '사진은 webp/jpg (큰 png 없음)', !pngPhoto.length, `${pngPhoto.length}장`, 'warn');
  const photos = imgs.filter(i => i.alt && !i.closest('a,button,header,nav,footer') && !/\.svg(\?|$)/i.test(i.src) && i.getBoundingClientRect().width >= 120);
  const noZoom = photos.filter(i => !i.classList.contains('pmz-on') && !i.hasAttribute('data-nozoom'));
  add('img-zoom', '사진 클릭 확대 (zoom.js)', !photos.length || (window.__pmZoom && !noZoom.length), window.__pmZoom ? `확대 안 되는 사진 ${noZoom.length}장` : `zoom.js 없음, 본문 사진 ${photos.length}장`);

  // 5. 글자
  const small = texts.filter(e => parseFloat(cs(e).fontSize) < 14);
  add('font-min', '14px 미만 글자 없음', !small.length, small.slice(0, 4).map(e => `${e.textContent.trim().slice(0, 10)}(${cs(e).fontSize})`).join(', '));
  const ps = $$('p, li, dd').filter(e => vis(e) && !e.closest('footer') && [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim().length > 40);
  const pSmall = ps.filter(e => parseFloat(cs(e).fontSize) < 16);
  add('body-16', '본문 문단 16px 이상', !pSmall.length, `${pSmall.length}개`);
  const pTight = ps.filter(e => { const c = cs(e); return c.lineHeight !== 'normal' && parseFloat(c.lineHeight) / parseFloat(c.fontSize) < 1.5; });
  add('body-lh', '본문 행간 1.5 이상', !pTight.length, `${pTight.length}개`);
  const pLong = ps.filter(e => e.getBoundingClientRect().width / parseFloat(cs(e).fontSize) > 40);
  add('measure', '본문 한 줄 40자 이하', !pLong.length, pLong.slice(0, 3).map(e => Math.round(e.getBoundingClientRect().width / parseFloat(cs(e).fontSize)) + '자').join(', '));
  // 2026-12-14 도담 비교 시험에서 눈으로만 잡힌 것: 폰에서 표 첫 칸이 한 글자 폭으로 눌려 세로로 쪼개짐
  const narrow = $$('th, td').filter(e => vis(e) && /[가-힣]{4,}/.test(e.textContent) && e.getBoundingClientRect().width < parseFloat(cs(e).fontSize) * 2.5);
  add('cell-narrow', '표 칸이 눌려 글자가 세로로 쪼개지지 않음', !narrow.length, narrow.slice(0, 3).map(e => e.textContent.trim().slice(0, 8) + ' ' + Math.round(e.getBoundingClientRect().width) + 'px').join(', '));
  const kb = texts.filter(e => cs(e).wordBreak !== 'keep-all' && /[가-힣]{6,}/.test(e.textContent));
  add('keep-all', '한글 word-break: keep-all', !kb.length, `${kb.length}곳`);
  const fams = new Set(texts.map(e => cs(e).fontFamily.split(',')[0].replace(/["']/g, '').trim()));
  add('font-count', '글꼴 3종 이하', fams.size <= 3, [...fams].join(', '));
  await document.fonts.ready;
  const faces = [...document.fonts];
  const fallback = [...fams].filter(f => !/^(system-ui|-apple-system|sans-serif|serif|monospace)$/i.test(f) && !faces.some(x => x.family.replace(/["']/g, '') === f && x.status === 'loaded'));
  add('font-loaded', '지정 글꼴이 실제로 불러와짐', !fallback.length, fallback.join(', '));
  // 과부(한 글자만 다음 줄): 제목의 마지막 줄 폭이 1.5글자 이하
  const widows = $$('h1,h2,h3,.lead,button,a').filter(e => vis(e) && e.textContent.trim().length > 4).filter(e => {
    const r = document.createRange(); r.selectNodeContents(e); const rects = [...r.getClientRects()].filter(x => x.width > 0);
    if (rects.length < 2) return false; const lastTop = Math.max(...rects.map(x => Math.round(x.top)));
    const lw = rects.filter(x => Math.round(x.top) === lastTop).reduce((s, x) => s + x.width, 0);
    return lw < parseFloat(cs(e).fontSize) * 1.6;
  });
  add('widow', '제목, 버튼 끝 한 글자 줄바꿈 없음', !widows.length, widows.slice(0, 4).map(e => e.textContent.trim().slice(0, 14)).join(' / '));

  // 6. 대비
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), pc = {};
  // 어떤 색 표기(rgb, color(srgb ..), oklch)든 캔버스로 rgba 숫자로 바꾼다
  const parse = c => { if (pc[c]) return pc[c]; const m = c.match(/^rgba?\(([^)]+)\)$/); if (m) { const v = m[1].split(/[ ,/]+/).map(Number); return pc[c] = [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; }
    cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return pc[c] = [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const bgOf = e => { let layers = []; for (let n = e; n; n = n.parentElement) { const c = cs(n); if (c.backgroundImage !== 'none' && !/gradient/.test(c.backgroundImage)) return null; const p = parse(c.backgroundColor); const a = p[3] === undefined ? 1 : p[3]; if (a > 0) { layers.push([...p.slice(0, 3), a]); if (a >= 1) break; } }
    let base = [255, 255, 255]; for (const l of layers.reverse()) base = base.map((v, i) => v * (1 - l[3]) + l[i] * l[3]); return base; };
  const media = $$('img,video,canvas,svg,picture,iframe').filter(m => { const r = m.getBoundingClientRect(); return r.width >= 40 && r.height >= 40 && !m.closest('svg svg'); }).map(m => [m, m.getBoundingClientRect()]);
  const imgBehind = e => { const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; return media.some(([m, mr]) => !e.contains(m) && !m.contains(e) && x > mr.left && x < mr.right && y > mr.top && y < mr.bottom); };
  const lowC = [], unknown = [];
  texts.forEach(e => {
    const c = cs(e); const fg = parse(c.color); const bg = bgOf(e);
    if (!bg || imgBehind(e)) { unknown.push(e); return; }
    const a = fg[3] === undefined ? 1 : fg[3]; const f = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
    const L1 = lum(f), L2 = lum(bg); const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const size = parseFloat(c.fontSize), bold = +c.fontWeight >= 700; const need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
    if (ratio < need) lowC.push(`${e.textContent.trim().slice(0, 12)} ${ratio.toFixed(2)}:1`);
  });
  add('contrast', '글자 대비 4.5:1 (큰 글자 3:1)', !lowC.length, lowC.slice(0, 6).join(', '));
  add('contrast-photo', '사진 위 글자는 스크린샷으로 직접 확인', !unknown.length, unknown.length ? `${unknown.length}곳 자동 판정 불가: ` + unknown.slice(0, 3).map(e => e.textContent.trim().slice(0, 10)).join(', ') : '', 'warn');

  // 7. 터치 영역 (문단 속 링크 제외)
  const tapAll = $$('a[href],button,input:not([type=hidden]),select,summary,[role=button]').filter(e => vis(e) && !e.closest('p, td, dd, li p'));
  const sz = e => { const r = e.getBoundingClientRect(); return `${(e.textContent.trim() || e.getAttribute('aria-label') || e.tagName).slice(0, 10)}(${Math.round(r.width)}x${Math.round(r.height)})`; };
  const isBtn = e => e.tagName === 'BUTTON' || /btn|button|cta/i.test(e.className) || cs(e).backgroundColor !== 'rgba(0, 0, 0, 0)' || e.getAttribute('role') === 'button';
  const tiny = tapAll.filter(e => { const r = e.getBoundingClientRect(); return r.height < 24 || r.width < 24; });
  const smallBtn = tapAll.filter(e => !tiny.includes(e) && isBtn(e)).filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; });
  const smallLink = tapAll.filter(e => !tiny.includes(e) && !smallBtn.includes(e)).filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; });
  add('tap', '터치 24px 미만 없음, 버튼은 44x44 이상 (WCAG 2.2 2.5.8)', !tiny.length && !smallBtn.length, [...tiny, ...smallBtn].slice(0, 5).map(sz).join(', '));
  add('tap-link', '글자 링크도 44px 높이 권장 (메뉴, 푸터)', !smallLink.length, smallLink.slice(0, 5).map(sz).join(', '), 'warn');
  const rects = tapAll.map(e => [e, e.getBoundingClientRect()]); const over = [];
  const fixedIn = e => { for (let n = e; n; n = n.parentElement) if (/fixed|sticky/.test(cs(n).position)) return true; return false; };
  rects.forEach(([a, ra], i) => rects.slice(i + 1).forEach(([b, rb]) => { if (a.contains(b) || b.contains(a) || fixedIn(a) !== fixedIn(b)) return; const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top); if (x > 2 && y > 2) over.push(`${sz(a)} + ${sz(b)}`); }));
  add('tap-overlap', '버튼, 링크끼리 겹치지 않음', !over.length, over.slice(0, 3).join(' / '));
  let focusRules = 0, reduced = 0, layoutAnim = 0, sheetsBlocked = 0, hoverGuard = 0;
  for (const ss of document.styleSheets) { let rules; try { rules = ss.cssRules; } catch (e) { sheetsBlocked++; continue; }
    const walk = rs => { for (const r of rs) { if (r.conditionText) { if (/reduced-motion/.test(r.conditionText)) reduced++; if (/hover:\s*hover/.test(r.conditionText)) hoverGuard++; }
      if (r.selectorText && /focus-visible/.test(r.selectorText)) focusRules++;
      if (r.style && /(^|,|\s)(width|height|top|left|right|bottom|margin[\w-]*|padding[\w-]*)(\s|,|$)/.test(r.style.transitionProperty || '')) layoutAnim++;
      if (r.cssRules) walk(r.cssRules); } }; walk(rules); }
  const noOutline = $$('a,button').filter(e => cs(e).outlineStyle === 'none').length;
  add('focus', ':focus-visible 스타일 있음', focusRules > 0, `${focusRules}개 규칙`);
  const moving = $$('body *').some(e => { const c = cs(e); return c.animationName !== 'none' || parseFloat(c.transitionDuration) > 0; }) || $$('[class*=reveal]').length;
  add('reduced-motion', '움직임이 있으면 prefers-reduced-motion 대응', !moving || reduced > 0, `움직임 ${moving ? '있음' : '없음'}, 대응 규칙 ${reduced}`);
  add('layout-anim', 'width/height/top/margin 전환 없음 (transform, opacity만)', !layoutAnim, `${layoutAnim}곳`, 'warn');

  let vhRules = 0, pxRoot = false;
  for (const ss of document.styleSheets) { let rules; try { rules = ss.cssRules; } catch (e) { continue; }
    const walk = rs => { for (const r of rs) { if (r.style) { if (/(^|\s)100vh/.test(r.style.minHeight + ' ' + r.style.height)) vhRules++; if (/^(html|:root)$/.test((r.selectorText || '').trim()) && /px$/.test(r.style.fontSize)) pxRoot = true; } if (r.cssRules) walk(r.cssRules); } }; walk(rules); }
  add('vh', '첫 화면 높이 100vh 대신 svh/dvh (폰 주소창에 가림)', !vhRules, `100vh 규칙 ${vhRules}개`, 'warn');
  add('root-px', 'html 글자 크기를 px로 고정하지 않음 (폰 큰 글씨 설정 존중)', !pxRoot, pxRoot ? 'html{font-size:..px} 있음, 100% 또는 rem 사용' : '', 'warn');
  // 글자 잘림: overflow hidden 상자 안에서 글자가 넘침 (말줄임 의도 제외)
  const clipped = texts.filter(e => { const c = cs(e); if (c.animationName !== 'none' || cs(e.parentElement).animationName !== 'none' || c.whiteSpace === 'nowrap' && c.overflowX !== 'visible' && e.closest('[aria-hidden=true],marquee')) return false; return /hidden|clip/.test(c.overflowX + c.overflowY) && c.textOverflow !== 'ellipsis' && !c.webkitLineClamp?.match(/\d/) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4); });
  add('clip', '글자 잘림 없음 (고정 높이, overflow hidden)', !clipped.length, clipped.slice(0, 3).map(e => e.textContent.trim().slice(0, 14)).join(' / '));
  // 폼
  const fields = $$('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea').filter(vis);
  const noLabel = fields.filter(f => !(f.labels && f.labels.length) && !f.getAttribute('aria-label') && !f.getAttribute('aria-labelledby') && !f.title);
  add('form-label', '입력칸마다 label (WebAIM 100만 사이트 48% 실패 항목)', !noLabel.length, noLabel.slice(0, 3).map(f => f.name || f.type).join(', '));
  const smallInput = W < 800 ? fields.filter(f => parseFloat(cs(f).fontSize) < 16) : [];
  add('input-16', '폰 입력칸 글자 16px 이상 (아이폰 자동 확대 방지)', !smallInput.length, smallInput.slice(0, 3).map(f => `${f.name || f.type}(${cs(f).fontSize})`).join(', '));
  const ids = {}; $$('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1); const dupId = Object.entries(ids).filter(([, n]) => n > 1).map(([k]) => k);
  add('dup-id', 'id 중복 없음 (앵커, label 연결이 깨짐)', !dupId.length, dupId.slice(0, 5).join(', '));
  // 고정 헤더가 앵커 도착 위치를 가림 (WCAG 2.2 2.4.11)
  const hdr = $$('header,[class*=header],nav').filter(e => vis(e) && /fixed|sticky/.test(cs(e).position) && e.getBoundingClientRect().top <= 1).sort((a, b) => b.offsetHeight - a.offsetHeight)[0];
  if (hdr) { const hH = hdr.getBoundingClientRect().height; const pad = parseFloat(cs(document.documentElement).scrollPaddingTop) || 0;
    const targets = [...new Set($$('a[href^="#"]').map(a => a.getAttribute('href').slice(1)).filter(Boolean))].map(id => document.getElementById(decodeURIComponent(id))).filter(Boolean).filter(t => !/^(main|content)$/.test(t.id));
    const hidden = targets.filter(t => pad + (parseFloat(cs(t).scrollMarginTop) || 0) < hH - 4);
    add('anchor-cover', '고정 헤더가 앵커 도착 제목을 가리지 않음 (scroll-margin-top)', !hidden.length, hidden.length ? `헤더 ${Math.round(hH)}px, 여유 부족: #${hidden.slice(0, 4).map(t => t.id).join(' #')}` : ''); }
  // 하단 고정 바가 마지막 내용을 가림
  const bar = $$('body *').filter(e => vis(e) && cs(e).position === 'fixed' && e.getBoundingClientRect().bottom >= innerHeight - 2 && e.getBoundingClientRect().height < innerHeight / 3 && e.getBoundingClientRect().width > W / 2)[0];
  if (bar) { const y0 = scrollY; scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 150));
    const barTop = bar.getBoundingClientRect().top; const last = texts.filter(e => !bar.contains(e) && vis(e)).map(e => e.getBoundingClientRect()).filter(r => r.bottom > barTop && r.top < innerHeight);
    scrollTo(0, y0); add('bottom-bar', '하단 고정 바가 맨 끝 내용을 가리지 않음', !last.length, last.length ? `끝까지 내려도 ${last.length}줄이 바 뒤에 숨음 (body padding-bottom 필요)` : ''); }

  // 8. 간격 체계
  const sp = {}; let tot = 0, on4 = 0;
  $$('body *').filter(vis).forEach(e => { const c = cs(e); [c.paddingTop, c.paddingBottom, c.paddingLeft, c.paddingRight, c.marginTop, c.marginBottom, c.rowGap, c.columnGap].forEach(v => { const n = parseFloat(v); if (v && v.endsWith('px') && n > 1) { const k = Math.round(n * 100) / 100; tot++; if (Math.abs(k / 4 - Math.round(k / 4)) < .02) on4++; sp[k] = (sp[k] || 0) + 1; } }); });
  const pct = tot ? Math.round(on4 / tot * 100) : 100; const odd = Object.entries(sp).filter(([k]) => Math.abs(k / 4 - Math.round(k / 4)) >= .02).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}px x${v}`);
  add('grid4', '간격 값 95% 이상이 4px 배수', pct >= 95, `${pct}% (${Object.keys(sp).length}종). 벗어난 값: ${odd.join(', ')}`);
  const secs = $$('main > section, main > div, body > section').filter(vis).map(s => Math.round(parseFloat(cs(s).paddingTop)));
  let run = 1, maxRun = 1; secs.forEach((v, i) => { if (i && v === secs[i - 1] && v > 0) { run++; maxRun = Math.max(maxRun, run); } else run = 1; });
  add('rhythm', '섹션 위 여백이 같은 값으로 3번 연속 아님', maxRun < 3, secs.join(' / '), 'warn');
  const gut = [...new Set($$('main > section, header, footer').filter(vis).map(s => { const k = s.querySelector('h1,h2,h3,p'); return k ? Math.round(k.getBoundingClientRect().left) : null; }).filter(x => x !== null && x < W / 3))];
  add('gutter', '좌우 여백 기준선 2종 이하 (폰)', W > 500 || gut.length <= 2, `글 시작 x: ${gut.join(', ')}`, 'warn');

  // 9. 링크
  const as = $$('a[href]');
  const dead = as.filter(a => a.getAttribute('href') === '#' || a.getAttribute('href') === '');
  const anchors = as.filter(a => /^#.+/.test(a.getAttribute('href'))).filter(a => !document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))));
  const tel = as.filter(a => a.href.startsWith('tel:')).filter(a => !/^tel:\+?\d{8,13}$/.test(a.getAttribute('href')));
  const blank = as.filter(a => a.target === '_blank' && !/noopener|noreferrer/.test(a.rel));
  const emptyName = $$('a[href],button').filter(e => vis(e) && !e.textContent.trim() && !e.getAttribute('aria-label') && !e.querySelector('img[alt]:not([alt=""]),[aria-label],title'));
  add('links', '빈 링크(#), 없는 앵커, tel 형식, 새 창 rel', !dead.length && !anchors.length && !tel.length && !blank.length, `# ${dead.length} / 없는 앵커 ${anchors.map(a => a.getAttribute('href')).join(' ')} / tel 형식 ${tel.length} / rel 없음 ${blank.length}`);
  add('link-name', '아이콘 링크에 이름(aria-label)', !emptyName.length, `${emptyName.length}개`);
  add('tel-exists', '전화 링크 있음', as.some(a => a.href.startsWith('tel:')), '', 'warn');

  // 10. 문구
  const body = document.body.innerText;
  const emoji = body.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/gu) || [];
  add('emoji', '이모지 없음', !emoji.length, emoji.slice(0, 5).join(' '));
  const typos = [['되요', '돼요'], ['됬', '됐'], ['몇일', '며칠'], ['않되', '안 되'], ['안되요', '안 돼요'], ['어떻해', '어떡해'], ['왠만', '웬만'], ['금새', '금세'], ['할께', '할게'], ['할꺼', '할 거'], ['일부로', '일부러'], ['설겆이', '설거지'], ['오랫만', '오랜만'], ['역활', '역할'], ['희안', '희한'], ['예기', '얘기'], ['로써 결제', '로서 결제'], ['문안하', '무난하'], ['낳아지', '나아지'], ['댓가', '대가'], ['내노라', '내로라']];
  const foundT = typos.filter(([w]) => body.includes(w)).map(([w, r]) => `${w}→${r}`);
  add('typo', '흔한 맞춤법 오류 없음', !foundT.length, foundT.join(', '));
  const junk = (body.match(/\[확인 필요\]|lorem|ipsum|TODO|XXX|010-0000|000-0000|placeholder|undefined|NaN/gi) || []);
  add('placeholder', '임시 문구 없음 ([확인 필요], TODO, 010-0000 등)', !junk.length, [...new Set(junk)].join(', '));
  const dbl = (body.match(/[가-힣.,] {2,}[가-힣]/g) || []).length + (body.match(/ [.,!?]/g) || []).length;
  add('spacing-text', '이중 띄어쓰기, 문장부호 앞 공백 없음', !dbl, `${dbl}곳`, 'warn');
  const endings = { '요': 0, '다': 0 }; (body.match(/[가-힣](요|다)[.]/g) || []).forEach(m => endings[m[1]]++);
  const mixed = endings['요'] && endings['다'] && Math.min(endings['요'], endings['다']) / (endings['요'] + endings['다']) > .25;
  add('tone', '문장 끝 말투 통일 (~요 / ~다)', !mixed, `~요 ${endings['요']} / ~다 ${endings['다']}`, 'warn');

  // 11. AI 티 (design-knowledge/anti-ai.md 와 짝)
  const btns = $$('a,button').filter(e => vis(e) && cs(e).backgroundColor !== 'rgba(0, 0, 0, 0)' && e.textContent.trim());
  const pills = btns.filter(e => parseFloat(cs(e).borderTopLeftRadius) >= e.getBoundingClientRect().height / 2 - 1);
  add('ai-pill', 'A8 알약 버튼이 전부는 아님', !btns.length || pills.length < btns.length || btns.length < 2, `${pills.length}/${btns.length}`, 'warn');
  const gradText = $$('body *').filter(e => /text/.test(cs(e).webkitBackgroundClip || cs(e).backgroundClip));
  const glass = $$('body *').filter(e => /blur/.test(cs(e).backdropFilter || ''));
  const purple = $$('body *').filter(e => { const g = cs(e).backgroundImage; if (!/gradient/.test(g)) return false; const cols = (g.match(/rgba?\([^)]+\)/g) || []).map(parse); return cols.some(([r, gg, b]) => b > 150 && r > 80 && gg < 120); });
  add('ai-grad', 'B 그라데이션 글자, 유리 블러, 보라-파랑 그라데이션 없음', !gradText.length && !glass.length && !purple.length, `글자 ${gradText.length} / 블러 ${glass.length} / 보라 ${purple.length}`);
  const center = texts.filter(e => /h2|h3|p/i.test(e.tagName) && cs(e).textAlign === 'center').length, allHP = texts.filter(e => /h2|h3|p/i.test(e.tagName)).length;
  add('ai-center', 'B 가운데 정렬 남발 아님 (제목, 문단 60% 미만)', !allHP || center / allHP < .6, `${center}/${allHP}`, 'warn');
  const pure = texts.filter(e => /^rgb\(0, 0, 0\)$/.test(cs(e).color)).length + $$('body,main,section').filter(e => /^rgb\(255, 255, 255\)$/.test(cs(e).backgroundColor)).length;
  add('ai-pure', 'B 순수 #000 글자 / #fff 면 없음', !pure, `${pure}곳`, 'warn');
  const eyebrow = texts.filter(e => { const n = e.nextElementSibling; return n && /^H[1-3]$/.test(n.tagName) && parseFloat(cs(e).fontSize) < 15 && e.textContent.trim().length < 24; }).length;
  add('ai-eyebrow', 'A5 제목 위 작은 눈썹 글씨 2회 이하', eyebrow <= 2, `${eyebrow}회`, 'warn');
  const shadowBoxes = $$('body *').filter(e => vis(e) && /rgba?\([^)]+\) \d+px \d+px (1[6-9]|[2-9]\d)px/.test(cs(e).boxShadow) && parseFloat(cs(e).borderTopLeftRadius) >= 12).length;
  add('ai-cards', 'B 둥근 모서리 + 흐린 그림자 카드 남발 아님 (4개 미만)', shadowBoxes < 4, `${shadowBoxes}개`, 'warn');
  const italEn = texts.filter(e => cs(e).fontStyle === 'italic' && /^[A-Za-z ,.'’-]{8,}$/.test(e.textContent.trim())).length;
  add('ai-italic', 'A6 의미 없는 영문 이탤릭 문구 없음', !italEn, `${italEn}곳`, 'warn');

  // 12. 무게 (이 폭에서 실제 불러온 것)
  const nav = performance.getEntriesByType('navigation')[0];
  const total = res.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) + (nav ? (nav.transferSize || nav.encodedBodySize || 0) : 0);
  add('weight', '전체 전송량 1.5MB 이하', total < 1.5 * 1024 * 1024, Math.round(total / 1024) + 'KB, 요청 ' + (res.length + 1) + '개');
  add('requests', '요청 30개 이하', res.length + 1 <= 30, `${res.length + 1}개`, 'warn');
  const htmlKB = nav ? Math.round((nav.decodedBodySize || 0) / 1024) : 0;
  add('html-size', 'index.html 60KB 이하', !htmlKB || htmlKB <= 60, htmlKB + 'KB', 'warn');
  const jsLib = res.filter(r => /jquery|swiper|slick|gsap|aos|bootstrap|fontawesome/i.test(r.name)).map(r => r.name.split('/').pop());
  add('no-lib', '무거운 라이브러리 없음 (jQuery, 슬라이더, 아이콘 폰트)', !jsLib.length, jsLib.join(', '));

  const fontHosts = [...new Set(res.filter(r => /\.(woff2?|ttf|otf)(\?|$)/i.test(r.name) || /fonts\.googleapis|pretendard|font/i.test(r.name)).map(r => new URL(r.name).origin))].filter(o => o !== location.origin);
  const hinted = $$('link[rel~=preconnect],link[rel~=preload]').map(l => { try { return new URL(l.href).origin; } catch (e) { return ''; } });
  const noHint = fontHosts.filter(o => !hinted.includes(o));
  add('font-hint', '외부 글꼴 서버에 preconnect (Web Almanac: 22%만 함)', !noHint.length, noHint.join(', '), 'warn');
  const fails = out.filter(x => x.level === 'fail'), warns = out.filter(x => x.level === 'warn');
  return { width: W, url: location.href, fails: fails.length, warns: warns.length, spacing: { pct4: pct, kinds: Object.keys(sp).length }, totalKB: Math.round(total / 1024), checks: out };
})()
