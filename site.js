(()=>{document.documentElement.classList.add("js");
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$("#nav"),fab=$("#kfab"),hero=$(".hero"),fin=$("#contact");
const lg=$(".logo .mark");if(lg)lg.classList.add("play");
const onS=()=>{nav.classList.toggle("sc",scrollY>10);const hb=hero.getBoundingClientRect().bottom,ft=fin.getBoundingClientRect().top;fab.classList.toggle("on",hb<0&&ft>innerHeight*.6)};
addEventListener("scroll",onS,{passive:true});requestAnimationFrame(onS);
const links=$$(".links a[href^=\"#\"]"),secs=links.map(a=>$(a.getAttribute("href")));
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});
secs.forEach(s=>s&&so.observe(s));
$$(".qa").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)$$(".qa").forEach(o=>{if(o!==d)o.open=false})}));
const fit=()=>$$(".scr.live").forEach(s=>{const f=s.querySelector("iframe"),w=+s.dataset.w,k=s.clientWidth/w;f.style.width=w+"px";f.style.height=Math.ceil(s.clientHeight/k)+"px";f.style.transform=`scale(${k})`});
addEventListener("resize",fit);fit();setTimeout(fit,500);

/* ---- opening dates ---- */
const L=()=>window.PM_LANG||"ko",I={ko:0,zh:1,ja:2,en:3};
const W=["오늘 자료가 오면 <b>{d}</b>","今天收齐资料：<b>{d}</b>","今日資料がそろえば <b>{d}</b>","Materials today: <b>{d}</b>"];
const dfmt=n=>{const d=new Date();d.setDate(d.getDate()+n);const loc={ko:"ko-KR",zh:"zh-CN",ja:"ja-JP",en:"en-US"}[L()];return new Intl.DateTimeFormat(loc,{month:"long",day:"numeric",weekday:"short"}).format(d)};
const fast=$("#fast"),plans=$(".plans");
const dates=()=>{plans.classList.toggle("isfast",fast.checked);$$(".plan").forEach(p=>{const n=fast.checked?+p.dataset.fd:+p.dataset.days;p.querySelector(".when").innerHTML=W[I[L()]].replace("{d}",dfmt(n))})};
fast.addEventListener("change",dates);
addEventListener("pmlang",dates);dates();
})();
