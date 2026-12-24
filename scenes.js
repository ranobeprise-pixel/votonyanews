const $ = (sel, scope=document) => scope.querySelector(sel);
const all = (sel, scope=document) => [...scope.querySelectorAll(sel)];
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const flake = `<svg viewBox="-16 -16 32 32">${repeat(6,i=>`<path transform="rotate(${i*60})" d="M0 0V-15 M-4-11 0-7 4-11 M-2-5 0-3 2-5"/>`)}</svg>`;
all('.flake').forEach(el=>el.innerHTML=flake);
const stops = colors => colors.split(' ').map((color,i,arr)=>`<stop offset="${i/(arr.length-1)}" stop-color="#${color}"/>`).join('');
const glaze = (id,colors,vertical=false)=>`<linearGradient id="${id}" ${vertical?'x2="0" y2="1"':''}>${stops(colors)}</linearGradient>`;
const star = 'M0 -15 Q1 0 11 0 Q1 1 0 15 Q-1 1 -11 0 Q-1 0 0 -15';
const twinkle=(x,y,s)=>`<path class="twinkle" fill="#ffffec" d="${star}" transform="translate(${x} ${y}) scale(${s})"/>`;
function globe(){
  const ring = (w,y,h,fill) => `<path fill="url(#${fill})" d="M${516-w} ${y}q${w} 55 ${2*w} 0v${h}q${-w} 60 ${-w*2} 0Z"/>`;
  return `<svg viewBox="130 163 772 790" xmlns="http://www.w3.org/2000/svg" class="orb">
  <defs>
    <clipPath id="ball"><path d="M249 796 A362 362 0 1 1 783 796 Q516 837 249 796"/></clipPath>
    <radialGradient id="glass"><stop offset=".76" stop-color="white" stop-opacity="0"/><stop offset=".94" stop-color="#f8ffff" stop-opacity=".08"/><stop offset=".996" stop-color="#effaff" stop-opacity=".65"/></radialGradient>
    ${glaze('brass','843807 f9ba56 fffbc0 d48626 ffee98 b15612 ffc34e fffec4 8f4314')}
    ${glaze('wood','341428 883929 b35130 7d2b1f 621e1b 4d1317 641e20 982d1e 431722')}
    ${glaze('rim','e79760 a63d1e 79251c 400d0f 230c19',true)}
    ${glaze('ice','fffef6 ffe5d6 f2dcde',true)}
    ${glaze('starGold','fffaba ffc456 b95b19',true)}
  </defs>
  <ellipse cx="516" cy="790" rx="282" ry="37" fill="url(#brass)"/>
  <g clip-path="url(#ball)">
    <image href="${sourceArt}" width="1672" height="941"/>
    <path d="M160 798Q243 665 387 761T875 721V850H160Z" fill="url(#ice)"/>
    <path d="M178 804Q212 721 397 775T842 740V830H178" fill="#fffdf8" opacity=".65"/>
    <ellipse cx="470" cy="763" rx="115" ry="14" fill="#9c668a" opacity=".35"/>
    <g transform="translate(342 540) scale(.307) translate(-820 -130)"><image href="${sourceArt}" width="1672" height="941" clip-path="url(#coverSonya)"/></g>
    <clipPath id="coverSonya"><path d="${sonyaShape}"/></clipPath>
    <circle cx="516" cy="552" r="362" fill="url(#glass)" stroke="#fff9ef" stroke-width="4"/>
    ${twinkle(575,350,2)}${twinkle(284,346,1.3)}${twinkle(817,503,1.1)}${twinkle(656,557,.72)}${twinkle(415,240,.85)}
  </g>
  <path d="M233 793H799Q796 828 831 876V895Q516 966 201 895V876Q236 828 233 793" fill="url(#wood)"/>
  ${ring(315,873,23,'rim')}${ring(315,881,5,'brass')}${ring(305,865,4,'brass')}
  ${ring(282,785,18,'rim')}${ring(282,785,5,'brass')}${ring(282,806,4,'brass')}
  <path d="M298 836Q516 867 734 836" stroke="url(#brass)" stroke-width="2" fill="none"/>
  ${[278,343,419,613,689,754].map((x,i)=>`<path d="${star}" fill="url(#starGold)" transform="translate(${x} ${855-(x-516)**2*.0004}) scale(${i===0||i===5?.64:1})"/>`).join('')}
  <g transform="translate(516 857)"><circle r="40" fill="url(#brass)"/><circle r="36" fill="#6c2218"/><path d="M0-32 9-10 32-10 14 5 20 26 0 14 -20 26 -14 5 -32-10 -9-10Z" fill="url(#starGold)" stroke="#ffdb8d" stroke-linejoin="round" stroke-width="3"/><path d="M0 0V-32L9-10 32-10Z M0 0L20 26 0 14 -20 26Z" fill="#ffda75"/></g>
  </svg>`;
}
$('.globe').innerHTML=globe();
// Многоплановый лес и фонари. Координаты воспроизводимы при изменении размера.
let seed=71;
const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
function pine(){
  return repeat(16,j=>{
    const i=16-j,w=i*3.1+8,y=i*11;
    return `<g transform="translate(0 ${y})">${[-1,1].map(side=>`<g transform="scale(${side} 1)"><path fill="url(#fir)" d="M-1 -17Q${w*.65} 1 ${w} 4l-7 2 4 4-10-2 2 4-10-3-7 2L-2 9Z"/><path fill="url(#frost)" d="M0 -19Q${w*.6} -3 ${w-1} 2q-3 5 -10 1l-5 1L0 -3Z"/></g>`).join('')}</g>`;
  });
}
function winterSky(){
  return `<svg class="stars" width="100%" height="100%">${repeat(265,()=>`<circle cx="${rnd()*100}%" cy="${rnd()*100}%" r="${rnd()**4*1.9+.45}" opacity="${.22+rnd()*.66}" fill="#e1faff"/>`)}</svg>
  <img class="forest" src="assets/scenes/forest.webp" alt="">
  <svg class="defs" width="0" height="0">
  <defs>
    ${glaze('fir','21436b 12335b 061b37',true)}${glaze('frost','173962 406ea2 99b9de',true)}
    ${glaze('snowdrift','bbdefc 577faa 10305b 071936',true)}
    <radialGradient id="bokeh"><stop stop-color="#fff8b6"/><stop offset=".24" stop-color="#ffab46" stop-opacity=".55"/><stop offset="1" stop-color="#ff8931" stop-opacity="0"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="near"><feGaussianBlur stdDeviation="6"/></filter>
    <g id="pine">${pine()}</g>
  </defs>
  </svg>`;
}
$('.sky').innerHTML=winterSky();

// Улица. У каждого места своя декорация, а дорога и персонаж остаются в кадре.
const at = (x,y,k,shape) => `<g transform="translate(${x} ${y}) scale(${k})">${shape}</g>`;
const box = (x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot = (x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const label = (x,y,size,str,c='white')=>`<text x="${x}" y="${y}" font-family="Manrope,sans-serif" text-anchor="middle" font-size="${size}" font-weight="800" fill="${c}">${str}</text>`;
const gold='url(#brass)', snow='url(#snowcap)', warm='url(#amber)', red='url(#red)';
const parcel=(color=red)=>box(0,0,92,76,color,7)+box(0,16,92,6,'#74232c33')+box(-4,-3,100,20,color,5)+box(37,-3,17,79,gold)+`<path d="M46 0C-22-9 29-56 46 0C112-23 59-46 46 0" fill="none" stroke="#ffd076" stroke-width="8"/>`;
const lamp=box(0,0,12,212,'#192840',6)+box(-9,181,30,34,'#1b2b40',5)+box(-21,-47,54,60,'#2d3349',8)+box(-15,-42,42,49,warm,5)+box(4,-42,4,49,'#865041')+
 `<path d="M-30-45L6-78 42-45Z" fill="#222949"/>`+box(-29,-54,70,12,snow,8)+dot(6,-15,99,'url(#bokeh)');
const cargo=box(0,0,366,202,'#1c5180',6)+box(0,5,222,193,'url(#teal)',6)+
  repeat(10,i=>box(7+i*21,12,9,174,'#12405970',4))+box(225,11,127,179,'#2b2540',5)+
  repeat(5,i=>at(230+i%2*56,144-Math.floor(i/2)*49,.58,box(0,0,90,80,'#ebaa5f')+box(37,0,17,80,'#ffdb93')))+
  box(-4,-8,375,18,snow,9)+box(-12,201,383,27,'#273859',7)+repeat(2,i=>dot(70+i*195,233,35,'#171c2f')+dot(70+i*195,233,16,'#a4acc8'))+
  `<g class="unload">${at(308,206,.85,box(0,0,92,80,'#d58c45')+box(37,0,17,80,'#ffcf84')+box(0,0,92,6,'#ffdd9e'))}</g>`;
function nightDrive(){
 const windowLight=(x,y)=>dot(x,y,33,'url(#bokeh)')+box(x-4,y-8,8,16,'#ffe899',3);
 const van=box(0,0,254,144,'url(#snowcap)',15)+
  '<path d="M253 46H320Q348 52 372 118V155H253Z" fill="url(#red)"/>'+
  '<path d="M270 58H318Q334 61 351 105H270Z" fill="#223955"/>'+
  box(0,142,378,18,'#243656',7)+
  repeat(2,i=>dot(70+i*232,153,34,'#0b1630')+dot(70+i*232,153,18,'#8997b6')+dot(70+i*232,153,9,'#354362'))+
  dot(367,128,70,'url(#bokeh)')+dot(367,128,10,'#fffbd9')+
  '<image href="assets/brand/votonya_logo_original.webp" x="21" y="13" width="207" height="96"/>';
 return `<svg class="drive" viewBox="0 0 760 305" aria-hidden="true">
 <rect width="760" height="305" rx="22" fill="#132e59"/>
 ${dot(604,68,31,'#fff7dd')+dot(592,57,29,'#132e59')}
 ${repeat(29,i=>dot(22+i*25,21+(i*29)%80,i%3*.7+.5,'#daeaff'))}
 ${repeat(10,i=>at(i*77,203-(i*41)%96,1,box(0,0,73,170,'#0c203f')+box(0,0,73,4,'#afc9df')+windowLight(19,31)+windowLight(51,60)+windowLight(19,91)))}
 <path d="M0 265Q220 249 760 262V281Q760 305 737 305H22Q0 305 0 281Z" fill="url(#snowcap)"/>
 ${at(110,115,.78,lamp)+at(680,102,.83,lamp)}
 <g class="van">${at(186,86,1.02,van)}</g></svg>`;
}
function streetDefs(){
 return `<svg width="0" height="0" class="defs" aria-hidden="true"><defs>
 ${glaze('snowcap','ffffff e2f0ff a5c5ed',true)}${glaze('teal','74b4b1 337a90 1c455d',true)}
 ${glaze('red','ec3063 c21e4b 800d37',true)}${glaze('amber','ffaf40 fffac6 ffb344',true)}
 ${glaze('page','fffcef fffced e3b990')}
 </defs></svg>`;
}
// Одна неподвижная улица на главу. Двигается только отдельный слой персонажа.
const locations={greeting:'arch',team:'square',road:'arch',stores:'store',
 logistics:'warehouse',online:'store',learning:'school',celebrate:'podium',press:'school',next:'square',thanks:'square'};
function accessory(id){
 if(id==='logistics'){
  const crate=`<path d="M0 13 32 0 81 10 54 25Z" fill="#ffdb9c"/><path d="M0 13 54 25V75L0 61Z" fill="#cf803c"/>
   <path d="M54 25 81 10V59L54 75Z" fill="#934217"/><path d="M20 17 51 4 64 6 33 20V35L20 32Z" fill="#fff1be"/>
   <path d="M6 48 23 52V62L6 58Z" fill="#ffeed2"/><path d="M9 51 20 54M9 54 15 56" stroke="#794832" stroke-width="1.7"/>`;
  return `<svg class="delivery" viewBox="0 0 146 100">${at(62,0,.92,crate)}<g class="moving">${at(0,22,1,crate)}</g></svg>`;
 }
 if(id==='online'){
  return `<svg class="handset" viewBox="-5 -5 218 350">
  ${box(0,6,207,333,'#111937',30)+box(0,0,207,333,'#2d4265',30)+box(7,7,193,318,'#fffaf5',25)+box(72,16,62,11,'#17213b',6)}
  <image href="assets/brand/votonya_logo_original.webp" x="30" y="46" width="147" height="62"/>
  ${at(58,148,1,parcel())+box(22,246,163,40,'#d8006e',20)+label(104,272,18,'Заказ принят')+box(65,307,77,5,'#162446',3)}
  </svg>`;
 }
 if(id==='press'){
  return `<svg class="paper" viewBox="-10 -8 374 428">
   <g transform="rotate(-6 170 200)">${box(12,10,330,388,'#c7af94',5)+box(9,4,330,388,'#faf0d9',5)}</g>
   ${box(0,0,343,389,'url(#page)',5)+label(171,82,61,'Retail.ru','#182e50')+box(22,102,299,7,'#ce2e5b')}
   <svg x="22" y="126" width="163" height="132" viewBox="0 50 508 412"><image href="assets/scenes/store.webp" width="508" height="508"/></svg>
   ${label(260,157,31,'ПМЭФ','#152c56')+repeat(5,i=>box(200,174+18*i,i%2?108:121,6,'#8894a0'))+repeat(5,i=>box(22,278+18*i,i%2?279:299,6,'#84909b'))}
  </svg>`;
 }
 return '';
}
// На широком экране оставляем для текста свободную сторону улицы.
const rightNotes=new Set(['team','logistics','learning','celebrate']);
function street(id){
 return `<div class="decor ${rightNotes.has(id)?'reverse':''}" data-scene="${id}" style="--art:url('assets/scenes/${locations[id]}.webp');--soft:url('assets/scenes/small/${locations[id]}.webp')" aria-hidden="true">
 <div class="panorama"></div>${accessory(id)}</div>`;
}
function walker(){
 return `<div class="walker" aria-hidden="true"><canvas width="460" height="550"></canvas></div>`;
}
function stageUI(){
 const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
 return `<div class="city"><div class="sets">${chapters.map(c=>street(c.id)).join('')}</div>
 ${walker()}</div>
 <div class="pager"><button class="prev round glass" aria-label="Предыдущая карточка">${arrow}</button><div class="track" role="status"><span></span><div class="steps"></div></div><button class="forward round glass" aria-label="Следующая карточка">${arrow}</button></div>`;
}
