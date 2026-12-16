(()=>{document.documentElement.classList.add("js");
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$("#nav"),fab=$("#kfab"),bench=$("#try"),fin=$("#contact");
const lg=$(".logo .mark");if(lg)lg.classList.add("play");
const onS=()=>{nav.classList.toggle("sc",scrollY>10);const hb=bench.getBoundingClientRect().bottom,ft=fin.getBoundingClientRect().top;fab.classList.toggle("on",hb<0&&ft>innerHeight*.6)};
addEventListener("scroll",onS,{passive:true});onS();
const links=$$(".links a[href^=\"#\"]"),secs=links.map(a=>$(a.getAttribute("href")));
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});
secs.forEach(s=>s&&so.observe(s));
$$(".qa").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)$$(".qa").forEach(o=>{if(o!==d)o.open=false})}));
const fit=()=>$$(".scr.live").forEach(s=>{const f=s.querySelector("iframe"),w=+s.dataset.w,k=s.clientWidth/w;f.style.width=w+"px";f.style.height=Math.ceil(s.clientHeight/k)+"px";f.style.transform=`scale(${k})`});
addEventListener("resize",fit);fit();setTimeout(fit,500);

/* ---- try-on preview + opening dates ---- */
const L=()=>window.PM_LANG||"ko",I={ko:0,zh:1,ja:2,en:3};
const T={tier:["{n}단계","第{n}档","第{n}段階","Tier {n}"],pages:["{n}페이지","{n}页","{n}ページ","{n} pages"],one:["원페이지","单页","ワンページ","One page"],
 won:["만원","万韩元","万ウォン","K KRW"],vat:["VAT 포함","含税","税込","VAT incl."],
 eta:["오늘 자료가 모두 오면 <b>{d}</b> 완성","如果今天收齐资料，<b>{d}</b> 完成","今日資料がそろえば <b>{d}</b> 完成","All materials today: ready <b>{d}</b>"],
 when:["오늘 자료가 오면 <b>{d}</b>","今天收齐资料：<b>{d}</b>","今日資料がそろえば <b>{d}</b>","Materials today: <b>{d}</b>"],
 shop:["예: 온결 커피","例：温结咖啡","例：オンギョル珈琲","e.g. Ongyeol Coffee"]};
const tr=(k,o={})=>T[k][I[L()]].replace(/\{(\w)\}/g,(_,x)=>o[x]);
const PRICE={1:18,2:70,3:88,4:106},DAYS={1:2,2:3,3:5,4:7};
/* per industry: [default name, type, tagline, status, nav3, items[[name,price]], buttons2, list title, tier, pages[] ] x [ko,zh,ja,en] */
const D={
cafe:{t:2,ko:["온결 커피","카페","직접 볶은 원두와 오늘의 디저트","오늘 영업 · 21시까지",["메뉴","공간","오시는 길"],[["아메리카노","4,500"],["카페라테","5,000"],["오늘의 케이크","6,500"]],["길찾기","전화"],"대표 메뉴",["홈","메뉴","공간","오시는 길"]],
 zh:["温结咖啡","咖啡馆","自家烘焙咖啡豆与今日甜点","今日营业 · 至21点",["菜单","空间","交通"],[["美式咖啡","4,500"],["拿铁","5,000"],["今日蛋糕","6,500"]],["导航","电话"],"招牌菜单",["首页","菜单","空间","交通指南"]],
 ja:["オンギョル珈琲","カフェ","自家焙煎の豆と本日のデザート","本日営業 · 21時まで",["メニュー","空間","アクセス"],[["アメリカーノ","4,500"],["カフェラテ","5,000"],["本日のケーキ","6,500"]],["道案内","電話"],"おすすめメニュー",["ホーム","メニュー","空間","アクセス"]],
 en:["Ongyeol Coffee","Cafe","House-roasted beans and today's desserts","Open today · until 9 pm",["Menu","Space","Visit"],[["Americano","4,500"],["Cafe latte","5,000"],["Cake of the day","6,500"]],["Directions","Call"],"Signature menu",["Home","Menu","Space","Directions"]]},
food:{t:2,ko:["오르조","식당","제철 재료로 차리는 점심과 저녁","점심 11:30 – 15:00",["메뉴","예약","오시는 길"],[["점심 정식","12,000"],["저녁 코스","38,000"],["와인 한 잔","9,000"]],["예약","전화"],"오늘의 메뉴",["홈","메뉴","예약","오시는 길"]],
 zh:["Orzo","餐厅","用当季食材准备的午餐与晚餐","午餐 11:30 – 15:00",["菜单","预约","交通"],[["午间套餐","12,000"],["晚间套餐","38,000"],["一杯葡萄酒","9,000"]],["预约","电话"],"今日菜单",["首页","菜单","预约","交通指南"]],
 ja:["オルゾ","レストラン","旬の食材でつくるランチとディナー","ランチ 11:30 – 15:00",["メニュー","予約","アクセス"],[["ランチ定食","12,000"],["ディナーコース","38,000"],["グラスワイン","9,000"]],["予約","電話"],"本日のメニュー",["ホーム","メニュー","予約","アクセス"]],
 en:["Orzo","Restaurant","Lunch and dinner from seasonal produce","Lunch 11:30 – 15:00",["Menu","Book","Visit"],[["Lunch set","12,000"],["Dinner course","38,000"],["Glass of wine","9,000"]],["Book","Call"],"Today's menu",["Home","Menu","Booking","Directions"]]},
salon:{t:1,ko:["살롱 시엘","미용실","상담부터 마무리까지 한 디자이너가","예약제 · 화요일 휴무",["시술","가격","예약"],[["커트","25,000~"],["펌","80,000~"],["염색","70,000~"]],["예약","전화"],"시술 가격",["소개","시술 가격","예약","위치"]],
 zh:["Salon Ciel","美发店","从咨询到完成由同一位设计师负责","预约制 · 周二休息",["项目","价格","预约"],[["剪发","25,000~"],["烫发","80,000~"],["染发","70,000~"]],["预约","电话"],"项目价格",["介绍","项目价格","预约","位置"]],
 ja:["サロン・シエル","美容室","カウンセリングから仕上げまで一人のスタイリストが","予約制 · 火曜定休",["メニュー","料金","予約"],[["カット","25,000~"],["パーマ","80,000~"],["カラー","70,000~"]],["予約","電話"],"メニュー料金",["紹介","料金","予約","場所"]],
 en:["Salon Ciel","Hair salon","One stylist from consultation to finish","By appointment · Closed Tue",["Services","Prices","Book"],[["Cut","25,000+"],["Perm","80,000+"],["Color","70,000+"]],["Book","Call"],"Prices",["About","Prices","Booking","Location"]]},
academy:{t:3,ko:["윤슬 학원","학원","초등부터 고등까지 소수정예 수학","상담 평일 14 – 22시",["과정","시간표","상담"],[["초등 정규반","주 2회"],["중등 내신반","주 3회"],["고등 수능반","주 3회"]],["상담 신청","전화"],"수업 과정",["홈","학원 소개","수업 과정","성과","공지","상담"]],
 zh:["尹瑟学院","补习班","小学到高中的小班数学","咨询 工作日 14 – 22点",["课程","课表","咨询"],[["小学常规班","每周2次"],["初中校内班","每周3次"],["高中高考班","每周3次"]],["申请咨询","电话"],"课程",["首页","学院介绍","课程","成果","公告","咨询"]],
 ja:["ユンスル学院","学習塾","小学生から高校生まで少人数の数学","相談 平日14 – 22時",["コース","時間割","相談"],[["小学生 通常クラス","週2回"],["中学生 内申クラス","週3回"],["高校生 受験クラス","週3回"]],["相談申込","電話"],"コース",["ホーム","学院紹介","コース","実績","お知らせ","相談"]],
 en:["Yunseul Academy","Academy","Small-group math, elementary to high school","Consults weekdays 2 – 10 pm",["Courses","Schedule","Consult"],[["Elementary class","2x a week"],["Middle school class","3x a week"],["High school class","3x a week"]],["Book a consult","Call"],"Courses",["Home","About","Courses","Results","Notices","Consult"]]},
flower:{t:2,ko:["봄결 꽃방","꽃집","기념일 꽃다발과 매주 바뀌는 꽃","당일 픽업 · 15시 주문까지",["꽃다발","구독","오시는 길"],[["미니 꽃다발","30,000"],["기념일 꽃다발","60,000"],["정기 구독 (월)","80,000"]],["주문 문의","길찾기"],"대표 상품",["홈","꽃다발","정기 구독","오시는 길"]],
 zh:["春结花房","花店","纪念日花束与每周更换的花","当天取货 · 15点前下单",["花束","订阅","交通"],[["迷你花束","30,000"],["纪念日花束","60,000"],["定期订阅（月）","80,000"]],["订购咨询","导航"],"招牌商品",["首页","花束","定期订阅","交通指南"]],
 ja:["ボムギョル花房","花屋","記念日の花束と毎週替わる花","当日受け取り · 15時までの注文",["花束","定期便","アクセス"],[["ミニ花束","30,000"],["記念日の花束","60,000"],["定期便（月）","80,000"]],["注文相談","道案内"],"おすすめ商品",["ホーム","花束","定期便","アクセス"]],
 en:["Bomgyeol Flowers","Florist","Anniversary bouquets and weekly fresh flowers","Same-day pickup · order by 3 pm",["Bouquets","Subscribe","Visit"],[["Mini bouquet","30,000"],["Anniversary bouquet","60,000"],["Monthly subscription","80,000"]],["Order","Directions"],"Best sellers",["Home","Bouquets","Subscription","Directions"]]},
clinic:{t:4,ko:["샘플내과","병원","동네 내과 · 건강검진 · 내시경","오늘 진료 09:00 – 18:00",["진료","의료진","예약"],[["일반 진료","평일, 토"],["국가 건강검진","예약제"],["위 내시경","예약제"]],["진료 예약","전화"],"진료 안내",["홈","병원 소개","의료진","진료 과목","건강검진","비급여","공지","예약 · 오시는 길"]],
 zh:["示例内科","诊所","社区内科 · 体检 · 胃镜","今日门诊 09:00 – 18:00",["门诊","医生","预约"],[["普通门诊","工作日、周六"],["国家体检","预约制"],["胃镜","预约制"]],["门诊预约","电话"],"门诊指南",["首页","医院介绍","医生","诊疗科目","体检","非医保","公告","预约 · 交通"]],
 ja:["サンプル内科","医院","地域の内科 · 健康診断 · 内視鏡","本日の診療 09:00 – 18:00",["診療","医師","予約"],[["一般診療","平日・土"],["健康診断","予約制"],["胃内視鏡","予約制"]],["診療予約","電話"],"診療案内",["ホーム","医院紹介","医師","診療科目","健康診断","自費診療","お知らせ","予約 · アクセス"]],
 en:["Sample Clinic","Clinic","Family medicine · Checkups · Endoscopy","Open today 09:00 – 18:00",["Care","Doctors","Book"],[["General care","Weekdays, Sat"],["Health checkup","By appointment"],["Endoscopy","By appointment"]],["Book a visit","Call"],"Services",["Home","About","Doctors","Departments","Checkups","Uninsured fees","Notices","Booking · Directions"]]}
};
const MOOD={warm:["따뜻하게","温暖","あたたかく","Warm"],tidy:["단정하게","简洁","すっきり","Clean"],bold:["선명하게","鲜明","くっきり","Bold"]};
const IND={cafe:"카페",food:"식당",salon:"미용실",academy:"학원",flower:"꽃집",clinic:"병원"};
const pv=$("#pv"),shop=$("#shop"),form=$("#tryform");
const dfmt=n=>{const d=new Date();d.setDate(d.getDate()+n);const loc={ko:"ko-KR",zh:"zh-CN",ja:"ja-JP",en:"en-US"}[L()];return new Intl.DateTimeFormat(loc,{month:"long",day:"numeric",weekday:"short"}).format(d)};
const money=p=>L()==="en"?(p*10).toLocaleString("en"):p;
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let first=true;
const draw=()=>{
  const ind=form.ind.value,mood=form.mood.value,x=D[ind],c=x[L()],name=shop.value.trim()||c[0];
  pv.className="paper m-"+mood;
  if(!first&&!matchMedia("(prefers-reduced-motion: reduce)").matches){void pv.offsetWidth;pv.classList.add("flip")}first=false;
  $$(".ms-name").forEach(e=>e.textContent=name);
  $(".ms-type").textContent=c[1];$(".ms-tag").textContent=c[2];$(".ms-stat span").textContent=c[3];
  $(".ms-nav").innerHTML=c[4].map(v=>`<i>${esc(v)}</i>`).join("");
  $(".ms-list ul").innerHTML=c[5].map(([a,b])=>`<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join("");
  $(".ms-b .b1").textContent=c[6][0];$(".ms-b .b2").textContent=c[6][1];$(".ms-lt").textContent=c[7];
  $(".ms-map span").textContent=c[4][2];
  const t=x.t,pg=c[8];
  $(".r-tier").textContent=tr("tier",{n:t});
  $(".r-pages").textContent=t===1?tr("one"):tr("pages",{n:pg.length});
  $(".r-list").innerHTML=pg.map(v=>`<li>${esc(v)}</li>`).join("");
  $(".rp").innerHTML=`<b class="num r-price">${money(PRICE[t])}</b><span>${tr("won")}</span> <small>${tr("vat")}</small>`;
  $(".rd").innerHTML=tr("eta",{d:dfmt(DAYS[t])});
  const body=`가게 이름: ${name}\n업종: ${IND[ind]}\n분위기: ${MOOD[mood][0]}\n미리보기 추천: ${t}단계 (${PRICE[t]}만원)\n\n가게 소개, 원하는 페이지, 참고할 사이트를 적어 주세요.\n`;
  $("#mailgo").href="mailto:pagemate82@naver.com?subject="+encodeURIComponent(`[구성안 요청] ${name} (${IND[ind]})`)+"&body="+encodeURIComponent(body);
};
const fast=$("#fast"),plans=$(".plans");
const dates=()=>{plans.classList.toggle("isfast",fast.checked);$$(".plan").forEach(p=>{const n=fast.checked?+p.dataset.fd:+p.dataset.days;p.querySelector(".when").innerHTML=tr("when",{d:dfmt(n)})})};
const lang=()=>{shop.placeholder=tr("shop");draw();dates()};
form.addEventListener("input",draw);form.addEventListener("change",draw);
fast.addEventListener("change",dates);
addEventListener("pmlang",lang);lang();
})();
