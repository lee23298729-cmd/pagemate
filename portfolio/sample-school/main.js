(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const hd=$(".hd"),tt=$(".totop");
const onS=()=>{hd.classList.toggle("sc",scrollY>10);tt.classList.toggle("on",scrollY>500)};addEventListener("scroll",onS,{passive:true});onS();
tt.onclick=()=>scrollTo({top:0,behavior:"smooth"});
const nav=$(".gnav");nav.addEventListener("mouseenter",()=>hd.classList.add("mega"));hd.addEventListener("mouseleave",()=>hd.classList.remove("mega"));
nav.addEventListener("focusin",()=>hd.classList.add("mega"));nav.addEventListener("focusout",e=>{if(!nav.contains(e.relatedTarget))hd.classList.remove("mega")});
const bg=$(".burger");bg.addEventListener("click",()=>{const o=hd.classList.toggle("open");bg.setAttribute("aria-expanded",o)});
/* font size */
const zb=$$(".fz button");const setZ=z=>{document.documentElement.style.setProperty("--z",z);zb.forEach(b=>b.setAttribute("aria-pressed",b.dataset.z==z));try{localStorage.setItem("sz",z)}catch(e){}};
zb.forEach(b=>b.onclick=()=>setZ(b.dataset.z));try{const s=localStorage.getItem("sz");if(s)setZ(s)}catch(e){}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -30px 0px"});$$(".rv").forEach(el=>io.observe(el));
/* tabs */
$$('[role=tablist]').forEach(tl=>{const ts=[...tl.querySelectorAll(".tab")];ts.forEach(t=>t.addEventListener("click",()=>{ts.forEach(x=>{x.setAttribute("aria-selected",x===t);const p=document.getElementById(x.dataset.p);if(p)p.classList.toggle("on",x===t)})}))});
const now=new Date();const wd=now.getDay();
/* meal page: open today's tab */
const mt=$(`.tab[data-day="${wd}"]`);if(mt)mt.click();
/* today meal widget */
if(window.MEAL&&$(".mlist")){let d=wd,lab="오늘";if(d===0||d===6){d=1;lab="다음 월요일"}
 const days=["일","월","화","수","목","금","토"];$(".mday").textContent=`${lab} (${days[d]})`;
 $(".mlist").innerHTML=MEAL[d].map(x=>{const m=x.match(/^(.*?)\s([\d.]+)$/);return m?`<li>${m[1]}<small>${m[2]}</small></li>`:`<li>${x}</li>`}).join("");
 $(".mk").textContent=`${KCAL[d]} kcal`}
/* calendar */
const g=$(".cgrid");if(g&&window.EV){let y=now.getFullYear(),m=now.getMonth();const big=g.classList.contains("big");
const pad=n=>String(n).padStart(2,"0");
const draw=()=>{const first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate();let h="일월화수목금토".split("").map(w=>`<div class="w">${w}</div>`).join("");
 for(let i=0;i<first;i++)h+='<div class="d e"></div>';const evs=[];
 for(let d=1;d<=last;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`,e=EV[k],dw=(first+d-1)%7;if(e)evs.push([d,e]);
  const c=["d",dw===0?"sun":"",dw===6?"sat":"",e?"ev":"",(y===now.getFullYear()&&m===now.getMonth()&&d===now.getDate())?"today":""].join(" ");
  h+=`<div class="${c}"${e?` title="${e}"`:""}>${d}${big&&e?`<i>${e}</i>`:""}</div>`}
 g.innerHTML=h;$(".cym").textContent=`${y}. ${pad(m+1)}`;
 $(".cev").innerHTML=evs.length?evs.map(([d,e])=>`<li><b>${pad(m+1)}.${pad(d)}</b>${e}</li>`).join(""):'<li class="no">이번 달 등록된 일정이 없습니다.</li>'};
$(".cpv").onclick=()=>{m--;if(m<0){m=11;y--}draw()};$(".cnx").onclick=()=>{m++;if(m>11){m=0;y++}draw()};
const tb=$(".ctoday");if(tb)tb.onclick=()=>{y=now.getFullYear();m=now.getMonth();draw()};draw()}
/* filters (activity, letter) */
const fbs=$$(".fb");fbs.forEach(b=>b.addEventListener("click",()=>{fbs.forEach(x=>x.setAttribute("aria-pressed",x===b));const k=b.dataset.k;$$("[data-k]:not(.fb)").forEach(el=>el.hidden=k!=="all"&&el.dataset.k!==k)}));
/* afterschool search */
const pq=$("#pq");if(pq){let gs="all";const run=()=>{const q=pq.value.trim();let n=0;$$("#ptbl tbody tr").forEach(tr=>{const [a,b]=tr.dataset.g.split("-").map(Number);const okG=gs==="all"||(+gs>=a&&+gs<=b);const okQ=!q||tr.textContent.includes(q);tr.hidden=!(okG&&okQ);if(!tr.hidden)n++});$(".nores").hidden=n>0};
 pq.addEventListener("input",run);const gb=$$(".gb");gb.forEach(b=>b.onclick=()=>{gb.forEach(x=>x.setAttribute("aria-pressed",x===b));gs=b.dataset.g;run()})}
/* notice search */
const bq=$("#bq");if(bq)bq.addEventListener("input",()=>{const q=bq.value.trim();let n=0;$$(".blist tbody tr").forEach(tr=>{tr.hidden=q&&!tr.querySelector(".tt").textContent.includes(q);if(!tr.hidden)n++});$("#bcnt").textContent=n;$(".nores").hidden=n>0});
/* lightbox */
const ab=$$(".ai button");if(ab.length){const lb=$(".lb"),im=lb.querySelector("img"),cp=lb.querySelector("p");let i=0;const vis=()=>ab.filter(b=>!b.closest(".ai").hidden);
const show=k=>{const v=vis();i=(k+v.length)%v.length;const x=v[i].querySelector("img");im.src=x.src.replace(/w=\d+/,"w=1800").replace(/&h=\d+/,"");im.alt=x.alt;cp.textContent=`${x.alt}  (${i+1} / ${v.length})`;lb.classList.add("on")};
ab.forEach(b=>b.addEventListener("click",()=>show(vis().indexOf(b))));const cz=()=>lb.classList.remove("on");lb.querySelector(".x").onclick=cz;
lb.querySelector(".pv").onclick=e=>{e.stopPropagation();show(i-1)};lb.querySelector(".nx").onclick=e=>{e.stopPropagation();show(i+1)};lb.addEventListener("click",e=>{if(e.target===lb)cz()});
addEventListener("keydown",e=>{if(!lb.classList.contains("on"))return;if(e.key==="Escape")cz();if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)})}
/* visit form */
const fm=$("#reserve");if(fm){const dt=fm.querySelector("[type=date]");const t=new Date();t.setDate(t.getDate()+1);dt.min=t.toISOString().slice(0,10);
fm.addEventListener("submit",e=>{e.preventDefault();let ok=true;fm.querySelectorAll("[required]").forEach(x=>{const bad=x.type==="checkbox"?!x.checked:!x.value.trim();x.classList.toggle("bad",bad);if(bad)ok=false});if(!ok)return;
const f=new FormData(fm);$("#donemsg").textContent=`${f.get("name")}님, ${f.get("date")} ${f.get("time")} ${f.get("why")} 방문 예약을 받았습니다. 실제 학교라면 확인 문자가 발송됩니다.`;
const dn=fm.querySelector(".done");dn.hidden=false;fm.querySelector("button[type=submit]").disabled=true;dn.scrollIntoView({behavior:"smooth",block:"center"})})}
})();
