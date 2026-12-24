$('#headline').innerHTML=coverTitle.replace(/^(.+?)<br>/,'<span class="year">$1</span>');
$('.intro p').textContent=subtitle;
const pad=n=>String(n).padStart(2,'0');
const index=[{id:'cover',label:'Обложка'},...chapters,{id:'questions',label:'Вопросы и ответы'}];
const faqIndex=index.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 860px), (max-height: 580px), (max-width:1100px) and (orientation:portrait)');
const portrait=matchMedia('(max-aspect-ratio: 1/1), (max-width: 499px)');
let animate=!reduced.matches, active=0, framePending=false, coverEnd, offsets, snapTimer;
const menu=$('#menu'), message=$('#message'), viewer=$('#viewer'), stage=$('.stage');
const numPage=(i,text)=>`<div class="eyebrow"><span>${pad(i)} / ${index.length}</span>${text}</div>`;
const photoHTML=ids=>ids.split(' ').map(id=>{
 const p=photos[id];
 return p.file?`<figure><button class="photo" aria-label="Увеличить фото. ${p.caption}" aria-haspopup="dialog"><img loading="lazy" src="assets/photos/${p.file}" alt="${p.caption}"><span>⤢</span></button><figcaption>${p.caption}</figcaption></figure>`:'';
}).join('');
const stats=groups=>groups.map(group=>`<div class="pair">${group.map(([n,unit,txt])=>`<div><strong><span data-count>${n}</span> <small>${unit}</small></strong>${txt}</div>`).join('')}</div>`).join('');
const paragraphs=text=>text.split('\n\n').map(s=>{
 if(s.startsWith('- '))return '<ul>'+s.split('\n').map(t=>'<li>'+t.slice(2)+'</li>').join('')+'</ul>';
 const tag=s.startsWith('#')?'h3':'p';
 return '<'+tag+'>'+s.replace(/^#+ /,'').replace(/\*\*(.*?)\*\*/g,'<b>$1</b>').replaceAll('\n','<br>')+'</'+tag+'>';
}).join('');
// Число блоков исходного текста в каждой записке. Фотоместа считаются до их заполнения.
const groups={
 greeting:[1],team:[1,2,1],road:[1,2,1],stores:[1,2,1,2],
 logistics:[1,1,3,3],online:[1,2,1,2],learning:[1,2,2,2,1,2],
 celebrate:[2,1,2,3,2],press:[2,2],next:[1,1,1],thanks:[2]
};
function makeNotes(){
 chapters.forEach((c,i)=>{
  const section=$('#'+c.id);
  section.classList.toggle('on-right',rightNotes.has(c.id));
  const parts=[...section.children];
  const sizes=[...groups[c.id]];
  const title=parts.shift();
  while(parts.length){
   const note=document.createElement('div');
   note.className='copy';
   note.innerHTML=numPage(i+2,c.label);
   if(!section.querySelector('.beat'))note.append(title);
   note.append(...parts.splice(0,sizes.shift()||1));
   const beat=document.createElement('div');
   beat.className='beat';
   beat.append(note);section.append(beat);
  }
 });
}
function render(){
 document.body.insertAdjacentHTML('beforeend',streetDefs());
 stage.innerHTML=stageUI();
 // Карточки и кнопки перелистывания занимают разные части экрана.
 const controls=document.createElement('nav');
 controls.setAttribute('aria-label','Листать журнал');
 controls.className='controls';
 controls.append($('.pager'));
 $('#tour').append(controls);
 $('#chapters').innerHTML=chapters.map((c,i)=>`<section class="chapter" id="${c.id}" aria-labelledby="heading-${c.id}">
 <h2 tabindex="-1" id="heading-${c.id}">${c.title}</h2>${c.body}${c.numbers?stats(c.numbers):''}</section>`).join('');
 makeNotes();
 all('[data-photo]').forEach(node=>{
  const id=node.dataset.photo;
  node.outerHTML=photoHTML(id)||(id==='driver-01'?nightDrive():'');
 });
 all('.beat').forEach(el=>{if(el.firstElementChild.children.length===1)el.remove()});
 $('#logistics .count').insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="cargo" viewBox="-15 -10 490 310">${cargo}</svg>`);
 // Содержимое длинной записки движется внутри её рамки вместе с прокруткой журнала.
 all('.copy').forEach(card=>{
   const pane=document.createElement('div'),text=document.createElement('div');
   pane.className='note-window';
   text.className='note-text';
   text.append(...card.childNodes);
   pane.append(text);card.append(pane);
 });
 $('.avatar').innerHTML='<svg class="mascot" viewBox="28 6 344 244" aria-hidden="true"><image href="assets/characters/sonya-walk.webp?v=city3" width="1774" height="887"/></svg>';
 $('#letter').innerHTML=paragraphs(letter);
 $('#menu nav').innerHTML=index.map(({id,label},i)=>`<a href="#${id}"><span>${pad(i+1)}</span>${label}</a>`).join('');
 $('#questions').innerHTML=`<div class="qa-main"><div class="qa-intro">${numPage(index.length,'Открытый разговор')}<h2 tabindex="-1">${faqTitle}</h2><p>${faqIntro}</p></div>
 <div class="faq">${faq.map(g=>`<section><h3>${g.topic}</h3>${g.items.map(([q,a])=>`<details><summary>${q}</summary>${paragraphs(a)}</details>`).join('')}</section>`).join('')}</div></div>
 <footer><span>ВОТОНЯ · Новогодний журнал 2026</span><a href="#cover">К обложке ↑</a></footer>`;
}
render();
const sections=index.map(({id})=>$('#'+id)), links=all('#menu a'), panels=all('.stage .decor');
const hero=$('.hero'), intro=$('.intro'), orb=$('.globe'), sky=$('.sky'), city=$('.stage .city'), walkerEl=$('.stage .walker');
// В шаре и в первой главе улица имеет одинаковые размеры и положение.
const portal=document.createElement('div');
portal.className='city portal';
portal.setAttribute('aria-hidden','true');
const arch=$('.stage [data-scene="greeting"]').cloneNode(true);
arch.classList.add('shown');
portal.append(arch);
hero.append(portal);
// Если экран не успевает перерисовываться, оставляем только один переход за раз.
let lightweight=false;
const guide=SonyaWalk.controller(walkerEl,()=>{
 lightweight=true;
 document.body.classList.add('lightweight');
});
const notes=all('.beat').map((el,k)=>({
 el, k, card:$('.copy',el), pane:$('.note-window',el), text:$('.note-text',el), chapter:sections.indexOf(el.parentElement),
 local:[...el.parentElement.children].indexOf(el), total:el.parentElement.children.length
}));
let lastScroll=0,current=-1,stride=0,sceneHeight=0,viewTop=0;
// Плавный вход в шар по кнопке. Обычная прокрутка остаётся под управлением читателя.
let entranceFrame=0;
function stopEntrance(){
 clearTimeout(snapTimer);
 cancelAnimationFrame(entranceFrame);
 entranceFrame=0;
}
for(const event of ['wheel','touchstart','pointerdown','keydown']){
 addEventListener(event,stopEntrance,{passive:true});
}
function enterCity(){
 stopEntrance();
 const start=performance.now(),from=scrollY;
 function tick(now){
   const t=clamp((now-start)/1350);
   scrollTo({top:from+(Math.ceil(coverEnd)-from)*ease(t),behavior:'instant'});
   entranceFrame=t<1?requestAnimationFrame(tick):0;
 }
 entranceFrame=requestAnimationFrame(tick);
}
// Для далёкого перехода не проигрываем анимации всех промежуточных глав.
let destination=-1,resetDestination=0;
function releaseDestination(){
  clearTimeout(resetDestination);
  destination=-1;
}
for(const type of ['touchmove','wheel'])addEventListener(type,releaseDestination,{passive:true});
function scrollJournal(top,target=-1){
 stopEntrance();
 releaseDestination();
 const smooth=animate&&Math.abs(top-scrollY)<Math.max(sceneHeight*1.35,stride*1.6);
 if(smooth&&target>=0){
   destination=target;
   resetDestination=setTimeout(releaseDestination,700);
 }
 scrollTo({top:Math.ceil(top),behavior:smooth?'smooth':'instant'});
 if(!smooth)update();
}
const nav=$('.controls'),pager=$('.pager'),navText=$('.pager span'),video=$('video'),snowLayer=$('#snow');
const progress=$('#progress'),scrollHint=$('.scroll'),steps=$('.steps'),track=$('.track');
const book=$('#chapters'),header=$('.top'),tools=$('.tools'),tour=$('#tour');
// Встроенный браузер может отдать разную высоту для svh, dvh и видимой области.
function visibleHeight(){
 const viewport=window.visualViewport;
 const visible=viewport&&Math.abs(viewport.scale-1)<.01?viewport.height:innerHeight;
 return Math.floor(Math.min(sceneHeight,innerHeight,visible||innerHeight));
}
function placeControls(){
 if(mobile.matches){
   if(nav.parentElement!==header)header.insertBefore(nav,tools);
 }else if(nav.parentElement!==tour)tour.append(nav);
}
let metrics,walkerWidth=0,sceneWidth=0,measureFrame=0,previousExit=null;
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=t=>t*t*(3-2*t);
function navigate(id){
 const target=$('#'+id);
 if(!target) return;
 const focus=$('h1,h2',target);
 if(focus&&(!target.classList.contains('chapter')||target.querySelector('.live h2'))){
   focus.tabIndex=-1;focus.focus({preventScroll:true});
 }
 const pos=target.getBoundingClientRect().top+scrollY;
 if(id==='greeting'&&animate&&scrollY<coverEnd*.5)enterCity();
 else scrollJournal(pos);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(menu.open)menu.close();
 navigate(a.hash.slice(1));
});
function step(dir){
 const base=destination>=0?destination:current;
 const here=notes[base];
 if(!here)return;
 const extra=here.extra, delta=current===base?scrollY-here.y:0;
 // Если на небольшом экране карточка длинная, сначала дочитываем её.
 const page=Math.max(28,here.windowHeight-32);
 let top;
 if(extra>0&&dir>0&&delta<extra-2)top=here.y+Math.min(extra,Math.max(0,delta)+page);
 else if(extra>0&&dir<0&&delta>2)top=here.y+Math.max(0,delta-page);
 else{
  const next=notes[base+dir];
  if(!next)return navigate(dir>0?'questions':'cover');
  if(next.chapter!==here.chapter)history.replaceState(null,'','#'+index[next.chapter].id);
  return scrollJournal(next.y,next.k);
 }
 scrollJournal(top,base);
}
$('.prev').onclick=()=>step(-1);
$('.forward').onclick=()=>step(1);
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||current<0||document.querySelector('dialog[open]'))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
$('#contents').onclick=()=>{menu.showModal();menu.scrollTop=0};
all('dialog').forEach(d=>{
 all('.close',d).forEach(b=>b.onclick=()=>d.close());
 d.onclick=e=>{if(e.target===d){
   const b=d.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()
 }};
});
$('.notice').onclick=()=>{
 message.showModal();message.scrollTop=0;
 if(!video.hasAttribute('src'))video.src='assets/video/ceo-greeting.mp4';
};
video.onloadedmetadata=()=>{video.hidden=false;$('.waiting').hidden=true};
video.onerror=()=>{video.hidden=true;$('.waiting').hidden=false};
video.onplay=()=>{if(music)toggleSound()};
message.onclose=()=>video.pause();
$('#message .primary').onclick=()=>{message.close();navigate('team')};
all('.photo').forEach(b=>{
 const photo=$('img',b);
 photo.onerror=()=>b.closest('figure').hidden=true;
 b.onclick=()=>{
   $('img',viewer).src=photo.src;$('img',viewer).alt=photo.alt;
   $('p',viewer).textContent=photo.alt;viewer.showModal();
 }
});
// Однократное появление показателей и уведомления, включая переход по оглавлению.
function count(el){
 const final=el.dataset.final=el.textContent;
 const start=performance.now();
 function tick(t){
   const p=clamp((t-start)/850);
   if(p===1||!animate||!el.closest('.live')){el.textContent=final;return}
   el.textContent=final.replace(/[0-9]+(?: [0-9]{3})*(?:,[0-9]+)?/g,m=>{
     const n=Number(m.replaceAll(' ','').replace(',','.'));
     const a=n*(1-(1-p)**3);
     return m.includes(',')?a.toFixed(1).replace('.',','):Math.round(a).toLocaleString('ru-RU');
   });
   requestAnimationFrame(tick);
 }
 if(animate)requestAnimationFrame(tick);
}
// Размеры и позиции читаем при изменении макета. Прокрутка пользуется готовыми значениями.
function measure(){
 cancelAnimationFrame(measureFrame);measureFrame=0;
 placeControls();
 const previous=notes[current];
 // Браузер может изменить scrollY ещё до события поворота экрана.
 const fraction=previous?.extra?clamp(previous.read/previous.extra):0;
 const oldH=sceneHeight, oldW=sceneWidth;
 sceneHeight=stage.clientHeight;
 const H=mobile.matches?visibleHeight():sceneHeight;
 sceneWidth=stage.clientWidth;
 stride=Math.max(1,notes[0].el.offsetHeight-(notes[0].extra||0));
 const small=portrait.matches;
 // На телефоне стрелки занимают отдельное место в шапке. Снизу остаётся поле для жестов.
 const bottom=mobile.matches
   ?Math.max(Math.round(H*(small ? .08 : .04)),Math.ceil(parseFloat(getComputedStyle(stage).paddingBottom)))
   :Math.ceil(pager.offsetHeight+parseFloat(getComputedStyle(pager).bottom))+16;
 const head=Math.ceil(parseFloat(getComputedStyle(header).paddingTop))+82;
 const scene=small?Math.round(Math.min(.445*H,H-bottom-352)):86;
 viewTop=Math.max(head,Math.min(scene,H-bottom-(small?344:270)));
 const room=Math.max(1,H-viewTop-bottom);
 const sizes=notes.map(n=>{
   const style=getComputedStyle(n.card);
   const padding=Math.ceil(parseFloat(style.paddingTop)+parseFloat(style.paddingBottom));
   return {padding,content:n.text.offsetHeight};
 });
 const width=orb.offsetWidth,diagonal=Math.hypot(hero.clientWidth,hero.clientHeight);
 metrics={visible:H,head,width,diagonal,left:orb.offsetLeft,top:orb.offsetTop,orbHeight:orb.offsetHeight,
          dx:hero.clientWidth/2-orb.offsetLeft,dy:hero.clientHeight/2-orb.offsetTop,
          scale:Math.max(2.6,diagonal/width*1.34),height:hero.offsetHeight};
 for(const layer of [city,portal,snowLayer])layer.style.setProperty('--line',viewTop+'px');
 notes.forEach((n,j)=>{
   const {padding,content}=sizes[j];
   const h=content+padding;
   const limit=Math.max(1,room-padding);
   const extra=Math.max(0,content-limit);
   if(n.windowHeight!==limit)n.pane.style.maxHeight=limit+'px';
   n.windowHeight=limit;
   const top=viewTop+Math.round(Math.max(0,(room-h)/2));
   if(n.top!==top)n.card.style.top=top+'px';
   if(n.extra!==extra){
     n.el.style.setProperty('--extra',extra+'px');
     n.pane.classList.toggle('long',extra>0);
     n.read=null;
   }
   n.top=top;n.extra=extra;
 });
 book.style.paddingBottom=(sceneHeight-stride)+'px';
 const topOf=el=>el.getBoundingClientRect().top+scrollY;
 notes.forEach(n=>n.y=topOf(n.el));
 offsets=sections.map(topOf);
 coverEnd=Math.max(1,offsets[1]);
 walkerWidth=walkerEl.offsetWidth;
 guide.resize(walkerWidth);
 if(previous&&(oldH!==sceneHeight||oldW!==sceneWidth)){
   releaseDestination();
   scrollTo({top:Math.ceil(previous.y+fraction*previous.extra),behavior:'instant'});
 }
 update();
}
function requestMeasure(){
 if(!measureFrame)measureFrame=requestAnimationFrame(measure);
}
function clearExit(el){
 clearTimeout(el.exit);
 el.el.classList.remove('leaving');
 if(previousExit===el)previousExit=null;
}
let lastChange=-Infinity;
function showNote(k,y){
 if(k!==current){
  const before=notes[current],next=notes[k];
  const now=performance.now(),rapid=lightweight||now-lastChange<180;
  lastChange=now;
  if(previousExit)clearExit(previousExit);
  if(before){
    before.el.classList.remove('live');before.el.inert=true;
    if(animate&&!rapid&&next&&Math.abs(k-before.k)===1){
      before.el.classList.add('leaving');
      previousExit=before;
      before.exit=setTimeout(()=>clearExit(before),250);
    }
  }
  current=k;
  if(next){
    const {el,card,local,total}=next;

    el.inert=false;
    const crossing=before&&!portrait.matches&&
      rightNotes.has(index[before.chapter].id)!==rightNotes.has(index[next.chapter].id);
    el.classList.toggle('crossing',!!crossing&&!rapid);
    el.classList.toggle('rapid',rapid);
    el.classList.toggle('returning',!!before&&before.k>k);
    el.classList.add('live');
    all('[data-count]',card).forEach(n=>{if(!n.dataset.final)count(n)});
    steps.innerHTML=repeat(total,n=>`<i class="${n<=local?'filled':''}"></i>`);
    track.setAttribute('aria-label',index[next.chapter].label+', карточка '+(local+1)+' из '+total);
  }
 }
 if(k>=0){
  const n=notes[k],distance=y-n.y;
  // Прокрутка проходит через полный текст длинных записок без внутреннего скроллбара.
  const read=Math.round(Math.min(n.extra,Math.max(0,distance)));
  if(n.read!==read){
    n.text.style.transform=read?'translate3d(0,-'+read+'px,0)':'';
    n.pane.classList.toggle('more-above',read>1);
    n.pane.classList.toggle('more-below',read<n.extra-1);
    n.read=read;
  }
  const shift=Math.round(Math.min(0,offsets[faqIndex]-sceneHeight-y));
  if(n.shift!==shift){
    n.card.style.translate=shift?'0 '+shift+'px':'';
    n.shift=shift;
  }
 }
}
let resized=false;
function update(){
 framePending=false;
 if(resized){
   resized=false;
   if(sceneWidth!==stage.clientWidth||sceneHeight!==stage.clientHeight){
     measure();
     return;
   }
 }
 const y=Math.max(0,scrollY), H=innerHeight;
 const maxScroll=document.documentElement.scrollHeight-H;
 const p=clamp(y/coverEnd), zoom=animate?ease(p):0;
 const over=y>=coverEnd-1;

 if(hero.inert!==over){
   hero.style.visibility=over?'hidden':'';
   hero.inert=over;
 }
 if(!over){
  hero.style.opacity=animate?1-ease(clamp((p-.91)/.09)):1-ease(clamp((p-.52)/.48));
  intro.style.opacity=1-ease(clamp(p*2.35));
  intro.style.transform='translateY('+(-50-18*zoom)+'%)';
  scrollHint.style.opacity=1-clamp(p*6);
  // Центрируем шар и приближаем арку той же улицы, на которую выходит Соня.
  const {dx,dy,width,diagonal,left,top,orbHeight}=metrics;
  const scale=1+zoom*(metrics.scale-1);
  orb.style.transform='translate(-50%,-50%) translate3d('+dx*zoom+'px,'+dy*zoom+'px,0) scale('+scale+')';
  const radius=Math.max(width*.402*scale,diagonal*.6*ease(clamp((p-.52)/.36)));
  const cx=left+dx*zoom,cy=top+dy*zoom-orbHeight*.04;
  portal.style.clipPath='circle('+radius+'px at '+cx+'px '+cy+'px)';
  portal.style.opacity=animate?ease(clamp((p-.36)/.2)):0;
  sky.style.transform='scale('+(1+.4*zoom)+')';
 }
 document.body.classList.toggle('reading',p>.72);
 const probe=y+stride*.49;
 let k=notes.findLastIndex(n=>probe>=n.y);
 if(p<.86)k=-1;
 const atEnd=y>=offsets[faqIndex]-sceneHeight*.44;
 if(atEnd)k=-1;
 const id=atEnd?faqIndex:k<0?0:notes[k].chapter;
 if(id!==active||!links[id].hasAttribute('aria-current')){
  active=id;
  links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  document.body.classList.toggle('qa-view',id===faqIndex);
  navText.textContent=pad(active+1)+' / '+index.length;
  city.dataset.id=index[id].id;
  nav.classList.toggle('left',rightNotes.has(index[id].id));
  snowLayer.classList.toggle('storm',id===3&&!mobile.matches);
 }
 
 const pastThanks=mobile.matches&&y>offsets[faqIndex]-sceneHeight+Math.max(4,notes.at(-1).top-metrics.head);
 const disabled=!over||active===faqIndex||pastThanks;
 header.classList.toggle('paging',mobile.matches&&!disabled);
 if(nav.inert!==disabled)nav.inert=disabled;
 showNote(k,y);
 progress.style.transform='scaleX('+clamp(y/maxScroll)+')';
 const dy=y-lastScroll;
 const i=Math.max(1,Math.min(active,chapters.length));
 const distance=offsets[i+1]-offsets[i];
 const move=clamp((probe-offsets[i])/distance);
 // Завершаем наплыв ещё до следующей прокрутки.
 if(!panels[i-1].classList.contains('shown')){
   panels.forEach((el,j)=>{
     el.classList.toggle('below',el.classList.contains('shown'));
     el.classList.toggle('shown',j===i-1);
   });
 }
 if(p>.74 && y<offsets[faqIndex]){
   const small=portrait.matches;
   const right=rightNotes.has(index[i].id);
   const fromRight=small?i===5:!right;
   const sway=animate?Math.sin((move+i)*Math.PI)*.035:0;
   const x=(small?(fromRight ? .76 : .24):(right ? .374 : .626))+sway;
   const ground=small?viewTop-5:metrics.visible*.901;
   guide.move(x*sceneWidth,ground-1.05*walkerWidth,dy,animate,fromRight?-1:1);
 }else guide.hide();

 lastScroll=y;
}
function schedule(){if(!framePending){framePending=true;requestAnimationFrame(update)}}
// Не вмешиваемся в жест, пока палец касается экрана.
let touching=false,snowTimer=0;
function settleCover(){
 clearTimeout(snapTimer);
 if(!touching&&!entranceFrame&&scrollY>0&&scrollY<coverEnd-1&&metrics.height<=innerHeight+1&&animate){
   snapTimer=setTimeout(()=>{if(animate&&!document.querySelector('dialog[open]'))scrollTo({top:scrollY>coverEnd*.12?coverEnd:0,behavior:'smooth'})},360);
 }
}
addEventListener('touchstart',()=>{touching=true},{passive:true});
for(const event of ['touchend','touchcancel'])addEventListener(event,e=>{
 touching=e.touches.length>0;
 settleCover();
},{passive:true});
addEventListener('scroll',()=>{
 schedule();
 settleCover();
 if(animate&&!lightweight&&scrollY>0){
   if(!snowTimer)snowLayer.classList.add('rest');
   clearTimeout(snowTimer);
   snowTimer=setTimeout(()=>{snowTimer=0;snowLayer.classList.remove('rest')},190);
 }
},{passive:true});
// Не пересчитываем все карточки, пока браузер скрывает адресную строку.
const noteObserver=new ResizeObserver(requestMeasure);
notes.forEach(n=>noteObserver.observe(n.text));
noteObserver.observe(pager);
noteObserver.observe(stage);
noteObserver.observe(hero);
portrait.addEventListener('change',requestMeasure);
mobile.addEventListener('change',requestMeasure);
document.fonts.ready.then(requestMeasure);
addEventListener('load',requestMeasure);
// При сворачивании панели браузера сохраняем положение записки. Если панель
// закрыла часть страницы, перемеряем текст один раз после окончания изменения.
let viewportTimer=0;
function checkViewport(){
 if(!mobile.matches)return;
 clearTimeout(viewportTimer);
 viewportTimer=setTimeout(()=>{
   if(mobile.matches&&visibleHeight()<metrics.visible-1)requestMeasure();
 },110);
}
window.visualViewport?.addEventListener('resize',checkViewport,{passive:true});
addEventListener('resize',()=>{resized=true;schedule();checkViewport()},{passive:true});

// Текстуры снежинок создаются один раз. Движение слоёв выполняет браузер.
function prepareSnow(){
 const tile=document.createElement('canvas');
 tile.width=640;tile.height=420;
 const ctx=tile.getContext('2d');
 for(const [name,count,size] of [['fine',18,1.35],['large',10,2.4]]){
   ctx.clearRect(0,0,tile.width,tile.height);
   ctx.fillStyle='#fff';
   for(let j=0;j<count;j++){
     ctx.globalAlpha=.25+rnd()*.48;
     ctx.beginPath();ctx.arc(4+rnd()*632,4+rnd()*412,.6+rnd()*size,0,Math.PI*2);ctx.fill();
   }
   snowLayer.style.setProperty('--'+name,'url('+tile.toDataURL()+')');
 }
}
prepareSnow();
function setMotion(value){
 animate=value;
 document.body.classList.toggle('still',!animate);
 document.body.classList.toggle('motion-enabled',animate);
 $('#motion').setAttribute('aria-pressed',animate);
 $('#motion span').textContent=animate?'Включена':'Выключена';
 measure();
}
$('#motion').onclick=()=>setMotion(!animate);
reduced.addEventListener('change',()=>setMotion(!reduced.matches));
setMotion(animate);
// Тихая мелодия музыкальной шкатулки. Звук запускается только по нажатию.
let audio,music=false,timer,noteIndex=0;
const melody=[76,79,83,86,83,79,74,78,81,86,90,86,72,76,79,83,86,83,71,74,78,81,83,0,69,72,76,79,83,79,67,71,74,78,81,78,66,69,74,79,78,74,67,71,74,79,0,0];
function chime(){
 const n=melody[noteIndex++%melody.length];
 if(!n)return;
 const time=audio.currentTime;
 [1,2.01,3.98].forEach((m,k)=>{
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.frequency.value=440*2**((n-69)/12)*m;
  gain.gain.setValueAtTime(.0001,time);
  gain.gain.exponentialRampToValueAtTime([.042,.009,.002][k],time+.02);
  gain.gain.exponentialRampToValueAtTime(.0001,time+2.4/(k+1));
  osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(time+2.5);
 });
}
function toggleSound(){
 music=!music;
 audio??=new (window.AudioContext||window.webkitAudioContext)();
 if(music){video.pause();audio.resume();chime();timer=setInterval(chime,545)}
 else{clearInterval(timer);audio.suspend()}
 $('#sound').setAttribute('aria-pressed',music);
 $('#sound').title=music?'Выключить музыку':'Включить музыку';
}
$('#sound').onclick=toggleSound;
document.addEventListener('visibilitychange',()=>{if(music)document.hidden?audio.suspend():audio.resume()});
