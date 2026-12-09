(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const hd=$(".hd"),fab=$(".fab");
const onS=()=>{hd.classList.toggle("sc",scrollY>10);if(fab)fab.classList.toggle("on",scrollY>500)};
addEventListener("scroll",onS,{passive:true});onS();
const bg=$(".burger");bg.addEventListener("click",()=>{const o=hd.classList.toggle("open");bg.setAttribute("aria-expanded",o)});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -40px 0px"});
$$(".rv").forEach(el=>io.observe(el));
/* open now */
const d=new Date(),day=d.getDay(),m=d.getHours()*60+d.getMinutes();
const close=day===0?0:day===6?13*60:day===3?20*60+30:18*60+30;
let st,sub="",cls="";
if(day===0){st="오늘은 휴진입니다";sub="월요일 09:00 진료"}
else if(m<540){st="진료 전";sub="오늘 09:00 진료 시작"}
else if(day!==6&&m>=780&&m<840){st="점심시간";sub="14:00 진료 재개";cls="lunch"}
else if(m<close){st="지금 진료 중";sub=`오늘 ${String(Math.floor(close/60)).padStart(2,"0")}:${String(close%60).padStart(2,"0")}까지`;cls="on"}
else{st="오늘 진료 종료";sub=day===6?"월요일 09:00 진료":"내일 09:00 진료"}
const ns=$("#nowState");if(ns){ns.textContent=st;$("#nowSub").textContent=sub;if(cls)$(".tag .dot").classList.add(cls)}
const n2=$("#nowState2");if(n2)n2.textContent=st;
$$("tr[data-d]").forEach(tr=>{if(tr.dataset.d.split(",").includes(String(day)))tr.classList.add("today")});
/* tabs */
const tabs=$$(".tab");tabs.forEach(t=>t.addEventListener("click",()=>{tabs.forEach(x=>x.setAttribute("aria-selected",x===t));$$(".panel").forEach(p=>p.classList.toggle("on",p.id===t.dataset.p))}));
/* facility floor filter */
const fls=$$(".fl");fls.forEach(b=>b.addEventListener("click",()=>{fls.forEach(x=>x.setAttribute("aria-pressed",x===b));const f=b.dataset.f;$$(".gi").forEach(g=>g.hidden=f!=="all"&&g.dataset.f!==f)}));
/* notice filter */
const fbs=$$(".fb");fbs.forEach(b=>b.addEventListener("click",()=>{fbs.forEach(x=>x.setAttribute("aria-pressed",x===b));const k=b.dataset.k;let n=0;$$(".blist tbody tr").forEach(tr=>{tr.hidden=k!=="all"&&tr.dataset.k!==k;if(!tr.hidden)n++});$(".total b").textContent=n}));
if(location.hash==="#column"){const c=$("#column");if(c)c.click()}
/* clinic side nav */
const cl=$$(".cside a");if(cl.length){const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)cl.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});$$(".cart").forEach(c=>ob.observe(c))}
/* fee search */
const fq=$("#fq");if(fq){const run=()=>{const q=fq.value.trim().replace(/\s/g,"");let n=0;$$(".fee").forEach(s=>{let k=0;s.querySelectorAll("tbody tr").forEach(tr=>{const hit=!q||tr.textContent.replace(/\s/g,"").includes(q);tr.hidden=!hit;if(hit)k++});s.hidden=!k;n+=k});$("#fcount").textContent=q?`${n}개 항목`:"";$(".nores").hidden=n>0};fq.addEventListener("input",run)}
/* lightbox */
const gb=$$(".gi button");if(gb.length){const lb=$(".lb"),im=lb.querySelector("img"),cp=lb.querySelector("p");let i=0;
const vis=()=>gb.filter(b=>!b.closest(".gi").hidden);
const show=k=>{const v=vis();i=(k+v.length)%v.length;const g=v[i].querySelector("img");im.src=g.src.replace(/w=\d+/,"w=1800").replace(/&h=\d+/,"");im.alt=g.alt;cp.textContent=`${g.alt}  (${i+1} / ${v.length})`;lb.classList.add("on")};
gb.forEach(b=>b.addEventListener("click",()=>show(vis().indexOf(b))));
const cz=()=>lb.classList.remove("on");lb.querySelector(".x").onclick=cz;
lb.querySelector(".pv").onclick=e=>{e.stopPropagation();show(i-1)};lb.querySelector(".nx").onclick=e=>{e.stopPropagation();show(i+1)};
lb.addEventListener("click",e=>{if(e.target===lb)cz()});
addEventListener("keydown",e=>{if(!lb.classList.contains("on"))return;if(e.key==="Escape")cz();if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)})}
/* reserve form */
const fm=$("#reserve");if(fm){const dt=fm.querySelector("[type=date]");const t=new Date();t.setDate(t.getDate()+1);dt.min=t.toISOString().slice(0,10);
fm.addEventListener("submit",e=>{e.preventDefault();let ok=true;fm.querySelectorAll("[required]").forEach(x=>{const bad=x.type==="checkbox"?!x.checked:!x.value.trim();x.classList.toggle("bad",bad);if(bad)ok=false});if(!ok)return;
const f=new FormData(fm);$("#donemsg").textContent=`${f.get("name")}님, ${f.get("date")} ${f.get("time")} ${f.get("kind")} 예약 요청을 받았습니다. 실제 병원이라면 확인 문자가 발송됩니다.`;
const dn=fm.querySelector(".done");dn.hidden=false;fm.querySelector("button[type=submit]").disabled=true;dn.scrollIntoView({behavior:"smooth",block:"center"})})}
})();
