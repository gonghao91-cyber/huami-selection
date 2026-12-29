/* Motion is drawn in the coordinates of each photograph. No image pixels are displaced. */
(() => {
 'use strict';
 const {sin,cos,PI,pow}=Math,TAU=2*PI;
 function glow(c,x,y,rx,ry,rgb,a,tilt=0) {
   c.save();c.translate(x,y);c.rotate(tilt);c.scale(rx,ry);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba('+rgb+','+a+')');
   g.addColorStop(.42,'rgba('+rgb+','+a*.5+')');g.addColorStop(1,'rgba('+rgb+',0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 // Each plume is a set of twisting, expanding filaments advected up from a fixed origin.
 function steam(c,x,y,width,height,t,seed=0,strength=1){
   c.save();c.translate(x,y);c.scale(width/220,height/166);
   for(let j=0;j<3;j++){
     const phase=seed+j*2.47,clock=t*(1.26+j*.084)+phase;
     const grad=c.createLinearGradient(0,0,0,-166);
     for(const [at,a] of [[0,0],[.12,.57],[.34,.93],[.53,.67],[.78,.34],[1,0]])
       grad.addColorStop(at,'rgba(255,246,226,'+a+')');
     c.strokeStyle=grad;c.lineCap='round';
     const spline=[];
     for(let k=0;k<=43;k++){
       const v=k/43,u=pow(v,.86),p=8*u-clock,h=5.6*u-t*1.38+seed;
       const bend=30*v+u*(21*sin(h)+18*sin(p)+9*sin(1.83*p+.8*phase));
       const swirl=(1.2+10*u)*(cos(p*.82)+.55*sin(2*h+phase));
       spline.push([bend+(j-1)*12*(1-u)+swirl,-v*166+u*9*cos(p*1.8), (3+u*19)*(.78+.37*sin(1.2*p+phase)),u*6*cos(p)]);
     }
     for(let f=-5;f<=5;f++){
       const q=f/5; c.beginPath();
       for(const [a,b,r,d] of spline)c.lineTo(a+q*r,b+d*q);
       c.globalAlpha=strength*(1-.47*Math.abs(q))*(.046+.011*sin(clock+q*2));
       c.lineWidth=1.35+2.1*(1-Math.abs(q));c.stroke();
       if(!f){c.globalAlpha=strength*.032;c.lineWidth=15;c.stroke()}
     }
   }
   c.restore()
 }
 // A small, seeded multi-scale density field for the mist banks in the valleys.
 let cloud;
 function fog(){
   if(cloud)return cloud;
   const w=384,h=94;
   cloud=document.createElement('canvas');cloud.width=w;cloud.height=h;
   const ctx=cloud.getContext('2d'),im=ctx.createImageData(w,h);
   let z=386;
   const field=Float32Array.from({length:65536},()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296));
   function noise(x,y){
     let i=x|0,j=y|0,u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
     const n=(i+256*j)&65535;
     return ((1-u)*field[n]+u*field[n+1])*(1-v)+((1-u)*field[n+256]+u*field[n+257])*v
   }
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const p=(y*w+x)*4,a=(x/w-.5)*2,b=(y/h-.5)*2;
     const f=.44*noise(x/61,y/27)+.29*noise(x/26,y/15)+.16*noise(x/12,y/7)+.08*noise(x/6,y/4)+.03*noise(x/2,y/2);
     im.data[p]=255;im.data[p+1]=250;im.data[p+2]=235;
     im.data[p+3]=Math.max(0,(f-.23)*580)*Math.max(0,1-a*a-b*b)**1.65
   }
   ctx.putImageData(im,0,0);return cloud;
 }
 function veil(c,x,y,w,h,t,index){
   const p=t*.28+index*2.37;
   c.save();c.translate(x+sin(p)*w*.095,y+sin(p*1.2)*h*.07);
   c.rotate(.055*cos(index*2+p*.35));c.globalAlpha=.41+.11*cos(p*.83);c.drawImage(fog(),-w/2,-h/2,w,h);c.restore();
 }
 function swifts(c,t,tall){
   const u=(t/22+.22)%1;
   c.save();c.fillStyle='#152f30';
   for(let i=0;i<5;i++){
     const x=(tall?28:394)+u*(tall?470:552)-[0,16,34,38,60][i],y=(tall?375:126)-u*71+11*sin(5*u+i*.12)+[0,-7,3,14,10][i];
     const s=(tall?.65:1)*(.8+.2*cos(i*3.2));
     c.save();c.translate(x,y);c.rotate(-.13+.21*sin(t*1.3+i*2));c.scale(s,s);
     const lift=Math.sin(t*(9.4+i*.28)+i*2.5)*(.58+.42*sin(t*2+i))*4.1;
     c.globalAlpha=.72*Math.min(1,5*u,6*(1-u));c.beginPath();c.moveTo(-6,-2-lift);
     c.quadraticCurveTo(-2,-3-lift*.62,0,-.65);c.quadraticCurveTo(3,-3-lift*.62,6,-2-lift);
     c.quadraticCurveTo(2,-1.15-lift*.46,.15,1.1);c.quadraticCurveTo(-2,-1.3-lift*.38,-6,-2-lift);c.fill();c.restore()
   }c.restore()
 }
 function tea(c,x,y,rx,ry,t){
   c.save();c.translate(x,y);c.scale(rx/130,ry/16);c.beginPath();c.ellipse(0,0,130,16,0,0,TAU);c.clip();
   glow(c,32*cos(t*1.6),1,89,14,'255,185,61',.34);
   for(let k=0;k<8;k++){
     const u=(t*.37+k*.125)%1,r=7+131*u,w=t*.95+k*2.4;
     c.lineWidth=.53+1.25*u;c.strokeStyle='rgba(255,234,162,'+(.36*sin(u*PI))+')';
     c.beginPath();c.ellipse(0,1,r,r*.126,0,w,w+1.32+.4*cos(w));c.stroke()
   }
   glow(c,41+sin(t)*52,-1,29,2.2,'255,241,174',.73);c.restore();
 }
 function morning(c,t,tall){
   const x=tall?495:979,y=tall?370:21;
   const banks=tall?[[115,414,268,55],[164,459,296,63],[133,513,226,80],[257,424,193,47]]:[[237,128,353,59],[270,183,533,86],[335,228,391,111],[467,178,296,52],[155,183,260,82]];
   banks.forEach(([x,y,w,h],i)=>veil(c,x,y,w,h,t,i));
   glow(c,x,y,tall?158:247,161,'255,201,109',.24+.145*sin(t*.94));
   for(let i=0;i<5;i++){
     const angle=-.48-i*.135+.042*cos(t*.63+i);
     glow(c,x-131*cos(angle),y-131*sin(angle),219,13+i*4,'255,231,176',.085+.047*sin(i+t),angle)
   }
   swifts(c,t,tall);
   const X=tall?309:715,Y=tall?620:270;
   tea(c,X,Y,tall?99:130,tall?11:16,t);
   steam(c,X-(tall?7:19),Y-7,tall?183:245,tall?141:189,t,1.72,1.16);
   glow(c,X+(tall?120:150),Y-12,7,3,'255,246,175',.5+.46*sin(t*2.97));
   glow(c,X-98,Y+(tall?114:144),30,3,'255,216,153',.32+.3*cos(t*1.43),-.11)
 }
 function supper(c,t,beef){
   c.save();
   for(let i=0;i<4;i++){
     const x=64+i*174+24*sin(t*.61+i*.36);
     glow(c,x,268,455,51,'255,212,156',.11+.055*sin(i+t*.92),.95);
   }
   for(const [x,y] of [[130,173],[472,276],[451,421],[668,287],[717,370],[789,303],[652,236],[547,270],[571,396]]){
     const a=.5+.5*sin(x+t*1.83);glow(c,x+7*a,y,14,4,'255,232,182',.64*a,x<580?-.83:.74);
   }
   steam(c,456,114,91,100,t,2.13,.84);
   steam(c,176,185,176,157,t,3,beef?1.53:.89);
   steam(c,469,299,190,210,t,1.2,beef?.63:1.34);
   steam(c,524,429,203,202,t,.27,beef?.52:1.26);
   steam(c,708,331,120,173,t,4.22,.54);
   c.restore()
 }
 window.HuamiPaint={steam,morning,supper};
})();

// Light studies for the eight collection photographs, in image coordinates.
window.HuamiMaterials = function(c,key,t,fx){
 const {sin,cos,PI}=Math, tau=PI*2, warm='#ffd290', pearl='#fff7df', ice='#caeaff', amber='#ff942e', dark='#05121f';
 const opacity=c.globalAlpha;
 let path;
 c.save();
 function wash(x,y,w,h,r,a,color=warm){
  if(a<.002)return;
  c.save();c.translate(x,y);c.rotate(r);c.scale(w,h);c.globalAlpha*=a;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(.42,color+'7e');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function glint(x,y,a,r=14,ink=pearl){
  if(a<.01)return;
  wash(x,y,r*1.9,r*1.9,0,a*.44,ink);
  wash(x,y,r*.4,r*.4,0,a,pearl);
  wash(x,y,r*1.8,2.1,-.18,a,pearl);
  wash(x,y,2.1,r,.04,a*.87,ink);
 }
 function tea(x,y,w,h){
  c.save();
  path=new Path2D();path.ellipse(x,y,w,h,0,0,tau);c.clip(path);
  wash(x+w*.26*sin(t*.91),y+h*.67,w*.96,h*.54,-.2,.33,amber);
  wash(x+w*.52,y-h*.55,w*.32,8,.45,.25+.18*sin(t*2),pearl);
  const g=c.createLinearGradient(x-w,0,x+w,0);
  g.addColorStop(0,'#ffdd9355');g.addColorStop(.29,'#ffe67300');g.addColorStop(.65,'#ffdd9366');g.addColorStop(.9,'#fffcdf');g.addColorStop(1,'#ffdd9300');
  c.strokeStyle=g;
  for(let i=0;i<3;i++){
   const q=(t*.25+i/3)%1;
   c.globalAlpha=opacity*.45*sin(PI*q);c.lineWidth=2.6-q;
   path=new Path2D();path.ellipse(x+w*.21,y+h*.03,w*q,h*q,.05,-2.5,2.7);c.stroke(path)
  }
  c.restore()
 }
 switch(key){
 case 'chinese-tea':{
  fx.steam(c,405,395,302,392,t,7,.85);
  tea(404,442,166,60);
  let x=763+55*sin(.88*t);
  wash(x,547-(x-694)*.55,83,19,-.55,.2+.14*cos(1.6*t));
  glint(451+20*cos(t),472+7*sin(t*1.4),.43+.37*sin(t*1.8),12);
  wash(453+76*sin(.83*t),554,72,53,-.37,.17,ice);
  break
 }
 case 'south-asian-tea-cashmere':{
  fx.steam(c,323,252,218,255,t,3,.86);
  tea(322,280,117,42);
  wash(396+26*sin(t),416,39,78,.79,.29+.17*cos(1.8*t),amber);
  wash(461+17*sin(.74*t),345,16,33,.66,.6,pearl);
  let x=660+110*sin(.69*t);
  wash(x,454-(x-501)*.89,179,33,-.71,.21);
  wash(645+97*cos(.69*t),251,138,25,-.08,.14);
  glint(414+13*sin(.74*t),303-5*sin(.74*t),.4+.38*cos(t*1.48),11);
  break
 }
 case 'jingdezhen-porcelain':{
  // A window reflection narrows at the shoulder and curves across the glaze.
  const p=sin(t*.81),x=580+110*p;
  c.save();path=new Path2D();
  path.moveTo(x-6,255);path.quadraticCurveTo(x-73,341,x-47,439);
  path.quadraticCurveTo(x+4,431,x+48,405);path.quadraticCurveTo(x+24,328,x+82,254);path.closePath();c.clip(path);
  wash(x,320+37*cos(t*.81),68,110,.5,.35,pearl);c.restore();
  wash(x+8,323,99,120,.65,.35,pearl);
  wash(658+75*p,183,56,8,0,.5,pearl);
  wash(546+52*p,414,59,145,.18,.15,ice);
  wash(636+122*cos(t*.81),600,107,161,-.5,.24,dark);
  glint(x+19,309-16*p,.73-.41*p*p,19);
  break
 }
 case 'european-crystal-leather':{
  // Sequential reflections from the individual cuts, then the buckle.
  const facets=[[223,347],[259,323],[313,376],[372,324],[407,367],[358,424],[310,404],[256,404],[306,455]];
  for(const [i,[x,y]] of facets.entries()){
   let l=.5+.5*cos(2.15*t-i*1.39);
   if(l<.57)continue;
   let k=i%2?1:-1;
   c.fillStyle=i%3===1?pearl:ice;c.globalAlpha=opacity*l**7*.54;
   path=new Path2D();path.moveTo(x-12*k,y-23);path.lineTo(x+10*k,y+3);path.lineTo(x-2*k,y+9);c.fill(path);
   c.globalAlpha=opacity;glint(x,y,l**10*.97,21+i%3*3,i%2?ice:pearl);
  }
  const d=sin(.74*t);
  wash(395+d*29,238,13,98,.22,.34,ice);
  wash(312+d*93,118+3*d*d,40,3,.01,.79,pearl);
  wash(320+d*8,588-51*d,5,59,.02,.36,ice);
  c.save();path=new Path2D();path.moveTo(580,545);path.lineTo(699,114);
  path.lineTo(809,103);path.quadraticCurveTo(766,356,723,541);path.closePath();c.clip(path);
  wash(699+19*d,309-61*d,47,183,.28,.32);
  wash(731+14*d,204-26*d,17,136,.28,.18,pearl);
  c.restore();
  wash(605+11*d,537+18*d,69,13,.44,.23,amber);
  glint(826-6*d,334,.52+.41*sin(1.48*t),13);
  wash(790,172-32*d,4,33,.12,.88,pearl);
  break
 }
 case 'shunde-silk':{
  // Gold filaments follow the ridges rather than a horizontal light band.
  const paths=[
   [[200,380],[253,428],[328,399],[408,317],[501,188],[623,-4]],
   [[20,533],[151,502],[310,501],[435,440],[521,316],[592,171],[684,0]],
   [[295,737],[366,685],[482,606],[601,563],[679,505],[740,391],[783,253],[845,-4]],
   [[676,763],[731,694],[831,615],[890,538],[949,377]]
  ];
  paths.forEach((pts,j)=>{
   let f=(.5+.48*cos(.86*t+j*1.58))*(pts.length-1),i=Math.floor(f),k=f-i;
   const A=pts[i-1]||pts[i],B=pts[i],C=pts[i+1],D=pts[i+2]||C;
   function coord(n){
    const u=B[n],v=C[n],s=(C[n]-A[n])*.5,r=(D[n]-B[n])*.5;
    const p=3*(v-u)-2*s-r,q=2*(u-v)+r+s;
    return [u+k*(s+k*(p+k*q)),s+k*(2*p+k*3*q)];
   }
   const [x,dx]=coord(0),[y,dy]=coord(1),angle=Math.atan2(dy,dx);
   wash(x,y,136,33,angle,.24,amber);wash(x,y,84,10,angle,.39,pearl);
  });
  wash(566+97*sin(t*.8),192,79,350,.49,.17);
  wash(490-78*sin(t*.8),381,74,308,.55,.34,dark);
  break
 }
 case 'dongyang-woodcarving':{
  // Warm light through the carved panels.
  for(let j=-4;j<=3;j++){
   const x=539+j*77, k=.5+.5*cos(.91*t-.92*j);
   wash(x-5,327+68*sin(.67*t+j*.42),66,216,.045,k*.27);
   wash(x+17,359,17,174,0,k*.16,amber);
   wash(x-33,321+81*sin(.78*t),3,158,0,k*.74,pearl);
   wash(x,617,78,39,.03,k*.27);
  }
  wash(495+170*sin(.71*t),606,144,28,0,.27,pearl);
  break
 }
 case 'persian-rug-ceramic':{
  const d=sin(.83*t);
  c.save();path=new Path2D();path.rect(0,0,564,724);c.clip(path);
  wash(368+136*d,161+81*cos(.83*t),284,189,-.66,.26);
  wash(439+97*d,349,36,540,.54,.38,dark);
  wash(230+96*d,372,49,503,.54,.27,dark);
  c.restore();
  wash(694+35*d,365-19*d,31,65,.41,.42,pearl);
  wash(742+19*d,247,20,43,0,.2);
  glint(680+30*d,360-19*d,.61+.35*cos(1.66*t),12);
  wash(758+26*d,145,26,5,0,.61,pearl);
  break
 }
 case 'wine-cellar':{
  // Sunbeam and motes confined to the warm patch on the casks.
  const d=sin(t*.66);
  wash(582+48*d,279,124,494,.44,.12);
  wash(580+37*d,628,185,29,-.14,.31);
  for(const [x,y,k] of [[452,230,1],[569,241,2],[455,511,3],[564,481,4]]){
   wash(x+10*d,y+37*sin(.71*t+k),44,87,-.08,.26+.18*cos(.82*t+k));
  }
  for(let i=1;i<=25;i++){
   const a=t*.036+i*.618,q=a%1,y=619-q*587;
   let x=509-.34*(y-295)+((i*131)%153)+sin(t*.87+i)*12;
   c.globalAlpha=opacity*.62*sin(PI*q)**2*(.64+.36*sin(1.7*t+i));
   c.fillStyle=pearl;path=new Path2D();path.arc(x,y,1.2+i%4*.52,0,tau);c.fill(path)
  }
 }
 }
 c.restore()
}

;
// A single viewport-aware clock for the artwork, separate from the two user-operated films.
(() => {
 'use strict';
 const root=document.documentElement, home=document.getElementById('home');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),toggle=document.getElementById('motion-toggle');
 const english=root.lang==='en',pref='huami.art.pause',effects=window.HuamiPaint;
 const posters=new Map(), painters=new Set(), sheet=document.getElementById('sheet');
 const clips=new Set(['pour','tasting','held','tea-bowls','leaf','brush','terrace','friends','partnership']);
 const meals=document.querySelector('[data-topic="1"]');
 let beef=false,enabled=!reduce.matches,frame=0,last=0;
 try{enabled=enabled&&localStorage.getItem(pref)!=='1'}catch{}
 function resize(item){
   const {img,layer,video,key}=item;
   const w=img.clientWidth,h=img.clientHeight,nw=img.naturalWidth,nh=img.naturalHeight;
   if(!w||!h||!nw||!nh)return;
   if(video)return;
   const tall=nw<nh,isHome=key==='mountain',family=key==='family-table';
   const cap=Math.min(devicePixelRatio||1,1.65,1620/w,1270/h);
   const cw=Math.round(w*cap),ch=Math.round(h*cap);
   if(layer.width!==cw||layer.height!==ch){layer.width=cw;layer.height=ch}
   const [px,py]=getComputedStyle(img).objectPosition.split(' ').map(s=>parseFloat(s)/100);
   const scale=Math.max(w/nw,h/nh),dx=scale*nw,dy=scale*nh;
   item.tall=tall;
   if(family){
     item.panSpan=cw/w*(w-dx);
     item.focus=px;
   }
   item.tx=[cw/w*dx/(isHome&&tall?500:1000),0,0,ch/h*dy/(isHome?(tall?948:563):family?667:750),cw/w*(w-dx)*px,ch/h*(h-dy)*py];
   if(item.time>0||item.running)paint(item)
 }
 function paint(item){
   const {ctx:c,layer,key,tx,time:t,tall}=item;
   if(!tx||!c)return;
   if(key==='family-table'){
     const goal=beef?.03:.60;
     if(Math.abs(item.focus-goal)>0){
       const step=goal-item.focus;
       item.focus=Math.abs(step)<.001?goal:item.focus+.15*step;
       item.img.style.objectPosition=(100*item.focus).toFixed(3)+'% 50%';
       tx[4]=item.focus*item.panSpan
     }
   }
   c.resetTransform();c.clearRect(0,0,layer.width,layer.height);c.save();c.setTransform(...tx);
   if(key==='mountain')effects.morning(c,t,tall);
   else if(key==='family-table')effects.supper(c,t,beef);
   else window.HuamiMaterials(c,key,t,effects);
   c.restore()
 }
 function tick(now){
   frame=0;
   if(!painters.size||document.hidden)return;
   const elapsed=now-last;
   if(elapsed>=39){
     last=now;
     for(const item of painters){
       item.time+=Math.min(elapsed,86)/1000;
       paint(item)
     }
   }
   frame=requestAnimationFrame(tick)
 }
 function refresh(){
   const previous=beef;
   beef=meals.getAttribute('aria-pressed')==='true';
   const dialog=document.querySelector('dialog[open]');
   const on=enabled&&!document.hidden&&!root.classList.contains('menu-on');
   for(const item of posters.values()){
     const {img,layer,key,video}=item;
     const play=!!(on&&item.inView&&img.isConnected&&!img.hidden&&(!dialog||dialog.contains(img))&&
       (key!=='mountain'||home.dataset.scene==='dawn')&&!img.closest('.is-live .mo-pc__visual:not(.is-on)'));
     if(key==='family-table'&&previous!==beef&&(!play||!item.running)){
       img.style.removeProperty('object-position');resize(item)
     }
     if(item.running===play)continue;
     item.running=play;
     if(video){
       if(play){
         if(!layer.hasAttribute('src'))layer.src='assets/motion-scenes/'+key+'.mp4';
         layer.muted=true;
         layer.play().catch(()=>{if(layer.paused&&!layer.currentTime)layer.classList.remove('show-shot')})
       }else layer.pause();
     } else if(play){
       resize(item);painters.add(item)
     }else painters.delete(item)
   }
   if(!painters.size&&frame){cancelAnimationFrame(frame);frame=0}
   if(painters.size&&!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 const view=new IntersectionObserver(changes=>{
   for(const e of changes){const item=posters.get(e.target);if(item)item.inView=e.isIntersecting&&e.intersectionRatio>0}
   refresh()
 },{threshold:[0,.001]});
 const sizes=new ResizeObserver(changes=>{
   for(const e of changes){const item=posters.get(e.target);if(item)resize(item)}
 });
 function add(img){
   if(posters.has(img))return;
   const src=img.getAttribute('src')||'',key=src.split('/').pop().split('.')[0],video=clips.has(key);
   if(!video&&key!=='mountain'&&key!=='family-table'&&!src.includes('assets/culture/'))return;
   const layer=document.createElement(video?'video':'canvas');
   layer.className=video?'living-clip':'living-layer';layer.dataset.shot=key;layer.setAttribute('aria-hidden','true');
   const item={img,key,layer,video,inView:false,running:false,time:0};
   posters.set(img,item);
   if(video){
     layer.muted=layer.defaultMuted=layer.loop=layer.playsInline=true;
     layer.preload='none';layer.disablePictureInPicture=true;layer.tabIndex=-1;
     layer.addEventListener('playing',()=>{
       if(!item.running){layer.pause();return}
       layer.classList.add('show-shot')
     });
     layer.addEventListener('error',()=>layer.classList.remove('show-shot'))
   }else{
     item.ctx=layer.getContext('2d');img.addEventListener('load',()=>resize(item));sizes.observe(img)
   }
   img.after(layer);view.observe(img)
 }
 document.querySelectorAll('main img,.cup-gift img,#slot img').forEach(add);
 new MutationObserver(()=>{
   for(const [img,item] of posters){
     if(img.isConnected)continue;
     view.unobserve(img);sizes.unobserve(img);painters.delete(item);posters.delete(img);
     if(item.video)item.layer.pause()
   }
   sheet.querySelectorAll('img').forEach(add);refresh()
 }).observe(document.getElementById('slot'),{childList:true,subtree:true});
 const states=new MutationObserver(refresh);
 for(const node of document.querySelectorAll('dialog,#home,.stills img,#journal,#journal .mo-pc__visual,[data-topic],html'))
   states.observe(node,{attributes:true,attributeFilter:['open','class','data-scene','hidden','aria-pressed']});
 function setMotion(on){
   enabled=on;root.dataset.art=on?'on':'off';
   toggle.setAttribute('aria-pressed',String(on));
   toggle.title=english?(on?'Pause page animations':'Play page animations'):(on?'暂停页面动画':'播放页面动画');
   toggle.setAttribute('aria-label',toggle.title);
   refresh();document.dispatchEvent(new Event('huami:art'))
 }
 toggle.addEventListener('click',()=>{
   setMotion(!enabled);
   try{localStorage.setItem(pref,enabled?'0':'1')}catch{}
 });
 reduce.addEventListener('change',e=>{
   let on=!e.matches;try{on=on&&localStorage.getItem(pref)!=='1'}catch{}
   setMotion(on)
 });
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',refresh);
 window.addEventListener('resize',()=>{for(const item of posters.values())if(!item.video&&item.inView)resize(item)});
 setMotion(enabled)
})();
