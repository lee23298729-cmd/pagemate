const TIME = '17:30:00+09:00';           // 공개 시각 (한국)
const CHUNK = 16 * 1024 * 1024;
const API = 'https://www.googleapis.com/upload/youtube/v3/';
const $ = id => document.getElementById(id);
let token = '', tokenEnd = 0, items = [], busy = false;

$('cid').value = localStorage.yt_cid || '';
$('setup').open = !localStorage.yt_cid;
$('save').onclick = () => {
  const v = $('cid').value.trim();
  if (!/\.apps\.googleusercontent\.com$/.test(v)) return say('클라이언트 ID는 .apps.googleusercontent.com 으로 끝나야 합니다.', true);
  localStorage.yt_cid = v; $('setup').open = false; say('저장했습니다. 이제 유튜브 연결하기를 누르세요.');
};
function say(s, bad) { $('who').textContent = s; $('who').className = bad ? 'bad' : ''; }

$('login').onclick = () => {
  if (!localStorage.yt_cid) { $('setup').open = true; return say('먼저 아래 설정을 한 번만 해 주세요.', true); }
  if (!window.google) return say('구글 로그인 도구를 불러오지 못했습니다. 새로고침해 주세요.', true);
  google.accounts.oauth2.initTokenClient({
    client_id: localStorage.yt_cid,
    scope: 'https://www.googleapis.com/auth/youtube.upload',
    callback: r => {
      if (r.error) return say('연결하지 못했습니다: ' + (r.error_description || r.error), true);
      if (!google.accounts.oauth2.hasGrantedAllScopes(r, 'https://www.googleapis.com/auth/youtube.upload')) return say('동영상 올리기 권한에 체크하고 다시 연결해 주세요.', true);
      token = r.access_token; tokenEnd = Date.now() + r.expires_in * 1000 - 60000;
      say('연결됐습니다. 약 1시간 동안 유지됩니다.'); refresh();
    },
    error_callback: e => say(e.type === 'popup_failed_to_open' ? '팝업이 막혔습니다. 주소창 옆에서 팝업을 허용해 주세요.' : '로그인 창이 닫혔습니다. 다시 눌러 주세요.', true),
  }).requestAccessToken();
};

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
    const get = re => by[d].find(([n]) => re.test(n))?.[1], txt = async re => { const f = get(re); return f ? (await f.text()).replace(/^\uFEFF/, '').trim() : ''; };
    const it = { d, video: get(/\.(mp4|mov|webm)$/i), thumb: get(/썸네일.*\.(jpe?g|png)$/i), title: await txt(/제목\.txt$/), desc: await txt(/설명\.txt$/), tags: (await txt(/태그\.txt$/)).split(/[,\n]/).map(s => s.trim().replace(/^#/, '')).filter(Boolean) };
    it.at = new Date(`${d}T${TIME}`);
    it.err = check(it); it.done = localStorage['yt_' + d] || '';
    items.push(it);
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
    if (it.thumb) { img.src = URL.createObjectURL(it.thumb); a.append(img); } else a.append(el('small', '썸네일 없음'));
    b.append(el('span', isNaN(it.at) ? it.d : it.at.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }), 'when'), el('h3', it.title || '제목 없음'));
    b.append(el('small', `${it.video ? Math.round(it.video.size / 1048576) + 'MB' : '영상 없음'}, 태그 ${it.tags.length}개`));
    const det = el('details'); det.append(el('summary', '설명과 태그 보기'), el('pre', it.desc + '\n\n' + it.tags.join(', '))); b.append(det);
    it.bar = el('progress'); it.bar.max = 1; it.bar.hidden = true; it.st = el('p', '', 'st'); b.append(it.bar, it.st); v.append(a, b); L.append(v);
    if (it.done) link(it); else if (it.err) status(it, it.err, true);
  }
  refresh();
}
function status(it, s, bad) { it.st.textContent = s; it.st.className = 'st' + (bad ? ' bad' : ''); }
function link(it, extra) {
  status(it, extra ? extra + ' ' : '예약했습니다. ', !!extra);
  const a = el('a', '스튜디오에서 확인'); a.href = `https://studio.youtube.com/video/${it.done}/edit`; a.target = '_blank'; a.rel = 'noopener'; it.st.append(a);
}
const todo = () => items.filter(i => !i.err && !i.done);
function refresh() {
  const n = todo().length; $('go').disabled = busy || !n || !token;
  $('go').textContent = n ? `영상 ${n}개 예약 올리기` : '예약 올리기';
  $('sum').textContent = busy ? '올리는 중입니다. 이 창을 닫지 마세요.' : !items.length ? '폴더를 고르면 여기서 한 번에 예약합니다.' : !n ? '새로 예약할 영상이 없습니다.' : !token ? '먼저 위에서 유튜브를 연결해 주세요.' : '날짜와 제목을 확인하고 누르세요. 지금은 비공개로 올라가고, 예약한 시각에 공개됩니다.';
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
  return { quotaExceeded: '오늘 올릴 수 있는 개수를 넘었습니다. 내일 다시 눌러 주세요.', uploadLimitExceeded: '이 채널이 오늘 올릴 수 있는 개수를 넘었습니다.', youtubeSignupRequired: '이 구글 계정에는 유튜브 채널이 없습니다.', authError: '로그인이 끝났습니다. 유튜브 연결하기를 다시 눌러 주세요.' }[r] || `유튜브가 거절했습니다 (${x.status} ${r})`;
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
  const v = JSON.parse(x.responseText);
  it.done = localStorage['yt_' + it.d] = v.id; it.bar.value = 1;
  if (!it.thumb) return link(it);
  status(it, '썸네일 넣는 중');
  const t = await send('POST', `${API}thumbnails/set?videoId=${v.id}&uploadType=media`, { ...auth, 'Content-Type': it.thumb.type || 'image/jpeg' }, it.thumb).catch(() => null);
  link(it, t?.status === 200 ? '' : '영상은 예약했지만 썸네일을 넣지 못했습니다. youtube.com/verify에서 전화 인증을 한 뒤 직접 넣어 주세요.');
}
$('go').onclick = async () => {
  busy = true; refresh();
  for (const it of todo()) {
    if (Date.now() > tokenEnd) { token = ''; say('로그인 시간이 끝났습니다. 다시 연결한 뒤 이어서 눌러 주세요.', true); break; }
    try { await upload(it); } catch (e) { status(it, e.message === 'net' ? '인터넷 연결을 확인해 주세요.' : e.message, true); }
  }
  busy = false; refresh();
};
addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });
