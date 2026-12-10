(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$("#nav"),fab=$("#kfab"),hero=$(".hero"),fin=$("#contact");
const lg=$(".logo .mark");if(lg)lg.classList.add("play");
const onS=()=>{nav.classList.toggle("sc",scrollY>10);const hb=hero.getBoundingClientRect().bottom,ft=fin.getBoundingClientRect().top;fab.classList.toggle("on",hb<0&&ft>innerHeight*.6)};
addEventListener("scroll",onS,{passive:true});onS();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -40px 0px"});
$$(".rv").forEach(el=>io.observe(el));
const links=$$(".links a[href^=\"#\"]"),secs=links.map(a=>$(a.getAttribute("href")));
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});
secs.forEach(s=>s&&so.observe(s));
$$(".qa").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)$$(".qa").forEach(o=>{if(o!==d)o.open=false})}));
})();
(()=>{const fit=()=>document.querySelectorAll(".scr.live").forEach(s=>{const f=s.querySelector("iframe"),w=+s.dataset.w,k=s.clientWidth/w;f.style.width=w+"px";f.style.height=Math.ceil(s.clientHeight/k)+"px";f.style.transform=`scale(${k})`});addEventListener("resize",fit);fit();setTimeout(fit,500)})();
