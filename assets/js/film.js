/* Scroll-controlled film. Each sequence is a folder of rendered frames; scrolling moves the playhead.
   Frames load coarse-to-fine, only the ones near the playhead stay decoded, and neighbouring frames are blended
   so the movement stays smooth between them. */
{
const cl=(v,a,b)=>v<a?a:v>b?b:v;
class Film{
  constructor(cv,first,n,o={}){this.cv=cv;this.c=cv.getContext('2d',{alpha:false});this.n=n;this.o={x:.5,y:.5,keep:26,smooth:.14,...o};this.url=i=>first.replace('000',String(i).padStart(3,'0'));
    this.im=Array(n);this.bm=new Map();this.ok=Array(n).fill(false);this.t=0;this.p=0;this.last=-1;this.started=false;this.size();new ResizeObserver(()=>{this.size();this.last=-1}).observe(cv)}
  size(){const d=Math.min(devicePixelRatio||1,1.6);this.cv.width=Math.max(2,Math.round(this.cv.clientWidth*d));this.cv.height=Math.max(2,Math.round(this.cv.clientHeight*d))}
  load(){if(this.started)return;this.started=true;const q=[],seen=new Set();for(const s of[12,6,3,1])for(let i=0;i<this.n;i+=s)if(!seen.has(i)){seen.add(i);q.push(i)}
    const next=()=>{const i=q.shift();if(i===undefined)return;const im=new Image();im.decoding='async';im.onload=()=>{this.im[i]=im;this.ok[i]=true;this.last=-1;next()};im.onerror=next;im.src=this.url(i)};for(let k=0;k<6;k++)next()}
  /* keep a window of decoded frames around the playhead */
  warm(i){const R=this.o.keep>>1;for(let k=0;k<=R;k++)for(const j of k?[i+k,i-k]:[i])if(this.ok[j]&&!this.bm.has(j)){this.bm.set(j,null);createImageBitmap(this.im[j]).then(b=>{this.bm.set(j,b);if(Math.abs(j-this.p)<2)this.last=-1}).catch(()=>this.bm.delete(j))}
    if(this.bm.size>this.o.keep+8)for(const[j,b]of this.bm)if(Math.abs(j-i)>R+2){b?.close?.();this.bm.delete(j)}}
  near(i){for(let k=0;k<this.n;k++){if(this.ok[i-k])return i-k;if(this.ok[i+k])return i+k}return -1}
  get(i){return this.bm.get(i)||(this.ok[i]?this.im[i]:null)}
  put(im,part){const c=this.c,w=this.cv.width,h=this.cv.height,iw=im.width||im.naturalWidth,ih=im.height||im.naturalHeight,big=Math.max(w/iw,h/ih),all=Math.min(w/iw,h/ih);
    let s=big;if(this.o.whole){const k=this.o.whole(this.p/(this.n-1));s=all*1.03+(Math.max(big,all*1.03)-all*1.03)*k}
    const W=iw*s,H=ih*s,x=(w-W)*this.o.x,y=(h-H)*this.o.y;if(!part&&(W<w-1||H<h-1)){c.fillStyle='#000';c.fillRect(0,0,w,h)}c.drawImage(im,x,y,W,H);
    if(this.o.whole){const f=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');const a=c.globalAlpha;c.globalAlpha=1;c.fillStyle=g;c.fillRect(rx,ry,rw,rh);c.globalAlpha=a};
      if(W<w-1){const e=W*.07;f(x,0,x+e,0,x-1,0,e+1,h);f(x+W,0,x+W-e,0,x+W-e,0,e+2,h)}if(H<h-1){const e=H*.14;f(0,y,0,y+e,0,y-1,w,e+1);f(0,y+H,0,y+H-e,0,y+H-e,w,e+2)}}}
  /* to: 0..1. Returns true when something was drawn */
  seek(to,jump){this.t=cl(to,0,1)*(this.n-1);this.p=jump?this.t:this.p+(this.t-this.p)*this.o.smooth;if(Math.abs(this.t-this.p)<.004)this.p=this.t;if(Math.abs(this.p-this.last)<.01)return false;
    const i=Math.floor(this.p),f=this.p-i;this.warm(Math.round(this.p));let a=this.get(i),b=f>.03?this.get(i+1):null;if(!a){const j=this.near(i);if(j<0)return false;a=this.get(j);b=null}
    this.put(a);if(b){this.c.globalAlpha=f;this.put(b,true);this.c.globalAlpha=1}this.last=this.p;return true}
}
window.Film=Film;
}
