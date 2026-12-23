/* Homepage: the opening film, the three product stages and the VisionX comparison */
{
const D=document,$=s=>D.querySelector(s),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},lr=(a,b,t)=>a+(b-a)*t;
let W=innerWidth,H=innerHeight;const port=matchMedia('(max-aspect-ratio: 4/5)').matches;

/* ---------- opening film ---------- */
const film=$('#film'),stage=$('.fs'),fcv=$('#fcv'),ttl=$('#ft-h'),cue=$('.cue'),bar=$('.cue i'),say=$('.fsay'),poster=$('.fposter');
const F=RM?null:new Film(fcv,port?fcv.dataset.port:fcv.dataset.land,port?+fcv.dataset.np:+fcv.dataset.nl,{keep:port?18:26,y:port?.35:.5,whole:port?null:u=>sm(.6,.82,u)});
const filmFrame=()=>{const r=film.getBoundingClientRect(),p=cl(-r.top/Math.max(1,r.height-H),0,1),q=cl(p/.8,0,1);
  F.seek(q);if(F.last>.3)poster.style.visibility='hidden';else poster.style.visibility='';
  const o=1-sm(.03,.17,p);ttl.style.opacity=o;ttl.style.transform=`translateY(${(1-o)*-28}px)`;ttl.style.visibility=o<.01?'hidden':'';cue.style.opacity=1-sm(0,.06,p);bar.style.transform=`scaleX(${p})`;
  const m=1-sm(.0,.1,p);stage.style.setProperty('--m',m.toFixed(3));
  const wh=sm(.76,.82,p);stage.style.setProperty('--wh',wh.toFixed(3));say.classList.toggle('on',p>.8)};

/* ---------- product stages ---------- */
const st=[...D.querySelectorAll('.pn')],box=$('#products');
const seqs=RM?[]:[...D.querySelectorAll('.pn canvas[data-first]')].map(c=>({el:c.closest('.pn'),f:new Film(c,c.dataset.first,+c.dataset.n,{x:port?+(c.dataset.px||.5):1,y:.5,keep:18})}));
/* motion turned off: show the finished picture instead of the sequence */
if(RM)D.querySelectorAll('.pn canvas[data-first]').forEach(c=>{const f=new Film(c,c.dataset.first,+c.dataset.n,{x:port?+(c.dataset.px||.5):1}),i=f.n-1,im=new Image();im.onload=()=>f.put(im);im.src=f.url(i)});
const sticky=()=>getComputedStyle(st[0]).position==='sticky';let S=sticky();
const stages=()=>{const bt=box.getBoundingClientRect().top,step=H*1.55;st.forEach((el,i)=>{const e=S?1-(bt+i*step)/H:1-el.getBoundingClientRect().top/H; /* 0 entering, 1 in place */
    if(e<-.6||e>3)return;const q=seqs.find(s=>s.el===el);if(q){q.f.load();q.f.seek(S?sm(.25,1.45,e):sm(.1,.95,e))}
    if(S&&i<st.length-1){const c=sm(1.55,2.5,e);el.style.setProperty('--sc',(1-c*.06).toFixed(4));el.style.setProperty('--dk',(c*.55).toFixed(3))}})};

/* VisionX: one of our own pictures, and the fine noise left when the smooth part is taken away. Computed here, in the page. */
const vc=$('#vxc'),vr=$('#vxr'),vx=vc.getContext('2d'),vt=$('.pn.wide .pn-t');let pic=null,noi=null,cur=.5,user=false,last=-1;
vr.addEventListener('input',()=>{user=true});
const vsize=()=>{const d=Math.min(devicePixelRatio||1,1.6);vc.width=Math.round(vc.clientWidth*d);vc.height=Math.round(vc.clientHeight*d);last=-1};
const initVX=async()=>{pic=new Image();pic.src=vc.dataset.src;await pic.decode();const w=pic.naturalWidth,h=pic.naturalHeight,n=D.createElement('canvas');n.width=w;n.height=h;const c=n.getContext('2d',{willReadFrequently:true});c.drawImage(pic,0,0);
  try{const A=c.getImageData(0,0,w,h),s=A.data,L=new Float32Array(w*h);for(let i=0;i<L.length;i++)L[i]=s[i*4]*.3+s[i*4+1]*.59+s[i*4+2]*.11;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0,k=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<w&&Y<h){m+=L[Y*w+X];k++}}const v=Math.min(1,Math.abs(L[y*w+x]-m/k)*.16),o=(y*w+x)*4;s[o]=225*v;s[o+1]=230*v;s[o+2]=240*v;s[o+3]=255}c.putImageData(A,0,0);noi=n}catch(e){}
  vsize()};
const vxDraw=t=>{if(!pic||!vc.width)return;const tg=user?vr.value/100:RM?.55:.56+.2*Math.sin(t*.00055);cur=lr(cur,tg,user?.3:1);if(Math.abs(cur-last)<.0003)return;last=cur;const w=vc.width,h=vc.height,s=Math.max(w/pic.naturalWidth,h/pic.naturalHeight)*1.02,iw=pic.naturalWidth*s,ih=pic.naturalHeight*s,x=(w-iw)/2,y=(h-ih)*.3,c=cur*w;
  vx.drawImage(pic,x,y,iw,ih);if(noi){vx.save();vx.beginPath();vx.rect(c,0,w-c,h);vx.clip();vx.drawImage(noi,x,y,iw,ih);vx.restore()}
  /* darken from just above the words downwards, wherever they start */
  const ty=Math.min(.9,Math.max(.2,vt.offsetTop/vc.clientHeight)),g=vx.createLinearGradient(0,0,0,h);g.addColorStop(Math.max(0,ty-.12),'rgba(5,5,6,0)');g.addColorStop(Math.min(.95,ty+.1),'rgba(5,5,6,.84)');g.addColorStop(1,'rgba(5,5,6,.97)');vx.fillStyle=g;vx.fillRect(0,0,w,h);
  const l=vx.createLinearGradient(0,0,0,h*.62);l.addColorStop(0,'rgba(255,255,255,.9)');l.addColorStop(.7,'rgba(255,255,255,.9)');l.addColorStop(1,'rgba(255,255,255,0)');vx.fillStyle=l;const u=Math.max(1,h/700);vx.fillRect(c-u*.75,0,u*1.5,h*.62);
  const r=h*.026;vx.fillStyle='#fff';vx.beginPath();vx.arc(c,h*.36,r,0,7);vx.fill();vx.strokeStyle='#0a0a0b';vx.lineWidth=u*1.6;vx.lineCap='round';vx.lineJoin='round';vx.beginPath();for(const k of[-1,1]){vx.moveTo(c+k*r*.28,h*.36-r*.3);vx.lineTo(c+k*r*.56,h*.36);vx.lineTo(c+k*r*.28,h*.36+r*.3)}vx.stroke()};

/* ---------- run ---------- */
const on={};const io=new IntersectionObserver(es=>{for(const e of es)on[e.target.id]=e.isIntersecting},{rootMargin:'60% 0px'});io.observe(box);if(!RM)io.observe(film);
initVX().then(()=>{if(RM)vxDraw(0)}).catch(()=>{});
if(!RM){F.load();const loop=t=>{if(on.film)filmFrame();if(on.products){stages();vxDraw(t)}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
let rt=0,lw=W;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(innerWidth===lw&&W<760)return;lw=W=innerWidth;H=innerHeight;S=sticky();vsize();if(RM)vxDraw(0)},140)});
}
