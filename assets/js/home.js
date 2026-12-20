/* Homepage motion: the hands story and the news carousel */
{
const D=document,$=s=>D.querySelector(s),$$=s=>[...D.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lr=(a,b,t)=>a+(b-a)*t,ez=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const DPR=Math.min(window.devicePixelRatio||1,1.75);
let W=innerWidth,H=innerHeight;
const P={x:W*.5,y:H*.5},M={x:0,y:0};
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY},{passive:true});

/* reveal the hands once the images are ready */
const hh=$('#hh'),hr=$('#hr');
Promise.all([hh,hr].map(im=>im.decode?im.decode().catch(()=>{}):Promise.resolve())).then(()=>D.body.classList.add('ready'));
setTimeout(()=>D.body.classList.add('ready'),2500);

/* ---------- hero: engraved hands, a growing orange block, a compass circle drawn in ink ---------- */
const hero=$('#hero'),sky=$('#sky'),fx=$('#fx'),sx=sky.getContext('2d'),fxx=fx.getContext('2d'),sst=$('.sst'),blk=$('#hblk');
const HT=[913,446],RT=[104,397],IS=1024,INK='33,26,21';
let HD=0,mob=false,state=-1,RR=0;
function heroSize(){
  mob=W<760;HD=mob?W*1.45:Math.max(W*.6,720);
  for(const im of[hh,hr]){im.style.width=HD+'px';im.style.height=HD+'px'}
  hh.style.transformOrigin=`${HT[0]/IS*100}% ${HT[1]/IS*100}%`;hr.style.transformOrigin=`${RT[0]/IS*100}% ${RT[1]/IS*100}%`;
  for(const c of[sky,fx]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}
  RR=Math.min(W,H)*(mob?.3:.2);
}
const sparks=[];let flashed=false;
function heroFrame(t,p){
  const a=ez(cl(p/.62,0,1)),touch=sm(.5,.62,p),flash=sm(.58,.64,p)*(1-sm(.7,.9,p));
  const gap=lr(mob?W*.22:W*.27,mob?W*.008:W*.006,a),rot=mob?-34:0,sc=1+.04*a;
  const fl=RM?0:Math.sin(t*.0009)*5,mx=RM?0:M.x,my=RM?0:M.y;
  const cx=W/2,cy=(mob?H*.57:H*.62)-sm(.6,.8,p)*H*(mob?.02:.06),s=HD/IS;
  hh.style.transform=`translate3d(${cx-gap/2-HT[0]*s-mx*14}px,${cy-HT[1]*s+fl-my*10}px,0) rotate(${rot}deg) scale(${sc})`;
  hr.style.transform=`translate3d(${cx+gap/2-RT[0]*s+mx*14}px,${cy-RT[1]*s-fl*.8+my*10}px,0) rotate(${rot}deg) scale(${sc})`;
  /* the orange block: its lower-left corner waits just below the meeting point */
  const top=(mob?62:68)+(W<760?8:Math.min(16,W*.011)),bx=cx-(mob?W*.08:W*.045),bh=Math.max(40,cy+(mob?H*.08:H*.1)-top);
  sst.style.setProperty('--bx',bx+'px');sst.style.setProperty('--bh',bh+'px');sst.style.setProperty('--bw',Math.min(W-bx-(W<760?8:16),mob?W*.6:W*.34)+'px');
  const fade=1-sm(.64,.76,p);blk.style.transform=`scaleY(${a.toFixed(4)})`;blk.style.opacity=fade.toFixed(3);
  /* compass: a thin ink circle that draws itself around the meeting point, with ticks and cross lines */
  const k=DPR,ty=cy+fl*.1;sx.clearRect(0,0,sky.width,sky.height);sx.lineCap='round';sx.globalAlpha=fade;
  const r=RR*(1+sm(.62,1,p)*.35),sweep=Math.PI*2*cl(a*1.05,0,1),st0=-Math.PI*.62+t*.00004;
  sx.strokeStyle=`rgba(${INK},.85)`;sx.lineWidth=1.3*k;sx.beginPath();sx.arc(cx*k,ty*k,r*k,st0,st0+sweep);sx.stroke();
  sx.strokeStyle=`rgba(${INK},.45)`;sx.lineWidth=1*k;sx.setLineDash([3*k,6*k]);sx.beginPath();sx.arc(cx*k,ty*k,r*.62*k,0,Math.PI*2*cl(a*1.3,0,1));sx.stroke();sx.setLineDash([]);
  const nT=72;for(let i=0;i<nT;i++){const an=st0+i/nT*Math.PI*2;if(an-st0>sweep)break;const L=(i%6===0?10:4)*k;sx.strokeStyle=`rgba(${INK},${i%6===0?.75:.4})`;sx.beginPath();sx.moveTo(cx*k+Math.cos(an)*r*k,ty*k+Math.sin(an)*r*k);sx.lineTo(cx*k+Math.cos(an)*(r*k+L),ty*k+Math.sin(an)*(r*k+L));sx.stroke()}
  sx.strokeStyle=`rgba(${INK},${.25*a})`;sx.lineWidth=1*k;sx.beginPath();sx.moveTo((cx-r*1.25)*k,ty*k);sx.lineTo((cx+r*1.25)*k,ty*k);sx.moveTo(cx*k,(ty-r*1.25)*k);sx.lineTo(cx*k,(ty+r*1.25)*k);sx.stroke();
  /* at the touch: engraved rays and a small orange dot */
  if(touch>0){const nR=40,len=(18+70*touch+120*flash)*(mob?.75:1);sx.strokeStyle=`rgba(${INK},${.7*touch})`;sx.lineWidth=1.1*k;sx.beginPath();
    for(let i=0;i<nR;i++){const an=i/nR*Math.PI*2+t*.0002,r0=(10+6*Math.sin(i*1.7))*k,r1=r0+len*k*(i%2?.62:1);sx.moveTo(cx*k+Math.cos(an)*r0,ty*k+Math.sin(an)*r0);sx.lineTo(cx*k+Math.cos(an)*r1,ty*k+Math.sin(an)*r1)}sx.stroke();
    sx.fillStyle=`rgba(232,137,45,${touch})`;sx.beginPath();sx.arc(cx*k,ty*k,(5+3*flash)*k,0,Math.PI*2);sx.fill()}
  sx.globalAlpha=1;
  /* sparks: short ink strokes thrown out at the moment of contact */
  fxx.clearRect(0,0,fx.width,fx.height);
  if(p>.58&&!flashed&&!RM){flashed=true;for(let i=0;i<60;i++){const an=Math.random()*6.283,v=1.5+Math.random()*4.5;sparks.push({x:cx,y:ty,vx:Math.cos(an)*v,vy:Math.sin(an)*v-.8,l:1})}}
  if(p<.5)flashed=false;
  fxx.lineWidth=1.2*k;fxx.lineCap='round';
  for(let i=sparks.length-1;i>=0;i--){const q=sparks[i];q.x+=q.vx;q.y+=q.vy;q.vy+=.035;q.vx*=.985;q.l-=.013;if(q.l<=0){sparks.splice(i,1);continue}
    fxx.strokeStyle=i%4?`rgba(${INK},${q.l*.8})`:`rgba(232,137,45,${q.l})`;fxx.beginPath();fxx.moveTo(q.x*k,q.y*k);fxx.lineTo((q.x-q.vx*2.2)*k,(q.y-q.vy*2.2)*k);fxx.stroke()}
  const st=p<.18?0:p<.6?1:2;if(st!==state){hero.classList.remove('s0','s1','s2');hero.classList.add('s'+st);state=st}
}

/* ---------- story carousel: buttons, drag and a progress bar ---------- */
const trk=$('#trk'),prog=$('#prog');
if(trk){
  const step=()=>{const c=trk.querySelector('.mc');return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(trk).columnGap||24):400};
  
  const arws=$$('[data-car]');
  const pu=()=>{const m=trk.scrollWidth-trk.clientWidth,f=trk.clientWidth/trk.scrollWidth;prog.style.width=(f*100)+'%';prog.style.transform=`translateX(${m>0?trk.scrollLeft/m*(1/f-1)*100:0}%)`;
    arws.forEach(b=>{const end=+b.dataset.car<0?trk.scrollLeft<=2:trk.scrollLeft>=m-2;b.disabled=end})};
  arws.forEach(b=>b.addEventListener('click',()=>trk.scrollBy({left:step()*+b.dataset.car,behavior:RM?'auto':'smooth'})));
  trk.addEventListener('scroll',pu,{passive:true});addEventListener('resize',pu);pu();
  if(FINE){let down=false,sx0=0,sl0=0,moved=0;
    trk.addEventListener('pointerdown',e=>{if(e.button!==0)return;down=true;moved=0;sx0=e.clientX;sl0=trk.scrollLeft});
    addEventListener('pointermove',e=>{if(!down)return;const d=e.clientX-sx0;if(Math.abs(d)>4){moved=1;trk.classList.add('drag')}trk.scrollLeft=sl0-d});
    addEventListener('pointerup',()=>{if(!down)return;down=false;if(moved){const s=step(),i=Math.round(trk.scrollLeft/s);trk.classList.remove('drag');trk.scrollTo({left:i*s,behavior:'smooth'})}else trk.classList.remove('drag')});
    trk.addEventListener('click',e=>{if(moved){e.preventDefault();moved=0}},true);
  }
  trk.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();trk.scrollBy({left:step()*(e.key==='ArrowRight'?1:-1),behavior:RM?'auto':'smooth'})}});
}

/* ---------- loop ---------- */
const vis={hero:true};
const vo=new IntersectionObserver(es=>{for(const e of es)if(e.target.id)vis[e.target.id]=e.isIntersecting},{rootMargin:'160px 0px'});
vo.observe(hero);
heroSize();
function loop(t){
  M.x=lr(M.x,P.x/W-.5,.06);M.y=lr(M.y,P.y/H-.5,.06);
  if(vis.hero){const r=hero.getBoundingClientRect(),p=RM?.66:cl(-r.top/Math.max(1,r.height-H),0,1);heroFrame(t,p)}
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{W=innerWidth;H=innerHeight;heroSize()},150)});
}
