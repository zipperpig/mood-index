// Optional studio. The index and the bookmark store work independently of this script.
(()=>{
  const A=StudioArt, P=Poster, q=(s,scope=document)=>scope.querySelector(s);
  const byId=id=>boards.find(b=>b.id===id), safe=esc;
  const read=(s,initial)=>{try{return JSON.parse(localStorage.getItem('mood-palette.1.'+s))??initial}catch{return initial}};
  const store=(s,v)=>{try{localStorage.setItem('mood-palette.1.'+s,JSON.stringify(v));return true}catch{return false}};
  const icon=(name,n=18)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${({
    shuffle:'<path d="M3 5h3C11 5 13 19 18 19h3m-4 3 4-3-4-3M3 19h3c2 0 3-2 4-4m4-6c1-2 2-4 4-4h3l-4-3m4 3-4 3"/>',
    palette:'<rect x="3" y="7" width="11" height="14" rx="2"/><path d="m8 7 3-5 11 5-6 13-2-1"/>',
    export:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    undo:'<path d="M4 10h10a6 6 0 0 1 0 12h-3M9 4l-6 6 6 6"/>',
    redo:'<path d="M20 10H10a6 6 0 0 0 0 12h3m2-18 6 6-6 6"/>',
    front:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/><path fill="currentColor" d="m12 3 9 5-9 5-9-5z"/>',
    back:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/><path stroke-width="3" d="m3 16 9 5 9-5"/>',
    up:'<path d="m6 14 6-6 6 6"/>',minus:'<path d="M5 12h14"/>',
    bin:'<path d="M3 6h18M6 6l1 15h10l1-15M10 6V3h4v3M10 10v7m4 0v-7"/>',
    left:icons.left,close:icons.close,check:icons.check,right:icons.right,plus:icons.plus,out:icons.out,saved:icons.saved,
    grip:'<path d="M8 6h.1M16 6h.1M8 12h.1M16 12h.1M8 18h.1M16 18h.1" stroke-width="3.1"/>'
  })[name]}</svg>`;
  const mk=(tag,cls,parent)=>{const el=document.createElement(tag);el.className=cls;parent.append(el);return el};
  const dock=mk('div','mi-dock',document.body);
  const editor=mk('dialog','mi-studio',document.body);
  editor.setAttribute('aria-label','Palette studio');
  let tray=read('tray',[]),gallery=read('gallery',[]),art=read('working',null),activeBoard,kit=[],collapsed=false;
  let assets,focusId,round=0,job=0,kitJob=0,busy=false,actionTimer,drag,stash=[],redo=[],generation=0;
  const selected=v=>tray.some(t=>t.uid===v.uid);
  const sourceOf=v=>picture.get(v.img)?.p.page||'https://www.cosmos.so/e/'+v.img;
  const title=v=>v.kind==='type'?A.fonts[v.font][0]:v.kind==='colour'?'#'+v.hex.toUpperCase():v.kind==='texture'?v.label:v.kind==='hand'?'Hand':v.shape[0].toUpperCase()+v.shape.slice(1)+' · '+v.surface;
  function note(s){
    if(!editor.open)return toast(s);
    const area=q('.mi-message',editor);if(!area)return;
    area.textContent=s;clearTimeout(actionTimer);
    actionTimer=setTimeout(()=>area.textContent='',2600);
  }
  function paintMini(c,v,big=false){
    const ctx=c.getContext('2d'),{width:w,height:h}=c;
    if(v.kind==='type'){
      return A.loadFont(v.font).then(()=>{
        ctx.clearRect(0,0,w,h);ctx.fillStyle=big?'#222220':'#272721';ctx.translate(w/2,h/2);
        ctx.textAlign='center';P.typeFit(ctx,v.font,big?v.text:'Aa',w*.98,h*.94)
      });
    }
    if(v.kind==='colour'){ctx.fillStyle='#'+v.hex;ctx.fillRect(0,0,w,h);return Promise.resolve()}
    if(v.kind==='hand'){
      const crop=P.sheet[v.hand],s=Math.min(w/crop[2],h/crop[3]);
      return A.load(P.handFile(v.hand)).then(im=>ctx.drawImage(im,...crop,(w-crop[2]*s)/2,(h-crop[3]*s)/2,crop[2]*s,crop[3]*s))
    }
    return A.material(v).then(im=>{
      const sw=big?w:Math.min(w,h*v.ratio),sh=big?h:Math.min(h,w/v.ratio);
      ctx.drawImage(im,(w-sw)/2,(h-sh)/2,sw,sh)
    })
  }
  function thumb(parent,v,action,tip){
    const btn=mk('button','mi-thumb mi-'+v.kind,parent);
    btn.title=tip||title(v);btn.setAttribute('aria-label',btn.title);
    const c=mk('canvas','',btn); c.width=c.height=92;
    paintMini(c,v).catch(()=>{btn.style.background='#'+(v.hex||'eee')});
    btn.onclick=action;return btn;
  }
  function updateTray(){
    if(!store('tray',tray))note('Storage full. This selection lasts until you reload.');
    dockUI();
    document.querySelectorAll('.mi-piece').forEach((btn,i)=>{
      const on=selected(kit[i]);btn.setAttribute('aria-pressed',String(on));
      btn.title=(on?'Remove ':'Collect ')+title(kit[i]);
    });
  }
  function toggle(v){
    if(selected(v))tray=tray.filter(t=>t.uid!==v.uid);else{tray.push(v);collapsed=false}
    updateTray();
  }
  function dockUI(){
    dock.hidden=!(activeBoard||tray.length||art||gallery.length);
    if(dock.hidden)return;
    const mini=collapsed||!tray.length;
    dock.innerHTML=`<div class="mi-dockhead">
      <span class="mi-grip" title="Move palette">${icon('grip',16)}</span>
      <button class="mi-launch" data-mi="launch">${icon('palette',19)} Palette <small>${tray.length}</small> ${icon('out',16)}</button>
      ${activeBoard?'<button class="mi-jump" data-mi="jump" title="Jump to style kit">Style kit ↓</button>':''}
      ${tray.length?`<button class="mi-shrink" data-mi="shrink" title="${mini?'Expand':'Collapse'} palette" aria-label="${mini?'Expand':'Collapse'} palette">${icon(mini?'up':'minus',15)}</button>`:''}
    </div>${mini?'':'<div class="mi-dockstrip"></div>'}`;
    if(!mini){
      const row=q('.mi-dockstrip',dock);
      for(const v of tray.slice(-6)){
        const btn=thumb(row,v,()=>toggle(v),'Remove '+title(v));
        btn.insertAdjacentHTML('beforeend',icon('close',13));
      }
      if(tray.length>6)row.insertAdjacentHTML('beforeend',`<button data-mi="launch">+${tray.length-6}</button>`)
    }
    if(dock.style.left)placeDock(dock.offsetLeft,dock.offsetTop)
  }
  let anchor;
  function placeDock(x,y){
    dock.style.left=A.between(x,8,innerWidth-dock.offsetWidth-8)+'px';
    dock.style.top=A.between(y,q('header').offsetHeight+6,innerHeight-dock.offsetHeight-8)+'px';
    dock.style.bottom=dock.style.right='auto';
  }
  dock.onpointerdown=e=>{
    if(!e.target.closest('.mi-grip'))return;
    anchor={x:e.clientX-dock.offsetLeft,y:e.clientY-dock.offsetTop};
    dock.setPointerCapture(e.pointerId);
  };
  dock.onpointermove=e=>{if(anchor)placeDock(e.clientX-anchor.x,e.clientY-anchor.y)};
  dock.onpointerup=dock.onpointercancel=dock.onlostpointercapture=()=>{anchor=null};
  dock.ondblclick=e=>{if(e.target.closest('.mi-grip'))dock.removeAttribute('style')};
  window.addEventListener('resize',()=>{if(dock.style.left&&!dock.hidden)placeDock(dock.offsetLeft,dock.offsetTop)});
  const jump=()=>q('.mi-kit')?.scrollIntoView({block:'start',behavior:scrollBehavior()});
  dock.onclick=e=>{
    const op=e.target.closest('[data-mi]')?.dataset.mi;
    if(op==='launch')openStudio();
    if(op==='jump')jump();
    if(op==='shrink'){collapsed=!collapsed;dockUI()}
  };
  // Each placement is a centre point, width, height and rotation on a paper sheet.
  const desktop=[
    [88,117,72,128,-13],[147,127,72,128,-7],[206,130,72,128,-1],[265,126,72,128,5],[324,116,72,128,12],
    [487,125,173,167,-14],[1058,303,182,170,11],[663,93,107,101,9],[537,535,151,151,-13],
    [716,616,133,128,9],[751,230,105,106,-14],[115,640,104,99,14],
    [205,282,325,108,-4],[962,116,368,113,4],[986,621,321,56,0],[376,655,280,70,1],[1085,468,171,67,-6],
    [140,456,194,172,-9],[320,500,168,193,10],[471,336,192,175,-8],[620,337,164,165,12],[847,400,263,253,2]
  ];
  const mobile=[
    [68,71,66,85,-7],[129,75,66,85,-4],[190,76,66,85,0],[251,75,66,85,4],[312,71,66,85,7],
    [94,224,147,144,-11],[269,611,145,145,9],[66,609,86,87,9],[270,971,128,119,-8],[83,952,116,110,7],[277,280,70,71,-17],[152,704,84,91,-8],
    [270,192,171,82,1],[112,345,182,73,-4],[190,1074,276,53,0],[124,540,155,58,0],[108,1021,151,36,-3],
    [92,441,139,128,-9],[233,784,132,146,10],[98,819,136,129,-7],[313,416,101,114,10],[235,436,168,162,4]
  ];
  let compact=false;
  function placePieces(){
    const holder=q('.mi-paper');if(!holder)return;
    compact=holder.clientWidth<660;
    const map=compact?mobile:desktop,ww=compact?380:1200,hh=compact?1120:738;
    holder.style.aspectRatio=ww+'/'+hh;
    [...holder.querySelectorAll('.mi-piece')].forEach((btn,i)=>{
      const v=kit[i];let [x,y,w,h,r]=map[i];
      const rng=A.random(v.seed||1117+i+round);
      if(v.kind==='form'){
        if(v.ratio>1)h=w/v.ratio;else w=h*v.ratio;
        r+=rng()*14-7;x+=rng()*8-4;y+=rng()*10-5
      }
      Object.assign(btn.style,{left:(x/ww*100)+'%',top:(y/hh*100)+'%',width:(w/ww*100)+'%',height:(h/hh*100)+'%',transform:`translate(-50%,-50%) rotate(${r}deg)`});
      const c=q('canvas',btn);
      if(v.kind==='type'){
        c.width=Math.round(w*2);c.height=h*2;paintMini(c,v,true)
      }
    });
  }
  async function makeKit(b){
    const holder=q('.mi-paper'),button=q('.mi-shuffle'),prog=q('.mi-load');
    if(!holder||!b)return;
    const token=++kitJob;
    button.disabled=q('.mi-use').disabled=true;
    prog.hidden=false;prog.value=0;holder.setAttribute('aria-busy','true');
    const samples=A.generate(b,round);
    if(round){
      const pool=A.shuffle(samples.slice(5,12));
      samples.splice(5,7,...pool);
    }
    try{
      let made=0;
      const cells=await Promise.all(samples.map(async (v,i)=>{
        const btn=document.createElement('button');btn.className='mi-piece mi-'+v.kind;
        const c=mk('canvas','',btn);c.width=c.height=432;
        btn.setAttribute('aria-label',title(v));btn.setAttribute('aria-pressed',String(selected(v)));
        btn.title=(selected(v)?'Remove ':'Collect ')+title(v);btn.onclick=()=>toggle(v);
        const feedback=()=>{q('.mi-caption p').textContent=title(v)};
        const reset=()=>{q('.mi-caption p').textContent='Pick colours, forms, textures and type to mix across styles.'};
        btn.onpointerenter=btn.onfocus=feedback;
        btn.onpointerleave=btn.onblur=()=>{if(btn.isConnected)reset()};
        btn.style.setProperty('--delay',i*12+'ms');
        btn.insertAdjacentHTML('beforeend',`<span class="mi-plus">${icon('plus',14)}${icon('check',14)}</span>`);
        if(v.kind==='type')await A.loadFont(v.font);else await paintMini(c,v,true);
        if(token===kitJob)prog.value=++made/samples.length;
        return btn
      }));
      if(token!==kitJob)return;
      kit=samples;holder.replaceChildren(...cells);placePieces();
      q('.mi-origins').innerHTML=samples.filter(t=>t.kind==='form').map((t,i)=>{
        const url=sourceOf(t);
        return `<a target="_blank" rel="noopener noreferrer" href="${safe(url)}" title="${title(t)} source">${i+1} · ${t.shape} ${icon('out',12)}</a>`;
      }).join('');
    }catch(err){console.error(err);note('Some samples could not load. Try Shuffle again.')}
    finally{if(token===kitJob){prog.hidden=true;button.disabled=false;q('.mi-use').disabled=!kit.length;holder.removeAttribute('aria-busy')}}
  }
  let observer,jumpOnVisit=new URLSearchParams(location.search).has('kit');
  function mount(){
    if(location.hash==='#collection')return;
    if(editor.open)editor.close();
    observer?.disconnect();
    kitJob++;activeBoard=current||null;round=0;kit=[];
    dockUI();
    if(!current||!q('.next')||q('.mi-kit'))return;
    const b=current;
    const panel=document.createElement('section');panel.className='mi-kit';
    panel.innerHTML=`<div class="mi-kithead"><div><h2>Style kit</h2><p>${paletteAtlas[b.id].hint}</p></div>
      <button class="mi-shuffle mi-btn">${icon('shuffle')} Shuffle</button></div>
      <div class="mi-sheet"><progress class="mi-load" max="1" value="0" aria-label="Sampling materials"></progress><div class="mi-paper"></div></div>
      <div class="mi-caption"><p>Pick colours, forms, textures and type to mix across styles.</p><button class="mi-use" disabled>Use this set ${icon('right',17)}</button></div>
      <details><summary>Sample sources</summary><div class="mi-origins"></div><p>Forms use details from this board and related photographs. The material samples are AI-generated visual studies, paired with typefaces chosen for this style.</p></details>`;
    q('.next').before(panel);
    q('.mi-shuffle').onclick=()=>{observer?.disconnect();round++;makeKit(b)};
    q('.mi-use').onclick=()=>{
      if(!kit.length)return;
      tray=[...tray.filter(t=>!kit.some(v=>v.uid===t.uid)),...kit];collapsed=false;updateTray();openStudio(true);
    };
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{
        if(!panel.isConnected)return io.disconnect();
        if(entries.some(t=>t.isIntersecting)){io.disconnect();makeKit(b)}
      },{rootMargin:'460px'});
      observer=io;io.observe(panel)
    }else makeKit(b);
    if(jumpOnVisit){jumpOnVisit=false;requestAnimationFrame(()=>panel.scrollIntoView({block:'start'}))}
  }
  window.addEventListener('resize',()=>{if(q('.mi-paper')&&compact!==(q('.mi-paper').clientWidth<660))placePieces()});
  window.addEventListener('hashchange',mount);
  mount();

  const controls=(code,label,sym,text=true,cls='')=>`<button data-do="${code}" title="${label}" aria-label="${label}" class="mi-btn ${cls}">${sym?icon(sym,17):''}${text?'<span>'+label+'</span>':''}</button>`;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const currentLayer=()=>art?.layers.find(l=>l.uid===focusId);
  let selectedIds=new Set(),base,library=false,lastTray=read('last',null);
  const trayKey=()=>tray.map(t=>t.uid).join('/');
  const trimTray=()=>new Set(P.groups.flatMap(k=>tray.filter(v=>v.kind===k).slice(-P.cap[k]).map(v=>v.uid)));
  function remember(){
    if(art&&!store('working',art))note('This device is low on storage. Export a PNG before leaving.');
  }
  function historyPush(){
    if(!art)return;
    stash.push(clone(art));if(stash.length>50)stash.shift();redo=[];
    historyButtons();
  }
  function historyButtons(){
    if(!q('[data-do=undo]',editor))return;
    q('[data-do=undo]',editor).disabled=!stash.length;
    q('[data-do=redo]',editor).disabled=!redo.length;
  }
  function openStudio(force=false){
    base=activeBoard||byId(tray.at(-1)?.board)||byId(art?.base)||boards[0];
    selectedIds=trimTray();focusId=null;library=false;
    editor.innerHTML=`<div class="mi-bar">
      <div>${controls('close','Close','close',false)}<h2>Palette</h2></div>
      <div class="mi-bar-actions">${controls('library','My posters',null)}${controls('save','Save','saved')}${controls('export','Export PNG','export',true,'mi-dark')}</div>
    </div>
    <div class="mi-editor">
      <div class="mi-stage">
        <div class="mi-commands"><div>${controls('undo','Undo','undo',false)}${controls('redo','Redo','redo',false)}</div><span class="mi-mode"></span><span>1 : 1</span></div>
        <div class="mi-output">
          <canvas width="1260" height="1260" tabindex="0" aria-label="Editable hand poster. Select a layer and move it with the arrow keys."></canvas>
          <div class="mi-focus" hidden></div>
          <div class="mi-loading"><span>Composing…</span><progress max="1" value="0"></progress></div>
        </div>
        <p class="mi-instruction">Drag to move · Select a layer to adjust it</p>
      </div>
      <div class="mi-side">
        <div class="mi-layout-controls">
          ${controls('remix','Remix','shuffle',true,'mi-dark')}
        </div>
        <div class="mi-edit"></div>
        <div class="mi-collected"></div>
        <div class="mi-layers"></div>
        <p class="mi-privacy">Posters and palette stay in this browser.</p>
      </div>
    </div>
    <div class="mi-library" hidden></div>
    <div class="mi-message" role="status"></div>`;
    editor.showModal();editor.scrollTop=0;
    const canvas=q('.mi-output canvas',editor);
    canvas.onpointerdown=startMove;canvas.onpointermove=move;canvas.onpointerup=endMove;canvas.onpointercancel=endMove;
    q('.mi-collected',editor).onchange=null;
    inventory();historyButtons();
    if(!art||force||lastTray!==trayKey())compose();else{
      const chosen=art.layers.filter(l=>tray.some(t=>t.uid===l.uid)).map(l=>l.uid);
      if(chosen.length)selectedIds=new Set(chosen);
      present(art)
    }
  }
  function inventory(){
    const box=q('.mi-collected',editor);if(!box)return;
    const scroll=q('.mi-samples',box)?.scrollTop||0;
    const n=selectedIds.size;
    box.innerHTML=`<div class="mi-side-title"><h3>Collected <small>${n}/${tray.length}</small></h3>${tray.length?controls('manage','Edit',null):''}</div>
      <p>${tray.length?'Pick samples for the next remix. Missing colours, forms or type come from the style kit.':'Previewing '+safe(base.title)+'. Collect pieces in a style kit to mix them here.'}</p>`;
    const chips=mk('div','mi-samples',box);
    for(const v of tray){
      const btn=thumb(chips,v,()=>{
        if(chips.classList.contains('mi-removing')){
          tray=tray.filter(t=>t.uid!==v.uid);selectedIds.delete(v.uid);updateTray();inventory();
          if(tray.length)manage();return;
        }
        if(selectedIds.has(v.uid))selectedIds.delete(v.uid);
        else{
          const chosen=tray.filter(t=>t.kind===v.kind&&selectedIds.has(t.uid));
          if(chosen.length>=P.cap[v.kind]){
            selectedIds.delete(chosen[0].uid);note('Swapped one sample. Your full palette is still here.')
          }
          selectedIds.add(v.uid);
        }
        inventory();
      },title(v)+' · '+byId(v.board).title);
      btn.setAttribute('aria-pressed',String(selectedIds.has(v.uid)));
      btn.insertAdjacentHTML('beforeend',icon('close',15));
    }
    if(tray.length>n)box.insertAdjacentHTML('beforeend','<p>Up to 5 colours, 7 forms, 5 textures and 5 type samples per poster.</p>');
    if(!tray.length)box.insertAdjacentHTML('beforeend',controls('collect','Back to the style kit','left'));
    chips.scrollTop=scroll;
  }
  function manage(){
    const row=q('.mi-samples',editor);
    const removing=row.classList.toggle('mi-removing');
    q('[data-do=manage] span',editor).textContent=removing?'Done':'Edit';
    q('.mi-collected p',editor).textContent=removing?'Click a sample to remove it from your palette.':'Pick samples for the next remix.'
  }
  async function compose(){
    if(busy)return;
    const take=tray.filter(t=>selectedIds.has(t.uid));
    const b=byId(take.find(v=>v.kind==='type')?.board||take[0]?.board)||base;
    if(!take.length&&tray.length){note('Select at least one sample to remix.');return}
    const doc=P.plan(b,take,art);
    historyPush();focusId=null;generation++;
    if(await present(doc)){lastTray=trayKey();store('last',lastTray)}
  }
  function activity(on,label='Composing…'){
    busy=on;const el=q('.mi-loading',editor);
    if(!el)return;
    el.hidden=!on;q('span',el).textContent=label;q('progress',el).value=0;
    q('.mi-editor',editor).inert=on;
    for(const action of ['save','export','library'])q('[data-do='+action+']',editor).disabled=on;
  }
  async function present(doc){
    const token=++job;activity(true);
    const meter=q('.mi-loading progress',editor);
    try{
      const prepared=await P.prepare(doc,p=>{meter.value=.9*p});
      if(token!==job||!editor.open)return false;
      assets=prepared;art=doc;focusId=null;
      q('.mi-mode',editor).textContent='Auto layout';
      render();layersUI();inventory();historyButtons();remember();
      return true;
    }catch(err){console.error(err);note('A sample could not load. Please try Remix again.');return false}
    finally{if(token===job)activity(false)}
  }
  function render(){
    if(!art||!assets||!editor.open)return;
    P.draw(q('.mi-output canvas',editor),art,assets);
    const rect=q('.mi-focus',editor),l=currentLayer();
    rect.hidden=!l;
    if(l)Object.assign(rect.style,{left:l.x/10+'%',top:l.y/10+'%',width:l.w*l.scale/10+'%',height:l.h*l.scale/10+'%',transform:`translate(-50%,-50%) rotate(${l.deg}deg)`});
  }
  function layersUI(){
    const panel=q('.mi-layers',editor);
    panel.innerHTML='<h3>Layers</h3>';
    const list=mk('div','mi-samples',panel);
    art.layers.slice().reverse().forEach(l=>{
      const btn=thumb(list,l,()=>{
        selectLayer(l.uid);
        q('.mi-edit',editor).scrollIntoView({block:'nearest'});
      },'Adjust '+title(l));btn.dataset.layer=l.uid;
      btn.setAttribute('aria-pressed',String(l.uid===focusId));
    });
    editUI();
  }
  function selectLayer(id){
    focusId=id;
    editor.querySelectorAll('[data-layer]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.layer===id)));
    editUI();render();
  }
  function editUI(){
    const box=q('.mi-edit',editor),l=currentLayer();
    box.hidden=!l;if(!l){box.replaceChildren();return}
    const range=(prop,label,min,max,value,unit)=>`<label>${label}<input type="range" data-value="${prop}" min="${min}" max="${max}" value="${value}"><output>${value}${unit}</output></label>`;
    box.innerHTML=`<div class="mi-side-title"><h3>${title(l)}</h3>${controls('deselect','Done',null)}</div>
      ${l.kind==='type'?`<div class="mi-text-row"><input type="text" aria-label="Poster text" maxlength="72" value="${safe(l.text)}" data-value="text"><input type="color" aria-label="Text ink" data-value="hex" value="#${l.hex}"></div>`:''}
      ${l.kind==='colour'?`<div class="mi-text-row"><input type="color" aria-label="Swatch colour" data-value="hex" value="#${l.hex}"><div class="mi-buttons">${controls('paper','Set paper',null)}${controls('ink','Set ink',null)}</div></div>`:''}
      ${l.kind==='form'?`<a class="mi-source" href="${safe(sourceOf(l))}" target="_blank" rel="noopener noreferrer">${safe(byId(l.board).title)} · View source ${icon('out',13)}</a>`:''}
      ${range('scale','Size',18,215,Math.round(l.scale*100),'%')}
      ${range('deg','Rotate',-180,180,Math.round(l.deg),'°')}
      <div class="mi-buttons">${controls('back','Lower','back')}${controls('front','Raise','front')}
      ${l.kind==='form'?controls('cut',l.style==='free'?'Frame':'Cut out',null):''}
      ${l.kind==='texture'&&l.swatch<32?controls('weave',l.bind?'Detach':'Blend',null):''}
      ${l.kind!=='hand'?controls('delete','Delete layer','bin',false):''}</div>`;
    for(const inp of box.querySelectorAll('[data-value]')){
      let started=false;
      inp.oninput=()=>{
        if(!started){historyPush();started=true}
        const k=inp.dataset.value;
        const previous=l[k];
        l[k]=k==='text'?inp.value:k==='hex'?inp.value.slice(1):k==='scale'?inp.value/100:+inp.value;
        if(l.kind==='hand'&&(k==='scale'||k==='deg')){
          const s=k==='scale'?l.scale/previous:1,angle=k==='deg'?(l.deg-previous)*Math.PI/180:0;
          for(const t of art.layers.filter(t=>t.style==='inlay'||t.bind===l.uid)){
            const x=t.x-l.x,y=t.y-l.y;
            t.x=l.x+s*(x*Math.cos(angle)-y*Math.sin(angle));
            t.y=l.y+s*(x*Math.sin(angle)+y*Math.cos(angle));
            t.scale*=s;t.deg+=angle*180/Math.PI;
          }
        }
        if(inp.type==='range')inp.nextElementSibling.textContent=inp.value+(k==='scale'?'%':'°');
        if(k==='hex'&&l.kind==='colour')q('h3',box).textContent=title(l);
        render();remember()
      };
      inp.onchange=()=>{started=false;if(inp.dataset.value==='hex')layersUI()};
    }
  }
  function mutate(action){
    const l=currentLayer();if(!l)return;
    if(action==='deselect'){selectLayer(null);return}
    const list=art.layers,i=list.indexOf(l);
    historyPush();
    if(action==='paper'||action==='ink'){
      if(action==='paper'){
        art.paper=l.hex;art.solidPaper=true;
        art.ink=P.brightness(l.hex)<135?'fffaf0':'171718';
      }else art.ink=art.accent=l.hex;
      for(const t of list)if(t.kind==='type')t.hex=art.ink;
      if(art.edition===2){
        for(const t of list.filter(v=>v.kind==='hand')){
          const raw=assets.get('sheet-'+t.hand);
          assets.set(t.uid,Fusion.plate(t,raw,P.sheet[t.hand],art))
        }
      }
    }
    if(action==='delete'&&l.kind!=='hand'){list.splice(i,1);focusId=null}
    if(action==='front'||action==='back'){
      const next=betweenIndex(i+(action==='front'?1:-1),list);
      [list[i],list[next]]=[list[next],list[i]];
    }
    if(action==='weave'&&l.kind==='texture'){
      if(l.bind){delete l.bind;l.style='free'}
      else{
        const nearest=list.filter(t=>t.kind==='hand').sort((a,b)=>Math.hypot(l.x-a.x,l.y-a.y)-Math.hypot(l.x-b.x,l.y-b.y))[0];
        l.bind=nearest.uid;l.style='flow';
        if(!P.hit(nearest,l.x,l.y,assets,art)){l.x=nearest.x;l.y=nearest.y}
      }
    }
    if(action==='cut'&&l.kind==='form')l.style=l.style==='free'?'window':'free';
    layersUI();render();remember();
  }
  const betweenIndex=(n,list)=>A.between(n,0,list.length-1);
  function pos(e){
    const r=q('.mi-output canvas',editor).getBoundingClientRect();
    return [(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*1000]
  }
  function startMove(e){
    if(!art||busy||e.button!==0)return;
    const [x,y]=pos(e);
    const l=art.layers.slice().reverse().find(v=>P.hit(v,x,y,assets,art));
    selectLayer(l?.uid);
    if(!l)return;
    drag={l,x:x-l.x,y:y-l.y,id:e.pointerId};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    const [x,y]=pos(e);
    const l=drag.l;
    if(!drag.moved){
      if(Math.hypot(l.x-(x-drag.x),l.y-(y-drag.y))<3)return;
      historyPush();drag.moved=true
    }
    P.moveLayer(art,l,x-drag.x,y-drag.y,assets);
    render();
  }
  function endMove(){if(drag){if(drag.moved)editUI();remember();drag=null}}
  function galleryUI(){
    library=!library;
    q('.mi-editor',editor).hidden=library;
    q('.mi-library',editor).hidden=!library;
    q('[data-do=library] span',editor).textContent=library?'Back to editor':'My posters';
    for(const op of ['save','export'])q('[data-do='+op+']',editor).hidden=library;
    if(library)drawGallery();
  }
  function drawGallery(){
    const container=q('.mi-library',editor);
    container.innerHTML=`<h2>My posters</h2><p>${gallery.length?'Choose a study to edit. Save makes a new copy.':'Save a composition to keep an editable copy here.'}</p>`;
    const grid=mk('div','mi-works',container);
    for(const entry of gallery){
      const el=mk('div','mi-card',grid);
      el.innerHTML=`<button data-open="${entry.id}"><canvas width="400" height="400"></canvas>${safe(entry.title)}</button><button aria-label="Delete saved poster" data-delete="${entry.id}">${icon('bin',17)}</button>`;
      P.prepare(entry.doc).then(a=>P.draw(q('canvas',el),entry.doc,a)).catch(()=>{q('canvas',el).title='Preview unavailable'});
    }
  }
  function save(){
    if(!art)return;
    const entry={id:Date.now(),title:art.layers.find(t=>t.kind==='type')?.text||byId(art.base).title,doc:clone(art)};
    const next=[entry,...gallery];
    if(!store('gallery',next))return note('Not enough browser storage. Export a PNG instead.');
    gallery=next;note('Saved to My posters');
  }
  function download(){
    if(!art||!assets)return;
    activity(true,'Exporting PNG…');
    const stamp=job;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(stamp!==job)return;
      try{
        const out=A.newCanvas(2400);P.draw(out,art,assets);
        out.toBlob(blob=>{
          if(stamp!==job)return;
          activity(false);
          if(!blob)return note('PNG export failed. Please try again.');
          const a=document.createElement('a');a.href=URL.createObjectURL(blob);
          a.download='mood-'+art.base+'-'+art.seed+'.png';document.body.append(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(a.href),45000);note('PNG · 2400 × 2400')
        },'image/png')
      }catch(err){console.error(err);activity(false);note('For PNG export, open the hosted site in your browser.')}
    }))
  }
  function timeTravel(direction){
    const from=direction==='undo'?stash:redo,to=from===stash?redo:stash;
    if(!from.length||busy)return;
    to.push(clone(art));present(from.pop())
  }
  editor.onclick=async e=>{
    const btn=e.target.closest('button');if(!btn)return;
    const op=btn.dataset.do;
    if(op==='close'){editor.close();return}
    if(busy)return;
    if(op==='collect'){editor.close();if(activeBoard)jump();else location.hash=pathFor(base);return}
    if(op==='manage')manage();
    if(op==='save')save();
    if(op==='export')download();
    if(op==='library')galleryUI();
    if(op==='remix')compose();
    if(op==='undo'||op==='redo')timeTravel(op);
    if(['delete','back','front','cut','weave','deselect','paper','ink'].includes(op))mutate(op);
    if(btn.dataset.open){
      const item=gallery.find(t=>t.id===Number(btn.dataset.open));if(!item)return;
      historyPush();galleryUI();base=byId(item.doc.base);
      await present(clone(item.doc));
    }
    if(btn.dataset.delete){
      if(btn.textContent!=='Delete?'){btn.textContent='Delete?';return}
      gallery=gallery.filter(t=>t.id!==Number(btn.dataset.delete));store('gallery',gallery);drawGallery();
    }
  };
  editor.addEventListener('close',()=>{job++;busy=false;drag=null;dockUI()});
  window.addEventListener('keydown',e=>{
    if(!editor.open)return;
    e.stopImmediatePropagation();
    if(library||busy||['INPUT','SELECT'].includes(e.target.tagName))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();timeTravel(e.shiftKey?'redo':'undo');return}
    const l=currentLayer();if(!l)return;
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();mutate('delete');return}
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();if(!e.repeat)historyPush();
    const d=e.shiftKey?10:2;
    P.moveLayer(art,l,l.x+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),l.y+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')),assets);
    render();remember();
  },true)
})();
