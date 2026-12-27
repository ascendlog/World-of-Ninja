'use strict';
/* Level-Daten. Ein Eintrag in "parts" = ein Dach: [Lücke davor, Breite, Höhe, Extras]
   (Höhe: kleinere Zahl = weiter oben). Alle Positionen in den Extras sind relativ zum Dach.
   c: [[x, Anzahl, Höhe]] Kekse      e: [[Typ, x, Höhe, Laufbereich]] Gegner
   v: [x] Fontäne/Falle              aw: Trampolin in der Lücke davor
   m: fahrende Plattform in der Lücke davor      arc: Kekse über der Lücke
   k: Anzahl bröckelnder Steine in der Lücke   j: springendes Biest in der Lücke
   ic: [x] Eiszapfen, Felsbrocken oder Meteore von oben   lf: Ballon-Aufzug in der Lücke davor
   Das letzte Dach ist die Boss-Arena. */
function build(def){
  const L = {...def, roofs:[], awnings:[], movers:[], cookies:[], enemies:[], vents:[], crumbles:[], icicles:[]};
  let cx = 0, prevTop = 290;
  def.parts.forEach(([gap,w,top,o={}], i)=>{
    const x0 = cx + gap;
    if(o.aw) L.awnings.push([cx + 24, gap - 24, 320]);
    if(o.m) L.movers.push({min:cx+12, max:x0-106, y:Math.max(top,prevTop), w:94, ph:i});
    if(o.lf) L.movers.push({lift:true, x:cx+gap/2-45, w:90, lo:Math.max(top,prevTop)+20, hi:Math.min(top,prevTop)-20, y:Math.max(top,prevTop)+20, ph:i});
    if(o.arc) for(let k=1;k<=3;k++) L.cookies.push([cx+gap*k/4, Math.min(top,prevTop) - (k===2?95:72)]);
    L.roofs.push([x0,w,top]);
    for(let k=1;k<=(o.k||0);k++){ const s = (gap - o.k*56)/(o.k+1); L.crumbles.push({x:cx+s*k+56*(k-1), y:Math.round(prevTop+(top-prevTop)*k/(o.k+1)), w:56}); }
    if(o.j) L.enemies.push({type:def.theme==='volcano'?'ember':'fish', x:cx+gap/2, h:0, ground:top, range:0});
    for(const dx of o.ic||[]) L.icicles.push(x0+dx);
    for(const [dx,n,h] of o.c||[]) for(let k=0;k<n;k++) L.cookies.push([x0+dx+k*40, top-h]);
    for(const [type,dx,h=0,range=0] of o.e||[]) L.enemies.push({type, x:x0+dx, h, ground:top, range});
    for(const dx of o.v||[]) L.vents.push([x0+dx, top]);
    cx = x0 + w; prevTop = top;
  });
  L.arena = L.roofs[L.roofs.length-1];
  L.end = cx; L.goal = cx - 90;
  return L;
}

const LEVELS = [
build({ name:'New York', theme:'ny', par:150, boss:{name:'Das Riesen-Wörterbuch', type:'dictionary', hp:4, shot:150}, parts:[
  [0,520,290,{c:[[200,2,50]]}],
  [70,330,290,{c:[[110,2,50]], e:[['book',180,75]], arc:true}],
  [70,260,245,{c:[[110,2,55]]}],
  [80,420,285,{c:[[170,2,50]], e:[['book',120,80],['book',310,80]]}],
  [80,200,230,{c:[[80,2,60]]}],
  [80,460,280,{c:[[120,2,50]], e:[['book',190,75]], v:[320]}],
  [80,240,240,{c:[[90,1,50]]}],
  [80,200,200,{c:[[90,1,50]]}],
  [80,520,280,{c:[[120,3,50]], e:[['book',170,70],['pigeon',370,85,90]]}],
  [140,300,270,{aw:true, c:[[120,2,60]]}],
  [80,480,290,{c:[[100,3,50]], e:[['pigeon',230,75,110]], v:[370]}],
  [80,240,240,{c:[[60,3,55]], e:[['book',160,85]]}],
  [240,360,250,{m:true, c:[[150,3,50]]}],
  [80,520,285,{c:[[180,3,50]], e:[['book',140,75],['pigeon',300,85,100],['book',450,65]], v:[390]}],
  [90,260,230,{c:[[80,3,55]], arc:true}],
  [90,400,280,{c:[[110,4,50]], e:[['pigeon',230,80,110],['book',330,70]], v:[300]}],
  [80,780,290],
]}),
build({ name:'Tokio', theme:'tokyo', par:160, boss:{name:'Der Laternenkönig', type:'lanternking', hp:5, shot:165}, parts:[
  [0,480,290,{c:[[180,3,50]]}],
  [80,420,285,{e:[['ninja',260,0,120]], c:[[100,2,50]]}],
  [90,220,240,{c:[[60,2,55]], arc:true}],
  [230,380,250,{m:true, e:[['lantern',210,80]], c:[[140,3,50]]}],
  [80,500,290,{e:[['ninja',260,0,150],['book',180,85]], c:[[80,3,50]], v:[410]}],
  [150,300,270,{aw:true, c:[[90,3,55]]}],
  [80,200,220,{e:[['lantern',110,75]]}],
  [90,480,275,{e:[['ninja',250,0,130],['pigeon',350,90,90]], c:[[120,4,50]]}],
  [250,240,260,{m:true, c:[[60,3,50]]}],
  [90,560,290,{e:[['ninja',200,0,90],['ninja',430,0,90],['lantern',320,90]], c:[[100,2,50],[360,2,50]]}],
  [80,240,230,{v:[140], c:[[50,2,60]]}],
  [220,420,270,{m:true, e:[['book',160,80],['book',300,70]], c:[[120,4,50]]}],
  [80,520,290,{e:[['ninja',250,0,140],['lantern',420,80]], v:[350], c:[[130,3,50]]}],
  [80,780,290],
]}),
build({ name:'Ägypten', theme:'egypt', par:170, boss:{name:'Der Maskenpharao', type:'pharaoh', hp:6, shot:180}, parts:[
  [0,480,290,{c:[[180,3,50]]}],
  [80,520,290,{e:[['scarab',310,0,160]], c:[[120,3,50]]}],
  [90,240,240,{c:[[60,3,55]], arc:true}],
  [80,500,280,{e:[['mummy',300,0,110]], c:[[100,2,50]]}],
  [140,260,270,{aw:true, e:[['book',130,85]]}],
  [250,300,260,{m:true, c:[[80,3,50]]}],
  [80,560,290,{e:[['scarab',210,0,100],['scarab',450,0,100]], v:[325], c:[[100,3,50]]}],
  [90,200,235,{c:[[50,2,55]]}],
  [90,180,205,{c:[[50,2,50]], arc:true}],
  [90,480,280,{e:[['mummy',260,0,120],['pigeon',340,90,100]], v:[420], c:[[90,3,50]]}],
  [240,260,270,{m:true, e:[['lantern',130,90]]}],
  [230,300,260,{m:true, c:[[90,4,50]]}],
  [80,620,290,{e:[['scarab',200,0,90],['mummy',410,0,100],['book',330,95]], v:[520], c:[[120,4,50]]}],
  [80,780,290],
]}),
build({ name:'Dschungel', theme:'jungle', par:180, boss:{name:'Die Beißblume', type:'plant', hp:6, shot:180}, parts:[
  [0,500,290,{c:[[180,3,50]]}],
  [80,480,285,{c:[[110,2,50]], e:[['snake',300,0,140]]}],
  [220,300,270,{k:2, c:[[90,3,50]]}],
  [110,420,280,{j:1, arc:true, c:[[90,2,50]], e:[['monkey',340]]}],
  [150,260,265,{aw:true, c:[[90,3,55]]}],
  [250,380,250,{m:true, e:[['bat',220,85]], c:[[130,3,50]]}],
  [110,520,290,{j:1, e:[['snake',220,0,100],['snake',440,0,90]], v:[330], c:[[100,3,50]]}],
  [90,220,235,{c:[[60,2,55]]}],
  [260,360,260,{k:3, c:[[110,3,50]]}],
  [90,560,285,{e:[['snake',230,0,130],['monkey',450]], c:[[100,4,50]]}],
  [110,300,270,{j:1, arc:true}],
  [80,480,290,{e:[['bat',180,80],['monkey',400]], c:[[90,3,50]]}],
  [220,300,260,{m:true, c:[[90,3,50]]}],
  [80,780,290],
]}),
build({ name:'Eiswelt', theme:'ice', slippery:true, par:185, boss:{name:'Der Yeti', type:'yeti', hp:6, shot:170}, parts:[
  [0,520,290,{c:[[200,3,50]]}],
  [80,520,285,{e:[['penguin',330,0,180]], c:[[110,2,50]]}],
  [90,340,260,{ic:[180], arc:true}],
  [80,560,285,{ic:[250], c:[[110,3,50]], e:[['snowman',450]]}],
  [220,340,270,{m:true, c:[[110,3,50]]}],
  [80,520,290,{e:[['penguin',260,0,150],['bat',420,85]], ic:[340], c:[[120,3,50]]}],
  [220,320,265,{k:2, c:[[90,3,50]]}],
  [150,320,260,{aw:true, c:[[120,2,55]]}],
  [80,620,285,{e:[['penguin',260,0,140],['snowman',500]], c:[[120,3,50]]}],
  [110,360,270,{j:1, e:[['bat',220,80]], c:[[100,3,50]]}],
  [240,320,260,{m:true}],
  [80,600,290,{ic:[190,330,470], c:[[140,6,50]]}],
  [90,420,270,{e:[['snowman',330]], c:[[100,3,50]]}],
  [80,780,290],
]}),
build({ name:'Vulkan', theme:'volcano', par:200, boss:{name:'Der Lavadrache', type:'dragon', hp:8, shot:175}, parts:[
  [0,480,290,{c:[[180,3,50]]}],
  [90,420,280,{e:[['golem',290,0,110]], c:[[90,2,50]]}],
  [110,300,270,{j:1, arc:true, v:[190]}],
  [230,280,260,{k:2, c:[[70,3,50]]}],
  [80,520,285,{e:[['bat',170,80],['golem',350,0,120],['bat',460,65]], c:[[100,3,50]]}],
  [240,300,260,{m:true, e:[['bat',160,90]]}],
  [110,260,245,{j:1, c:[[80,3,55]]}],
  [270,360,270,{k:3, c:[[100,4,50]]}],
  [80,600,290,{e:[['golem',260,0,130]], ic:[390,520], v:[450], c:[[110,3,50]]}],
  [150,300,270,{aw:true, c:[[90,3,55]]}],
  [250,260,255,{m:true}],
  [260,300,270,{k:3, c:[[100,3,50]]}],
  [80,560,290,{e:[['golem',230,0,110],['bat',330,90],['golem',440,0,90]], v:[520], c:[[120,4,50]]}],
  [80,780,290],
]}),
build({ name:'Spanien', theme:'spain', par:195, boss:{name:'El Toro, der Riesenstier', type:'toro', hp:6, shot:0}, parts:[
  [0,520,290,{c:[[200,3,50]]}],
  [80,520,285,{c:[[110,2,50]], e:[['castanet',200,80],['bull',410,0,80]]}],
  [90,280,245,{c:[[80,3,55]], arc:true}],
  [80,520,280,{c:[[100,4,50]], e:[['vendor',430]], v:[240]}],
  [150,300,270,{aw:true, c:[[90,3,55]], e:[['pigeon',150,90,90]]}],
  [230,340,260,{m:true, c:[[110,3,50]]}],
  [80,620,290,{e:[['castanet',200,75],['bull',480,0,90]], c:[[100,4,50]]}],
  [220,300,265,{k:2, c:[[90,3,50]]}],
  [90,560,285,{e:[['pigeon',250,85,100],['castanet',330,70],['vendor',470]], v:[170]}],
  [90,240,235,{c:[[60,3,55]]}],
  [80,640,290,{e:[['bull',340,0,80],['bull',560,0,60]], c:[[90,5,50]]}],
  [260,360,265,{k:3, c:[[110,3,50]]}],
  [80,420,285,{c:[[100,3,50]], e:[['vendor',340]]}],
  [80,780,290],
]}),
build({ name:'Paris', theme:'paris', par:205, boss:{name:'Der Wasserspeier', type:'gargoyle', hp:7, shot:190}, parts:[
  [0,520,290,{c:[[200,3,50]]}],
  [80,500,285,{c:[[100,2,50]], e:[['baguette',200,80],['cat',370,0,140]]}],
  [230,320,225,{lf:true, c:[[110,3,50]]}],
  [80,520,270,{c:[[150,3,50]], e:[['cat',300,0,160],['pigeon',420,90,90]], v:[170]}],
  [90,240,235,{c:[[60,3,55]], arc:true}],
  [250,360,285,{lf:true, e:[['baguette',180,85]], c:[[120,3,50]]}],
  [220,300,260,{k:2, c:[[90,3,50]]}],
  [80,600,285,{e:[['baguette',150,75],['cat',260,0,130],['cat',460,0,130]], c:[[100,4,50]], v:[365]}],
  [240,280,230,{lf:true, c:[[80,3,50]]}],
  [150,320,270,{aw:true, c:[[100,3,50]]}],
  [220,340,260,{m:true, e:[['baguette',170,80]]}],
  [80,620,290,{e:[['baguette',200,70],['cat',300,0,150],['pigeon',450,80,100]], v:[520], c:[[120,4,50]]}],
  [250,320,250,{lf:true, c:[[100,3,50]]}],
  [80,780,290],
]}),
build({ name:'Mond', theme:'moon', low:true, par:220, boss:{name:'Der Sternenkaiser', type:'emperor', hp:9, shot:165}, parts:[
  [0,520,290,{c:[[200,3,60]]}],
  [130,420,280,{arc:true, c:[[90,2,70]], e:[['alien',280,0,140]]}],
  [160,300,240,{c:[[80,3,90]]}],
  [150,480,280,{e:[['saucer',260,110],['alien',360,0,100]], c:[[100,4,60]], ic:[200]}],
  [170,260,250,{c:[[70,3,80]], arc:true}],
  [280,360,270,{m:true, e:[['saucer',180,120]], c:[[110,3,60]]}],
  [140,600,290,{ic:[220,340,460], e:[['alien',430,0,140]], c:[[130,5,60]]}],
  [260,300,265,{k:2, c:[[90,3,80]]}],
  [130,520,280,{e:[['alien',230,0,110],['saucer',340,115],['alien',430,0,100]], c:[[90,4,60]]}],
  [170,240,230,{c:[[60,3,90]]}],
  [180,420,290,{ic:[180,300], c:[[110,4,50]]}],
  [300,320,260,{k:3, c:[[100,3,80]]}],
  [150,500,280,{e:[['saucer',200,110],['alien',340,0,130]], c:[[120,4,60]], v:[450]}],
  [130,780,290],
]}),
];
