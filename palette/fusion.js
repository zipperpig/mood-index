// Hand-relative landmarks in the 1000-unit print space. Each entry describes a
// silhouette, a contact point, two material seams, and the reserved type margins.
const Fusion=(()=>{
  const A=StudioArt,{random,newCanvas,between}=A;
  const poses=[
    {model:0,hands:[[0,497,580,525,-9]],hold:[486,563,270],seams:[[474,415,486,-30],[528,814,377,26],[435,235,290,-15],[596,645,231,46]],edge:[274,625],type:0},
    {model:1,hands:[[1,508,538,404,12]],hold:[582,432,244],seams:[[508,537,542,37],[460,802,388,-27],[559,268,361,32],[467,652,295,-10]],edge:[319,486],type:0},
    {model:2,hands:[[2,627,579,473,4]],hold:[769,311,201],seams:[[537,642,446,39],[579,865,341,-24],[668,475,310,22],[507,488,229,-30]],edge:[362,566],type:1},
    {model:3,hands:[[3,315,242,746,3],[5,705,803,716,7]],hold:[456,509,320],seams:[[242,194,419,-40],[768,826,494,20,1],[370,258,244,-47],[562,740,271,40,1]],edge:[620,551],type:2},
    {model:3,hands:[[4,414,640,986,-12]],hold:[542,385,373],seams:[[257,644,518,35],[614,599,392,-32],[80,718,306,-26],[472,644,254,15]],edge:[732,408],type:3},
    {model:2,hands:[[5,603,689,887,-8]],hold:[422,443,341],seams:[[544,684,501,-34],[839,811,407,19],[323,584,302,20],[724,715,303,-28]],edge:[262,472],type:4},
    {model:2,hands:[[6,638,618,815,3]],hold:[364,491,260],seams:[[600,523,471,-32],[818,790,453,-39],[391,424,256,-15],[705,609,223,-24]],edge:[284,640],type:4},
    {model:1,hands:[[7,635,348,808,3]],hold:[235,724,252],seams:[[663,347,515,39],[834,119,396,26],[495,484,277,45],[672,224,221,23]],edge:[398,731],type:5},
    {model:0,hands:[[8,466,626,481,7]],hold:[418,133,181],seams:[[507,443,483,-34],[604,808,442,28],[440,355,265,-28],[557,638,320,38]],edge:[310,491],type:6}
  ];
  // Quiet areas for a display face, caption, tone line, alternate face and colophon.
  const margins=[
    [[179,107,274,118],[820,834,274,108],[815,930,281,42],[123,877,162,55],[935,387,297,38,90]],
    [[242,121,390,160],[215,865,332,99],[214,945,331,33],[854,833,185,49],[66,478,283,45,-90]],
    [[788,140,335,115],[170,805,231,91],[181,888,254,53],[805,249,195,54],[87,547,260,48,-90]],
    [[236,112,384,137],[783,863,349,132],[789,955,333,32],[167,911,239,58],[932,241,326,48,90]],
    [[228,117,373,154],[219,833,331,110],[217,930,333,43],[810,151,223,84],[65,635,226,37,-90]],
    [[203,122,322,153],[747,823,407,121],[755,925,371,51],[191,261,223,73],[935,592,238,38,90]],
    [[784,116,351,131],[209,843,339,123],[205,937,312,38],[136,178,187,65],[916,611,345,46,90]]
  ];
  const register=[[54,937],[797,943],[55,956],[736,62],[767,245],[57,939],[742,935]];
  const light=hex=>A.colours(hex).reduce((s,t,i)=>s+[.28,.61,.11][i]*t,0);
  const plateCanvas=(w,h)=>newCanvas(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  const hex=h=>'#'+h;
  const mix=(a,b,t)=>A.colours(a).map((x,i)=>Math.round(x*(1-t)+A.colours(b)[i]*t).toString(16).padStart(2,'0')).join('');
  const layer=(t,x,y,w,h,deg=0)=>({...t,x,y,w,h,deg,scale:1});
  const fit=(t,x,y,size,r=0)=>layer(t,x,y,size*Math.min(1,t.ratio),size/Math.max(1,t.ratio),r);
  function plan(b,take,prev,predict,sheet){
    const seed=Math.floor(Math.random()*1e9),rnd=random(seed);
    const fresh=A.generate(b,1),items=k=>take.filter(l=>l.kind===k),defaults=k=>fresh.filter(l=>l.kind===k);
    const colours=items('colour').length?items('colour'):defaults('colour');
    const type=items('type').length?items('type'):defaults('type').slice(0,2);
    const forms=A.shuffle(items('form')),textures=items('texture');
    if(!forms.length&&!textures.length)forms.push(...defaults('form').slice(0,4));
    if(!textures.length)textures.push(...defaults('texture').slice(0,2));
    const cuts=A.shuffle(textures.filter(l=>l.swatch>=32));
    const fabrics=A.shuffle(textures.filter(l=>l.swatch<32));
    const extra=A.shuffle(defaults('texture').filter(t=>t.swatch<32&&!textures.some(f=>f.swatch===t.swatch)));
    if(!fabrics.length)fabrics.push(extra[0]);
    if(!cuts.length&&!forms.length&&fabrics.length<2)fabrics.push(extra.find(t=>t.uid!==fabrics[0].uid));
    const coloursInPlay=colours.map(t=>t.hex);
    const candidates=coloursInPlay.filter(h=>h!==prev?.paper);
    const paper=A.pick(candidates.length?candidates:coloursInPlay);
    const near=light(paper),dark=near<139;
    const ink=coloursInPlay.slice().sort((a,b)=>Math.abs(near-light(b))-Math.abs(near-light(a)))[0];
    const strong=Math.abs(light(ink)-near)>143?ink:dark?'fff8e8':'191815';
    const bright=coloursInPlay.filter(h=>h!==paper).sort((a,b)=>saturation(b)-saturation(a));
    const accent=bright.find(t=>Math.abs(light(t)-near)>50)||strong;
    // Deal without replacement so that another remix explores a different gesture.
    const deck=prev?.edition===2&&prev.deck?.length?prev.deck.slice():A.shuffle(poses.map((_,i)=>i));
    if(deck.at(-1)===prev?.mode)deck.unshift(deck.pop());
    const mode=deck.pop(),pose=poses[mode],nodes=[];
    const focal=cuts.shift()||forms.shift()||fabrics.pop();
    const materials=[focal,...forms,...cuts].slice(0,7).map(t=>t.patch?t:{...t,patch:[0,0,0,0,0,0,38]});
    const {dx,slots}=predict(pose.model,materials,rnd);
    const hands=pose.hands.map(([hand,x,y,w,deg],i)=>{
      const crop=sheet[hand],width=w*(.98+.04*rnd());
      return layer({uid:'hand-'+hand,kind:'hand',hand},x+dx,y,width,width*crop[3]/crop[2],deg+rnd()*5-2.5)
    });
    const [cx,cy,d]=pose.hold;
    const hero=fit(focal,cx+dx,cy,d*between(slots[0][2]/290,.92,1.08),rnd()*36-18);
    hero.style='free';hero.contact=true;
    const profile=pose.type;
    if([2,3,5,6].includes(mode))nodes.push(hero);
    nodes.push(...hands);
    // A flowing band, a perforated strip and optional fingertip accents.
    fabrics.forEach((v,i)=>{
      const [x,y,size,angle,n=0]=pose.seams[i%pose.seams.length];
      const sl=layer(v,x+dx,y,size,size*(i===0?.83:i===1?.78:.68),angle+rnd()*12-6);
      sl.style=i===0?'flow':i===1?['filigree','ripple','weft'][seed%3]:i===2?'thread':'signet';
      sl.bind=hands[n].uid;
      nodes.push(sl)
    });
    if(!nodes.includes(hero))nodes.push(hero);
    const hand=hands[0],remaining=[...cuts,...forms];
    // Assemble small details along a broken arc about the contact point.
    const [ex,ey]=pose.edge;
    const phase=Math.atan2(ey-cy,ex-cx);
    remaining.forEach((t,i)=>{
      const [u,v,s]=slots[(i+1)%slots.length];
      const theta=phase+i*2.4+(u-500)*.00062;
      const rad=d*(.62+.28*(i%3))+(v-500)*.08;
      const dim=between(s*.75,78,162)*(i===0?1.17:i===2?.86:i>=4?.56:1);
      const x=i===0?ex+dx:cx+dx+rad*Math.cos(theta);
      const y=i===0?ey:cy+rad*Math.sin(theta);
      const bit=fit(t,between(x,dim/2+48,952-dim/2),between(y,dim/2+70,930-dim/2),dim,theta*180/Math.PI%110-50);
      bit.style='free';
      avoidMargins(bit,margins[profile].slice(0,type.length));
      if(i===2||i===5){
        const edge=pose.seams[i===2?2:3];bit.x=edge[0]+dx;bit.y=edge[1];
        bit.w*=1.26;bit.h*=1.26;bit.stamp=hand.uid
      }
      nodes.push(bit)
    });
    const [rx,ry]=register[profile];
    colours.forEach((v,i)=>nodes.push(layer(v,rx+38*i,ry,34,28)));
    const seen=new Set();
    type.forEach((t,i)=>{
      const [x,y,w,h,r]=margins[profile][i];
      const style=boards.find(b=>b.id===t.board);
      const text=seen.has(t.text)?(style.section==='artists'?style.tones[1]:style.section)+' / '+style.title:t.text;
      seen.add(text);
      nodes.push(layer({...t,text,hex:i===3&&Math.abs(light(accent)-near)>90?accent:strong},x,y,w,h,r));
    });
    return {base:b.id,seed,edition:2,mode,deck,ink:strong,accent,paper,solidPaper:true,layers:nodes}
  }
  function saturation(h){const c=A.colours(h);return Math.max(...c)-Math.min(...c)}
  function avoidMargins(layer,rects){
    for(const [cx,cy,width,height,deg] of rects){
      const halfW=((deg?height:width)+layer.w)/2+13,halfH=((deg?width:height)+layer.h)/2+13;
      const dx=layer.x-cx,dy=layer.y-cy;
      if(Math.abs(dx)>=halfW||Math.abs(dy)>=halfH)continue;
      if(Math.abs(cx-500)>385||halfW-Math.abs(dx)<halfH-Math.abs(dy))layer.x=cx+Math.sign(500-cx)*halfW;
      else layer.y=cy+Math.sign(500-cy)*halfH
    }
  }
  function place(c,l){
    c.translate(l.x,l.y);c.rotate(l.deg*Math.PI/180);c.scale(l.scale,l.scale);
  }
  function drawImage(c,l,img){
    c.save();place(c,l);c.drawImage(img,-l.w/2,-l.h/2,l.w,l.h);c.restore()
  }
  function plate(l,img,crop,doc){
    const [x,y,w,h]=crop,out=plateCanvas(w*1.55,h*1.55),ctx=out.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,x,y,w,h,0,0,out.width,out.height);
    let pixels;try{pixels=ctx.getImageData(0,0,out.width,out.height)}catch{return out}
    const data=pixels.data,rand=random(doc.seed),profile=doc.seed%3;
    const tint=A.colours(mix(doc.accent,'fef7e8',.24));
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<22){data[i+3]=0;continue}
      const u=(i/4)%out.width,v=Math.floor(i/4/out.width);
      let value=(data[i]*.35+data[i+1]*.55+data[i+2]*.1)/255;
      const screen=Math.cos((u*.85+v*.54)*1.41)*Math.sin((u*.54-v*.85)*1.41);
      value=between((value-.49)*1.18+.51+.12*screen+.104*(rand()-.5),0,1);
      const pigment=profile===0?.37:profile===1?.10:between((v/out.height-.49)*1.6,0,.8);
      for(let q=0;q<3;q++)data[i+q]=15+value*(233-pigment*(255-tint[q]));
      data[i+3]=Math.min(255,(data[i+3]-20)*1.145)
    }
    if(l.hand===0||l.hand===1)etch(data,out.width,out.height,doc,l.hand);
    ctx.putImageData(pixels,0,0);return out
  }
  // Measure distance to the silhouette so the perforated print follows the
  // actual finger contours and narrows naturally towards each fingertip.
  function etch(data,w,h,doc,index){
    const field=new Float32Array(w*h);
    for(let i=w+1;i<field.length-w-1;i++){
      if(data[i*4+3]>112)field[i]=1+Math.min(field[i-1],field[i-w],field[i-w-1]+.414,field[i-w+1]+.414)
    }
    for(let i=field.length-w-2;i>w;i--)if(field[i]){
      field[i]=Math.min(field[i],1+field[i+1],1+field[i+w],1.414+field[i+w-1],1.414+field[i+w+1])
    }
    const accent=A.colours(doc.accent),ink=A.colours(doc.ink);
    const factor=520/w;
    for(let i=0;i<field.length;i++){
      if(!field[i])continue;
      const x=i%w,y=Math.floor(i/w),u=x/w,v=y/h;
      const cut=index===0?.8-.93*v+.08*Math.cos(v*12):u<.5?0:1.4-.86*v;
      const o=i*4;
      if(index===0?u<cut:u>cut){
        const d=field[i]*factor;
        const dx=((x*factor+7*Math.sin(y*.035))%17)-8.5,dy=((y*factor+4*Math.sin(x*.03))%17)-8.5;
        const cell=Math.hypot(dx,dy);
        const ridge=d<2.5||Math.abs(d-13)<1.7||Math.abs(d-28)<2;
        const bead=(d<13?cell<3.7:d<27?Math.abs(dy)<2.8:cell<4.1);
        if(!ridge&&!bead){data[o+3]=0;continue}
        const value=.39+data[o]/460;
        for(let k=0;k<3;k++)data[o+k]=data[o+k]*(1-value)+ink[k]*value;
      }else if(v>.73){
        const blend=(v-.73)*2.7;
        for(let k=0;k<3;k++)data[o+k]=data[o+k]*(1-blend)+accent[k]*blend;
      }
    }
  }

  // All paths are local to the texture layer. The final mask follows the hand,
  // even when either layer is rotated or scaled after generation.
  function ribbon(c,l,doc){
    const flip=(doc.seed%2===0?1:-1);
    c.scale(l.w/100,l.h/100);
    if(l.style==='flow'){
      c.scale(1,flip);
      c.beginPath();c.moveTo(-49,-35);c.bezierCurveTo(-7,-54,-6,-5,51,-31);
      c.lineTo(51,37);c.bezierCurveTo(11,56,4,0,-51,38);c.closePath();c.clip();
    }else if(l.style==='thread'){
      c.beginPath();
      for(let i=0;i<5;i++){
        const y=-39+i*17;
        c.moveTo(-50,y);c.bezierCurveTo(-11,y-21,4,y+31,50,y-1);
        c.lineTo(50,y+9);c.bezierCurveTo(4,y+42,-11,y-10,-50,y+13);c.closePath()
      }
      c.clip()
    }else if(l.style==='ripple'){
      c.beginPath();
      for(let j=0;j<6;j++){
        const y=j*16-44;
        c.moveTo(-50,y);c.quadraticCurveTo(-29,y-15,-5,y);c.quadraticCurveTo(20,y+17,50,y);
        c.lineTo(50,y+6+j);c.quadraticCurveTo(21,y+29,-5,y+10);
        c.quadraticCurveTo(-25,y-4,-50,y+7);c.closePath()
      }
      c.clip()
    }else if(l.style==='weft'){
      c.beginPath();
      for(let j=0;j<10;j++)for(let i=0;i<8;i++){
        const x=(i-3.5)*12.5,y=(j-4.5)*9.7;
        c.moveTo(x-5,y-3);c.lineTo(x,y+1);c.lineTo(x+5,y-3);
        c.lineTo(x+5,y+3);c.lineTo(x,y+7);c.lineTo(x-5,y+3);c.closePath()
      }
      c.clip()
    }else if(l.style==='filigree'){
      c.beginPath();
      for(let j=0;j<5;j++)for(let i=0;i<6;i++){
        const x=i*18-45+4*(j%2),y=j*19-38+Math.sin(i*.9)*6;
        const r=7+1.9*Math.sin(j+i);
        c.moveTo(x+r,y);c.ellipse(x,y,r,8.5,Math.sin(i+j),0,Math.PI*2)
      }
      c.clip()
    }else{
      c.beginPath();for(let i=0;i<4;i++){c.moveTo(43-i*9,0);c.ellipse(0,0,43-i*9,39-i*7,.13,0,Math.PI*2)}c.clip('evenodd')
    }
  }
  const scratch=new WeakMap();
  function fabric(c,l,doc,assets,scale){
    const hand=doc.layers.find(o=>o.uid===l.bind);
    if(!hand)return;
    const n=between(Math.round(l.w*l.scale*scale),160,1500);
    const key=[l.uid,l.style,l.w,l.h,l.scale,l.x,l.y,l.deg,hand.x,hand.y,hand.scale,hand.deg,n,doc.ink,doc.accent].join('/');
    let buffer=scratch.get(l);
    if(buffer?.key!==key){
      const tile=plateCanvas(n,n*l.h/l.w);
      const g=tile.getContext('2d');
      g.scale(tile.width/l.w,tile.height/l.h);g.translate(l.w/2,l.h/2);
      g.save();ribbon(g,l,doc);
      g.drawImage(assets.get(l.uid).patch,-50,-50,100,100);
      if(l.style==='flow'){
        g.strokeStyle=hex(doc.ink);g.lineWidth=.32;
        for(let j=0;j<12;j++){
          const yy=34-j*1.1;g.beginPath();
          g.moveTo(-50,yy);g.bezierCurveTo(4,yy-39,11,yy+17,51,yy);g.stroke()
        }
      }
      g.restore();
      g.scale(1/l.scale,1/l.scale);g.rotate(-l.deg*Math.PI/180);g.translate(-l.x,-l.y);
      g.globalCompositeOperation='source-atop';g.globalAlpha=.08;g.fillStyle=hex(doc.accent);
      g.fillRect(-2000,-2000,5000,5000);
      g.globalCompositeOperation='multiply';g.globalAlpha=.4;
      drawImage(g,hand,assets.get(hand.uid));
      g.globalCompositeOperation='destination-in';g.globalAlpha=1;drawImage(g,hand,assets.get(hand.uid));
      buffer={key,tile};scratch.set(l,buffer)
    }
    drawImage(c,l,buffer.tile)
  }
  function details(c,doc){
    const hero=doc.layers.find(t=>t.contact);if(!hero)return;
    const seed=doc.seed,rnd=random(seed);
    const r=Math.max(hero.w,hero.h)*hero.scale*.51;
    c.save();c.translate(hero.x,hero.y);
    const start=-(seed%21)/4;
    c.strokeStyle=hex(doc.ink);c.fillStyle=hex(doc.accent);
    c.lineWidth=1.05;
    for(let j=0;j<3;j++){
      c.globalAlpha=j===0?.8:.36;
      c.beginPath();c.ellipse(0,0,r+j*6,r*(.93+j*.019),start*.34,start+.5*j,start+Math.PI*(1.74-j*.33));c.stroke();
    }
    c.globalAlpha=.95;
    for(let i=0;i<26;i++){
      const angle=start+i*.077;const rad=r+19+7*Math.sin(i/4);
      c.beginPath();c.arc(Math.cos(angle)*rad,Math.sin(angle)*rad,i%6===0?5:1.7,0,Math.PI*2);c.fill()
    }
    c.rotate(start);
    for(let i=0;i<3;i++){
      const angle=.63+i*1.79;
      c.rotate(angle);const length=24+rnd()*38;
      c.beginPath();c.moveTo(r,0);c.lineTo(r+length,0);c.stroke();
      c.beginPath();c.arc(r+length,0,4+i,0,Math.PI*2);c.fill();c.stroke();
    }
    c.restore()
  }
  function draw(canvas,doc,assets,{grain,typeFit,drawForm}){
    const c=canvas.getContext('2d'),s=canvas.width/1000;
    c.save();c.scale(s,s);
    c.fillStyle=hex(doc.paper);c.fillRect(0,0,1000,1000);
    details(c,doc);
    for(const l of doc.layers){
      if(l.kind==='hand'){drawImage(c,l,assets.get(l.uid));continue}
      if(l.bind){fabric(c,l,doc,assets,s);continue}
      if(l.kind==='form'||l.kind==='texture'){
        if(l.stamp&&l.style==='free'){
          c.save();c.globalAlpha=.89;drawImage(c,l,assets.get(l.uid).cut);c.restore();
        }else drawForm(c,l,assets,doc,null,s);
        continue;
      }
      c.save();place(c,l);c.fillStyle=hex(l.hex);
      if(l.kind==='colour'){
        c.beginPath();c.arc(0,0,l.h*.48,0,Math.PI*2);c.fill();
        if(Math.abs(light(l.hex)-light(doc.paper))<20){
          c.strokeStyle=hex(doc.ink);c.lineWidth=1.3;c.stroke()
        }
      }else if(l.kind==='type'){
        c.textAlign='center';typeFit(c,l.font,l.text,l.w,l.h)
      }
      c.restore()
    }
    c.globalAlpha=.095;c.globalCompositeOperation='overlay';c.drawImage(grain(doc.seed),0,0,1000,1000);
    c.globalCompositeOperation='source-over';c.globalAlpha=.034;c.drawImage(grain(doc.seed),0,0,1000,1000);
    c.restore();
  }
  const stencil=l=>scratch.get(l)?.tile;
  return {plan,plate,draw,stencil};
})();
