// Optional rebuild step for the bundled image measurements. Requires Node and sharp.
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..'), out=path.join(dir,'palette');
const boards=vm.runInNewContext(fs.readFileSync(dir+'/boards.js','utf8')+';boards');
const profiles=vm.runInNewContext(fs.readFileSync(out+'/atlas.js','utf8')+';paletteAtlas');
const features=async file=>{
 const n=84,d=await sharp(file).resize(n,n,{fit:'fill'}).removeAlpha().raw().toBuffer();
 const l=(x,y)=>{let o=(y*n+x)*3;return (.25*d[o]+.60*d[o+1]+.15*d[o+2])};
 const regions=[];
 for(const m of [20,34])for(let cy=2+m/2;cy<n-m/2-1;cy+=m===20?15:14)for(let cx=2+m/2;cx<n-m/2-1;cx+=m===20?15:14){
 let r=0,g=0,b=0,avg=0,q=0,h=0,v=0,tot=m*m;
 for(let y=cy-m/2;y<cy+m/2;y++)for(let x=cx-m/2;x<cx+m/2;x++){
 const a=l(x,y),i=(y*n+x)*3;
 r+=d[i];g+=d[i+1];b+=d[i+2];avg+=a;q+=a*a;
 h+=Math.abs(l(x+1,y)-a);v+=Math.abs(l(x,y+1)-a);
 }
 const sd=Math.sqrt(Math.max(0,q/tot-(avg/tot)**2)),edge=(v+h)/tot;
 const score=18*Math.log(1+edge)-.48*Math.abs(31-sd)+m*.2;
 regions.push({score,patch:[cx,cy,m,r/tot,g/tot,b/tot,sd,edge,100*(v-h)/(v+h+.1)].map(Math.round)});
 }
 const a=[];
 for(let reg of regions.sort((a,b)=>b.score-a.score)){
   if(a.every(p=>Math.hypot(p[0]-reg.patch[0],p[1]-reg.patch[1])>19))a.push(reg.patch);
   if(a.length===4)break;
 }return a;
};
(async()=>{
  for(const b of boards){
    const profile=profiles[b.id];
    const files=[...b.images.map(t=>dir+'/previews/'+t.id+'.webp'),...profile.more.map(id=>out+'/samples/'+id+'.webp')];
    profile.metrics=await Promise.all(files.map(features));
  }
  fs.writeFileSync(out+'/atlas.js','const paletteAtlas = '+JSON.stringify(profiles).replaceAll(']]],',']]],\n')+';\n');
})();
