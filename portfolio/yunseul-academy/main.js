(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const hd=$(".hd"),fab=$(".fab");let ly=scrollY;
const onS=()=>{const y=scrollY;hd.classList.toggle("sc",y>10);if(!hd.classList.contains("open"))hd.classList.toggle("hide",y>ly&&y>300);ly=y;if(fab)fab.classList.toggle("on",y>500)};
addEventListener("scroll",onS,{passive:true});onS();
$(".burger").addEventListener("click",()=>{const o=hd.classList.toggle("open");$(".burger").setAttribute("aria-expanded",o);hd.classList.remove("hide")});
$$(".gnav a").forEach(a=>a.addEventListener("click",()=>hd.classList.remove("open")));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -40px 0px"});
$$(".rv").forEach(el=>io.observe(el));

/* program tabs */
const tabs=$$(".tab");
tabs.forEach(t=>t.addEventListener("click",()=>{tabs.forEach(x=>x.setAttribute("aria-selected",x===t));$$(".panel").forEach(p=>p.classList.toggle("on",p.id===t.dataset.p))}));

/* notice filter */
const fbs=$$(".fb");
fbs.forEach(b=>b.addEventListener("click",()=>{fbs.forEach(x=>x.setAttribute("aria-pressed",x===b));const k=b.dataset.k;$$(".nlist li").forEach(li=>li.hidden=k!=="all"&&li.dataset.k!==k)}));

/* lightbox */
const gb=$$(".gal button");
if(gb.length){const lb=$(".lb"),im=lb.querySelector("img"),cp=lb.querySelector("p");let i=0;
const show=k=>{i=(k+gb.length)%gb.length;const g=gb[i].querySelector("img");im.src=g.dataset.big||g.src;im.alt=g.alt;cp.textContent=`${g.alt}  (${i+1} / ${gb.length})`;lb.classList.add("on")};
gb.forEach((b,k)=>b.addEventListener("click",()=>show(k)));
const close=()=>lb.classList.remove("on");
lb.querySelector(".x").onclick=close;
lb.querySelector(".pv").onclick=e=>{e.stopPropagation();show(i-1)};
lb.querySelector(".nx").onclick=e=>{e.stopPropagation();show(i+1)};
lb.addEventListener("click",e=>{if(e.target===lb)close()});
addEventListener("keydown",e=>{if(!lb.classList.contains("on"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)})}

/* contact form */
const fm=$("#cform");
if(fm)fm.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(fm);const subs=f.getAll("subj").join(", ")||"과목 미선택";
$("#donemsg").textContent=`${f.get("name")} 학부모님, ${f.get("grade")} ${subs} ${f.get("type")} 신청을 받았습니다. ${f.get("day")} ${f.get("time")} 중으로 연락드리겠습니다.`;
fm.hidden=true;$(".done").classList.add("on");$(".done").scrollIntoView({behavior:"smooth",block:"center"})});
})();
