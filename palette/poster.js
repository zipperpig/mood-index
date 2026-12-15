// The canvas renderer is shared by the editor, saved studies and PNG export.
const Poster = (()=>{
  const A=StudioArt,{between,random,newCanvas,material,loadFont,colours}=A;
  // The original three cuts keep their indices so existing saved works stay editable.
  const sheet=[[31,45,498,935],[588,24,413,955],[1063,108,444,871],
    [24,127,461,244],[530,170,479,219],[1067,91,454,352],
    [46,566,455,411],[549,552,457,417],[1146,533,237,457]];
  const handFile=i=>i<3?'palette/hands.png':'palette/gestures.webp';
  const cap={colour:5,form:7,type:5,texture:5};
  const groups=Object.keys(cap);
  function predict(mode,forms,rand){
    const [w,b,v,c]=paletteNetwork;
    const contrast=forms.reduce((s,t)=>s+t.patch[6],0)/forms.length;
    const motion=[rand()*2-1,rand()*2-1,between((contrast-34)/32,-1,1)];
    const input=[...[0,1,2,3].map((_,i)=>+(mode===i)),...motion,(forms.length-4)/3,...Array.from({length:7},(_,i)=>between(((forms[i]?.ratio||1)-1)*1.8,-1,1)),...Array.from({length:21},()=>rand()*2-1)];
    const project=(x,m,bias)=>bias.map((s,i)=>x.reduce((n,a,j)=>n+a*m[j][i],s));
    const output=project(project(input,w,b).map(x=>Math.tanh(x)),v,c);
    return {dx:motion[0]*29,slots:forms.map((_,i)=>[500+240*output[i*3],500+240*output[i*3+1],200+100*output[i*3+2]])};
  }
  const fit=(w,h,r)=>r>=1?[w,h/r]:[w*r,h];
  function plan(b,selected,previous){
    return Fusion.plan(b,selected,previous,predict,sheet);
  }
  const brightness=c=>{const [r,g,b]=colours(c);return r*.25+g*.65+b*.10};
  const paint=m=>typeof m==='string'?'#'+m:m;
  const texture=new Map();
  function grain(seed){
    if(texture.has(seed))return texture.get(seed);
    const g=newCanvas(920),ctx=g.getContext('2d'),data=ctx.createImageData(g.width,g.height),p=data.data,rnd=random(seed);
    for(let i=0;i<p.length;i+=4){
      const j=(((rnd()+rnd())*.5)*255)|0;
      p[i]=j;p[i+1]=j;p[i+2]=j;p[i+3]=255;
    }
    ctx.putImageData(data,0,0); texture.set(seed,g);if(texture.size>2)texture.delete(texture.keys().next().value);return g;
  }
  async function prepare(doc,progress=()=>{}){
    let done=0;
    const assets=new Map();
    await Promise.all(doc.layers.map(async l=>{
      if(l.kind==='form'||l.kind==='texture'){
        const [cut,patch]=await Promise.all([material(l),material(l,true)]);
        assets.set(l.uid,{cut,patch})
      }
      if(l.kind==='type')await loadFont(l.font);
      if(l.kind==='hand'){
        const image=await A.load(handFile(l.hand));
        if(doc.edition===2){
          assets.set('sheet-'+l.hand,image);
          assets.set(l.uid,Fusion.plate(l,image,sheet[l.hand],doc))
        }
        else assets.set('hand',image);
      }
      progress(++done/doc.layers.length);
    }));
    return assets
  }
  function transform(c,l){
    c.translate(l.x,l.y);c.rotate(l.deg*Math.PI/180);c.scale(l.scale,l.scale)
  }
  function typeFit(c,key,text,w,h){
    let size=h*.89;
    c.font=`${size}px ${A.family(key)}`;
    let metrics=c.measureText(text);
    const width=Math.max(1,metrics.width,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight);
    size*=Math.min(w/width,h*.94/(metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent||h),1.26);
    c.font=`${size}px ${A.family(key)}`;
    metrics=c.measureText(text);
    c.fillText(text,(metrics.actualBoundingBoxLeft-metrics.actualBoundingBoxRight)/2,(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);
  }
  function hand(c,l,assets){
    c.save();transform(c,l);
    c.drawImage(assets.get('hand'),...sheet[l.hand],-l.w/2,-l.h/2,l.w,l.h);
    c.restore()
  }
  function decoration(c,d){
    const rnd=random(d.seed);
    const accent=paint(d.accent),ink=paint(d.ink);
    c.save();c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=1.2;
    if(d.mode===0){
      c.globalAlpha=.43;
      for(let v=0;v<1001;v+=200){
        c.beginPath();c.moveTo(0,v);c.lineTo(1000,v);c.moveTo(v,0);c.lineTo(v,1000);c.stroke()
      }
    }
    if(d.mode===2||d.mode===3){
      const x=d.mode===2?180:280,y=d.mode===2?538:435;
      c.globalAlpha=.43;c.fillStyle=accent;c.fillRect(x,y,d.mode===2?610:426,21);
      c.fillStyle=ink;c.fillRect(x+30,y+28,167,6);
      c.globalAlpha=.8;c.beginPath();c.arc(x+26,y,23,0,Math.PI*2);c.fill();
      c.globalAlpha=.38;c.translate(d.mode===2?737:148,d.mode===2?646:296);
      c.lineWidth=.75;
      for(let j=0;j<9;j++){c.beginPath();c.moveTo(18*j,0);c.lineTo(18*j,144);c.moveTo(0,18*j);c.lineTo(144,18*j);c.stroke()}
    }
    c.restore();
    c.save();c.strokeStyle=ink;c.lineWidth=1.3;
    [[26,26],[974,974],[974,26],[26,974]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-7,y);c.lineTo(x+7,y);c.moveTo(x,y-7);c.lineTo(x,y+7);c.stroke()});
    if(d.mode===1||d.mode===2){
      for(const [x,y] of (d.mode===1?[[130,450],[841,241],[110,873],[640,97]]:[[116,687],[548,162],[372,346]])){
        c.save();c.translate(x,y);c.strokeStyle=rnd()>.5?accent:ink;
        const n=Math.floor(4+rnd()*8),s=8+24*rnd();
        for(let i=0;i<n;i++){c.rotate(2*Math.PI/n);c.beginPath();c.moveTo(0,0);c.lineTo(0,s);c.stroke();c.beginPath();c.arc(0,s,2.8,0,7);c.stroke()}
        c.restore()
      }
    }
    if(d.mode===0){
      c.translate(896,98);c.strokeStyle=ink;c.lineWidth=2;
      c.beginPath();c.arc(0,0,51,0,7);c.stroke();
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.ellipse(0,-14,8,18,0,0,7);c.stroke()}
    }
    c.restore();
  }
  function drawForm(c,l,assets,doc,mask,scale){
    const {cut,patch}=assets.get(l.uid), w=l.w,h=l.h;
    c.save();transform(c,l);
    const x=-w/2,y=-h/2;
    if(l.style==='inlay'&&mask){
      const side=between(Math.round(Math.max(w,h)*l.scale*scale),120,900);
      const tile=newCanvas(side),g=tile.getContext('2d');
      g.scale(side/w,side/h);g.translate(w/2,h/2);
      g.drawImage(patch,x,y,w,h);
      g.globalAlpha=.23;g.fillStyle=paint(l.hex);g.fillRect(x,y,w,h);g.globalAlpha=1;
      g.globalCompositeOperation='multiply';g.drawImage(cut,x,y,w,h);g.globalCompositeOperation='source-over';
      g.save();g.scale(1/l.scale,1/l.scale);g.rotate(-l.deg*Math.PI/180);g.translate(-l.x,-l.y);
      g.globalCompositeOperation='destination-in';hand(g,mask,assets);g.restore();
      c.drawImage(tile,x,y,w,h);
    }else if(l.style==='window'||l.style==='print'){
      c.fillStyle='#faf3e4';c.fillRect(x,y,w,h);
      if(l.style==='print')c.drawImage(patch,x,y,w,h);
      else{const u=Math.min(w,h*l.ratio),v=u/l.ratio;c.drawImage(cut,-u/2,-v/2,u,v)}
      c.strokeStyle=brightness(doc.accent)<158?paint(doc.accent):paint(doc.ink);
      c.lineWidth=1.8;c.strokeRect(x,y,w,h);
    }else{
      c.shadowColor='#221b1425';c.shadowOffsetY=4*scale;c.shadowBlur=5*scale;
      const u=Math.min(w,h*l.ratio),v=u/l.ratio;
      c.drawImage(cut,-u/2,-v/2,u,v)
    }
    c.restore();
  }
  function draw(canvas,doc,assets){
    if(doc.edition===2)return Fusion.draw(canvas,doc,assets,{grain,typeFit,drawForm});
    const c=canvas.getContext('2d'),scale=canvas.width/1000;
    c.save();c.scale(scale,scale);c.fillStyle='#fffaf0';c.fillRect(0,0,1000,1000);
    c.fillStyle=paint(doc.paper);c.globalAlpha=doc.solidPaper?1:doc.mode===0?.052:.12;c.fillRect(0,0,1000,1000);c.globalAlpha=1;
    if(doc.mode!==0)decoration(c,doc);
    const mask=doc.layers.find(l=>l.kind==='hand');
    for(const l of doc.layers){
      if(l.kind==='hand'){hand(c,l,assets);continue}
      if(l.kind==='form'){drawForm(c,l,assets,doc,mask,scale);continue}
      c.save();transform(c,l);
      c.fillStyle=paint(l.hex);
      if(l.kind==='colour'){c.fillRect(-l.w/2,-l.h/2,l.w,l.h)}
      if(l.kind==='type'){c.textAlign='center';typeFit(c,l.font,l.text,l.w,l.h)}
      c.restore()
    }
    if(doc.mode===0)decoration(c,doc);
    c.save();c.globalAlpha=doc.mode===0?.075:.125;c.globalCompositeOperation='multiply';
    c.drawImage(grain(doc.seed),0,0,1000,1000);c.restore();
    c.restore();
  }
  const coverage=new WeakMap();
  function alphaMap(image){
    if(!coverage.has(image)){
      const c=newCanvas(84).getContext('2d');
      c.drawImage(image,0,0,84,84);
      try{coverage.set(image,c.getImageData(0,0,84,84).data)}
      catch{coverage.set(image,null)}
    }
    return coverage.get(image)
  }
  function hit(l,x,y,assets,doc){
    const a=-l.deg*Math.PI/180, dx=x-l.x,dy=y-l.y;
    let u=(dx*Math.cos(a)-dy*Math.sin(a))/l.scale,v=(dx*Math.sin(a)+dy*Math.cos(a))/l.scale;
    if(Math.abs(u)>l.w/2+4||Math.abs(v)>l.h/2+4)return false;
    if(l.bind){
      const owner=doc.layers.find(t=>t.uid===l.bind);
      if(owner&&!hit(owner,x,y,assets,doc))return false;
      const tile=Fusion.stencil(l);
      if(tile){
        const coverage=alphaMap(tile),a=Math.floor(84*(.5+u/l.w)),b=Math.floor(84*(.5+v/l.h));
        if(coverage&&a>=0&&a<84&&b>=0&&b<84)return coverage[(b*84+a)*4+3]>18
      }
    }
    if(l.style==='inlay')return hit(doc.layers.find(t=>t.kind==='hand'),x,y,assets,doc);
    if(!assets||(l.kind!=='hand'&&l.style!=='free'))return true;
    const image=l.kind==='hand'?assets.get(doc.edition===2?l.uid:'hand'):assets.get(l.uid).cut;
    const alpha=alphaMap(image);if(!alpha)return true;
    if(l.kind==='hand'){
      const [sx,sy,w,h]=doc.edition===2?[0,0,image.width,image.height]:sheet[l.hand];u=(sx+w*(.5+u/l.w))/image.width;v=(sy+h*(.5+v/l.h))/image.height;
    }else{
      const w=Math.min(l.w,l.h*l.ratio);u=.5+u/w;v=.5+v*l.ratio/w;
    }
    return u>=0&&v>=0&&u<1&&v<1&&alpha[4*(Math.floor(v*84)*84+Math.floor(u*84))+3]>24;
  }
  function moveLayer(doc,l,x,y,assets){
    x=between(x,0,1000);y=between(y,0,1000);
    if(l.kind==='hand')for(const t of doc.layers)if(t.style==='inlay'||t.bind===l.uid){t.x+=x-l.x;t.y+=y-l.y}
    if(l.bind){
      const owner=doc.layers.find(t=>t.uid===l.bind);
      if(owner&&!hit(owner,x,y,assets,doc)){delete l.bind;l.style='free'}
    }
    if(l.style==='inlay'&&!hit(doc.layers.find(t=>t.kind==='hand'),x,y,assets,doc))l.style='free';
    l.x=x;l.y=y;
  }
  return {handFile,groups,cap,plan,draw,prepare,typeFit,hit,moveLayer,sheet,brightness};
})();
