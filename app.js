'use strict';

const sections = {'2027':'2027 Forecast', '2026':'2026','2025':'2025','2024':'2024',artists:'Girl Groups + Solo Artists'};
const tabs = ['2027','2026','2025','2024','artists'];
const icons = {
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/>',
  pinterest:'<circle cx="12" cy="12" r="9.5"/><path d="M9.4 20.8 12 10m-3.7 3c-2.2-4.7 3.7-8.5 7-5.1 3.8 3.8-1.3 11.3-4.4 6"/>',
  search:'<circle cx="10.2" cy="10.2" r="6.9"/><path d="m15.5 15.5 5 5"/>',
  saved:'<path d="M5 3.5q0-.5.5-.5h13q.5 0 .5.5V21l-7-4.8L5 21z"/>',
  about:'<circle cx="12" cy="12" r="9.2"/><path d="M12 10.9v5.6M12 7.5v.2" stroke-width="2"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  out:'<path d="M5 19 19 5M7 5h12v12"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  grid:'<g fill="currentColor" stroke="none"><path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/></g>',
  list:'<path d="M3 5h18M3 12h18M3 19h18" stroke-width="2.1"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  plus:'<path d="M12 4v16M4 12h16"/>'
};
const svg = (ic,n=21) => `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[ic]}</svg>`;
const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const esc = t=>String(t).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main = $('main'), modal = $('#dialog');
const key='mood-index.saves.v1';
let saves;
try { saves=new Set(JSON.parse(localStorage.getItem(key)||'[]')); } catch { saves=new Set(); }
let mode = 'grid', section, current, tone = '', toastTimer, previous='';
let pos={};
const picture = new Map();
const paletteGroups = {
  Red:['#b73233','berry cherry vamp plaid pink rosalia le brat'],
  Pink:['#e9b4c4','fairy gummy doll coquette ballet sabrina illit blackpink charms pink'],
  Orange:['#cd743b','western boho trail sea glass mob'],
  Yellow:['#edcf5b','butter sea glass charms soccer'],
  Green:['#788858','moss trail soccer khaki tennis brat plaid gummy'],
  Blue:['#719cc6','blue denim sporty sea trail analog swan newjeans katseye le laufey'],
  Teal:['#318984','ocean cosmic xg aespa ive glass'],
  Purple:['#8c729b','berry fairy vamp cosmic ive katseye'],
  Brown:['#896347','mocha boho quiet poet mob western deco khaki analog'],
  White:['#f6f4ee','swan lace quiet dots blue rosalia coquette tennis ballet'],
  Silver:['#b1b3b6','metal chrome jacket office aespa xg'],
  Black:['#262521','chrome jacket vamp dots office stripe metal rosalia blackpink aespa']
};
for (const b of boards) {
  b.colours=Object.keys(paletteGroups).filter(k=>paletteGroups[k][1].split(' ').includes(b.id));
  b.images.forEach(p=>picture.set(p.id,{p,b}));
}
saves=new Set([...saves].filter(id=>picture.has(id)));
function toast(s) {
  clearTimeout(toastTimer);
  $('#notice').textContent=s; $('#notice').classList.add('show');
  toastTimer=setTimeout(()=>$('#notice').classList.remove('show'),1800);
}
function setCount(){
  $('.saved-link').innerHTML=svg('saved')+(saves.size?`<small>${saves.size}</small>`:'');
  $('.saved-link').setAttribute('aria-label',`Saved images (${saves.size})`);
}
$('nav').innerHTML=tabs.map(y=>`<a href="#${y}" aria-label="${sections[y]}">${y==='artists'?'Girl Groups +':y}</a>`).join('');
$('.actions button:first-child').innerHTML=svg('search');
$('.actions button:last-child').innerHTML=svg('about');
setCount();
function image(p,priority=false,fit='') {
  return `<img class="art ${fit}" src="previews/${p.id}.webp" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="${priority?'eager':'lazy'}" decoding="async" ${priority?'fetchpriority="high"':''}>`;
}
const pathFor=b=>`#${b.section}/${b.id}`;
const count=n=>`${n} ${n===1?'image':'images'}`;
function palette(b,large=false) {
  const el=large?'button':'i';
  return `<div class="palette ${large?'large':''}" ${large?'aria-label="Copy a colour"':'aria-hidden="true"'}>${b.palette.map(c=>`<${el} style="--tone:#${c}" ${large?`data-copy="#${c}" aria-label="Copy #${c}" title="Copy #${c}"`:''}></${el}>`).join('')}</div>`;
}
const navTone=b=>`<span class="range">${b.tones[0]}${svg('right',15)}${b.tones[2]}</span>`;
function card(b,i) {
  const p=b.images[b.cover], artist=b.section==='artists';
  const ratios=[.88,.72,1.08,.78,.8,1.12,.89,.74,1.02,.82,.8,.95];
  const r=b.id==='trail' ? .75 : b.id==='ocean' ? .9 : b.id==='illit' ? .75 : Math.max(Math.min(ratios[i%12],p.w/p.h*1.27),p.w/p.h*.71);
  return `<a class="tile" href="${pathFor(b)}" aria-label="${esc(b.title)}, ${count(b.images.length)}" style="--aspect:${r.toFixed(3)};--paper:#${b.palette[1]}">
    <div class="cover">${image(p,i<6)}<span class="badge">${count(b.images.length)} ${svg('right',16)}</span></div>
    <div class="caption"><div><h2>${b.title}</h2>${palette(b)}</div>
    ${artist?`<span class="range">${b.signal.split(' · ')[0]}</span>`:navTone(b)}</div>
    <span class="line-previews">${[1,5,10].map(j=>image(b.images[j===b.cover?j+1:j])).join('')}</span>
    <span class="line-go">${count(b.images.length)} ${svg('right',18)}</span>
  </a>`;
}
function toolsPanel(){
  return `<div class="tools">
    <div class="filter"><button class="tone-switch" data-action="tones" aria-expanded="false">${tone?`<i style="--chip:${paletteGroups[tone][0]}"></i>${tone}`:'All colours'} ${svg('down',15)}</button>
    <div class="menu" hidden>${['',...Object.keys(paletteGroups)].filter(c=>!c||available(c).length).map(c=>`<button data-tone="${c}"><i style="--chip:${paletteGroups[c]?.[0]||'#fff'}"></i>${c||'All colours'}${tone===c?svg('check',15):''}</button>`).join('')}</div></div>
    <div class="modes">${['grid','list'].map(m=>`<button data-mode="${m}" aria-label="${m} view" aria-pressed="${mode===m}">${svg(m,20)}</button>`).join('')}</div>
  </div>`;
}
function available(c) {
  return boards.filter(b=>b.section===section && (!c||b.colours.includes(c)));
}
function home(){
  const results=available(tone);
  main.innerHTML=`<div class="heading"><div><h1>${sections[section]}</h1><span class="total">${results.length} ${section==='artists'?(results.length===1?'artist':'artists'):(results.length===1?'style':'styles')}</span></div>${toolsPanel()}</div><div class="gallery ${mode}" id="boards">${results.map(card).join('')}</div>`;
  layout();
}
function layout(){
  const grid=$('#boards.grid, #pinned');
  if(!grid)return;
  if(grid.clientWidth===0)return;
  const styles=getComputedStyle(grid), cols=Number(styles.getPropertyValue('--cols')), gap=parseFloat(styles.columnGap);
  const w=(grid.clientWidth-gap*(cols-1))/cols, heights=Array(cols).fill(0);
  for (let el of grid.children) el.style.width=w+'px';
  const sizes=[...grid.children].map(el=>el.getBoundingClientRect().height);
  [...grid.children].forEach((el,i)=>{
    const col=heights.indexOf(Math.min(...heights));
    el.style.transform=`translate(${col*(w+gap)}px, ${heights[col]}px)`;
    heights[col]+=sizes[i]+parseFloat(styles.rowGap);
  });
  grid.style.height=Math.ceil(Math.max(...heights))+'px';
}
function saveButton(p){
  const did=saves.has(p.id);
  return `<button class="pin" data-save="${p.id}" aria-pressed="${did}" title="${did?'Remove from saved':'Save image'}" aria-label="${did?'Remove from saved':'Save image'}">${svg('saved',17)}</button>`;
}
function photo(p,b,i,pinned=false) {
  const host=p.page?(p.page.includes('dbkpop')?'dbkpop':'Design Scene'):'Cosmos';
  const href=p.page||'https://www.cosmos.so/e/'+p.id;
  return `<figure class="frame" style="--ratio:${(p.w/p.h).toFixed(4)};--paper:#${b.palette[1]}">
    <div class="media"><a target="_blank" rel="noopener noreferrer" href="${esc(href)}" title="Open on ${host}">${image(p,i<4)}<span class="source">${host} ${svg('out',14)}</span></a>
    ${p.post?`<a class="original" href="${esc(p.post)}" title="Original post on ${p.post.includes('instagram')?'Instagram':'Pinterest'}" aria-label="Original post on ${p.post.includes('instagram')?'Instagram':'Pinterest'}" target="_blank" rel="noopener noreferrer">${svg(p.post.includes('instagram')?'instagram':'pinterest',17)}</a>` :''}
    ${saveButton(p)}</div>${pinned?`<figcaption><a href="${pathFor(b)}">${b.title} ${svg('right',15)}</a><small>${b.section==='artists'?'Artists':b.section}</small></figcaption>`:''}
  </figure>`;
}
function saved(){
  main.innerHTML=`<div class="heading"><div><h1>Saved</h1><span class="total">${count(saves.size)}</span></div></div>`+
  (saves.size?`<div class="gallery grid" id="pinned">${[...saves].reverse().map((id,i)=>{const {p,b}=picture.get(id);return photo(p,b,i,true)}).join('')}</div>`:`<div class="empty">${svg('saved',30)}<h2>Start a collection</h2><p>Use the bookmark on any image. Your picks stay in this browser.</p><a href="#2027">Browse styles ${svg('right',16)}</a></div>`);
  layout();
}
function links(ids){
  return ids.map(id=>{const [label,url]=sources[id];return `<a class="ref" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${svg('out',14)}</a>`}).join('');
}
function feature(b){
  const peers=available(''), i=peers.indexOf(b);
  const prev=peers[(i+peers.length-1)%peers.length], next=peers[(i+1)%peers.length];
  main.innerHTML=`<div class="crumbs"><a href="#${section}" data-return>${svg('left',18)} ${section==='artists'?'Girl Groups +':sections[section]}</a>
    <div><a href="${pathFor(prev)}" title="Previous · ${prev.title}" aria-label="Previous board">${svg('left',17)}</a>${i+1} / ${peers.length}<a href="${pathFor(next)}" title="Next · ${next.title}" aria-label="Next board">${svg('right',17)}</a></div></div>
    <div class="intro"><div><h1>${b.title}</h1>${section==='artists'?`<p class="genre">${b.signal.split(' · ')[0]}</p>`:''}</div>
      <p>${b.note}</p>${palette(b,true)}</div>
    <div class="board">
      <aside aria-label="Mood progression"><div class="rail">${b.tones.map((m,j)=>`<button data-step="${j}" aria-label="Jump to ${m}"><span style="--tone:#${b.palette[j*2]}"></span>${m}</button>`).join('')}</div></aside>
      <div>${b.tones.map((m,j)=>`<section class="band" id="band${j}" aria-label="${m}"><h2>${m}</h2><div class="strip">${[0,2].map(offset=>'<div class="pair">'+b.images.slice(j*4+offset,j*4+offset+2).map((p,n)=>photo(p,b,j*4+offset+n)).join('')+'</div>').join('')}</div></section>`).join('')}
      <div class="reading"><p>${b.signal}</p>${links(b.refs)}</div></div>
    </div>
    <div class="next"><a href="#${section}" data-return>${svg('left',17)} All ${section==='artists'?'artists':'styles'}</a><a href="${pathFor(next)}">${next.title} ${svg('right',24)}</a></div>`;
  activeStep();
}
function activeStep(){
  if(!current)return;
  const bands=$$('.band');
  let idx=0;
  bands.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight*.46) idx=i});
  if(window.scrollY>0 && innerHeight + scrollY >= document.documentElement.scrollHeight-2) idx=2;
  $$('[data-step]').forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)));
}


function popup(kind){
  const isSearch=kind==='search';
  modal.className=kind;
  const sectionsHtml=tabs.map(y=>{
    const keys=[...new Set(boards.filter(b=>b.section===y).flatMap(b=>b.refs))];
    return `<section><h3>${sections[y]}</h3>${links(keys)}</section>`;
  }).join('');
  modal.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${isSearch?'Search':'About the index'}</h2><button data-action="close" aria-label="Close">${svg('close')}</button></div>`+
    (isSearch?`<label class="search-field">${svg('search')}<input autofocus type="search" placeholder="Style, artist, material or colour" aria-label="Search all collections"></label><div id="matches"></div>`:
    `<div class="copy">
    <p>A visual study of colour, texture and form across women’s fashion, beauty, design and pop culture. ${boards.length} boards, ${picture.size} images.</p>
    <p>Each board follows three moods from top to bottom. Pick a swatch to copy its hex code. Open a picture to explore its source, or bookmark it to build a collection on this device.</p>
    <h3>How to read the years</h3>
    <p>The 2024–26 selections draw on social searches, shopping reports, forecasts and editorial coverage. The 2027 forecast pairs published predictions with visual references collected in 2026, including Spring/Summer 2027 runway looks.</p>
    <p>Years refer to when an image was added to Cosmos or published in an editorial. An original photograph may be older. The music collection crosses years and includes fan art as well as campaign photography.</p>
    <p>The names, colour palettes and sequences are editorial interpretations. These sources cover different markets and audiences and cannot establish a popularity ranking among women.</p>
    <h3>Picture credits</h3>
    <p>Linked previews for design research. Each opens a Cosmos element, Design Scene editorial or dbkpop gallery in a new tab. The small Instagram or Pinterest icon opens a linked post where available. Some platforms require sign-in. Images belong to their respective creators.</p>
    <h2>Reading list</h2>${sectionsHtml}</div>`);
  modal.showModal(); modal.scrollTop=0;
  if(isSearch){
    $('input').addEventListener('input',e=>matches(e.target.value));
    $('input').addEventListener('keydown',e=>{
      if(e.key==='Enter') $('#matches a')?.click();
    });
    matches(''); $('input').focus();
  }
}
function matches(query){
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('color','colour').replaceAll('gray','grey');
  const aliases={quiet:'old money clean classic minimal neutral',trail:'sport outdoor gorpcore hiking',chrome:'techno y3k cybergrunge metal silver',newjeans:'dreamcore dreamy y2k kpop k-pop',katseye:'cool club girl group cateyes katseye',coquette:'balletcore ribbon coquette',ballet:'balletcore',tennis:'tenniscore',office:'corporate siren tailoring',moss:'nature organic forest green',fairy:'fairycore glitter iridescent glow',sabrina:'american vintage sweet retro',denim:'jeans y2k',le:'lesserafim',analog:'sound music retro audio physical media vinyl',vamp:'goth gothic',khaki:'cargo outdoor'};
  const tokens=norm(query.trim()).split(/\s+/);
  const hits=boards.map(b=>{
    const title=norm(b.title), other=norm([sections[b.section],...b.tones,...b.colours,b.note,b.signal,aliases[b.id]||'',b.section==='artists' && !['sabrina','rosalia','pink','laufey'].includes(b.id)?'group pop k-pop':''].join(' '));
    const score=tokens.every(t=>title.includes(t)||other.includes(t))?(title.startsWith(tokens[0])?3:tokens.some(t=>title.includes(t))?2:1):0;
    return {b,score};
  }).filter(r=>r.score).sort((a,b)=>b.score-a.score);
  $('#matches').innerHTML=hits.map(({b},i)=>`<a class="hit" href="${pathFor(b)}">${image(b.images[b.cover],i<3)}<div>${b.title}<small>${sections[b.section]}</small></div>${palette(b)}${svg('right',16)}</a>`).join('')||'<p class="no-match">No results. Try “silver”, “lace” or “jazz”.</p>';
  $('#matches').scrollTop=0;
}
function route(){
  const dest=location.hash.slice(1)||'2027';
  if(dest==='collection'){main.focus();return;}
  if(modal.open)modal.close();
  if(previous)pos[previous]=scrollY;
  $('#notice').classList.remove('show');
  let [tab,id]=dest.split('/');
  if(!tabs.includes(tab)&&tab!=='saved')tab='2027';
  const same=section===tab;
  if(!same)tone='';
  section=tab;
  current=boards.find(b=>b.id===id&&b.section===section);
  $$('nav a, .saved-link').forEach(a=>{
    if(a.hash==='#'+section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  document.title=(current?.title||sections[section]||'Saved')+' — Mood Index';
  if(current)feature(current); else if(tab==='saved')saved(); else home();
  main.focus({preventScroll:true});
  const restore=!current&&previous.startsWith(section+'/');
  previous=dest;
  window.scrollTo(0,restore?pos[section]||0:0);
  activeStep();
}
function closeTones(){
  if($('.menu')){$('.menu').hidden=true;$('.tone-switch').setAttribute('aria-expanded','false')}
}
const scrollBehavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
document.addEventListener('click',e=>{
  const a=e.target.closest('a'), btn=e.target.closest('button');
  if(!e.target.closest('.filter'))closeTones();
  if(a?.hash&&modal.contains(a))modal.close();
  if(e.target===modal && (e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close();
  if(!btn)return;
  const d=btn.dataset;
  if(d.action==='about'||d.action==='search')popup(d.action);
  if(d.action==='close')modal.close();
  if(d.action==='top')window.scrollTo({top:0,behavior:scrollBehavior()});
  if(d.action==='tones'){
    $('.menu').hidden=!$('.menu').hidden;
    btn.setAttribute('aria-expanded',String(!$('.menu').hidden));
  }
  if(d.mode){ mode=d.mode;home();$(`[data-mode="${mode}"]`).focus({preventScroll:true}); }
  if('tone' in d){ tone=d.tone;home();$('.tone-switch').focus({preventScroll:true}); }
  if('step' in d)$('#band'+d.step).scrollIntoView({block:'start',behavior:scrollBehavior()});
  if(d.save){
    const id=d.save,did=saves.has(id);
    if(did)saves.delete(id);else saves.add(id);
    setCount();
    if(section==='saved')saved();
    else{
      btn.setAttribute('aria-pressed',String(!did));
      btn.title=did?'Save image':'Remove from saved';
      btn.setAttribute('aria-label',btn.title);
    }
    toast(did?'Removed from saved':'Image saved');
    try{localStorage.setItem(key,JSON.stringify([...saves]));}catch{toast('Saved for this visit only');}
  }
  if(d.copy){
    const hex=d.copy.toUpperCase();
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(hex).then(()=>toast(hex+' copied')).catch(()=>toast(hex));else toast(hex);
  }
});
window.addEventListener('keydown',e=>{
  if(modal.open||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='/'){e.preventDefault();popup('search')}
  if(e.key==='Escape'){
    if($('.menu:not([hidden])'))closeTones();else if(current)location.hash=section;
  }
  if(current && ['ArrowLeft','ArrowRight'].includes(e.key)){
    $$('.crumbs div a')[Number(e.key==='ArrowRight')].click();
  }
});
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
window.addEventListener('scroll',activeStep,{passive:true});
window.addEventListener('resize',layout);
document.fonts.ready.then(layout);
route();
