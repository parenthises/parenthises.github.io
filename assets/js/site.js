/* Shared behaviour for every page: header, menus, reveals. Kept small on purpose. */
{
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header: solid background after scrolling, hides while scrolling down */
const hd=$('.hd');let ly=scrollY;
const onScroll=()=>{const y=scrollY,dy=y-ly;ly=y;if(!hd)return;hd.classList.toggle('sc',y>30);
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

/* reveal on scroll, and word-by-word headline reveals */
const split=el=>{const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const f=D.createDocumentFragment();for(const t of c.textContent.split(/(\s+)/)){if(!t)continue;if(/^\s+$/.test(t)){f.append(' ');continue}const s=D.createElement('span');s.className='sw';const i=D.createElement('span');i.textContent=t;s.append(i);f.append(s)}c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR'&&c.tagName!=='IMG')walk(c)}};walk(el)};
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -6% 0px',threshold:.08});
$$('[data-split]').forEach(el=>{split(el);const b=+(el.dataset.d||0);$$('.sw>span',el).forEach((s,i)=>s.style.transitionDelay=(b+i*.055)+'s');io.observe(el)});
$$('.rv,.topline').forEach(el=>io.observe(el));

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
