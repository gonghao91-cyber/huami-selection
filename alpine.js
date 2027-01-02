/* Huami Selection · Alpine dawn. The photograph stays untouched.
   Steam, shore mist and glints share its object-fit crop in source coordinates. */
(() => {
  'use strict';
  const root = document.documentElement;
  const home = document.getElementById('home');
  const picture = home?.querySelector('picture.alpine');
  const img = picture?.querySelector('img');
  if (!img || picture.querySelector('canvas[data-alpine]')) return;
  const layer = document.createElement('canvas');
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  layer.setAttribute('aria-hidden','true');
  layer.setAttribute('data-alpine','');
  layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
  picture.append(layer);

  const {sin,cos,PI,min,max} = Math;
  let seed = 9071;
  const rand = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  function puff(colour) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const c = sprite.getContext('2d');
    const g = c.createRadialGradient(32,32,0,32,32,32);
    for (let i=0; i<=12; i++) {
      const f=i/12;
      g.addColorStop(f,'rgba('+colour+','+((1-f*f)**3)+')');
    }
    c.fillStyle=g;
    c.fillRect(0,0,64,64);
    return sprite;
  }
  let cloud, steam, light, glints;
  function textures() {
    if (steam) return;
    steam = puff('255,244,224');
    light = puff('255,230,175');
    const dew = puff('213,232,231');
    cloud=document.createElement('canvas');
    cloud.width=512; cloud.height=80;
    const c=cloud.getContext('2d');
    for(let i=0;i<150;i++) {
      const u=rand(), f=sin(PI*u);
      const w=22+rand()*101, h=10+rand()*48;
      c.globalAlpha=(.11+.34*rand())*f*f;
      c.drawImage(dew,55+u*402-w/2,42+f*(rand()-.5)*21-h/2,w,h);
    }
    glints=Array.from({length:110},()=>[rand(),rand(),rand()*6.28,rand(),rand()]);
  }

  // Warm air lifts two streams from inside the rim. The shared sway travels
  // upward more slowly than the small curls, widening and fading with height.
  function vapour(t) {
    const x = tall?536:1305, y=tall?1104:497;
    for (let j=0;j<2;j++) {
      for (let i=0;i<69;i++) {
        const u=i/68, a=u*8.2-t*1.56, b=u*12.7-t*2.24+j*1.9;
        const drift=sin(a)*(.6+.4*cos(.63*t))+cos(a*.59-.23*t)*.55;
        const cx=x+(j-.5)*13+u*(21+45*drift)+(4+15*u)*sin(b);
        const cy=y-u*(tall?242:252)+u*8*sin(a*1.7+j);
        const radius=(10+u*23)*(1+.31*cos(b+.9));
        const volume=(1+.28*sin(b+1.9)+.2*cos(a*2.1))*min(1,u*7)*(1-u)**1.45;
        ctx.globalAlpha=volume*(j?.039:.067);
        ctx.drawImage(steam,cx-radius,cy-12-9*u,radius*2,24+18*u);
      }
    }
  }

  // Reflected-light patches stop clear of the cup, saucer and terrace.
  function lake(t) {
    for (let i=0;i<glints.length;i++) {
      const [u,v,p,s,f]=glints[i];
      const wave=t*(1.35+f*1.1)+p;
      const flash=max(0,sin(wave))**3;
      if(flash<.01) continue;
      let x,y;
      if(tall) {
        x=175+u*675; y=813+v*(x<294?423:242);
      } else if(i<75) {
        x=570+u*510; y=435+v*222;
      } else {
        x=1503+u*244; y=433+v*195;
      }
      const bright=tall?(x>540?1:.48):(x<810?.45:1);
      const w=(8+s*27)*(1+.25*sin(wave*1.23))*(.67+v*.52);
      const h=1.65+v*2.1;
      ctx.globalAlpha=bright*(.21+.28*s)*flash;
      ctx.drawImage(light,x+8*sin(wave*.8)-w/2,y+1.9*cos(wave),w,h);
    }
    for (let j=0;j<3;j++) {
      const width=tall?425:650, h=62+12*j, p=t*(.23+j*.034)+j*3.7;
      const x=(tall?j*116-178:j*250-245)+58*sin(p);
      const y=(tall?786:417)-h*.55+4*cos(p*1.1);
      ctx.globalAlpha=.11+.047*sin(p+1);
      ctx.drawImage(cloud,x,y,width,h);
    }
  }
  let tall=false, view=false, away=false, frame=0, time=0, last=0;
  function draw() {
    ctx.clearRect(0,0,tall?863:1774,tall?1822:887);
    lake(time);
    vapour(time);
    ctx.globalAlpha=1;
  }
  function tick(now) {
    if(now-last>=39) {
      time+=min(now-last,82)/1000;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function stop() {
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    layer.style.display='none';
  }
  function sync() {
    if(!view || away || document.hidden || root.dataset.art!=='on' ||
       home.dataset.scene!=='alps' || root.classList.contains('menu-on') ||
       document.querySelector('dialog[open]') || !img.complete || !img.naturalWidth) return stop();
    const w=img.clientWidth,h=img.clientHeight;
    if(!w||!h) return stop();
    tall=img.naturalWidth<img.naturalHeight;
    const iw=tall?863:1774, ih=tall?1822:887;
    const cover=max(w/iw,h/ih);
    const [px,py]=getComputedStyle(img).objectPosition.split(/\s+/).map(v=>parseFloat(v)*.01);
    const r=min(devicePixelRatio||1,1.8,Math.sqrt(1100000/(w*h)));
    const cw=max(1,Math.round(w*r)), ch=max(1,Math.round(h*r));
    if(layer.width!==cw) layer.width=cw;
    if(layer.height!==ch) layer.height=ch;
    ctx.setTransform(cw/w*cover,0,0,ch/h*cover,cw/w*(w-iw*cover)*px,ch/h*(h-ih*cover)*py);
    textures();
    draw();
    layer.style.display='block';
    if(!frame) {
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  const state=new MutationObserver(sync);
  state.observe(root,{attributes:true,attributeFilter:['class','data-art']});
  state.observe(home,{attributes:true,attributeFilter:['data-scene','hidden']});
  state.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  img.addEventListener('load',sync);
  img.addEventListener('error',stop);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{away=true;stop()});
  window.addEventListener('pageshow',()=>{away=false;sync()});
  window.addEventListener('resize',sync,{passive:true});
  new ResizeObserver(sync).observe(img);
  new IntersectionObserver(entries=>{
    const e=entries[entries.length-1];
    view=e.isIntersecting&&e.intersectionRatio>0;
    sync();
  },{threshold:[0,.001]}).observe(home);
})();
