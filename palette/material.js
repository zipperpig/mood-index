// Cut paper, foil, soft and glazed forms. Geometry uses a 100-unit view box.
const StudioArt = (()=>{
  const colours = hex => hex.match(/[\da-f]{2}/ig).map(v=>parseInt(v,16));
  const between=(n,a,b)=>Math.min(b,Math.max(a,n));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=items=>{let a=items.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const fonts={
    ...PaletteStock.faces,
    serif:['Cormorant Garamond','cormorant-garamond'],italic:['Bodoni Moda Italic','bodoni-moda'],
    book:['Fraunces','fraunces'],bold:['Anton','anton'],wide:['Unbounded','unbounded'],
    sans:['Space Grotesk','space-grotesk'],script:['Ballet','ballet'],pen:['Caveat','caveat'],
    pop:['Carter One','carter-one'],tech:['Orbitron','orbitron'],pixel:['Silkscreen','silkscreen'],mono:['DM Mono','dm-mono']
  };
  const loaded=new Map(),images=new Map();
  function loadFont(key){
    if(!loaded.has(key)){
      const font=new FontFace('MI-'+key,`url("palette/fonts/${fonts[key][1]}.woff2")`);
      loaded.set(key,font.load().then(f=>document.fonts.add(f)).catch(()=>{loaded.delete(key)}));
    }
    return loaded.get(key);
  }
  const family=k=>`"MI-${k}", ${['serif','italic','book','script'].includes(k)?'Georgia, serif':'Arial,sans-serif'}`;
  function load(src){
    if(!images.has(src)){
      const img=new Image(); img.src=src;
      images.set(src,img.decode().then(()=>img).catch(e=>{images.delete(src);throw e}));
      if(images.size>42)images.delete(images.keys().next().value);
    }
    return images.get(src);
  }
  const shapes={
    slip:'M4 6 L78 6 L96 27 V94 H4Z M78 9 L92 25 H78Z',
    toast:'M11 33 C-12 -2 111 -6 89 33 L89 88 Q88 96 79 96 H21 Q10 96 11 88Z',
    veil:'M21 8 Q51 14 74 6 Q67 34 98 83 Q80 98 70 88 Q64 80 49 92 Q37 99 25 88 Q19 81 2 93 Q25 31 21 8Z',
    plume:'M10 93 Q11 77 30 60 L9 65 Q8 46 30 25 L28 38 L41 17 Q49 8 70 5 L68 18 L76 4 Q89 2 96 4 Q94 42 73 54 L82 37 L63 63 L44 76 L46 70 L13 97Z',
    sprig:'M50 98 L45 98 Q48 76 44 74 Q12 74 4 48 Q32 43 46 68 L46 47 Q22 49 14 16 Q41 19 46 41 Q33 8 51 1 Q71 17 51 43 Q60 21 86 19 Q77 47 51 51 L51 85 Q56 58 94 55 Q88 84 50 90Z',
    ribbon:'M4 48 C30 -19 68 2 53 27 Q36 43 38 70 Q42 108 77 88 L97 72 L85 66 L86 54 Q45 113 62 37 C77 -3 31 -14 1 27 L12 30Z',
    leaf:'M7 85 Q4 19 93 4 Q97 88 23 88 L10 99 L6 95 L73 28 Z',
    heart:'M50 95 C-23 44 6 -15 50 18 C91 -15 126 43 50 95Z',
    lip:'M3 49 Q36 12 48 28 Q64 13 97 42 Q57 103 3 49 M10 48 Q53 38 88 44 Q65 48 10 48Z',
    droplet:'M59 2 C60 35 95 46 85 75 C72 111 16 101 14 67 Q12 45 59 2Z',
    liquid:'M50 6 C80 0 58 26 81 29 C108 32 98 65 76 60 C51 56 77 91 53 96 C22 103 36 71 16 76 C-4 82 -1 36 20 37 C45 38 24 14 50 6Z',
    mound:'M5 57 Q4 35 20 24 C48 1 74 23 88 38 Q108 68 83 79 C52 87 12 94 5 57Z',
    pebble:'M12 27 C32 2 66 -3 90 34 C109 66 66 101 33 94 C6 87 -4 50 12 27Z',
    shard:'M2 71 L27 12 96 2 79 76 53 95Z',
    petal:'M21 94 C-16 44 8 0 49 10 C92 -12 112 33 74 77 Q58 90 21 94Z',
    wave:'M4 31 C38 -4 65 61 96 14 L96 68 C57 113 50 51 4 86Z',
    bow:'M50 42 C15 -11 -16 42 15 53 L40 50 L9 83 L26 80 30 94 49 52 71 91 75 77 94 82 58 48 C116 66 103 -17 50 42 M39 42 C-5 0 4 57 39 42 M60 41 C100 9 101 54 60 41',
    knot:'M7 39 Q24 1 65 30 Q99 49 82 76 Q62 110 33 70 Q11 39 30 16 Q56 -11 85 19 Q106 47 74 78 Q41 107 14 80 Q-3 60 7 39 M22 46 Q11 75 36 76 Q76 81 80 34 Q70 5 41 26 Q23 49 59 77 Q76 72 64 53 Q41 31 22 46Z',
    bunny:'M26 46 C-9 -10 35 -17 47 42 C53 -15 93 -7 71 45 C111 53 104 96 53 96 C-3 97 -7 56 26 46Z',
    wings:'M49 47 Q14 -10 4 13 Q-1 48 24 57 C-4 94 29 111 49 65 C75 108 103 91 77 56 Q101 41 97 11 Q81 -4 49 47Z',
    cherry:'M22 61 C28 27 42 37 56 10 Q76 65 73 66 L68 67 Q68 54 55 21 Q31 42 26 61Z M56 13 Q78 -4 92 12 Q79 27 56 13Z',
    belt:'M12 12 H88 Q97 12 97 24 V76 Q97 88 85 88 H13 Q3 88 3 78 V23 Q3 12 12 12 M19 29 H81 V71 H19 Z M10 46 H62 V54 H10Z',
    patch:'M8 11 Q46 5 92 11 L95 80 L48 97 L6 78Z',
    tag:'M6 34 L38 7 L94 8 L94 92 L6 92Z M23 37 A6 6 0 1 0 35 37 A6 6 0 1 0 23 37',
    bolt:'M48 4 H85 L57 39 H94 L15 96 L40 57 H7Z',
    frame:'M4 6 H96 V94 H4Z M13 15 H87 V85 H13Z',
    crystal:'M51 2 L81 26 L86 72 L43 98 L13 71 L20 27Z',
    shield:'M4 9 L45 17 L94 5 Q107 76 51 97 Q2 78 4 9Z',
    flame:'M41 97 C4 85 8 44 15 36 Q18 61 28 49 Q25 13 53 2 Q45 16 65 39 Q73 31 71 19 Q118 81 53 97 Q68 56 49 53 Q31 77 41 97Z',
    vase:'M30 5 H70 Q54 31 83 42 Q107 67 68 94 H31 Q-7 66 18 42 Q45 28 30 5Z',
    fin:'M6 93 Q55 3 93 6 Q62 53 88 94 L55 73 56 94 37 83Z',
    fish:'M4 50 Q38 3 76 43 L96 24 93 78 76 57 Q37 95 4 50Z M17 47 A3 3 0 1 0 23 47 A3 3 0 1 0 17 47',
    fold:'M8 14 L56 2 L72 14 L94 4 L92 88 L51 97 L36 83 L4 94Z',
    arc:'M5 90 L5 45 A45 43 0 0 1 95 45 V90 H71 V46 A21 22 0 0 0 29 46 V90 Z',
    strap:'M15 10 Q50 -3 85 10 V90 Q52 101 15 90 Z M32 21 H68 V79 H32Z',
    link:'M50 12 C5 -8 -14 68 24 89 Q56 107 82 85 Q109 57 82 17 Q68 3 50 12 M31 28 Q46 19 65 29 Q88 46 66 72 Q44 89 27 63 Q17 46 31 28Z'
  };
  const alias={butterfly:'wings',pocket:'patch',badge:'seal',crest:'shield',waves:'wave',glass:'vase',gummy:'bloom',smear:'ink',carabiner:'strap',lens:'orb',sphere:'orb',dew:'orb',foil:'fold'};
  function form(name,seed){
    const k=alias[name]||name,rnd=random(seed);
    const p=new Path2D(shapes[k]||'');
    function circle(x,y,r){p.moveTo(x+r,y);p.arc(x,y,r,0,Math.PI*2)}
    function radial(n,min,max,curve=0,randomise=0){
      for(let i=0;i<360;i++){
        const a=Math.PI*i/180,b=(1+Math.cos(n*a))*.5;
        const radius=min+(max-min)*(curve?Math.pow(b,curve):1-Math.acos(2*b-1)/Math.PI)+randomise*(rnd()-.5);
        p.lineTo(50+Math.sin(a)*radius,50-Math.cos(a)*radius)
      }p.closePath();
    }
    if(k==='cherry'){circle(23,72,20);circle(71,74,21)}
    if(!shapes[k])switch(k){
      case 'ray':case 'fan':case 'shell':{
        const full=k==='ray',n=full?25:15;
        for(let i=0;i<n;i++){
          const a=full?i*2*Math.PI/n:(i-(n-1)/2)*.145;
          const h=full?46:82,w=k==='shell'?.072:full?.072:.055,y=full?50:90;
          p.moveTo(50,y);p.lineTo(50+h*Math.sin(a-w),y-h*Math.cos(a-w));
          p.quadraticCurveTo(50+(h+6)*Math.sin(a),y-(h+6)*Math.cos(a),50+h*Math.sin(a+w),y-h*Math.cos(a+w));p.closePath()
        }break;
      }
      case 'feather':case 'fern':{
        p.rect(49,6,2,90);
        for(let i=0;i<12;i++)for(const dir of [-1,1]){
          const y=12+i*6.5,w=dir*(7+Math.sin(i*.25)*35)*(k==='feather'?1.05:1);
          p.moveTo(50,y+9);p.quadraticCurveTo(50+w*.53,y,50+w,y-10);p.quadraticCurveTo(50+w*.55,y+9,50,y+(k==='feather'?17:12));p.closePath()
        }break
      }
      case 'star':radial(5,19,47,.93);break;
      case 'spark':radial(4,9,48,4);break;
      case 'spike':radial(10,19,48);break;
      case 'bloom':case 'cloud':radial(k==='cloud'?8:5,25,47,.55);break;
      case 'ink':radial(11,20,39,2,12);break;
      case 'lace':case 'rosette':case 'seal':
        radial(k==='seal'?26:15,39,47,.8);
        if(k!=='seal'){for(let j=0;j<15;j++)circle(50+33*Math.cos(j*.419),50+33*Math.sin(j*.419),3.6);circle(50,15+35,11)}
        break;
      case 'dots':for(let i=0;i<4;i++)for(let j=0;j<4;j++)circle(14+24*i,14+24*j,9.8);break;
      case 'cluster':for(let i=0;i<3;i++)for(let j=0;j<3;j++)circle(19+31*i,19+31*j,10+rnd()*5);break;
      case 'torn':
        for(let i=0;i<41;i++)p.lineTo(3+i*2.3,5+rnd()*9);for(let i=40;i>=0;i--)p.lineTo(3+i*2.3,94-rnd()*8);p.closePath();break;
      case 'mesh':case 'grid':case 'woven':
        for(let i=0;i<7;i++){const w=k==='woven'?8:3;p.rect(4,5+14*i,92,w);p.rect(5+14*i,4,w,92)}break;
      case 'strips':case 'stripe':case 'tread':case 'fringe':
        for(let i=0;i<11;i++)p.rect(3+i*8.6,k==='fringe'?3:8+rnd()*9,k==='stripe'?2+rnd()*5:6,k==='fringe'?76+rnd()*20:71);break;
      case 'disc':case 'ring':case 'loop':case 'ripple':
        circle(50,50,47); circle(50,50,k==='disc'?7:k==='loop'?36:26);
        if(k==='ripple'){circle(50,50,38);circle(50,50,16)}break;
      case 'ball':case 'orb':case 'pearl':case 'clock':circle(50,50,46);break;
      case 'gem':radial(6,39,47);break;
      case 'cross':p.rect(32,3,36,94);p.rect(3,32,94,36);break;
      case 'film':case 'cassette':p.rect(3,4,94,92);
        for(let i=0;i<9;i++){p.rect(7+i*10,8,6,8);p.rect(7+i*10,84,6,8)}
        if(k==='cassette'){circle(30,50,12);circle(70,50,12)}break;
      default:p.rect(4,4,92,92);
    }
    return p
  }
  function newCanvas(w,h=w){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  // Two distance sweeps estimate a raised surface inside an arbitrary paper stencil.
  function relief(alpha,n){
    const z=new Float32Array(n*n);
    for(let i=0;i<z.length;i++)if(alpha[4*i+3]>120)z[i]=Math.min(z[i-1]+1,z[i-n]+1,z[i-1-n]+1.414,z[i-n+1]+1.414)||1;
    for(let i=z.length-n-2;i>0;i--)if(z[i])z[i]=Math.min(z[i],z[i+1]+1,z[i+n]+1,z[i+1+n]+1.414,z[i+n-1]+1.414);
    return z
  }
  function srcFor(v){return v.extra?'palette/samples/'+v.img+'.webp':'previews/'+v.img+'.webp'}
  function crop(ctx,img,v,n){
    const [x,y,m]=v.patch;const s=Math.min(img.width,img.height)*m/84;
    ctx.drawImage(img,x/84*img.width-s/2,y/84*img.height-s/2,s,s,0,0,n,n);
  }
  function finish(canvas,v){
    const n=canvas.width,c=canvas.getContext('2d'),k=v.shape;
    c.save();c.scale(n/100,n/100);c.lineWidth=.85;c.strokeStyle='rgba(255,255,255,.83)';
    if(k==='ball'){c.beginPath();c.arc(-14,50,47,-1.09,1.09);c.moveTo(114,50);c.arc(114,50,47,2.05,4.23);c.stroke()}
    if(k==='patch'||k==='pocket'){c.setLineDash([2,1.3]);c.stroke(new Path2D('M11 16 L88 16 90 77 48 92 11 75Z'))}
    if(k==='veil'){
      c.globalCompositeOperation='source-atop';c.globalAlpha=.36;
      for(let j=-5;j<=5;j++){c.beginPath();c.moveTo(50+j*5,4);c.quadraticCurveTo(46+j*4,40,54+j*10,100);c.stroke()}
    }
    if(k==='plume')c.stroke(new Path2D('M12 93 Q27 52 89 9'));
    if(k==='clock'||k==='disc'){
      for(let i=0;i<30;i++){c.beginPath();c.arc(50,50,k==='clock'?43:i+13,0,Math.PI*2);c.globalAlpha=k==='clock'?.22:.5;c.lineWidth=.25;c.stroke()}
      if(k==='clock'){c.translate(50,50);c.globalAlpha=1;c.fillStyle='#fffcde';for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillRect(-.8,-42,1.6,6)}c.lineWidth=1.8;c.stroke(new Path2D('M-22 -9L0 0 18 -24'))}
    }
    if(['gem','crystal','shard'].includes(k)){c.globalCompositeOperation='source-atop';c.stroke(new Path2D('M0 0 L68 37 4 66 100 98 76 12 18 29 35 105 65 37 9 0 M68 37 L102 52'))}
    c.restore();return canvas
  }
  const cache=new Map();
  async function surface(v,flat){
    const id=v.swatch,object=id>=32,count=object?3:4;
    const file=PaletteStock.files[object?2:id>>4];
    const image=await load('palette/'+file);
    const out=newCanvas(432),c=out.getContext('2d'),n=432;
    const i=id%16,cell=image.width/count,margin=object?0:6;
    // The wispy edges of individual objects can extend past the nominal cell.
    const objects=[[34,0,375,420],[418,8,387,412],[810,0,444,425],
      [8,426,391,410],[405,425,426,403],[831,425,422,404],
      [20,836,386,418],[409,837,413,416],[826,836,422,415]];
    if(object){
      const [x,y,w,h]=objects[i],s=n/Math.max(w,h);
      c.drawImage(image,x,y,w,h,(n-w*s)/2,(n-h*s)/2,w*s,h*s);
      return out;
    }
    if(!flat){
      // Frayed woven edges and deckled foil, drawn around the entire unembossed sample.
      const fabric=[5,6,7,8,9,10,11,13,14,16,17,18,19,25,27,28,31].includes(id);
      const rnd=random(v.seed);
      c.beginPath();
      for(let side=0;side<4;side++){
        const m=fabric?66:170;
        for(let k=0;k<m;k++){
          const wave=fabric?9*(k%2):Math.sin(k*.11)*5+Math.cos(k*.046)*6;
          c.lineTo(17+(n-34)*k/m,14+wave+rnd()*(fabric?2:10))
        }
        c.translate(n,0);c.rotate(Math.PI/2);
      }
      c.closePath();c.clip();
    }
    c.drawImage(image,(i%4)*cell+margin,Math.floor(i/4)*cell+margin,cell-2*margin,cell-2*margin,0,0,n,n);
    return out
  }
  async function material(v,flat=false){
    const id=v.uid+(flat?'p':'m');
    if(cache.has(id))return cache.get(id);
    if(v.kind==='texture'){
      const s=await surface(v,flat);cache.set(id,s);
      if(cache.size>60)cache.delete(cache.keys().next().value);
      return s
    }
    const img=await load(srcFor(v)),n=432,s=newCanvas(n),c=s.getContext('2d',{willReadFrequently:true});
    crop(c,img,v,n);
    if(!flat){
      const f=form(v.shape,v.seed),rule=['mesh','woven','grid','cross','fern','sprig','feather','plume','cherry','ray','shell','fan'].includes(v.shape)?'nonzero':'evenodd';
      const m=newCanvas(n).getContext('2d');
      m.scale(n/100,n/100);m.fill(f,rule);
      // Local files opened without an HTTP origin may restrict pixel reads.
      let pixels;
      try{pixels=c.getImageData(0,0,n,n)}catch{
        c.globalCompositeOperation='destination-in';c.drawImage(m.canvas,0,0);
        return finish(s,v);
      }
      const mask=m.getImageData(0,0,n,n).data,dist=relief(mask,n);
      const data=pixels.data,raw=new Uint8ClampedArray(data),tone=colours(v.hex),rnd=random(v.seed);
      const glossy=v.surface==='Gloss',plush=v.surface==='Pile',paper=v.surface==='Paper';
      const r=paper?6:glossy?61:35,amp=glossy?1.2:plush?.5:.78;
      const mix=v.mix, contrast=between(37/(v.patch[6]+4),.75,1.72);
      for(let i=0;i<dist.length;i++){
        const o=4*i;data[o+3]=mask[o+3];if(!data[o+3])continue;
        const x=i%n,y=(i/n)|0;
        const dx=(dist[i+3]-dist[i-3])/6||0,dy=(dist[i+3*n]-dist[i-3*n])/6||0;
        const h=Math.min(dist[i]/r,1),a=(1-h)**2;
        const u=between(Math.round(x+dx*a*16+5*Math.sin(y*.033)),0,n-1);
        const w=between(Math.round(y+dy*a*16+4*Math.sin(x*.051)),0,n-1);
        const from=(w*n+u)*4,grain=(rnd()-.5)*(plush?93:18);
        const light=(.46*dx+.69*dy)*a;
        const shine=glossy?95*Math.exp(-((h-.32)**2)*66)*Math.max(0,dx+dy)+Math.max(0,Math.sin(x*.017+y*.025+2*dx*a))**13*45:0;
        for(let q=0;q<3;q++){
          const dev=raw[from+q]-v.patch[q+3];
          const base=raw[from+q]*(1-mix)+(tone[q]+dev*contrast)*mix;
          data[o+q]=base+light*127*amp+grain+shine-a*10;
        }
      }
      c.putImageData(pixels,0,0); finish(s,v);
    }
    cache.set(id,s);
    if(cache.size>60)cache.delete(cache.keys().next().value);
    return s;
  }
  const item=(b,kind,data)=>({kind,board:b.id,...data});
  function generate(b,round=0){
    const profile=paletteAtlas[b.id];
    const chips=b.palette.map((hex,i)=>item(b,'colour',{uid:b.id+'-c'+hex,hex}));
    const shapes=shuffle(profile.shapes.slice(round?0:2));
    if(!round)shapes.unshift(...profile.shapes.slice(0,2));
    const row=profile.metrics.flatMap((patches,i)=>patches.map(p=>({i,p})));
    const slots=shuffle([0,1,2,3,4,5,6]);
    const used=new Set(),parts=[];
    for(let j=0;j<7;j++){
      const colour=chips[slots[j]%5],target=colours(colour.hex);
      const extra=slots[j]===1||slots[j]===5;
      // Match local colour and contrast to the plate, favouring more pronounced grain
      // on small shapes. Keep each sample tied to a different photograph.
      const candidates=row.filter(s=>!used.has(s.i)&&(s.i>=12)===extra).map(({i,p})=>{
        const d=Math.hypot(...target.map((q,k)=>q-p[k+3]));
        const score=d+Math.abs(p[6]-(j<2?28:46))*.9-0.6*Math.min(32,p[7]);
        return {score,i,p}
      }).sort((a,b)=>a.score-b.score);
      const {i,p}=pick(candidates.slice(0,Math.min(candidates.length,round?8:4)));
      used.add(i);
      const shape=shapes[j],seed=Math.floor(Math.random()*1e9);
      const surface=/orb|moon|sphere|liquid|ball|gem|pearl|dew|glass|loop|ring|lens|link|droplet|gummy|heart|cherry|belt|vase|bubble|carabiner|lip/.test(shape)?'Gloss':
        /mound|cloud|fern|fringe|feather|sprig|leaf|plume|pebble/.test(shape)?'Pile':
        /slip|stamp|torn|film|grid|patch|disc|square|seal|tag|badge|shield/.test(shape)?'Paper':'Satin';
      const axis=p[8],proportion=between(1+axis*.004+(Math.random()-.5)*.18,.81,1.2);
      const ratio=/^leaf|^sprig|^fer[n]|^feather|^plume|^strap|^fin|^shard|^flame/.test(shape)?.62:
        /wave|fringe|tread|lip|film|slip|cassette|fish|strips|veil|belt/.test(shape)?1.56:
        /ring|orb|ball|pearl|disc|clock|star|dot|ray/.test(shape)?1:proportion;
      parts.push(item(b,'form',{uid:'m'+seed,shape,seed,surface,ratio,patch:p,hex:colour.hex,extra,img:extra?profile.more[i-12]:b.images[i].id,mix:Math.random()*.22+.42}));
    }
    const {type,textures}=PaletteStock.samples(b,round,{shuffle,pick});
    return [...chips,...parts,...type,...textures]
  }
  return {generate,loadFont,fonts,family,material,newCanvas,load,srcFor,crop,between,pick,shuffle,colours,random};
})();
