const L = { search: '', hash: '', origin: '', replace: u => go(u, 'replaceState'), reload: () => go(cur), set href(u) { go(u); } }; let cur = '/';
const PAGES = {"board":"<div id=\"view\" class=\"wrap\"></div>","index":"\n<section class=\"hero\"><h1>백 칸 중에<br>한 칸을 골라 보세요</h1>\n<p>남은 칸과 확률을 보고 고르는 카드 뽑기 가게, 빈빈tcg</p><a class=\"btn\" href=\"#draw\">번호 고르러 가기</a>\n<div class=\"hand\" aria-hidden=\"true\"><img src=\"art/cranes.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:-3\"><img src=\"art/moonhawk.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:-2\"><img src=\"art/crows.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:-1\"><img src=\"art/tiger.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:0\"><img src=\"art/foxfire.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:1\"><img src=\"art/dragon.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:2\"><img src=\"art/falcon.webp\" alt=\"\" width=\"630\" height=\"880\" style=\"--i:3\"></div></section>\n<section id=\"draw\" class=\"wrap\"><h2>지금 열린 뽑기판</h2><div id=\"boards\"></div></section>\n<section class=\"lock\"><div class=\"wrap\"><h2>순서는 팔기 전에<br>잠가 둬요</h2><div>\n<p>카드 순서는 판매를 시작하기 전에 한 번만 섞고, 그 순서로 만든 확인 코드를 뽑기판에 적어 둬요. 다 팔리면 원래 순서를 공개해서 중간에 바꾸지 않았는지 누구나 맞춰 볼 수 있어요.</p>\n<p>열기 전이라면 7일 안에 환불받을 수 있어요. <a href=\"/refund\">환불과 배송 안내</a></p></div></div></section>\n<section id=\"shop\" class=\"wrap\"><h2>박스, 팩, 낱장 카드</h2><div class=\"filter\" id=\"filter\"></div><div class=\"grid\" id=\"products\"></div></section>","item":"<div id=\"view\" class=\"wrap\"></div>","lookup":"<div class=\"wrap narrow\"><h1>주문 확인</h1><p>결제한 뒤 받은 주문번호와 휴대폰 번호를 적어 주세요.</p><form id=\"form\" novalidate>\n<label>주문번호<input name=\"orderId\" required placeholder=\"BB로 시작하는 번호\" autocapitalize=\"characters\"></label><label>휴대폰 번호<input name=\"phone\" type=\"tel\" inputmode=\"tel\" autocomplete=\"tel\" required></label>\n<p class=\"err\" role=\"alert\" id=\"err\"></p><button class=\"btn wide\">주문 찾기</button></form></div>","order":"<div class=\"wrap narrow\"><h1>주문서</h1><div id=\"sum\"></div><form id=\"form\" novalidate>\n<label>받는 분<input name=\"name\" autocomplete=\"name\" required maxlength=\"30\"></label>\n<label>휴대폰 번호<input name=\"phone\" type=\"tel\" inputmode=\"tel\" autocomplete=\"tel\" required placeholder=\"010-0000-0000\"></label>\n<label>우편번호<input name=\"zip\" inputmode=\"numeric\" autocomplete=\"postal-code\" required maxlength=\"5\"></label>\n<label>주소<input name=\"address\" autocomplete=\"street-address\" required maxlength=\"200\" placeholder=\"도로명 주소와 동, 호수\"></label>\n<label class=\"check only-board\"><input type=\"checkbox\" name=\"adult\"><span>만 19세 이상이에요.</span></label>\n<label class=\"check only-board\"><input type=\"checkbox\" name=\"opened\"><span>무작위 상품이라 원하는 카드가 안 나올 수 있고, 카드를 연 뒤에는 마음이 바뀌어도 환불이 제한된다는 안내를 확인했어요.</span></label>\n<label class=\"check\"><input type=\"checkbox\" name=\"agree\"><span><a href=\"/terms\" target=\"_blank\">이용약관</a>, <a href=\"/refund\" target=\"_blank\">환불과 배송 안내</a>, <a href=\"/privacy\" target=\"_blank\">개인정보 수집과 이용</a>에 동의해요.</span></label>\n<p class=\"err\" role=\"alert\" id=\"err\"></p><button class=\"btn wide\" id=\"pay\">결제하기</button></form></div>","pay":"<div class=\"wrap narrow center\" id=\"view\" role=\"status\"><h1>결제를 확인하고 있어요</h1><p>창을 닫지 말고 잠시만 기다려 주세요.</p></div>","privacy":"<article class=\"wrap narrow doc\"><h1>개인정보처리방침</h1><p class=\"draft\">오픈 전에 사업자 정보를 넣고 전문가 확인을 받아야 하는 초안이에요.</p>\n<h2>모으는 정보와 이유</h2><p>주문과 배송, 환불을 위해 이름, 휴대폰 번호, 우편번호, 주소, 주문 내역을 모아요. 번호를 한꺼번에 잡아 두는 부정 이용을 막기 위해 접속 IP를 모아요.</p>\n<h2>모으지 않는 정보</h2><p>카드번호, 유효기간, 비밀번호는 토스페이먼츠 결제창에서 입력하고 이 사이트에는 저장하지 않아요.</p>\n<h2>보관 기간</h2><p>계약과 청약철회, 대금 결제와 상품 공급 기록은 전자상거래법에 따라 5년, 소비자 불만과 분쟁 처리 기록은 3년 보관한 뒤 지워요.</p>\n<h2>처리를 맡기는 곳</h2><p>토스페이먼츠(결제), Supabase(주문 정보 보관), Vercel(사이트 운영), 택배사(배송, 정해지면 적어요). 국외 보관 여부와 지역은 오픈 전에 확정해서 적어요.</p>\n<h2>이용자의 권리</h2><p>언제든 내 정보를 보거나 고치거나 지워 달라고 할 수 있어요. 아래 고객센터로 연락해 주세요.</p>\n<h2>개인정보 보호책임자</h2><p>입력 전, 입력 전</p></article>","refund":"<article class=\"wrap narrow doc\"><h1>환불과 배송 안내</h1><p class=\"draft\">오픈 전에 사업자 정보를 넣고 전문가 확인을 받아야 하는 초안이에요.</p>\n<h2>뽑기 상품 (쿠지, 오리파)</h2>\n<h3>카드를 열기 전</h3><p>결제한 날부터 7일 안에 환불받을 수 있어요. 내 주문 화면에서 직접 환불하면 돼요. 여러 장을 샀다면 아직 열지 않은 카드만큼 환불해 드려요.</p>\n<h3>카드를 연 뒤</h3><p>카드를 열면 어떤 카드인지 정해지고 그 번호를 다시 팔 수 없어서, 마음이 바뀐 이유로는 환불이 제한돼요. 결제 전에 이 내용을 한 번 더 확인해요.</p>\n<h2>박스, 팩, 낱장 카드</h2><p>받은 날부터 7일 안에 환불받을 수 있어요. 마음이 바뀌어 돌려보내는 배송비는 구매자가 내요. 팩이나 박스를 뜯어 다시 팔기 어려워진 상품은 환불이 제한돼요.</p>\n<h2>상품이 다르거나 문제가 있을 때</h2><p>받은 상품이 안내와 다르면 받은 날부터 3개월 안에, 그 사실을 안 날부터 30일 안에 환불이나 교환을 받을 수 있어요. 카드를 연 뒤에도 마찬가지고 배송비는 저희가 내요.</p>\n<h2>환불 시기</h2><p>상품을 돌려받은 날부터 3영업일 안에 결제를 취소해요. 아직 보내지 않은 상품은 환불을 신청한 날부터 3영업일 안에 취소해요.</p>\n<h2>배송</h2><p>배송비는 상품 가격에 들어 있어요. 일반 상품은 결제한 날부터, 뽑기 상품은 카드를 모두 연 날부터 3영업일 안에 보내요. 늦어지거나 보낼 수 없으면 먼저 연락드리고, 원하시면 환불해 드려요.</p>\n<h2>하지 않는 것</h2><p>뽑은 카드를 현금이나 포인트로 바꿔 드리거나 되사지 않아요.</p></article>","result":"<div class=\"wrap\" id=\"view\"></div>","terms":"<article class=\"wrap narrow doc\"><h1>이용약관</h1><p class=\"draft\">오픈 전에 사업자 정보를 넣고 전문가 확인을 받아야 하는 초안이에요.</p>\n<h2>1. 목적</h2><p>이 약관은 빈빈tcg(이하 \"가게\")가 운영하는 온라인 상점에서 상품을 사고팔 때 가게와 이용자의 권리와 의무를 정해요.</p>\n<h2>2. 주문과 계약</h2><p>이용자가 주문서를 쓰고 결제를 마치면 계약이 이루어져요. 결제가 끝나지 않은 번호는 10분 뒤에 풀려요.</p>\n<h2>3. 뽑기 상품</h2><p>쿠지와 오리파는 가게가 구성한 실물 카드 가운데 한 장을 무작위로 받는 상품이고, 제조사의 미개봉 상품과는 달라요. 등급별 카드, 수량, 확률, 가장 낮은 등급의 가치를 결제 전 화면에 적어요. 특정 카드나 구매 금액 이상의 가치를 보장하지 않아요.</p>\n<h2>4. 이용 제한</h2><p>뽑기 상품은 만 19세 이상만 살 수 있어요. 미성년자가 법정대리인의 동의 없이 산 경우 본인이나 법정대리인이 계약을 취소할 수 있어요.</p>\n<h2>5. 환금 금지</h2><p>가게는 뽑은 카드를 현금이나 포인트로 바꿔 주거나 되사지 않아요.</p>\n<h2>6. 환불과 배송</h2><p><a href=\"/refund\">환불과 배송 안내</a>를 따라요.</p>\n<h2>7. 책임과 분쟁</h2><p>가게의 잘못으로 생긴 손해는 가게가 배상해요. 분쟁이 생기면 소비자분쟁해결기준을 따르고, 한국 법을 적용해요.</p></article>"};
const DATA = {"boards":[{"id":"red-morning","kind":"오리파","name":"붉은 아침 100구","intro":"까마귀, 여우불, 용 카드를 앞세운 100칸짜리 오리파예요.","price":10000,"cover":"art/crows.webp","prizes":[{"tier":"1등상","name":"해를 문 까마귀","image":"art/crows.webp","value":150000,"qty":1},{"tier":"2등상","name":"여우불 나무","image":"art/foxfire.webp","value":60000,"qty":2},{"tier":"2등상","name":"용을 부리는 이","image":"art/dragon.webp","value":60000,"qty":2},{"tier":"3등상","name":"먹빛 잉어","image":"art/carp.webp","value":20000,"qty":5},{"tier":"3등상","name":"초승달 매","image":"art/moonhawk.webp","value":20000,"qty":5},{"tier":"4등상","name":"칼집 위의 매","image":"art/falcon.webp","value":5000,"qty":30},{"tier":"4등상","name":"폭포 잉어","image":"art/leap.webp","value":5000,"qty":30},{"tier":"4등상","name":"두루미 셋","image":"art/cranes.webp","value":5000,"qty":25}],"commit_hash":"2f4880740d19724f9bd9453b201b8d89d75aca9b68c65214c33a576a8449be5b"},{"id":"tiger-kuji","kind":"쿠지","name":"줄무늬 호랑이 쿠지","intro":"한 장에 5천 원, 60칸짜리 쿠지예요.","price":5000,"cover":"art/tiger.webp","prizes":[{"tier":"A상","name":"줄무늬 호랑이","image":"art/tiger.webp","value":50000,"qty":2},{"tier":"B상","name":"달밤 까마귀","image":"art/raven.webp","value":15000,"qty":8},{"tier":"C상","name":"폭포 잉어","image":"art/leap.webp","value":3000,"qty":25},{"tier":"C상","name":"두루미 셋","image":"art/cranes.webp","value":3000,"qty":25}],"commit_hash":"9f55f3ab93c3b77cb829b3e93fada9c2fe9571ec75e56144c04d3f12c77e2e11"}],"products":[{"id":"box-pond","category":"박스","name":"먹빛 연못 박스","intro":"먹빛 연못 팩 20개가 든 미개봉 박스예요.","price":60000,"stock":12,"image":"art/box-a.webp"},{"id":"box-foxfire","category":"박스","name":"여우불 박스","intro":"여우불 팩 20개가 든 미개봉 박스예요.","price":72000,"stock":6,"image":"art/box-b.webp"},{"id":"pack-pond","category":"팩","name":"먹빛 연못 팩","intro":"카드 5장이 든 미개봉 팩이에요.","price":3500,"stock":80,"image":"art/pack-a.webp"},{"id":"pack-morning","category":"팩","name":"붉은 아침 팩","intro":"카드 5장이 든 미개봉 팩이에요.","price":3500,"stock":64,"image":"art/pack-b.webp"},{"id":"single-raven","category":"낱장","name":"달밤 까마귀 006","intro":"슬리브와 탑로더에 넣어 보내 드려요.","price":15000,"stock":3,"image":"art/raven.webp"},{"id":"single-dragon","category":"낱장","name":"용을 부리는 이 005","intro":"슬리브와 탑로더에 넣어 보내 드려요.","price":58000,"stock":1,"image":"art/dragon.webp"}]};
const $ = (s, r = document) => r.querySelector(s);
const won = n => n.toLocaleString('ko-KR') + '원';
let params = new URLSearchParams(L.search);
// 글자는 항상 textContent로 넣는다 (서버에서 온 값이 코드로 실행되지 않게)
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {}))
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'style') e[k] = v; else if (v != null) e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
}
const img = (src, alt, w = 630, hgt = 880) => h('img', { src, alt, width: w, height: hgt });
const pct = (a, b) => (b ? a / b * 100 : 0).toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '%';
let kept = null; const picked = { get: () => kept, set: v => { kept = v; } };

const pages = {
  async index() {
    const { boards, products } = await api('home');
    $('#boards').append(...boards.map(b => h('a', { className: 'pan', href: `/board?id=${b.id}` },
      h('div', { className: 'pan-art' }, img(b.cover, '')),
      h('div', { className: 'pan-body' }, h('p', { className: 'kind' }, b.kind), h('h3', {}, b.name), h('p', {}, b.intro),
        h('dl', { className: 'tiers' }, b.tiers.map(t => h('div', { className: 't' + Math.min(t.tier_no, 4) }, h('dt', {}, t.tier), h('dd', {}, `${t.qty}장`)))),
        h('div', { className: 'meter', style: `--v:${b.left / b.total}` }),
        h('p', { className: 'pan-foot' }, h('strong', {}, won(b.price)), h('span', {}, b.left ? `${b.total}칸 중 ${b.left}칸 남음` : '다 팔렸어요'))))));
    const grid = $('#products'), cats = ['전체', ...new Set(products.map(p => p.category))];
    const draw = c => grid.replaceChildren(...products.filter(p => c === '전체' || p.category === c).map(p =>
      h('a', { className: 'prod', href: `/item?id=${p.id}` }, h('div', { className: 'shelf' }, img(p.image, p.name)),
        h('h3', {}, p.name), h('p', {}, p.stock ? won(p.price) : '품절'))));
    $('#filter').append(...cats.map((c, i) => h('button', { type: 'button', ariaPressed: String(!i), onclick: e => {
      for (const b of $('#filter').children) b.ariaPressed = String(b === e.target); draw(c); } }, c)));
    draw('전체');
  },

  async board() {
    const b = await api('board', { id: params.get('id') }), sel = new Set();
    document.title = `${b.name} | 빈빈tcg`;
    const free = b.slots.filter(s => !s.taken).map(s => s.no), remain = b.prizes.reduce((n, p) => n + p.left, 0);
    const tiers = [...new Set(b.prizes.map(p => p.tier))].map(t => { const ps = b.prizes.filter(p => p.tier === t);
      return { tier: t, no: ps[0].tier_no, qty: ps.reduce((n, p) => n + p.qty, 0), left: ps.reduce((n, p) => n + p.left, 0), ps }; });
    const low = Math.min(...b.prizes.map(p => p.value));
    const say = h('p', { className: 'err', role: 'alert' }), total = h('strong'), nos = h('span'), buy = h('button', { className: 'btn', type: 'button', onclick() {
      picked.set({ kind: 'board', id: b.id, nos: [...sel].sort((x, y) => x - y), title: b.name, price: b.price }); L.href = '/order'; } });
    const btns = new Map(b.slots.map(s => [s.no, h('button', { type: 'button', className: 'slot' + (s.tier ? ' t' + Math.min(s.tier_no, 4) : ''), disabled: s.taken, ariaPressed: 'false',
      ariaLabel: `${s.no}번${s.tier ? `, ${s.tier} 나감` : s.taken ? ', 팔림' : ''}`, onclick: () => toggle(s.no) }, s.tier ?? (s.taken ? '팔림' : String(s.no)))]));
    function sync() {
      for (const [n, e] of btns) if (!e.disabled) e.ariaPressed = String(sel.has(n));
      total.textContent = won(sel.size * b.price); nos.textContent = sel.size ? `${[...sel].sort((x, y) => x - y).join(', ')}번` : '번호를 골라 주세요';
      buy.disabled = !sel.size; buy.textContent = sel.size ? `${sel.size}장 주문하기` : '주문하기';
    }
    function toggle(n) {
      say.textContent = '';
      if (!sel.delete(n)) { if (sel.size >= b.max) say.textContent = `한 번에 ${b.max}장까지 고를 수 있어요.`; else sel.add(n); }
      sync();
    }
    const random = () => { const rest = free.filter(n => !sel.has(n)); if (rest.length) toggle(rest[crypto.getRandomValues(new Uint32Array(1))[0] % rest.length]); };
    $('#view').append(
      h('div', { className: 'board-head' }, h('div', {}, h('p', { className: 'kind' }, b.kind), h('h1', {}, b.name), h('p', {}, b.intro),
        h('p', { className: 'price' }, h('strong', {}, won(b.price)), ' 한 장')),
        h('div', { className: 'trio', ariaHidden: 'true' }, b.prizes.slice(0, 3).map(p => img(p.image, '')))),
      h('div', { className: 'board-main' },
        h('section', { ariaLabel: '번호 고르기' }, h('div', { className: 'row' }, h('h2', {}, '번호 고르기'), h('button', { type: 'button', className: 'link', onclick: random, disabled: !free.length }, '아무 번호나 하나')),
          h('p', {}, `${b.total}칸 중 ${free.length}칸 남음`), h('div', { className: 'slots' }, [...btns.values()])),
        h('section', { className: 'odds' }, h('h2', {}, '확률과 남은 카드'),
          h('table', {}, h('thead', {}, h('tr', {}, ['등급', '처음 확률', '지금 확률', '남은 카드'].map(t => h('th', { scope: 'col' }, t)))),
            h('tbody', {}, tiers.map(t => h('tr', {}, h('th', { scope: 'row' }, h('span', { className: 'chip t' + Math.min(t.no, 4) }, t.tier)), h('td', {}, pct(t.qty, b.total)), h('td', {}, pct(t.left, remain)), h('td', {}, `${t.left} / ${t.qty}장`))))),
          h('ul', { className: 'notes' }, h('li', {}, `가장 낮은 등급도 ${won(low)} 상당의 카드예요.`), h('li', {}, '팔렸지만 아직 열지 않은 칸은 남은 카드에 들어 있어요.'),
            h('li', {}, '원하는 카드나 산 값 이상의 가치를 보장하지 않아요.'), h('li', {}, '만 19세 이상만 살 수 있고, 뽑은 카드를 되사지 않아요.')))),
      h('section', {}, h('h2', {}, '들어 있는 카드'), tiers.map(t => h('div', { className: 'lineup' }, h('h3', {}, t.tier, h('small', {}, `${t.qty}장`)),
        h('div', { className: 'cards' }, t.ps.map(p => h('figure', { className: p.left ? '' : 'gone' }, h('div', { className: t.no === 1 ? 'foil' : '' }, img(p.image, p.name)), h('figcaption', {}, h('b', {}, p.name), `${won(p.value)} 상당, ${p.left} / ${p.qty}장`))))))),
      h('section', { className: 'code' }, h('h2', {}, '순서 확인 코드'), h('p', {}, b.seed ? '다 열린 뽑기판이에요. 아래 원래 순서를 SHA-256으로 바꾸면 코드와 같아요.' : '팔기 전에 섞은 순서로 만든 코드(SHA-256)예요. 모든 카드가 열리면 원래 순서를 여기에 공개해요.'),
        h('code', {}, b.commit_hash), b.seed && h('code', {}, b.seed)),
      h('div', { className: 'bar' }, h('div', { className: 'wrap' }, h('div', {}, nos, total), say, buy)));
    sync();
  },

  async item() {
    const p = await api('product', { id: params.get('id') }); let qty = 1;
    document.title = `${p.name} | 빈빈tcg`;
    const out = h('output', {}, '1'), total = h('strong', {}, won(p.price));
    const step = d => () => { qty = Math.min(Math.max(qty + d, 1), Math.min(p.stock, 20)); out.textContent = qty; total.textContent = won(qty * p.price); };
    $('#view').append(h('div', { className: 'item' }, h('div', { className: 'shelf' }, img(p.image, p.name)), h('div', {},
      h('p', { className: 'kind' }, p.category), h('h1', {}, p.name), h('p', {}, p.intro), h('p', { className: 'price' }, h('strong', {}, won(p.price)), ' 배송비 포함'),
      p.stock ? [h('div', { className: 'step' }, h('button', { type: 'button', ariaLabel: '하나 빼기', onclick: step(-1) }, '−'), out, h('button', { type: 'button', ariaLabel: '하나 더하기', onclick: step(1) }, '+'), h('span', {}, `${p.stock}개 남음`)),
        h('p', { className: 'sum' }, '합계 ', total), h('button', { className: 'btn wide', type: 'button', onclick() { picked.set({ kind: 'product', id: p.id, qty, title: p.name, price: p.price }); L.href = '/order'; } }, '구매하기')] : h('p', { className: 'err' }, '품절됐어요.'),
      h('p', { className: 'small' }, '결제한 날부터 3영업일 안에 보내요. 받은 날부터 7일 안에 환불받을 수 있어요. ', h('a', { href: '/refund' }, '환불과 배송 안내')))));
  },

  async order() {
    const o = picked.get(); if (!o) return L.replace('/');
    const n = o.kind === 'board' ? o.nos.length : o.qty, err = $('#err'), btn = $('#pay'), form = $('#form');
    if (o.kind !== 'board') for (const e of document.querySelectorAll('.only-board')) e.remove();
    $('#sum').append(h('div', { className: 'sumbox' }, h('div', {}, h('b', {}, o.title), h('p', {}, o.kind === 'board' ? `${o.nos.join(', ')}번` : `${n}개`)), h('strong', {}, won(n * o.price))));
    btn.textContent = `${won(n * o.price)} 결제하기`;
    if (params.get('fail')) err.textContent = '결제를 마치지 않았어요. 돈은 빠져나가지 않았어요.';
    form.onsubmit = async e => {
      e.preventDefault(); err.textContent = '';
      const f = new FormData(form);
      if (o.kind === 'board' && !(f.get('adult') && f.get('opened'))) return err.textContent = '뽑기 상품 안내 두 가지를 확인해 주세요.';
      btn.disabled = true;
      try {
        const made = await api('order', { ...Object.fromEntries(f), kind: o.kind, id: o.id, nos: o.nos, qty: o.qty, prev: o.prev, adult: !!f.get('adult'), agree: !!f.get('agree') });
        o.prev = made.orderId; picked.set(o);
        const T = await loadToss(), w = T(made.clientKey).widgets({ customerKey: T.ANONYMOUS });
        await w.setAmount({ value: made.amount, currency: 'KRW' });
        const win = await w.renderPaymentWindow({ orderName: made.title });
        win.on('paymentRequest', () => w.requestPayment({ orderId: made.orderId, orderName: made.title, successUrl: L.origin + '/pay', failUrl: L.origin + '/order?fail=1' })
          .catch(x => { err.textContent = x.message; btn.disabled = false; }));
        win.on('cancel', () => { win.destroy(); btn.disabled = false; });
      } catch (x) { err.textContent = x.message; btn.disabled = false; }
    };
  },

  async pay() {
    const run = async () => {
      try {
        const { token } = await api('confirm', { paymentKey: params.get('paymentKey'), orderId: params.get('orderId'), amount: params.get('amount') });
        kept = null; L.replace('/result#' + token);
      } catch (e) {
        const wait = e.status === 503 || !e.status;
        $('#view').replaceChildren(h('h1', {}, wait ? '아직 확인하고 있어요' : '결제하지 못했어요'), h('p', {}, e.message),
          wait ? h('button', { className: 'btn', type: 'button', onclick: run }, '다시 확인하기') : h('a', { className: 'btn', href: '/' }, '처음으로 가기'));
      }
    };
    await run();
  },

  async result() {
    const token = L.hash.slice(1); if (!token) return L.replace('/lookup');
    const o = await api('view', { token }), view = $('#view'), draw = o.kind === 'board';
    const state = o.status === 'refunded' ? '환불했어요' : o.status === 'refunding' ? '환불을 확인하고 있어요' : o.shipped_at ? '보냈어요' : draw && o.slots.some(s => !s.opened) ? '카드를 눌러 열어 보세요' : draw ? '모두 열었어요' : '주문이 끝났어요';
    const err = h('p', { className: 'err', role: 'alert' }), live = h('p', { className: 'sr', role: 'status' });
    const flips = o.slots.map(s => {
      const face = h('span', { className: 'face' }), cap = h('span', { className: 'cap' }, `${s.no}번`);
      const btn = h('button', { type: 'button', className: 'flip', ariaLabel: `${s.no}번 카드 열기` }, h('span', { className: 'inner' }, h('span', { className: 'backside' }, img('art/back.webp', '')), face));
      const show = async p => {
        const i = img(p.image, p.name); face.replaceChildren(i); face.classList.toggle('foil', p.tier_no === 1); await i.decode().catch(() => {});
        btn.classList.add('on'); btn.disabled = true; btn.ariaLabel = `${s.no}번, ${p.tier} ${p.name}`; cap.replaceChildren(h('span', { className: 'chip t' + Math.min(p.tier_no, 4) }, p.tier), ' ', p.name); };
      const open = async () => { if (s.opened) return; s.opened = true; btn.disabled = true;
        try { const p = await api('open', { token, no: s.no }); await show(p); live.textContent = `${s.no}번, ${p.tier} ${p.name}`; tools(); } catch (x) { s.opened = false; btn.disabled = false; err.textContent = x.message; } };
      btn.onclick = open; if (s.prize) show(s.prize); else if (o.status !== 'paid') btn.disabled = true;
      return { el: h('li', {}, btn, cap), open, s };
    });
    const box = h('div', { className: 'tools' }), title = h('h1', {}, state);
    function tools() {
      const left = o.slots.filter(s => !s.opened).length, can = ['paid', 'refunding'].includes(o.status) && !o.shipped_at && (!draw || left);
      if (draw && !left && o.status === 'paid') title.textContent = '모두 열었어요';
      box.replaceChildren(...[draw && left > 1 && o.status === 'paid' && h('button', { className: 'btn', type: 'button', onclick: async () => { for (const f of flips) { await f.open(); await new Promise(r => setTimeout(r, 220)); } } }, `남은 ${left}장 모두 열기`),
        can && h('button', { className: 'link', type: 'button', onclick: async e => {
          if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = `한 번 더 누르면 ${won(draw ? left * o.amount / o.qty : o.amount)}을 환불해요`; return; }
          e.target.disabled = true; try { await api('refund', { token }); L.reload(); } catch (x) { err.textContent = x.message; e.target.disabled = false; } } }, draw ? `안 연 ${left}장 환불하기` : '주문 취소하고 환불하기')].filter(Boolean));
    }
    tools();
    view.append(title, live, draw && h('ul', { className: 'flips' }, flips.map(f => f.el)), box, err,
      h('dl', { className: 'info' }, [['주문번호', o.id], ['상품', o.title], ['결제 금액', won(o.amount)], o.refunded && ['환불 금액', won(o.refunded)], ['받는 분', o.name], ['주소', `(${o.zip}) ${o.address}`]].filter(Boolean).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
      h('p', { className: 'small' }, '주문번호를 적어 두면 주문 확인 메뉴에서 다시 볼 수 있어요. ', o.receipt_url?.startsWith('https://') && h('a', { href: o.receipt_url, target: '_blank', rel: 'noopener' }, '영수증 보기')));
  },

  lookup() {
    $('#form').onsubmit = async e => { e.preventDefault(); $('#err').textContent = '';
      try { L.href = '/result#' + (await api('lookup', Object.fromEntries(new FormData(e.target)))).token; } catch (x) { $('#err').textContent = x.message; } };
  },
};


// ---- 여기부터 미리보기 전용: 서버 대신 화면 안에서 흉내 낸다 ----
class E extends Error { constructor(m) { super(m); this.status = 400; } }
for (const b of DATA.boards) { const ts = [...new Set(b.prizes.map(p => p.tier))]; b.prizes.forEach(p => { p.tier_no = ts.indexOf(p.tier) + 1; p.left = p.qty; });
  const deck = b.prizes.flatMap(p => Array(p.qty).fill(p)); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  b.slots = deck.map((p, i) => ({ no: i + 1, p, taken: false, opened: false })); b.total = deck.length;
  b.slots.forEach(s => { if (s.p.tier_no > 2 && s.no % 6 === 1) { s.taken = true; if (s.no % 4) { s.opened = true; s.p.left--; } } }); }
const orders = new Map();
const mock = {
  home: () => ({ boards: DATA.boards.map(b => ({ ...b, left: b.slots.filter(s => !s.taken).length, tiers: [...new Set(b.prizes.map(p => p.tier))].map(t => ({ tier: t, tier_no: b.prizes.find(p => p.tier === t).tier_no, qty: b.prizes.filter(p => p.tier === t).reduce((n, p) => n + p.qty, 0) })) })), products: DATA.products }),
  board: ({ id }) => { const b = DATA.boards.find(b => b.id === id); return { ...b, max: 10, slots: b.slots.map(s => ({ no: s.no, taken: s.taken, tier: s.opened ? s.p.tier : null, tier_no: s.p.tier_no })) }; },
  product: ({ id }) => DATA.products.find(p => p.id === id),
  order: b => { if (!b.name || !b.phone || !b.zip || !b.address) throw new E('받는 분, 휴대폰 번호, 주소를 적어 주세요.'); if (!b.agree) throw new E('안내를 확인하고 동의해 주세요.');
    const x = (b.kind === 'board' ? DATA.boards : DATA.products).find(x => x.id === b.id), n = b.kind === 'board' ? b.nos.length : b.qty, id = 'BB' + Date.now();
    const o = { id, kind: b.kind, ref_id: b.id, title: x.name + (b.kind === 'board' ? ' ' + n + '장' : n > 1 ? ' ' + n + '개' : ''), qty: n, amount: n * x.price, refunded: 0, status: 'paid', name: b.name, phone: b.phone, zip: b.zip, address: b.address, nos: b.nos ?? [] };
    orders.set(id, o); return { orderId: id, title: o.title, amount: o.amount }; },
  confirm: ({ orderId }) => { const o = orders.get(orderId); if (o.kind === 'board') for (const s of DATA.boards.find(b => b.id === o.ref_id).slots) if (o.nos.includes(s.no)) { s.taken = true; s.order = o.id; } return { token: orderId }; },
  view: ({ token }) => { const o = orders.get(token); return { ...o, slots: o.kind === 'board' ? DATA.boards.find(b => b.id === o.ref_id).slots.filter(s => s.order === o.id).map(s => ({ no: s.no, opened: s.opened, prize: s.opened ? s.p : null })) : [] }; },
  open: ({ token, no }) => { const s = DATA.boards.find(b => b.id === orders.get(token).ref_id).slots[no - 1]; s.opened = true; s.p.left--; return s.p; },
  refund: ({ token }) => { const o = orders.get(token); if (o.kind !== 'board') { o.refunded = o.amount; o.status = 'refunded'; return {}; }
    const c = DATA.boards.find(b => b.id === o.ref_id).slots.filter(s => s.order === o.id && !s.opened); c.forEach(s => { s.taken = false; s.order = null; }); o.refunded = o.amount / o.qty * c.length; if (c.length === o.qty) o.status = 'refunded'; return {}; },
  lookup: ({ orderId, phone }) => { const o = orders.get(orderId.trim()); if (!o || o.phone !== phone) throw new E('주문번호와 휴대폰 번호가 맞는 주문이 없어요.'); return { token: o.id }; },
};
async function api(name, body = {}) { return mock[name](body); }
async function loadToss() { return () => ({ widgets: () => ({ setAmount() {}, renderPaymentWindow: async ({ orderName }) => { const on = {}; const d = h('dialog', { className: 'fakepay' }, h('h2', {}, '토스페이먼츠 결제창 자리'), h('p', {}, '미리보기라서 돈은 나가지 않아요. 실제 사이트에서는 여기에 토스페이먼츠 결제창이 떠요.'), h('p', {}, h('b', {}, orderName)),
  h('button', { className: 'btn wide', type: 'button', onclick: () => { d.remove(); on.paymentRequest(); } }, '결제된 것으로 보기'), h('button', { className: 'link', type: 'button', onclick: () => on.cancel() }, '취소'));
  document.body.append(d); d.addEventListener('cancel', e => { e.preventDefault(); on.cancel(); }); d.showModal(); return { on: (n, f) => { on[n] = f; }, destroy: () => d.remove() }; },
  requestPayment: async ({ orderId }) => go('/pay?paymentKey=x&orderId=' + orderId) }) }); }
async function go(u, how = 'pushState') {
  const x = new URL(u, 'https://x.x' + (cur.startsWith('/') ? cur : '/')); cur = x.pathname + x.search + x.hash; L.search = x.search; L.hash = x.hash; if (how) history[how](cur, ''); params = new URLSearchParams(x.search);
  const page = x.pathname.slice(1) || 'index'; document.body.dataset.page = page; $('#main').innerHTML = PAGES[page]; for (const e of document.querySelectorAll('.bar')) if (!$('#main').contains(e)) e.remove();
  scrollTo({ top: 0, behavior: 'instant' });
  try { await pages[page]?.(); window.pmZoomMark?.(); } catch (e) { $('#main').append(h('p', { className: 'wrap err' }, e.message)); }
  if (page === 'index' && x.hash) $(x.hash)?.scrollIntoView();
}
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.getAttribute('href') === '#main') return; e.preventDefault(); go(a.getAttribute('href').startsWith('#') ? '/' + a.getAttribute('href') : a.getAttribute('href')); });
addEventListener('popstate', e => e.state && go(e.state, null));
go('/', 'replaceState');
