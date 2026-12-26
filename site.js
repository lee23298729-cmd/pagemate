(()=>{document.documentElement.classList.add("js");
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$("#nav"),fabs=$$(".kfab"),hero=$(".hero"),fin=$("#contact");
const lg=$(".logo .mark");if(lg)lg.classList.add("play");
const onS=()=>{nav.classList.toggle("sc",scrollY>10);const hb=hero.getBoundingClientRect().bottom,ft=fin.getBoundingClientRect().top;fabs.forEach(f=>f.classList.toggle("on",hb<0&&ft>innerHeight*.6))};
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

/* ---- 문의 칸: 제작 질문지(구글 설문지)로 보냄. 필수 문항이 하나라도 빠지면 구글이 400으로 버리는데 no-cors라 화면에는 안 보임. 질문지를 고치면 시험 문의를 보내 응답 시트 확인 ---- */
const FORM="https://docs.google.com/forms/d/e/1FAIpQLSfdAaG4fVbFMxchdDGMxMpIDn7RZCRBNX0Yzy7TBJWBiEzOuA/formResponse";
const af=$("#askf"),err=$("#askf .err"),t0=Date.now();
af.addEventListener("submit",async e=>{
  e.preventDefault();
  const v=n=>af.elements[n].value.trim(),to=v("to"),mail=to.includes("@"),bt=af.querySelector("button");
  err.hidden=true;bt.disabled=true;
  try{
    if(!v("website")&&Date.now()-t0>3000)await fetch(FORM,{method:"POST",mode:"no-cors",signal:AbortSignal.timeout(15000),body:new URLSearchParams({
      "entry.1053439294":"[사이트 간단 문의]","entry.1054627749":v("biz"),
      "entry.1982872049":mail?"-":to,"entry.1748699929":mail?to:"-","entry.1374553862":v("q"),
      "entry.1863713776":"__other_option__","entry.1863713776.other_option_response":"간단 문의"})});
    af.hidden=true;$("#askok").hidden=false;$("#askok").focus();
  }catch(x){err.hidden=false}
  bt.disabled=false;
});
})();
