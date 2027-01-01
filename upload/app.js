// 이 파일은 구글 앱스 스크립트 웹앱 안에서 돌아갑니다.
document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gothic+A1:wght@400;700&family=Hahmlet:wght@500&display=swap"><style>
:root{--paper:#fbfcfa;--ink:#0b221d;--soft:#3a4d47;--line:#d4e2dc;--forest:#163d34;--mark:#f3dc5a;--bad:#a3341f}
*{box-sizing:border-box;margin:0}
body{background:var(--paper);color:var(--ink);font:400 17px/1.65 'Gothic A1',sans-serif;word-break:keep-all}
main{max-width:860px;margin:0 auto;padding:56px 22px 96px}
h1{font:500 clamp(32px,6vw,46px)/1.25 Hahmlet,serif;letter-spacing:-.02em}
.lead{color:var(--soft);margin:14px 0 44px;max-width:36em}
section{border-top:1px solid var(--line);padding:30px 0}
h2{font-size:21px;font-weight:700;margin-bottom:6px}
section>p{color:var(--soft);margin-bottom:16px}
button,.pick{font:700 17px 'Gothic A1',sans-serif;min-height:52px;padding:0 26px;border-radius:10px;border:1.5px solid var(--forest);background:none;color:var(--forest);cursor:pointer;display:inline-flex;align-items:center}
button.go{background:var(--forest);color:#fff}
button:disabled{opacity:.4;cursor:default}
button:focus-visible,.pick:focus-within,input:focus-visible,summary:focus-visible,a:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
input[type=file]{position:absolute;opacity:0;width:1px;height:1px}
#drop{border:2px dashed var(--line);border-radius:14px;padding:34px 22px;text-align:center}
#drop.on{border-color:var(--forest);background:#eef5f1}
#drop p{margin-top:10px;color:var(--soft);font-size:15px}
.v{display:grid;grid-template-columns:200px 1fr;gap:20px;padding:22px 0;border-bottom:1px solid var(--line)}
.v img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;background:var(--line);display:block}
.when{display:inline-block;background:var(--mark);font-weight:700;padding:1px 9px;border-radius:5px}
.v h3{font-size:18px;line-height:1.45;margin:7px 0 4px;overflow-wrap:anywhere}
.v small{color:var(--soft);font-size:14.5px;display:block}
.v pre{font:400 14.5px/1.6 'Gothic A1',sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--soft);margin-top:8px}
progress{width:100%;height:10px;margin-top:12px;accent-color:var(--forest)}
.st{font-weight:700;margin-top:6px}.rel{margin-top:10px}.rel .pick{text-decoration:none;color:var(--forest);margin-bottom:6px}.rel small{font-weight:400}.rel small.bad{color:var(--bad)}.bad{color:var(--bad)}
summary{cursor:pointer;font-weight:700}
a{color:#17704f}
@media(max-width:600px){main{padding-top:36px}.v{grid-template-columns:1fr}.v img{max-width:280px}}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<main>
<h1>유튜브 예약 올리기</h1>
<p class="lead">날짜 이름으로 된 폴더를 고르면, 그 날짜 오후 5시 30분에 공개되도록 유튜브에 예약합니다. 로그인된 구글 계정의 채널에 올라가고, 제목, 설명, 태그, 썸네일은 폴더 안 파일에서 읽습니다. 폴더에 쇼츠가 있으면 3시간 뒤인 오후 8시 30분에 함께 예약합니다. 이미 올린 영상은 "올리기" 표시를 끄세요.</p>

<section>
<h2>1. 폴더 고르기</h2>
<p>날짜 폴더 하나도 되고, 날짜 폴더 여러 개가 든 큰 폴더도 됩니다.</p>
<div id="drop"><label class="pick">폴더 고르기<input type="file" id="dir" webkitdirectory multiple></label><p>폴더를 여기로 끌어다 놓아도 됩니다.</p></div>
<div id="list"></div>
</section>

<section>
<h2>2. 예약하기</h2>
<p id="sum">폴더를 고르면 여기서 한 번에 예약합니다.</p>
<button id="go" class="go" disabled>예약 올리기</button>
</section>
</main>`);

const TIME = '17:30:00+09:00', SHORT = '20:30:00+09:00';   // 공개 시각 (한국): 롱폼, 쇼츠
const CHUNK = 16 * 1024 * 1024;
const API = 'https://www.googleapis.com/upload/youtube/v3/';
const $ = id => document.getElementById(id);
let token = '', items = [], busy = false;

// 구글 앱스 스크립트가 로그인된 계정의 올리기 권한을 건네줌
const login = () => new Promise((ok, no) => google.script.run.withSuccessHandler(ok).withFailureHandler(no).token());

// ---- 폴더 읽기
$('dir').onchange = e => load([...e.target.files].map(f => [f.webkitRelativePath || f.name, f]));
const drop = $('drop');
drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); };
drop.ondragleave = () => drop.classList.remove('on');
drop.ondrop = async e => {
  e.preventDefault(); drop.classList.remove('on');
  const roots = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry()).filter(Boolean), out = [];
  const walk = async (en, path) => {
    if (en.isFile) return out.push([path + en.name, await new Promise((ok, no) => en.file(ok, no))]);
    const rd = en.createReader();
    for (;;) { const b = await new Promise((ok, no) => rd.readEntries(ok, no)); if (!b.length) break; for (const x of b) await walk(x, path + en.name + '/'); }
  };
  for (const r of roots) await walk(r, '');
  load(out);
};

const load = files => read(files).catch(() => { $('list').replaceChildren(el('p', '폴더 안 파일을 읽지 못했습니다. 폴더를 다시 골라 주세요.', 'st bad')); });
async function read(files) {
  if (busy) return;
  const by = {};
  for (const [p, f] of files) {
    const path = p.normalize('NFC'), d = path.match(/\d{4}-\d{2}-\d{2}(?!.*\d{4}-\d{2}-\d{2})/)?.[0];
    if (d) (by[d] ||= []).push([path.split('/').pop(), f]);
  }
  items = [];
  for (const d of Object.keys(by).sort()) {
    const nums = [...new Set(by[d].map(([n]) => n.match(/^쇼츠(\d+)[._]/)?.[1]).filter(Boolean))].sort((a, b) => a - b);
    for (const k of ['', ...nums]) {
      const own = by[d].filter(([n]) => k ? n.startsWith(`쇼츠${k}.`) || n.startsWith(`쇼츠${k}_`) : !n.startsWith('쇼츠'));
      const get = (re, l = own) => l.find(([n]) => re.test(n))?.[1], txt = async (re, l) => { const f = get(re, l); return f ? (await f.text()).replace(/^\uFEFF/, '').trim() : ''; };
      const video = get(/\.(mp4|mov|webm)$/i), title = await txt(/제목\.txt$/);
      if (!k && nums.length && !video && !title) continue;
      const tags = await txt(/태그\.txt$/) || await txt(/^태그\.txt$/, by[d]);
      const it = { d, k, video, title, thumb: get(/썸네일.*\.(jpe?g|png)$/i), desc: await txt(/설명\.txt$/), tags: tags.split(/[,\n]/).map(s => s.trim().replace(/^#/, '')).filter(Boolean) };
      it.key = 'yt_' + d + (k ? '_s' + k : '');
      it.at = new Date(`${d}T${k ? SHORT : TIME}`);
      it.err = check(it); it.done = localStorage[it.key] || '';
      items.push(it);
    }
  }
  draw();
}
function check(it) {
  if (isNaN(it.at)) return '날짜가 올바르지 않습니다.';
  if (!it.video) return '영상 파일이 없습니다.';
  if (!it.title) return '제목.txt가 없거나 비어 있습니다.';
  if (it.title.length > 100) return `제목이 ${it.title.length}자입니다. 100자까지 됩니다.`;
  if (/[<>]/.test(it.title + it.desc)) return '제목이나 설명에 < > 기호가 있으면 올릴 수 없습니다.';
  if (new TextEncoder().encode(it.desc).length > 5000) return '설명이 너무 깁니다.';
  if (it.tags.reduce((a, t) => a + t.length + (t.includes(' ') ? 3 : 1), 0) > 500) return '태그가 너무 많습니다. 모두 합쳐 500자까지 됩니다.';
  if (it.at < Date.now() + 15 * 60000) return '예약 시각이 이미 지났거나 15분도 안 남았습니다. 폴더 이름의 날짜를 바꿔 주세요.';
  return '';
}
const el = (t, s, c) => { const e = document.createElement(t); if (s) e.textContent = s; if (c) e.className = c; return e; };
function draw() {
  const L = $('list'); L.replaceChildren();
  if (!items.length) L.append(el('p', '날짜 이름(예: 2026-12-30)으로 된 폴더를 찾지 못했습니다.', 'st bad'));
  for (const it of items) {
    const v = el('div', '', 'v'), a = el('div'), b = el('div'), img = el('img'); img.alt = '';
    if (it.thumb) { img.src = URL.createObjectURL(it.thumb); a.append(img); } else a.append(el('small', it.k ? '쇼츠 ' + it.k : '썸네일 없음'));
    b.append(el('span', isNaN(it.at) ? it.d : it.at.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }), 'when'), el('h3', (it.k ? '[쇼츠 ' + it.k + '] ' : '') + (it.title || '제목 없음')));
    b.append(el('small', `${it.video ? Math.round(it.video.size / 1048576) + 'MB' : '영상 없음'}, 태그 ${it.tags.length}개`));
    const det = el('details'); det.append(el('summary', '설명과 태그 보기'), el('pre', it.desc + '\n\n' + it.tags.join(', '))); b.append(det);
    it.bar = el('progress'); it.bar.max = 1; it.bar.hidden = true; it.st = el('p', '', 'st'); b.append(it.bar, it.st); if (!it.done && !it.err) { const c = el('input'), l = el('label', ' 올리기'); c.type = 'checkbox'; c.checked = true; c.onchange = () => { it.skip = !c.checked; refresh(); }; l.prepend(c); b.append(l); }
    v.append(a, b); L.append(v);
    if (it.done) link(it); else if (it.err) status(it, it.err, true);
  }
  refresh();
}
function status(it, s, bad) { it.st.textContent = s; it.st.className = 'st' + (bad ? ' bad' : ''); }
function link(it, extra) {
  status(it, extra ? extra + ' ' : (it.ch ? it.ch + ' 채널에 ' : '') + '예약했습니다. ', !!extra);
  const a = el('a', '스튜디오에서 확인'); a.href = `https://studio.youtube.com/video/${it.done}/edit`; a.target = '_blank'; a.rel = 'noopener'; it.st.append(a);
  const full = it.k && items.find(i => i.d === it.d && !i.k);
  if (!full?.title) return;
  // 쇼츠의 "관련 동영상"은 API에 없어서 스튜디오에서 고름
  const go = el('a', '롱폼 연결하기', 'pick'); go.href = a.href; go.target = '_blank'; go.rel = 'noopener';
  go.onclick = () => { navigator.clipboard?.writeText(full.title).catch(() => {}); };
  const box = el('div', '', 'rel');
  box.append(go, el('small', `열린 화면의 "관련 동영상"에서 이 롱폼을 고르고 저장: ${full.title}`));
  if (full.at > Date.now()) box.append(el('small', `롱폼이 공개되는 ${full.at.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })} 뒤에 고를 수 있습니다.`, 'bad'));
  it.st.append(box);
}
const todo = () => items.filter(i => !i.err && !i.done && !i.skip);
function refresh() {
  const n = todo().length; $('go').disabled = busy || !n;
  $('go').textContent = n ? `영상 ${n}개 예약 올리기` : '예약 올리기';
  $('sum').textContent = busy ? '올리는 중입니다. 이 창을 닫지 마세요.' : !items.length ? '폴더를 고르면 여기서 한 번에 예약합니다.' : !n ? '새로 예약할 영상이 없습니다.' : '날짜와 제목을 확인하고 누르세요. 지금은 비공개로 올라가고, 예약한 시각에 공개됩니다.';
}

// ---- 올리기
function send(method, url, headers, body, prog) {
  return new Promise((ok, no) => {
    const x = new XMLHttpRequest(); x.open(method, url);
    for (const k in headers) x.setRequestHeader(k, headers[k]);
    if (prog) x.upload.onprogress = e => prog(e.loaded);
    x.onload = () => ok(x); x.onerror = () => no(new Error('net')); x.send(body);
  });
}
function why(x) {
  let r = ''; try { const e = JSON.parse(x.responseText).error; r = e.errors?.[0]?.reason || e.message; } catch {}
  return { quotaExceeded: '오늘 올릴 수 있는 개수를 넘었습니다. 내일 다시 눌러 주세요.', uploadLimitExceeded: '이 채널이 오늘 올릴 수 있는 개수를 넘었습니다.', youtubeSignupRequired: '이 구글 계정에는 유튜브 채널이 없습니다.', authError: '로그인이 끝났습니다. 이 페이지를 새로고침해 주세요.' }[r] || `유튜브가 거절했습니다 (${x.status} ${r})`;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function upload(it) {
  const f = it.video, type = f.type || 'video/mp4', auth = { Authorization: 'Bearer ' + token };
  const meta = { snippet: { title: it.title, description: it.desc, tags: it.tags, categoryId: '28', defaultLanguage: 'ko', defaultAudioLanguage: 'ko' }, status: { privacyStatus: 'private', publishAt: it.at.toISOString(), selfDeclaredMadeForKids: false } };
  let x = await send('POST', API + 'videos?uploadType=resumable&part=snippet,status', { ...auth, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type, 'X-Upload-Content-Length': f.size }, JSON.stringify(meta));
  const url = x.getResponseHeader('Location'); if (x.status !== 200 || !url) throw new Error(why(x));
  let pos = 0, fail = 0;
  it.bar.hidden = false;
  for (;;) {
    try {
      const end = Math.min(f.size, pos + CHUNK), ask = fail > 0;
      x = ask ? await send('PUT', url, { 'Content-Range': `bytes */${f.size}` })
              : await send('PUT', url, { 'Content-Type': type, 'Content-Range': `bytes ${pos}-${end - 1}/${f.size}` }, f.slice(pos, end), n => { it.bar.value = (pos + n) / f.size; status(it, `올리는 중 ${Math.floor((pos + n) / f.size * 100)}%`); });
      if (x.status === 200 || x.status === 201) break;
      if (x.status === 308) { const r = x.getResponseHeader('Range'); pos = r ? +r.split('-')[1] + 1 : 0; fail = 0; continue; }
      if (x.status < 500) throw Object.assign(new Error(why(x)), { stop: 1 });
      throw new Error('net');
    } catch (e) {
      if (e.stop) throw e;
      if (++fail > 8) throw new Error('인터넷 연결이 끊겼습니다. 다시 눌러 주세요.');
      status(it, '연결이 끊겨 다시 잇는 중입니다.'); await wait(Math.min(60000, 1000 * 2 ** fail));
    }
  }
  const v = JSON.parse(x.responseText); it.ch = v.snippet?.channelTitle;
  it.done = localStorage[it.key] = v.id; it.bar.value = 1;
  if (!it.thumb) return link(it);
  status(it, '썸네일 넣는 중');
  const t = await send('POST', `${API}thumbnails/set?videoId=${v.id}&uploadType=media`, { ...auth, 'Content-Type': it.thumb.type || 'image/jpeg' }, it.thumb).catch(() => null);
  link(it, t?.status === 200 ? '' : '영상은 예약했지만 썸네일을 넣지 못했습니다. youtube.com/verify에서 전화 인증을 한 뒤 직접 넣어 주세요.');
}
$('go').onclick = async () => {
  busy = true; refresh();
  for (const it of todo()) {
    try { token = await login(); await upload(it); } catch (e) { status(it, e.message === 'net' ? '인터넷 연결을 확인해 주세요.' : e.message, true); }
  }
  busy = false; refresh();
};
addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });
