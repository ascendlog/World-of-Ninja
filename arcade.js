'use strict';
/* Startseite und Stage-Auswahl im 80er-Arcade-Stil, mit eigener 5×7-Pixelschrift. */
const FONT = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14], D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16], G:[14,17,16,23,17,17,15], H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14], J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,21,19,17,17,17], O:[14,17,17,17,17,17,14], P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14], V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 2:[14,17,1,2,4,8,31], 3:[31,2,4,2,1,17,14],
  4:[2,6,10,18,31,2,2], 5:[31,16,30,1,1,17,14], 6:[6,8,16,30,17,17,14], 7:[31,1,2,4,8,8,8],
  8:[14,17,17,14,17,17,14], 9:[14,17,17,15,1,2,12],
  '!':[4,4,4,4,4,0,4], '?':[14,17,1,2,4,0,4], '.':[0,0,0,0,0,0,4], ':':[0,4,0,0,0,4,0], '+':[0,4,4,31,4,4,0],
  '◀':[1,3,7,15,7,3,1], '▲':[4,4,14,14,31,31,0], '©':[14,17,23,21,23,17,14], '-':[0,0,0,14,0,0,0]
};
// z = Größe eines Pixels; col = eine Farbe oder eine Farbe je Zeile
function pix(s, x0, y0, z, col, align='center'){
  s = String(s).toUpperCase();
  const w = s.length*6*z - z;
  let a = align==='center' ? x0 - w/2 : align==='right' ? x0 - w : x0;
  for(const ch of s){
    const base = {'Ä':'A','Ö':'O','Ü':'U'}[ch], rows = FONT[base||ch];
    if(base){   // Umlaut-Punkte über dem vollen Großbuchstaben
      g.fillStyle = Array.isArray(col) ? col[0] : col;
      g.fillRect(a+z, y0-2*z, z, z); g.fillRect(a+3*z, y0-2*z, z, z);
    }
    if(rows) for(let r=0;r<7;r++){
      g.fillStyle = Array.isArray(col) ? col[r] : col;
      for(let c=0;c<5;c++) if(rows[r] & (16>>c)) g.fillRect(a+c*z, y0+r*z, z+.25, z+.25);
    }
    a += 6*z;
  }
}
const six = n => String(n).padStart(6,'0');
const blink = hz => Math.floor(t*hz)%2===0;
function space(){
  R(0,0,W,H,'#05010f');
  for(let i=0;i<70;i++){
    const a = ((rnd(i)*W - t*(8+rnd(i+7)*30)) % W + W) % W, s = rnd(i+3)>.85 ? 3 : 2;
    if(Math.floor(t*3+i)%9) R(a, rnd(i+90)*H, s, s, ['#fff','#6ff','#f6c','#ff6'][i%4]);
  }
}
function neonGrid(){
  const y0 = 290;
  R(0,y0,W,H-y0,'#12022a');
  g.strokeStyle = '#ff2fd099'; g.lineWidth = 1.5;
  for(let i=-16;i<=16;i++){ g.beginPath(); g.moveTo(W/2+i*28,y0); g.lineTo(W/2+i*100,H); g.stroke(); }
  for(let k=0;k<6;k++){ const f = (k + (t*1.2)%1)/6; R(0, y0+f*f*(H-y0), W, 1.5, '#ff2fd099'); }
  R(0,y0,W,3,'#3ff3ff');
}
function crt(){   // Bildröhren-Zeilen und dunkle Ecken
  g.fillStyle = '#0004'; for(let y=0;y<H;y+=3) g.fillRect(0,y,W,1);
  const gr = g.createRadialGradient(W/2,H/2,H*.5, W/2,H/2, Math.max(W,H)*.7);
  gr.addColorStop(0,'#0000'); gr.addColorStop(1,'#000c'); g.fillStyle = gr; g.fillRect(0,0,W,H);
}
function scoreHeader(){
  const bests = LEVELS.map((_,i)=>best(i)||0);
  pix('1UP', 30, 10, 2, '#ff3b3b', 'left'); pix(six(bests.reduce((a,b)=>a+b,0)), 30, 30, 2, '#fff', 'left');
  pix('HIGH SCORE', W/2, 10, 2, '#ff3b3b'); pix(six(Math.max(...bests)), W/2, 30, 2, '#fff');
  pix('GURT', W-30, 10, 2, '#ff3b3b', 'right'); pix(BELTS[belt()][0], W-30, 30, 2, beltText(belt()), 'right');
}
function logo(){
  const y = 100 + Math.sin(t*2)*3;
  pix('WORLD OF', W/2+3, 63, 4, '#7b1fa2'); pix('WORLD OF', W/2, 60, 4, '#3ff3ff');
  for(let d=10; d>0; d-=2) pix('NINJA', W/2+d, y+d, 12, d>4 ? '#2a0a6b' : '#8a1fa8');
  pix('NINJA', W/2, y, 12, ['#fffbc4','#ffe23b','#ffc21f','#ff9a1f','#ff6a2a','#ff3d6e','#ff2fd0']);
}
function scoreTable(list){
  const c = W/2;
  pix('BEST OF NINJA', c, 58, 3, '#ffe23b');
  pix('RANG', c-175, 90, 2, '#aaa', 'left'); pix('PUNKTE', c-75, 90, 2, '#aaa', 'left'); pix('STAGE', c+55, 90, 2, '#aaa', 'left');
  list.forEach((s,n)=>{
    const col = ['#ff3b3b','#ff9a1f','#ffe23b','#4dff88','#3ff3ff'][n], y = 112+n*19;
    pix(`${n+1}.`, c-163, y, 2, col, 'left'); pix(six(s.p), c-75, y, 2, col, 'left'); pix(LEVELS[s.i].name, c+55, y, 2, col, 'left');
  });
}
function runner(a, face, kick){
  g.save(); g.translate(a, 246); g.scale(1.5,1.5);
  peter({x:-12, y:0, w:24, face, ground:true, vx:1, inv:0, kick:kick?1:0, dash:0}, 0, t, belt());
  g.restore();
}
function chaser(a, n){
  g.save(); g.translate(a, 282 + Math.sin(t*5+n*2)*8); g.scale(1.3,1.3);
  book(0,0,t+n,['#c0392b','#2e86c1','#27864a'][n%3]); g.restore();
}
function attract(){   // erst jagen die Bücher Peter, dann jagt Peter die Bücher
  const c = ((t-since)/10) % 1, run = (c%.5)*2*(W+420);
  if(c<.5){ runner(run-60, 1); for(let n=0;n<3;n++) chaser(run-160-n*60, n); }
  else { for(let n=0;n<3;n++) chaser(W+60+n*60-run, n); runner(W+270-run, -1, blink(3)); }
}
function soundSwitch(){
  pix(save.mute ? 'TON: AUS' : 'TON: AN', W-22, 340, 1.5, save.mute ? '#999' : '#4dff88', 'right');
  spots.push({x:W-110, y:316, w:110, h:44, fn:toggleSound});
}
function titleScreen(){
  space(); neonGrid();
  const list = LEVELS.flatMap((_,i)=>(save.scores[i]||[]).map(s=>({p:s.p, i}))).sort((a,b)=>b.p-a.p).slice(0,5);
  if(list.length && Math.floor((t-since)/6)%2) scoreTable(list); else logo();
  if(blink(2)) pix('DRÜCK START', W/2, 216, 3, '#fff');
  attract();
  pix('© 2026 WORLD OF NINJA', W/2, 340, 1.5, '#6ff');
  crt(); scoreHeader(); soundSwitch();
  spots.push({x:0, y:0, w:W, h:H, fn:()=>{ goFull(); setState('menu'); }});
}
function selectScreen(){
  space();
  pix('WÄHLE DEINE STAGE', W/2+2, 24, 3, '#8a1fa8'); pix('WÄHLE DEINE STAGE', W/2, 22, 3, '#3ff3ff');
  const cw = 150, x0 = W/2 - cw*1.5 - 8, next = Math.min(save.done, LEVELS.length-1);
  const colors = ['#ff2fd0','#3ff3ff','#ffe23b','#4dff88','#8fc8ff','#ff6a2a','#ffb02e','#ff7ab8','#c9c9ff'];
  LEVELS.forEach((lv,i)=>{
    const a = x0 + (i%3)*(cw+8), y = 50 + Math.floor(i/3)*74, tx = a+52, open = i<=save.done;
    const col = open ? colors[i] : '#555';
    R(a,y,cw,68, i===next && blink(3) ? '#fff' : col); R(a+3,y+3,cw-6,62,'#0b0524');
    for(const [cx,cy] of [[a,y],[a+cw-3,y],[a,y+65],[a+cw-3,y+65]]) R(cx,cy,3,3,'#05010f');
    pix(`STAGE ${i+1}`, tx, y+9, 1.5, col, 'left');
    pix(lv.name, tx, y+28, 1.5, '#fff', 'left');
    if(!open){ pix('?', a+27, y+20, 4, '#555'); pix('GESPERRT', tx, y+48, 1.5, '#888', 'left'); return; }
    g.save(); g.translate(a+27, y+35); g.scale(.3,.3);
    bossArt({type:lv.boss.type, y:0, inv:0, warn:false, icon:true}, 0, t); g.restore();
    pix(best(i)===undefined ? '------' : six(best(i)), tx, y+48, 1.5, '#ffe23b', 'left');
    spots.push({x:a, y, w:cw, h:68, fn:()=>start(i)});
  });
  pix(`GÜRTEL: ${BELTS[belt()][0]}` + (dan() ? ` ${dan()}. DAN` : ''), W/2, 276, 2, beltText(belt()));
  const hint = belt()<6 ? ['STAGE 1 SCHAFFEN: GELBGURT + SPRUNGKICK', 'SPRUNGKICK: IN DER LUFT TRITT',
       'DOPPELSPRUNG: ZWEIMAL ▲', 'STAGE 4 SCHAFFEN: BLAUGURT + 6 LEBEN',
       'STAGE 5 SCHAFFEN: BRAUNGURT + LANGER TRITT', 'STAGE 6 SCHAFFEN: SCHWARZGURT + KEKS-MAGNET'][belt()]
    : save.done<LEVELS.length ? `STAGE ${save.done+1} SCHAFFEN: ${dan()+1}. DAN` : 'ALLE STAGES GESCHAFFT! JAG DEN REKORD!';
  pix(hint, W/2, 300, 1.5, '#ddd');
  pix('◀ ZURÜCK', W/2, 328, 2, '#ff3b3b');
  spots.push({x:W/2-70, y:318, w:140, h:36, fn:()=>setState('title')});
  crt(); soundSwitch();
}
