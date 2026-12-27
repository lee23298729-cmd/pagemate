import { CARDS, TIERS } from './data.js?v=1';
const $ = s => document.querySelector(s), main = $('#main'), won = n => n.toLocaleString('ko-KR') + '원', by = Object.fromEntries(CARDS.map(c => [c.id, c]));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let bag = JSON.parse(sessionStorage.getItem('bag') || '{}'), order = null, scene = null, tier = -1;
const count = () => Object.values(bag).reduce((a, b) => a + b, 0), total = () => Object.entries(bag).reduce((s, [id, n]) => s + by[id].price * n, 0);
function save() { sessionStorage.setItem('bag', JSON.stringify(bag)); const n = count(); $('#count').hidden = !n; $('#count').textContent = n; }
function put(id, n) { const have = bag[id] ?? 0; bag[id] = Math.min(by[id].stock, have + n); save(); return bag[id] > have; }
let hide; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => e.classList.remove('on'), 2200); }
const vars = c => `--c:${c.c};--d:${c.d}`;
const pop = (c, lazy = true) => `<span class="pop"><img src="art/b-${c.id}.webp" alt="" width="744" height="1039"${lazy ? ' loading="lazy"' : ''}><i></i><img class="m" src="art/m-${c.id}.webp" alt="" width="820" height="820"${lazy ? ' loading="lazy"' : ''}></span>`;
const tile = (c, big) => `<a class="tile${big ? ' big' : ''}${c.id === 'demon' && big !== null ? ' long' : ''}" href="#/card/${c.id}" style="${vars(c)}">${c.id === 'demon' && big !== null ? '<span class="shout" aria-hidden="true">버럭!</span>' : ''}${pop(c)}<span class="tag"><strong>${c.name}</strong><span>${TIERS[c.tier]}</span><b>${won(c.price)}</b></span></a>`;

const HERO = ['dragon', 'fish', 'bee', 'ghost', 'yeti'].map(i => by[i]);
const views = {
  home() {
    main.innerHTML = `<section class="hero" id="hero" style="${vars(HERO[0])}"><h1 class="sr">와장창, 몬스터가 깨고 나오는 카드 가게</h1>
<picture><source media="(max-aspect-ratio:1/1)" srcset="art/hero-t.jpg"><img src="art/hero-w.jpg" alt="" width="1280" height="640"></picture><video muted loop playsinline preload="none"></video>
<div class="dock"><div class="pick" role="group" aria-label="몬스터 고르기">${HERO.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="${c.name}" style="${vars(c)}"><img src="art/m-${c.id}.webp" alt="" width="820" height="820"></button>`).join('')}</div><a class="btn" id="see" href="#/card/dragon">화르륵 카드 보기</a></div></section>
<section class="quilt" id="shop"><div class="bar"><h2>어떤 놈을 데려갈까요</h2><div class="filter" role="group" aria-label="등급">${['전체', '와장창', '레어', '노멀'].map((t, i) => `<button type="button" data-t="${[-1, 2, 1, 0][i]}">${t}</button>`).join('')}</div></div><div class="tiles" id="tiles"></div></section>
<div class="run" aria-hidden="true"><div>${[0, 1].map(() => CARDS.map(c => `<span style="color:${c.c}">${c.name}</span>`).join('')).join('')}</div></div>
<section class="safe"><div class="wrap"><img src="art/m-ninja.webp" alt="" width="820" height="820" loading="lazy"><div><h2>화면에서만 깨져요.<br>카드는 멀쩡하게 가요.</h2><ul><li><b>슬리브, 단단한 케이스, 상자</b>까지 세 겹으로 싸서 보내요.</li><li><b>3일 안에</b> 출발하고 배송비는 가격에 들어 있어요.</li><li><b>7일 안에</b> 마음이 바뀌면 환불해 드려요.</li></ul><a class="btn" href="#/guide">배송과 환불 보기</a></div></div></section>`;
    fill(); hero();
  },
  card(id) {
    const c = by[id]; if (!c) return views.home(); const k = CARDS.indexOf(c); let n = 1;
    main.innerHTML = `<section class="one" style="${vars(c)}"><div class="wrap"><div class="stand"><span class="pop big3"><img src="art/b-${c.id}.webp" class="pmz-on" role="button" tabindex="0" data-zoom data-full="art/c-${c.id}.webp" alt="${c.name} 카드" width="744" height="1039"><i></i><img class="m" src="art/m-${c.id}.webp" alt="" width="820" height="820"></span></div>
<div class="tell"><p class="kind"><b>${c.type}</b> ${TIERS[c.tier]} ${c.no}/16</p><h1>${c.name}</h1><p class="say">${c.line}</p><dl class="stat">${[['세기', c.atk], ['맷집', c.def], ['성깔', c.tem]].map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd><i style="--v:${v / 100}"></i></div>`).join('')}</dl>
<div class="buy"><strong>${won(c.price)}</strong><div class="step"><button type="button" aria-label="하나 빼기" data-d="-1">−</button><output>1</output><button type="button" aria-label="하나 더하기" data-d="1">+</button></div><span>${c.stock}장 남음</span></div>
<div class="act"><button class="btn" type="button" id="add">장바구니에 담기</button><button class="btn line" type="button" id="now">바로 사기</button></div><p class="fine">배송비 포함이에요. 3일 안에 출발해요.</p></div></div></section>
<section class="quilt"><div class="bar"><h2>같이 데려가기</h2><a href="#/shop">전체 카드 보기</a></div><div class="tiles even">${[3, 6, 10, 13].map(d => tile(CARDS[(k + d) % 16], null)).join('')}</div></section>`;
    for (const b of main.querySelectorAll('.step button')) b.onclick = () => { n = Math.min(c.stock, Math.max(1, n + +b.dataset.d)); $('.step output').textContent = n; $('.buy strong').textContent = won(c.price * n); };
    $('#add').onclick = () => { if (put(c.id, n)) { fly(c); toast(`${c.name} ${n}장 담았어요`); } else toast('남은 카드를 모두 담았어요'); };
    $('#now').onclick = () => { if (!bag[c.id]) put(c.id, n); location.hash = '#/order'; };
  },
  cart() {
    const rows = Object.entries(bag);
    main.innerHTML = `<section class="paper"><div class="wrap thin"><h1>장바구니</h1>${rows.length ? `<ul class="rows">${rows.map(([id, n]) => { const c = by[id]; return `<li style="${vars(c)}"><a href="#/card/${id}" class="th"><img src="art/m-${id}.webp" alt="${c.name}" width="820" height="820"></a><div><strong>${c.name}</strong><span>${won(c.price)}</span></div><div class="step"><button type="button" aria-label="${c.name} 하나 빼기" data-id="${id}" data-d="-1">−</button><output>${n}</output><button type="button" aria-label="${c.name} 하나 더하기" data-id="${id}" data-d="1"${n >= c.stock ? ' disabled' : ''}>+</button></div><b>${won(c.price * n)}</b></li>`; }).join('')}</ul><p class="sum">모두 더해서 <strong>${won(total())}</strong></p><a class="btn wide" href="#/order">주문하기</a>` : `<div class="none"><img src="art/m-ghost.webp" alt="" width="820" height="820"><p>아직 아무도 안 담겼어요.</p><a class="btn" href="#/shop">카드 고르러 가기</a></div>`}</div></section>`;
    for (const b of main.querySelectorAll('.step button')) b.onclick = () => { const id = b.dataset.id; bag[id] += +b.dataset.d; if (bag[id] < 1) delete bag[id]; save(); views.cart(); };
  },
  order() {
    if (!count()) return views.cart();
    main.innerHTML = `<section class="paper"><div class="wrap thin"><h1>주문서</h1><p class="lead">${Object.entries(bag).map(([id, n]) => `${by[id].name} ${n}장`).join(', ')}</p><form novalidate>
<label>받는 분<input name="name" autocomplete="off" maxlength="30"></label><label>휴대폰 번호<input name="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="010-0000-0000"></label><label>주소<input name="address" autocomplete="off" maxlength="120" placeholder="도로명 주소와 동, 호수"></label>
<p class="fine">예시 화면이라 아무렇게나 적어도 돼요. 적은 내용은 어디에도 보내거나 저장하지 않아요.</p><p class="err" role="alert"></p><button class="btn wide">${won(total())} 결제하기</button></form></div></section>`;
    $('form').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), miss = [['name', '받는 분을'], ['phone', '휴대폰 번호를'], ['address', '주소를']].find(([k]) => !f[k].trim());
      if (miss) { $('.err').textContent = `${miss[1]} 적어 주세요.`; $(`[name=${miss[0]}]`).focus(); return; }
      const d = document.createElement('dialog'); d.className = 'pay'; d.innerHTML = `<h2>예시 결제창</h2><p>실제 가게라면 여기에 결제 회사 창이 떠요. 지금은 돈이 나가지 않아요.</p><button class="btn wide" type="button">${won(total())} 결제된 걸로 하기</button><button class="text" type="button">취소</button>`; document.body.append(d); d.onclose = () => d.remove(); const [ok, no] = d.querySelectorAll('button');
      no.onclick = () => d.close(); ok.onclick = () => { order = { name: f.name.trim(), bag, sum: total() }; bag = {}; save(); d.close(); location.hash = '#/done'; }; d.showModal(); };
  },
  done() {
    if (!order) return views.home(); const ids = Object.keys(order.bag), c = by[ids[0]];
    main.innerHTML = `<section class="party" style="${vars(c)}"><div class="wrap"><div class="gang">${ids.slice(0, 5).map((id, i, a) => `<img src="art/m-${id}.webp" alt="" width="820" height="820" style="--i:${i - (a.length - 1) / 2}">`).join('')}</div><h1>${c.name}${ids.length > 1 ? ` 말고도 ${ids.length - 1}마리가` : (c.name.charCodeAt(c.name.length - 1) - 44032) % 28 ? '이' : '가'} <br>짐 싸는 중</h1><p>${esc(order.name)}님, ${won(order.sum)} 주문이 끝난 화면이에요. 예시라서 실제로 오지는 않아요.</p><a class="btn" href="#/shop">더 구경하기</a></div></section>`;
  },
  guide() {
    main.innerHTML = `<section class="paper"><div class="wrap thin doc"><h1>배송과 환불</h1><h2>배송</h2><p>주문한 날부터 3일 안에 보내요. 배송비는 카드 가격에 들어 있어요. 슬리브에 넣고, 단단한 케이스에 끼우고, 상자에 담아요.</p><h2>환불</h2><p>받은 날부터 7일 안에 환불할 수 있어요. 마음이 바뀐 경우 돌려보내는 배송비는 구매자가 내고, 카드가 안내와 다르거나 상했으면 저희가 내요.</p><h2>미성년자 주문</h2><p>부모님 동의를 받고 주문해 주세요. 동의 없이 산 카드는 본인이나 부모님이 취소할 수 있어요.</p><p class="fine">가상 가게의 예시 안내예요.</p></div></section>`;
  },
};
function fill() { const list = CARDS.filter(c => tier < 0 || c.tier === tier); $('#tiles').className = 'tiles' + (tier < 0 ? '' : ' even'); const o = tier < 0 ? ['dragon', 'bunny', 'ninja', 'frog', 'birb', 'demon', 'yeti', 'cactus', 'alien', 'fish', 'bee', 'ghost', 'king', 'bat', 'mush', 'dino'].map(i => by[i]) : list;
  $('#tiles').innerHTML = o.map(c => tile(c, tier < 0 ? c.tier === 2 : null)).join(''); for (const b of document.querySelectorAll('.filter button')) { b.ariaPressed = String(+b.dataset.t === tier); b.onclick = () => { tier = +b.dataset.t; fill(); }; } }
function fly(c) { const a = $('.stand .pop'), to = $('.bag').getBoundingClientRect(), r = a.getBoundingClientRect(), i = new Image(); i.src = `art/c-${c.id}.webp`; i.className = 'fly'; i.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`; document.body.append(i);
  i.animate([{ transform: 'none' }, { transform: `translate(${(to.left - r.left) * .35}px,${-80}px) scale(.7) rotate(14deg)`, offset: .45 }, { transform: `translate(${to.left + to.width / 2 - r.left - r.width / 2}px,${to.top + 20 - r.top - r.height / 2}px) scale(.05) rotate(200deg)` }], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { i.remove(); $('.bag').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 320 }); }; }
// 3D를 못 띄우는 기기에서는 같은 장면을 영상으로 튼다
function film() { const v = $('.hero video'); if (!v) return; v.muted = true; v.src = innerWidth > innerHeight ? 'art/hero-w.mp4' : 'art/hero-t.mp4'; v.play().catch(() => {}); $('.pick').hidden = true; }
async function hero() {
  const box = $('#hero'), see = $('#see'), pick = [...box.querySelectorAll('.pick button')];
  try { const s = await (await import('./fx.js?v=1')).stage(box, HERO, { onlost() { box.classList.remove('live'); film(); }, onshow(i) { const c = HERO[i]; see.href = '#/card/' + c.id; see.textContent = `${c.name} 카드 보기`; pick.forEach((b, k) => { b.ariaPressed = String(k === i); }); } });
    if (!box.isConnected) return s.destroy(); scene = s; box.classList.add('live'); pick.forEach((b, i) => { b.onclick = () => s.pick(i); });
  } catch (e) { console.warn('3D 대신 영상:', e.message); film(); }
}
function route() {
  const [, v = '', id] = (location.hash || '#/').split('/'); if (location.hash === '#main') return main.focus();
  if (v === 'shop' && $('#shop')) return $('#shop').scrollIntoView({ behavior: 'smooth' });
  scene?.destroy(); scene = null; (views[v] && v !== 'home' ? views[v] : views.home)(id); document.title = (v === 'card' && by[id] ? by[id].name + ' | ' : '') + '와장창 카드 가게 (가상 예시)';
  scrollTo({ top: 0, behavior: 'instant' }); if (v === 'shop') $('#shop').scrollIntoView({ behavior: 'instant' });
}
addEventListener('pointermove', e => { const c = e.target.closest?.('.tile,.stand'); if (!c) return; const r = c.getBoundingClientRect(), p = c.querySelector('.pop'); p.style.setProperty('--x', ((e.clientX - r.left) / r.width - .5).toFixed(3)); p.style.setProperty('--y', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }, { passive: true });
addEventListener('hashchange', route); save(); route();
