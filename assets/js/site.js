/* Shared behaviour for every page: header, menus, reveals. Kept small on purpose. */
{
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header: solid background after scrolling, hides while scrolling down */
const hd=$('.hd');let ly=scrollY;
const onScroll=()=>{const y=scrollY,dy=y-ly;ly=y;if(!hd)return;
  const menuOpen=D.body.classList.contains('menu-open')||$('.has-dd.open');
  if(dy>6&&y>500&&!menuOpen)hd.classList.add('hide');else if(dy<-6||y<500)hd.classList.remove('hide')};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* dropdowns: hover on desktop pointers, click and keyboard everywhere */
const dds=$$('.has-dd');
const closeAll=except=>dds.forEach(d=>{if(d!==except){d.classList.remove('open');$('.nl',d).setAttribute('aria-expanded','false')}});
dds.forEach(d=>{
  const b=$('.nl',d);let t=0;
  b.addEventListener('click',e=>{e.preventDefault();const o=!d.classList.contains('open');closeAll(d);d.classList.toggle('open',o);b.setAttribute('aria-expanded',o)});
  if(matchMedia('(hover:hover)').matches){
    d.addEventListener('pointerenter',()=>{clearTimeout(t);closeAll(d);d.classList.add('open');b.setAttribute('aria-expanded','true')});
    d.addEventListener('pointerleave',()=>{t=setTimeout(()=>{d.classList.remove('open');b.setAttribute('aria-expanded','false')},180)});
  }
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){d.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}});
  d.addEventListener('focusout',e=>{if(!d.contains(e.relatedTarget)){d.classList.remove('open');b.setAttribute('aria-expanded','false')}});
});
D.addEventListener('click',e=>{if(!e.target.closest('.has-dd'))closeAll()});

/* mobile menu */
const bg=$('.burger'),mm=$('.mm');
if(bg&&mm){
  const lab=$('b',bg);
  const set=o=>{mm.classList.toggle('open',o);D.body.classList.toggle('menu-open',o);bg.setAttribute('aria-expanded',o);lab.textContent=o?'Close':'Menu';D.body.style.overflow=o?'hidden':'';mm.inert=!o;if(o)$('a',mm)?.focus({preventScroll:true})};
  mm.inert=true;bg.addEventListener('click',()=>set(!mm.classList.contains('open')));
  $$('a',mm).forEach(a=>a.addEventListener('click',()=>set(false)));
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&mm.classList.contains('open')){set(false);bg.focus()}});
}

/* headlines: find the natural line breaks, then let each line rise out of its own mask */
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px',threshold:.12});
const heads=$$('[data-split]').map(el=>({el,html:el.innerHTML,w:0}));
const setLines=q=>{const el=q.el,was=el.classList.contains('in');el.classList.remove('kx');el.innerHTML='';const t=D.createElement('div');t.innerHTML=q.html;const words=t.textContent.trim().split(/\s+/);
  const sp=words.map((w,i)=>{const s=D.createElement('span');s.textContent=w;if(i)el.append(' ');el.append(s);return s});
  const L=[];let y=null;sp.forEach((s,i)=>{const top=s.offsetTop;if(y===null||Math.abs(top-y)>6){L.push([]);y=top}L[L.length-1].push(words[i])});
  el.innerHTML='';L.forEach((l,i)=>{const d=D.createElement('span');d.className='kl';d.style.setProperty('--i',i);const u=D.createElement('span');u.textContent=l.join(' ');d.append(u);el.append(d);if(i<L.length-1)el.append(' ')});
  el.classList.add('kx');if(was)el.classList.add('in');q.w=el.clientWidth};
const ready=D.fonts?.ready||Promise.resolve();
Promise.race([Promise.all([D.fonts?.load?.('400 40px "RH Display"'),ready]),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>{heads.forEach(q=>{setLines(q);io.observe(q.el)})});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>heads.forEach(q=>{if(q.el.clientWidth!==q.w)setLines(q)}),160)});
/* the studio photograph under a page title settles as you scroll past it */
/* screen recording: plays while it is on screen; the visitor can stop it, and it waits for them when motion is turned off */
D.querySelectorAll('.rec video').forEach(v=>{const b=v.parentElement.querySelector('.rec-b');let hold=RM;const lab=()=>{b.textContent=v.paused?'Play':'Pause'};
  v.addEventListener('play',lab);v.addEventListener('pause',lab);b.addEventListener('click',()=>{hold=!v.paused;if(v.paused)v.play().catch(()=>{});else v.pause()});
  new IntersectionObserver(es=>{const on=es[es.length-1].isIntersecting;if(on&&!hold)v.play().catch(()=>{});else if(!on)v.pause()},{threshold:.3}).observe(v)});
const pi=$('.ph-i img');if(pi&&!RM){const f=()=>{const r=pi.parentElement.getBoundingClientRect();if(r.bottom>0)pi.style.setProperty('--z',(1.1-.1*Math.min(1,Math.max(0,1-r.top/innerHeight))).toFixed(4))};addEventListener('scroll',f,{passive:true});f()}

/* a link straight to a technology area opens it */
const openHash=()=>{const d=location.hash&&D.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS')d.open=true};openHash();addEventListener('hashchange',openHash);

/* pressed state shows on touch screens (iOS needs a touch listener for :active) */
D.addEventListener('touchstart',()=>{},{passive:true});

/* share buttons on articles: copy link */
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const lab=$('b',b)||b;const old=lab.textContent;try{await navigator.clipboard.writeText(location.href);lab.textContent='Link copied'}catch(e){lab.textContent='Copy failed'}setTimeout(()=>lab.textContent=old,2200)}));

/* insights filter */
const filt=$('[data-filter]');
if(filt){
  const items=$$('[data-cat]');
  filt.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',filt).forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.v;let n=0;items.forEach(it=>{const show=c==='all'||it.dataset.cat===c;it.hidden=!show;if(show)n++});const em=$('[data-empty]');if(em)em.hidden=n>0});
}
}
