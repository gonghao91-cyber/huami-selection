(()=>{
'use strict';
const $=(q,el=document)=>el.querySelector(q), all=(q,el=document)=>[...el.querySelectorAll(q)];
const html=document.documentElement, en=html.lang==='en', t=(a,b)=>en?b:a;
const {list,icons}=JSON.parse($('#embedded').textContent);
const byId=id=>list.find(p=>p.id===id),url=file=>(window.HMassets||{})[file]||file;
const media=name=>url('assets/media/'+name),email='contact@huashiyun.com',key='huami.selection.v1';
const ask=$('#sheet'), slot=$('#slot'),video=$('#movie video'),film=$('#movie'),song=$('#soundtrack'),music=$('.sound'),header=$('#mast'),menu=$('.hamburger'),navigation=$('#navigation'),message=$('#toast');
const lesson=$('#lesson'),short=$('video',lesson),home=$('#home');
let bringBack=false;
function openGuide(play=true){
 if(lesson.open)return;
 fold(false);
 bringBack=!song.paused;song.pause();
 short.poster=url(short.dataset.cover);
 if(!short.hasAttribute('src')||short.error)short.src=url(short.dataset.src);
 lesson.showModal();short.currentTime=0;
 if(play)short.play().catch(()=>{});
}
lesson.addEventListener('close',()=>{
 short.pause();
 if(location.hash==='#demo'){history.replaceState(null,'','#tea');$('#tea').scrollIntoView({behavior:'instant'})}
 if(bringBack&&!document.hidden)song.play().catch(()=>{});
 bringBack=false;
});
$('[data-close]',lesson).onclick=()=>{short.pause();lesson.close()};
lesson.addEventListener('click',e=>{if(e.target===lesson)lesson.close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)short.pause()});
function activate(button,selector){
 for(const each of all(selector)){
  const selected=each===button;
  each.setAttribute('aria-pressed',String(selected));
  document.getElementById(each.getAttribute('aria-controls')).hidden=!selected;
 }
}
all('[data-method]').forEach(el=>el.onclick=()=>activate(el,'[data-method]'));
all('[data-topic]').forEach(el=>el.onclick=()=>activate(el,'[data-topic]'));
for(const detail of all('details')){
 detail.addEventListener('toggle',()=>{
  if(!detail.open)return;
  for(const sibling of all('details',detail.parentElement))if(sibling!==detail)sibling.open=false;
  if(detail.hasAttribute('data-step'))all('.stills img').forEach((img,n)=>{img.hidden=n!==Number(detail.dataset.step)});
 });
}
window.addEventListener('load',()=>{if(location.hash==='#demo')openGuide(false)});
window.addEventListener('hashchange',()=>{if(location.hash==='#demo')openGuide(false)});
for(const [hash,target] of [['#collection','#goods'],['#standards','#standard'],['#kitchen','#series']]){
 if(location.hash===hash){history.replaceState(null,'',target);$(target).scrollIntoView()}
}

// Play only the visible composition, with portrait framing selected before loading.
{
 const portrait=matchMedia('(max-aspect-ratio: 9/8) and (min-height: 490px)');

 const bird=$('#goldenFlight');
 let allow=html.dataset.art==='on', shown=home.getBoundingClientRect().bottom>0, revision=0;
 function sync(){
  const attempt=++revision;
  const name=portrait.matches?'gold-moon-mobile.mp4':'gold-moon.mp4';
  if(bird.dataset.file!==name){
   bird.pause();bird.classList.remove('in-flight');
   if(bird.hasAttribute('src')){bird.removeAttribute('src');bird.load()}
   delete bird.dataset.file;
  }
  if(!allow||!shown||document.hidden||html.classList.contains("menu-on")||home.dataset.scene!=="moon"||film.open||lesson.open||ask.open){bird.pause();return}
  if(!bird.dataset.file){
   bird.muted=true;bird.dataset.file=name;bird.src=media(name);
  }
  bird.play().catch(()=>{if(attempt===revision){allow=false}});
 }
 bird.addEventListener('playing',()=>{bird.classList.add('in-flight')});

 bird.addEventListener('error',()=>{bird.classList.remove('in-flight');allow=false});


 document.addEventListener('huami:art',()=>{allow=html.dataset.art==='on';sync()});
 portrait.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 const dialogs=new MutationObserver(sync);
 dialogs.observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
 for(const dialog of [film,ask,lesson])dialogs.observe(dialog,{attributes:true,attributeFilter:['open']});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  const next=entries[entries.length-1].isIntersecting;
  if(shown!==next){shown=next;sync()}
 }).observe(home);
 const setScene=(name)=>{
 const moon=name==='moon';
 home.dataset.scene=moon?'moon':'dawn';
 all('[data-scene-choice]').forEach(b=>b.setAttribute('aria-pressed',String(name===b.dataset.sceneChoice)));

 $('.morning').setAttribute('aria-hidden',String(moon));
 if(moon&&!$('picture.evening')){
   bird.insertAdjacentHTML('beforebegin','<picture class="evening" aria-hidden="true"><source media="(max-aspect-ratio: 9/8) and (min-height: 490px)" srcset="'+media('gold-moon-mobile.webp')+'"><img src="'+media('gold-moon.webp')+'" alt=""></picture>');
 }
 sync();
};
all('[data-scene-choice]').forEach(b=>b.addEventListener('click',()=>setScene(b.dataset.sceneChoice)));
setScene(new URL(location.href).searchParams.get('scene')==='moon'?'moon':'dawn');

}

let saved=new Set(),view='',cameFrom='',query='',picked=[],draft='',timer,returnSound=false;
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(byId))}catch{}
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const labelSave=id=>t(saved.has(id)?'取消收藏':'收藏',saved.has(id)?'Unsave ':'Save ')+byId(id).name;
function announce(text){
 clearTimeout(timer);(ask.open?ask:document.body).append(message);
 message.textContent=text;message.classList.add('now');timer=setTimeout(()=>message.classList.remove('now'),1900);
}
function fold(open){
 html.classList.toggle('menu-on',open);menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?t('关闭菜单','Close navigation'):t('导航菜单','Open navigation'))
}
menu.onclick=()=>fold(!html.classList.contains('menu-on'));
document.addEventListener('keydown',e=>{
 if(!html.classList.contains('menu-on'))return;
 if(e.key==='Escape'){fold(false);menu.focus()}
 if(e.key==='Tab'){
  const first=$('.bar a'),last=menu;
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});
const navlinks=all('a',navigation),sections=all('main>section,footer#contact');
function sync(){
 header.classList.toggle('opaque',scrollY>38);
 const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.39).at(-1)||sections[0];
 for(const a of navlinks){if(a.hash==='#'+(current.id==='journal'?'goods':current.id))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
let ticking=false;
function later(){if(!ticking){ticking=true;requestAnimationFrame(()=>{sync();ticking=false})}}
window.addEventListener('scroll',later,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>=1024)fold(false);later()});
sync();
function update(){
 for(const b of all('[data-save]')){
   const {save:id}=b.dataset,s=saved.has(id);
   b.setAttribute('aria-pressed',String(s));b.setAttribute('aria-label',labelSave(id));
   if($('span',b))$('span',b).textContent=s?t('已收藏','Saved'):t('收藏','Save')
 }
 $('.saves i').hidden=!saved.size
}
function toggle(id){
 const is=saved.has(id); if(is)saved.delete(id);else saved.add(id);
 let ok=true;try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{ok=false}
 if(view==='saved')savedView();
 update();
 announce(is?t('已移出收藏','Removed from saved items'):ok?t('已加入收藏','Saved on this device'):t('已收藏，仅本次浏览可用','Saved for this visit'))
}
function choose(v){
 if(v!=='world'){
  setJournal(false);
  if(location.hash==='#kubler'){try{const u=new URL(location.href);u.hash='goods';u.searchParams.set('region','china');history.replaceState(null,'',u)}catch{}}
 }
 all('[data-market]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.market===v)));
 all('[data-group]').forEach(a=>a.hidden=a.dataset.group!==v)
}
function soundState(){
 music.setAttribute('aria-pressed',String(!song.paused));$('span:last-child',music).textContent=song.paused?t('开启音乐','Play music'):t('关闭音乐','Pause music')
}
song.addEventListener('play',soundState);song.addEventListener('pause',soundState);
music.onclick=()=>{if(!song.paused)return song.pause();if(!song.src)song.src=media('score.m4a');song.play().catch(()=>announce(t('音乐未能播放，请重试','Unable to play music. Try again.')))};
// The full film is localized in each document. Captions are part of the picture.
const filmStatus=$('p',film);
function showFilm(autoplay=true){
 if(film.open)return;
 fold(false);
 returnSound=!song.paused;
 song.pause();
 filmStatus.hidden=true;
 video.poster=url(video.dataset.poster);
 if(!video.hasAttribute('src') || video.error)video.src=url(video.dataset.src);
 film.showModal();
 video.currentTime=0;
 if(autoplay)video.play().catch(()=>{ /* Native controls remain available if autoplay is restricted. */ });
}
video.addEventListener('error',()=>{
 if(!film.open)return;
 const link=document.createElement('a');
 link.href=url(video.dataset.src);
 link.textContent=t('直接打开影片','Open the film directly');
 link.style.textDecoration='underline';
 filmStatus.replaceChildren(link);
 filmStatus.hidden=false;
});
film.onclose=()=>{
 video.pause();
 if(location.hash==='#film')history.replaceState(null,'',location.pathname+location.search);
 if(returnSound)song.play().catch(soundState);
 returnSound=false;
};
function openFilmLink(){
 if(location.hash==='#film')showFilm(false);
}
window.addEventListener('hashchange',openFilmLink);
document.addEventListener('visibilitychange',()=>{if(document.hidden){song.pause();video.pause()}});
function show(name,markup){
 fold(false);view=name;slot.innerHTML=markup;
 if(!ask.open)ask.showModal();
 ask.scrollTop=0;update();
 const label=$('#sheet-name');if(label){label.tabIndex=-1;label.focus({preventScroll:true})}
}
ask.onclose=()=>{view=cameFrom='';query='';document.body.append(message);message.classList.remove('now')};
for(const d of [ask,film]){
 $('[data-close]',d).onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d&&d===ask){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
}
function item(id){
 const p=byId(id);
 if(!p)return;
 if(view==='search'||view==='saved')cameFrom=view;
 const back=cameFrom?'<button class="back" data-back>'+ (cameFrom==='search'?t('返回搜索结果','Back to results'):t('返回我的收藏','Back to saved items'))+'</button>':'';
 show('detail',`<div class="detail"><div class="portrait"><img alt="${p.name}" src="${url(p.im)}"></div><div class="panel">${back}<div class="kicker">${p.place}</div><h2 id="sheet-name">${p.name}</h2><p class="lead">${p.lead}</p><p>${p.note}</p><p>${p.look}</p><div class="sheet-tools"><button class="action" data-inquire="${id}">${t('咨询合作','Enquire')}</button><button class="action ghost" data-save="${p.id}">${icons.saved}<span></span></button></div></div></div>`)
}
function rows(items){
 return items.map(p=>`<div class="row"><button data-product="${p.id}"><span class="art-thumb"><img width="76" height="76" alt="" src="${url(p.im)}"></span><span><strong>${p.name}</strong><small>${p.place}</small></span></button><button class="icon" data-save="${p.id}" aria-label="${labelSave(p.id)}">${icons.saved}</button></div>`).join('')
}
function savedView(){
 const items=[...saved].map(byId);
 show('saved',`<div class="panel"><h2 id="sheet-name">${t('我的收藏','Saved items')}</h2>${items.length?'<div class="results">'+rows(items)+'</div><div class="sheet-tools"><button class="action" data-inquire="all">'+t('咨询收藏的好物','Enquire about saved items')+'</button></div>':'<p>'+t('还没有收藏。浏览好物时，轻点图片右上角的书签即可保存。','Your collection is empty. Use the bookmark on any item to save it here.')+'</p><a class="textlink" href="#goods">'+t('浏览甄选好物','Explore the collection')+'</a>'}</div>`)
}
function results(){
 const q=query.trim().toLowerCase().split(/\s+/);
 const matches=list.filter(p=>q.every(s=>[p.name,p.kind,p.keys,p.place,p.lead,p.market].join(' ').toLowerCase().includes(s)));
 const hasJournal=q.some(Boolean)&&q.every(s=>'瑞士 塔威河谷 塔维河谷 古博乐 苦艾酒 黑薄荷 一杯世界 absinthe kübler kubler kuebler blackmint switzerland swiss val-de-travers'.includes(s));
 const journalResult=hasJournal?'<div class="row"><button class="km-found" type="button" data-jura><span><strong>'+t('古博乐苦艾酒','Kübler Absinthe')+'</strong><small>'+t('瑞士 · 一杯世界 · 仅限成年人','Switzerland · A World in a Glass · Adults only')+'</small></span></button></div>':'';
 $('.results',slot).innerHTML=(matches.length||hasJournal)?journalResult+rows(matches):'<p>'+t('没有找到相符的好物，试试“茶”或“丝绸”。','No matches. Try “tea” or “silk”.')+'</p>';update()
}
function search(){
 show('search',`<div class="panel"><h2 id="sheet-name">${t('搜索好物','Search the collection')}</h2><input type="search" aria-label="${t('搜索好物','Search by name or origin')}" placeholder="${t('输入名称、产地或材质','Name, origin or material')}" autocomplete="off" value="${safe(query)}"><div class="shelf">${(en?['Tea','Porcelain','Silk','Bordeaux']:['武夷山','青花瓷','香云纱','波尔多']).map(x=>'<button data-key="'+x+'">'+x+'</button>').join('')}</div><div class="results" aria-live="polite"></div></div>`);
 const field=$('input',slot);field.focus({preventScroll:true});field.oninput=()=>{query=field.value;results()};results()
}
const templates={
 gift:t('企业采购与礼赠','Corporate gifts'),
 maker:t('产地与供货合作','Producer enquiry'),
 brand:t('品牌与渠道合作','Brand partnership')
};
const suggestions={
 gift:t('用途或活动名称　\\n预计份数　\\n每份预算　\\n希望到货的日期和城市　\\n联系人　','Occasion  \\nQuantity  \\nBudget per gift  \\nDelivery date and city  \\nContact  '),
 maker:t('产地和品名　\\n规格与可供数量　\\n样品与批次资料　\\n发货地区　\\n联系人　','Origin and product  \\nSize and availability  \\nSamples and batch records  \\nDispatch location  \\nContact  '),
 brand:t('品牌名称　\\n合作方向　\\n目标市场和渠道　\\n授权范围　\\n联系人　','Brand  \\nProposed partnership  \\nMarkets and channels  \\nScope of authorisation  \\nContact  ')
};
const drafts=new Map();
function contact(ids=[],route=''){
 const key=route||ids.join(',');
 draft=drafts.get(key)??suggestions[route]??'';
 const title=templates[route]||ids.map(id=>byId(id).name).join(en?', ':'、');
 picked=ids;
 show('contact',`<div class="panel"><h2 id="sheet-name">${t('洽谈合作','Partnership enquiry')}</h2>${title?'<h3>'+title+'</h3>':''}<div class="mail"><a class="textlink" href="mailto:${email}">${email}</a><button type="button" class="icon" data-copy aria-label="${t('复制邮箱','Copy email')}">${icons.copy}</button></div>
 <label class="field">${t('合作意向','Your proposal')}<textarea rows="5" maxlength="460" placeholder="${t('请介绍你的需求、所在地区和合作想法。','Tell us about your brand, location and proposal.')}">${safe(draft)}</textarea></label>
 <p class="explain">${t('点击下方按钮会打开邮件应用，你可以在那里核对并发送。','Review and send your enquiry in your email app.')}</p>
 <div class="sheet-tools"><a class="action" id="write">${icons.envelope}${t('打开邮件应用','Open email app')}</a><button class="action ghost" data-text>${t('复制内容','Copy text')}</button></div></div>`);
 const field=$('textarea',slot);
 function refresh(){draft=field.value;drafts.set(key,draft);const subject=t('华宓甄选合作咨询','Huami Selection partnership')+(title?' · '+title:'');
 const body=t('华宓甄选，你好！','Hello Huami Selection,')+'\n\n'+(title&&!route?t('感兴趣的好物有','I am interested in ')+title+'\n\n':'')+draft;
 $('#write').href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 $('[data-text]').onclick=()=>copy([email,subject,'',body].join('\n'))
 }
 field.oninput=refresh;refresh()
}
async function copy(text){
 try{await navigator.clipboard.writeText(text)}catch{
 let node=document.createElement('textarea');node.value=text;(ask.open?ask:document.body).append(node);node.focus();node.select();
 let done=false;try{done=document.execCommand('copy')}catch{}
 if(!done){announce(t('请手动复制选中的内容','Copy the selected text'));node.onblur=()=>node.remove();return}
 node.remove()
 }
 announce(t('已复制','Copied'))
}
function panel(name){if(name==='saved')savedView();if(name==='search')search();if(name==='contact')contact()}
function chapters(){
 const section=$('#journal'),live=section.classList.contains('is-live');
 all('[data-chapter]').forEach(b=>{b.disabled=!live;if(live)b.setAttribute('aria-pressed',String(b.closest('li').classList.contains('is-on')));else b.removeAttribute('aria-pressed')})
}
new MutationObserver(chapters).observe($('#journal'),{subtree:true,attributes:true,attributeFilter:['class']});chapters();
document.addEventListener('click',e=>{
 const b=e.target.closest('a,button');if(!b)return;
 const opt=b.dataset;
 if(b.hasAttribute('data-lang')){
 const cur=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.39).at(-1)?.id;
 const a=new URL(b.href);a.searchParams.set('v','jura1231');a.hash=cur||'home';
 const box=feature.getBoundingClientRect();if(!feature.hidden&&box.top<innerHeight*.46&&box.bottom>innerHeight*.29)a.hash='kubler';
 if(home.dataset.scene==='moon')a.searchParams.set('scene','moon');
 if($('[data-topic="1"]').getAttribute('aria-pressed')==='true')a.searchParams.set('topic','beef');
 if($('[data-method=pitcher]').getAttribute('aria-pressed')==='true')a.searchParams.set('method','pitcher');
 a.searchParams.set('region',$('[data-market][aria-pressed=true]').dataset.market);b.href=a.href;fold(false);return
 }
 if(b.tagName==='A'&&b.getAttribute('href')?.startsWith('#')){
  fold(false);if(ask.open)ask.close();
  const node=document.getElementById(b.hash.slice(1));if(node&&b.hash!=='#main'){
    e.preventDefault();const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    node.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
    try{history.replaceState(null,'',b.hash)}catch{}
  }
 }
 if('copy' in opt)return copy(email);
 if('demo' in opt)return openGuide();
 if(opt.route)return contact([],opt.route);
 if('film' in opt)return showFilm();
 if('jura' in opt){if(ask.open)ask.close();visitJournal(true);return}
 if(opt.market)return choose(opt.market);
 if(opt.panel)return panel(opt.panel);
 if(opt.save)return toggle(opt.save);
 if(opt.product)return item(opt.product);
 if('back'in opt)return panel(cameFrom);
 if('key'in opt){query=opt.key;$('input',slot).value=query;results();return}
 if(opt.inquire)return contact(opt.inquire==='all'?[...saved]:[opt.inquire]);
 if('chapter'in opt){
  const sec=$('#journal');if(!sec.classList.contains('is-live'))return;
  const height=sec.offsetHeight-innerHeight;
  scrollTo({top:sec.offsetTop+height*((Number(opt.chapter)+.5)/3),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
});
// A field note, separate from items used in the order enquiry form.
const feature=$('#kubler'),journalBody=$('#km-body'),journalButton=$('.km-switch');
function setJournal(open){
 journalBody.hidden=!open;
 journalButton.setAttribute('aria-expanded',String(open));
 $('span',journalButton).textContent=open?journalButton.dataset.less:journalButton.dataset.more;
}
function visitJournal(focus=false){
 choose('world');
 if(focus){
  const u=new URL(location.href);u.searchParams.set('region','world');u.hash='kubler';
  try{history.replaceState(null,'',u)}catch{}
 }
 feature.scrollIntoView({block:'start',behavior:'instant'});
 if(focus)journalButton.focus({preventScroll:true})
}
journalButton.onclick=()=>{
 setJournal(journalBody.hidden);
 if(!journalBody.hidden) {
   const box=journalButton.getBoundingClientRect();
   if(box.top>innerHeight*.35)journalButton.scrollIntoView({block:'start',behavior:html.dataset.art==='off'?'instant':'smooth'})
 }
};
let visible=false;
function syncField(){
 feature.classList.toggle('km-hold',!visible||document.hidden||feature.hidden||html.dataset.art!=='on'||!!document.querySelector('dialog[open]')||html.classList.contains('menu-on'))
}
const watcher=new MutationObserver(syncField);
for(const d of [ask,lesson,film,feature,html])watcher.observe(d,{attributes:true,attributeFilter:d===html?['class','data-art']:['open','hidden']});
new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;syncField()}).observe($('.km-view'));
document.addEventListener('visibilitychange',syncField);
const restoreField=()=>{if(location.hash==='#kubler')visitJournal()};
if(location.hash==='#kubler')choose('world');
window.addEventListener('load',restoreField);
window.addEventListener('hashchange',restoreField);

const args=new URL(location.href).searchParams;
if(args.get('method')==='pitcher')activate($('[data-method=pitcher]'),'[data-method]');
if(args.get('topic')==='beef')activate($('[data-topic="1"]'),'[data-topic]');
if(new URL(location.href).searchParams.get('region')==='world')choose('world');
update();openFilmLink();window.addEventListener('load',later)
})();
