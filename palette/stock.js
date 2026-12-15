// Material and type choices are curated per style. A kit draws from its own row only.
const PaletteStock=(()=>{
  const faces={
    caps:['Bodoni Moda SC','bodoni-moda-sc'], block:['Bungee','bungee'], audio:['Audiowide','audiowide'],
    flourish:['Great Vibes','great-vibes'], slant:['Space Mono Italic','space-mono'],
    display:['Playfair Display Italic','playfair-display'],lines:['Monoton','monoton'],
    hand:['Allura','allura'],comic:['Luckiest Guy','luckiest-guy'], race:['Barlow Condensed Italic','barlow-condensed'],
    narrow:['Major Mono Display','major-mono-display'], round:['Bagel Fat One','bagel-fat-one'],
    wood:['Rye','rye'],sign:['Parisienne','parisienne'],heavy:['Syne','syne'],army:['Stardos Stencil','stardos-stencil'],
    tiny:['Tiny5','tiny5'], art:['Fascinate','fascinate'],roman:['Cormorant Unicase','cormorant-unicase'],
    fat:['Abril Fatface','abril-fatface'],news:['Newsreader Italic','newsreader'],code:['Libre Barcode 39 Text','libre-barcode-39-text']
  };
  const labels=[
    'Crumpled foil','Liquid silver','Brushed brass','Iridescent film',
    'Cushion moss','Curly shearling','White feather','Floral lace',
    'Silk satin','Fine tulle','Crushed velvet','Indigo denim',
    'Patent leather','Raw linen','Brushed suede','Cherry lacquer',
    'Air mesh','Ripstop','Knife pleats','Tartan',
    'Pool light','Ice crystals','Mother of pearl','Clear gel',
    'Rag paper','Spotted fur','Vinyl grooves','Cable knit',
    'Chalk stripe','Ink wash','Cut crystal','Polka dot silk',
    'Foil star','Chrome loop','Shag pile','Satin curl','Moss tuft','Goose down','Jelly drop','Chain links','Opal shard'
  ];
  // First four are the signature surfaces. Six or more stay in the shuffle pool.
  // The second group holds a sculptural detail and the third group extra typefaces.
  const map={
    moss:['4 5 27 13 14 17','36 34','roman news hand'],
    chrome:['0 1 12 26 3 16','33 32','audio code heavy'],
    trail:['17 16 13 14 0 11','33 36','race army code'],
    fairy:['3 9 22 7 6 30','40 37 35','flourish sign roman'],
    ocean:['20 22 9 21 3 18','40 35','news narrow hand'],
    analog:['26 24 29 12 0 13','32 33','lines code slant'],
    plaid:['19 27 28 13 14 11','34 39','caps news army'],
    swan:['6 8 9 22 7 18','37 35','flourish roman sign'],
    berry:['15 10 23 8 7 12','38 35','fat display round'],
    glass:['30 20 23 3 21 22','40 33','art narrow display'],
    blue:['21 3 9 30 1 20','40 32','narrow news audio'],
    soccer:['16 28 17 12 11 18','32 33','race block code'],
    poet:['24 29 13 7 27 6','37 35','news hand roman'],
    stripe:['25 5 12 14 10 28','34 39','fat caps race'],
    vamp:['10 12 15 7 29 2','39 35','display caps flourish'],
    khaki:['17 13 14 28 11 27','39 33','army slant code'],
    lace:['7 9 13 6 22 8','35 37','flourish news roman'],
    jacket:['18 12 28 17 14 13','33 39','heavy caps army'],
    gummy:['23 15 3 20 22 30','38 40','round comic art'],
    deco:['2 10 28 30 1 22','39 40','lines art caps'],
    butter:['8 13 18 27 9 22','35 37','fat sign news'],
    cherry:['15 23 12 10 31 8','38 35','sign fat comic'],
    boho:['14 13 7 5 6 11','37 34 39','hand roman wood'],
    dots:['31 8 28 24 15 29','35 38','art fat round'],
    sea:['28 20 13 0 11 17','39 32','block army hand'],
    charms:['1 5 23 3 11 2','39 32 38','round comic tiny'],
    sporty:['16 17 12 1 28 11','32 33','race block slant'],
    mocha:['14 27 8 5 13 10','34 35','display news caps'],
    doll:['22 8 7 23 9 31','35 38','sign round flourish'],
    cosmic:['22 3 30 1 21 20','40 33','audio narrow lines'],
    tennis:['18 16 27 28 13 17','35 32','race caps block'],
    quiet:['13 27 18 14 8 28','35 34','news caps roman'],
    brat:['29 24 26 12 0 16','32 33','heavy race code'],
    coquette:['8 7 9 22 31 6','35 37','flourish sign display'],
    western:['14 11 12 2 13 19','32 39','wood army caps'],
    office:['28 18 12 13 1 24','33 39','caps news slant'],
    mob:['5 25 2 10 12 14','34 39','caps fat display'],
    ballet:['9 8 18 7 6 13','35 37','hand news flourish'],
    denim:['11 13 17 14 28 19','32 39','army race block'],
    metal:['1 0 3 30 12 2','33 32','audio lines heavy'],
    newjeans:['11 3 27 24 16 23','32 38','tiny round hand'],
    katseye:['11 1 12 0 15 16','33 32','heavy race audio'],
    laufey:['10 24 2 7 8 13','35 39','sign news caps'],
    sabrina:['15 8 31 7 10 23','38 35','sign fat display'],
    aespa:['1 3 0 26 21 30','33 40','audio narrow code'],
    illit:['9 23 7 3 27 11','35 38 32','tiny round hand'],
    le:['16 12 0 17 1 11','32 33','race slant code'],
    blackpink:['8 12 1 28 7 15','33 35','heavy caps sign'],
    xg:['0 1 21 3 30 16','40 33','audio code heavy'],
    ive:['30 22 2 3 9 8','40 39','flourish roman art'],
    pink:['19 11 12 1 16 28','32 39','block round race'],
    rosalia:['13 7 29 18 8 6','37 39','roman display caps']
  };
  const files=['surfaces-a.webp','surfaces-b.webp','objects.webp'];
  const pick=(row)=>row.split(' ').map(Number);
  function samples(b,round,A){
    const [surfaces,details,extra]=map[b.id];
    const p=paletteAtlas[b.id],f=extra.split(' ');
    const more=[...p.fonts,...f];
    const fonts=round?A.shuffle(more):[p.fonts[0],p.fonts[1],f[0],f[1],A.pick([f[2],...p.fonts.slice(2)])];
    const words=[b.title,b.title,b.tones.join(' · '),p.hint.split(' · ')[0],p.hint.split(' · ').slice(1).join(' · ')];
    const type=fonts.slice(0,5).map((font,i)=>({kind:'type',board:b.id,uid:b.id+'-t'+font+i,font,text:words[i],hex:b.palette[4]}));
    const ids=round?A.shuffle(pick(surfaces)):pick(surfaces);
    const sculpture=round?A.pick(pick(details)):pick(details)[0];
    const textures=[...ids.slice(0,4),sculpture].map((swatch,i)=>({
      kind:'texture',board:b.id,uid:b.id+'-s'+swatch,swatch,seed:swatch*1931+719,
      label:labels[swatch],ratio:i===4?1:[1.14,.82,1.25,.94][i],hex:b.palette[i]
    }));
    return {type,textures};
  }
  return {faces,map,labels,files,samples};
})();
