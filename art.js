'use strict';
/* Alles, was nur zeichnet. g = Zeichenfläche, W/H = sichtbarer Ausschnitt. */
const cv = document.getElementById('c'), g = cv.getContext('2d');
const H = 360, LIFT = 40;
let W = 640;
const rnd = i => Math.abs(Math.sin(i*12.9898)*43758.5453)%1;
function R(a,b,c,d,col){ g.fillStyle = col; g.fillRect(Math.round(a),Math.round(b),c,d); }
function dot(a,b,r,col){ g.fillStyle = col; g.beginPath(); g.arc(a,b,r,0,7); g.fill(); }
function poly(col, ...pts){ g.fillStyle = col; g.beginPath(); g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.fill(); }
function text(s,a,b,size,col='#fff',align='center'){
  g.font = `bold ${size}px system-ui,sans-serif`; g.textAlign = align;
  g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#000a'; g.strokeText(s,a,b); g.fillStyle = col; g.fillText(s,a,b);
}
function gradient(c1,c2,c3){
  const gr = g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,c1); gr.addColorStop(.6,c2); gr.addColorStop(1,c3);
  g.fillStyle = gr; g.fillRect(0,0,W,H);
}
function skyline(cam, f, base, col, step, light){
  const off = cam*f;
  for(let i = Math.floor(off/step)-1; i*step - off < W; i++){
    const n = rnd(i), a = i*step - off, h = base + n*90;
    R(a, H-h, step-6, h, col);
    if(n>.7) R(a+step/2-5, H-h-22, 3, 22, col);
    for(let wy = H-h+10; wy < H; wy += 18)
      for(let wx = a+7; wx < a+step-14; wx += 14)
        if((Math.floor(wy*7 + i*13 + (wx-a)*3))%5 < 2) R(wx, wy, 5, 7, light);
  }
}
function background(theme, cam, t){
  if(NEW.includes(theme)) return background2(theme, cam, t);
  if(theme==='ny'){
    gradient('#1b1f3b','#7a4a78','#f08a5d');
    dot(W*.8,62,24,'#fff4c2');
    const s = W*.6 - cam*.04;   // Freiheitsstatue
    R(s-12,200,24,120,'#2f4f5e'); R(s-8,150,16,55,'#4f8c82'); R(s-6,136,12,14,'#4f8c82');
    R(s+8,120,4,40,'#4f8c82'); R(s+5,110,10,10,'#ffd34d');
    skyline(cam,.2, 90, '#2c2a55', 64, '#ffd97a44');
    skyline(cam,.45, 40, '#221f45', 90, '#ffd97a55');
  } else if(theme==='tokyo'){
    gradient('#0b1026','#2a1b4d','#8a3a6a');
    for(let i=0;i<40;i++) R(rnd(i)*W, rnd(i+50)*150, 2, 2, '#fff8');
    dot(W*.22,70,34,'#f4f0ff');
    const f = W*.7 - cam*.03;   // Berg Fuji und roter Turm
    poly('#3b3470', f-190,320, f-30,120, f+30,120, f+190,320);
    poly('#e8e6ff', f-30,120, f+30,120, f+52,148, f+22,140, f,154, f-24,140, f-52,148);
    const s = W*.45 - cam*.08;
    poly('#d7433d', s-34,330, s-3,110, s+3,110, s+34,330); R(s-18,210,36,8,'#fff'); R(s-10,165,20,6,'#fff'); R(s-1,80,2,32,'#d7433d');
    skyline(cam,.25, 60, '#1d1740', 56, '#ff6fb555');
    skyline(cam,.5, 20, '#15112e', 80, '#6fe3ff55');
  } else {
    gradient('#4a90d0','#f6c177','#fbe8b8');
    dot(W*.75,70,30,'#fff3a0');
    const pyr = (f, step, size, lit, dark) => {
      for(let i = Math.floor(cam*f/step)-1; i*step - cam*f < W+size; i++){
        const a = i*step - cam*f + rnd(i)*90, s = size*(.7+rnd(i+9)*.5);
        poly(lit, a-s,330, a,330-s, a,330); poly(dark, a,330-s, a+s,330, a,330);
      }
    };
    pyr(.12, 300, 150, '#d9a864', '#b8854a');
    pyr(.3, 420, 100, '#c99050', '#9e6c38');
    for(let i = Math.floor(cam*.5/260)-1; i*260 - cam*.5 < W+40; i++){   // Palmen
      const a = i*260 - cam*.5 + rnd(i+3)*120;
      R(a,192,7,170,'#7a5230');
      for(const [dx,dy] of [[-38,10],[-26,-14],[0,-24],[26,-14],[38,10]]) poly('#3f7d3a', a+3,194, a+3+dx,194+dy, a+3+dx*.5,194+dy*.5+10);
    }
  }
}
function platforms(L, cam, t){
  L.roofs.forEach(([rx,rw,ry],i)=>{
    const a = rx - cam; if(a>W+20 || a+rw<-20) return;
    const bottom = H+LIFT;
    if(NEW.includes(L.theme)) roofArt(L.theme, a, ry, rw, bottom, i);
    else if(L.theme==='egypt'){
      R(a,ry,rw,bottom-ry, i%2 ? '#c8934f' : '#b98445');
      for(let wy = ry+9, row=0; wy < bottom; wy += 24, row++){
        R(a,wy+23,rw,2,'#8a5f2f');
        for(let wx = a+(row%2?24:0); wx < a+rw; wx += 48) R(wx,wy,2,24,'#8a5f2f');
      }
      for(let wx = a+30; wx < a+rw-20; wx += 96){ R(wx,ry+40,3,14,'#6d4520'); R(wx+7,ry+40,8,3,'#6d4520'); dot(wx+11,ry+51,3,'#6d4520'); }
      R(a-4,ry,rw+8,9,'#efd08f');
    } else if(L.theme==='tokyo'){
      R(a,ry,rw,bottom-ry, i%2 ? '#4a2b4f' : '#33284f');
      for(let wx = a+6; wx < a+rw-8; wx += 62) R(wx,ry+9,7,bottom-ry,'#8e2f3c');
      for(let wy = ry+28; wy < bottom; wy += 46)
        for(let wx = a+22; wx < a+rw-40; wx += 62){ R(wx,wy,36,26,(wy+wx-a+i)%5<2?'#ffe6a8':'#5a5378'); R(wx+17,wy,2,26,'#33202c'); R(wx,wy+12,36,2,'#33202c'); }
      poly('#1f5c63', a-14,ry-3, a-4,ry+9, a+4,ry+13, a+rw-4,ry+13, a+rw+4,ry+9, a+rw+14,ry-3, a+rw,ry, a,ry);
      R(a,ry,rw,5,'#3d8f8a');
    } else {
      R(a,ry,rw,bottom-ry, i%2 ? '#8d4a3b' : '#6f5560');
      R(a-3,ry,rw+6,9,'#c9b8a6');
      for(let wy = ry+22; wy < bottom; wy += 34)
        for(let wx = a+14; wx < a+rw-26; wx += 40){ R(wx,wy,18,22,'#2b2440'); R(wx+2,wy+2,14,9,(wx-a+wy+i)%3<1?'#ffd97a':'#4a5a8a'); }
    }
  });
  const stripe = L.theme==='jungle' ? '#2fae4f' : L.theme==='ice' ? '#4aa8ee' : L.theme==='volcano' ? '#ff6a1a' : L.theme==='egypt' ? '#2b6cb0' : L.theme==='tokyo' ? '#e0529c' : '#d7263d';
  for(const [ax,aw,ay] of L.awnings)
    for(let k = 0; k < aw; k += 12) R(ax-cam+k, ay, 12, 12, k%24 ? '#fff' : stripe);
  for(const m of L.movers){
    const a = m.x - cam; if(a>W || a+m.w<0) continue;
    if(NEW.includes(L.theme)) moverArt(L.theme, a, m);
    else if(L.theme==='ny'){ R(a+6,-20,2,m.y+20,'#ddd8'); R(a+m.w-8,-20,2,m.y+20,'#ddd8'); R(a,m.y,m.w,12,'#e0a526'); R(a,m.y+8,m.w,4,'#333'); }
    else if(L.theme==='tokyo'){ for(let k=0;k<5;k++) dot(a+13+k*17, m.y+11, 13, '#e8e0ff'); R(a,m.y,m.w,10,'#e8e0ff'); }
    else { R(a,m.y,m.w,16,'#d9b36c'); R(a,m.y+12,m.w,4,'#8a5f2f'); R(a+28,m.y+4,14,4,'#8a5f2f'); }
  }
}
function vent(theme, a, ground, phase){
  const on = phase < 1.1, warn = phase > 2.45;
  if(THEMES3.includes(theme)) return vent3(theme, a, ground, phase, on, warn);
  if(theme==='jungle' || theme==='ice'){
    const c = theme==='jungle' ? '#9be03a' : '#d8f4ff';
    g.fillStyle = theme==='jungle' ? '#2c6b2f' : '#7fb8d8'; g.beginPath(); g.arc(a,ground,13,Math.PI,0); g.fill();
    if(on) for(let k=0;k<9;k++) dot(a+Math.sin(k*1.9+phase*14)*5, ground-14-k*10, 8, c+'bb');
    if(warn) dot(a,ground-18-((phase*40)%10),4,c);
  } else if(theme==='ny'){
    R(a-7,ground-20,14,20,'#d7263d'); R(a-10,ground-14,20,6,'#a81d2f'); dot(a,ground-20,7,'#d7263d');
    if(on){ R(a-6,ground-100,12,74,'#6fd0ffcc'); for(let k=0;k<7;k++) dot(a+Math.sin(k*2+phase*20)*10, ground-100+k*4, 5,'#bfe9ff'); }
    if(warn) dot(a,ground-32-((phase*40)%10),3,'#6fd0ff');
  } else if(theme==='tokyo'){
    R(a-12,ground-7,24,7,'#777');
    if(on) for(let k=0;k<9;k++) dot(a+Math.sin(k+phase*12)*4, ground-12-k*10, 9, '#ffffffaa');
    if(warn) dot(a,ground-14-((phase*40)%10),4,'#fff8');
  } else {
    poly('#5a3a1e', a-12,ground-18, a+12,ground-18, a+7,ground, a-7,ground);
    if(on) for(let k=0;k<8;k++){ const s=11-k; dot(a+Math.sin(k*1.7+phase*18)*4, ground-22-k*10, s, k<4?'#ff8c2a':'#ffd23f'); }
    if(warn) dot(a,ground-22,5,'#ff8c2a');
  }
}
function cookie(a,b){
  g.fillStyle = '#ffcc33'; g.beginPath(); g.arc(a,b,9,Math.PI,0); g.quadraticCurveTo(a,b+3,a-9,b); g.fill();
  R(a-1,b-8,2,7,'#b07d10');
}
function flag(a, ground){
  R(a,ground-140,5,140,'#ddd'); R(a+5,ground-140,44,28,'#d7263d'); R(a+20,ground-133,14,14,'#fff');
}
function book(a,y,t,col,shut){
  const open = shut ? 0 : 4 + Math.abs(Math.sin(t*7))*9, flap = Math.sin(t*14)*9;
  for(const d of [-1,1]) poly('#f5efe0', a+d*14,y, a+d*34,y-10-flap, a+d*28,y+4-flap/2);
  R(a-16,y-open-7,32,8,col); R(a-16,y+open,32,8,col); R(a+12,y-open,4,open*2,col);
  R(a-15,y-open+1,27,Math.max(0,open*2-1),'#3a0d0d');
  for(let k = -14; k < 10; k += 6){
    poly('#fff', a+k,y-open+1, a+k+3,y-open+7, a+k+6,y-open+1);
    poly('#fff', a+k,y+open, a+k+3,y+open-6, a+k+6,y+open);
  }
  R(a-9,y-open-6,6,5,'#fff'); R(a+3,y-open-6,6,5,'#fff'); R(a-7,y-open-4,3,3,'#000'); R(a+4,y-open-4,3,3,'#000');
}
function enemyArt(e, a, t, theme){
  const y = e.y, d = e.dir || 1;
  g.save(); g.translate(a, y);
  if(e.hurt>0 && Math.floor(t*20)%2) g.globalAlpha = .35;
  if(e.type==='book'){ book(0,0,t+e.ph,['#c0392b','#2e86c1','#27864a'][e.n%3],e.dead); }
  else if(e.type==='pigeon'){
    g.scale(d,1);
    const body = theme==='egypt' ? '#8a5a3a' : theme==='spain' ? '#f6f6f6' : '#a9b0bd', flap = Math.sin(t*16)*10;
    g.fillStyle = body; g.beginPath(); g.ellipse(0,2,13,8,0,0,7); g.fill();
    poly(body, -11,0, -22,-4, -20,6);
    dot(11,-6,6, theme==='egypt' ? '#e8d2b0' : theme==='spain' ? '#fff' : '#8d96a8');
    R(12,-8,3,3,'#c00'); poly('#f5a623', 16,-6, 23,-3, 16,-2);
    poly('#e6e9ef', -6,0, 6,0, -4,-8-flap);
    if(e.flee && e.loot) cookie(20,3);
  } else if(e.type==='lantern'){
    const col = theme==='egypt' ? '#5fc8c0' : '#e8483f';
    g.fillStyle = col; g.beginPath(); g.ellipse(0,0,12,14,0,0,7); g.fill();
    R(-7,-17,14,4,'#222'); R(-7,13,14,4,'#222');
    R(-7,-5,4,4,'#ffe066'); R(3,-5,4,4,'#ffe066'); R(-6,4,12,4,'#300');
    poly('#ffb02e', -4,17, 4,17, Math.sin(t*9)*4,27);
  } else if(e.type==='ninja'){
    g.scale(d,1);
    const step = Math.sin(t*12)*4;
    R(-9+step,6,7,14,'#2a1f3d'); R(2-step,6,7,14,'#1d1530');
    R(-10,-7,20,15,'#2a1f3d'); R(-10,2,20,4,'#7a3fd1');
    R(-9,-20,18,14,'#1d1530'); R(-5,-16,14,5,'#f1c08f'); R(1,-15,3,3,'#d00'); R(7,-15,3,3,'#d00');
  } else if(e.type==='scarab'){
    g.scale(d,1);
    for(let k=-1;k<=1;k++) R(k*9-1, 4+Math.sin(t*20+k*2)*2, 3, 6, '#123');
    g.fillStyle = '#1f8f86'; g.beginPath(); g.ellipse(-2,0,13,9,0,0,7); g.fill();
    R(-2,-9,2,18,'#0d4c48'); dot(12,1,6,'#146059'); R(12,-2,3,3,'#ffd23f');
  } else if(e.type==='mummy'){
    g.scale(d,1);
    const step = Math.sin(t*6)*3;
    R(-9+step,8,7,14,'#d8cfae'); R(2-step,8,7,14,'#c6bc98');
    R(-10,-9,20,18,'#e4dbbc'); R(-10,-22,19,14,'#e4dbbc');
    R(6,-5,14,6,'#d8cfae');
    for(let k=-19;k<20;k+=6) R(-10,k,20,1,'#9c9272');
    R(-1,-18,11,5,'#222'); R(1,-17,3,3,'#8f3'); R(6,-17,3,3,'#8f3');
  } else enemyArt2(e, t);
  g.restore();
}
function bossArt(b, a, t){
  g.save(); g.translate(a + (b.warn ? Math.sin(t*60)*3 : 0), b.y);
  if(b.inv>0 && Math.floor(t*20)%2) g.globalAlpha = .4;
  const flap = Math.sin(t*9)*12;
  if(b.type==='dictionary'){
    for(const d of [-1,1]) poly('#f5efe0', d*34,-6, d*70,-30-flap, d*62,-8-flap/2, d*72,0, d*34,10);
    R(-36,-30,72,60,'#6b1f2a'); R(28,-26,10,52,'#f5efe0'); for(let k=-22;k<26;k+=6) R(29,k,8,1,'#b8b09a');
    R(-32,-27,56,3,'#ffd23f'); R(-32,24,56,3,'#ffd23f'); text('A – Z',-4,-14,12,'#ffd23f');
    R(-22,-9,14,11,'#fff'); R(4,-9,14,11,'#fff'); R(-17,-5,6,6,'#000'); R(8,-5,6,6,'#000');
    poly('#000', -26,-14, -6,-7, -8,-12); poly('#000', 22,-14, 2,-7, 4,-12);
    R(-24,7,44,14,'#2b0508'); for(let k=-24;k<20;k+=9){ poly('#fff',k,7, k+4,15, k+8,7); poly('#fff',k,21, k+4,14, k+8,21); }
  } else if(b.type==='lanternking'){
    g.fillStyle = '#e8483f'; g.beginPath(); g.ellipse(0,0,36,31,0,0,7); g.fill();
    for(const k of [-20,0,20]) R(k,-27,2,54,'#a8222a');
    R(-22,-34,44,7,'#222'); R(-22,27,44,7,'#222');
    poly('#ffd23f', -18,-34, -18,-50, -9,-41, 0,-52, 9,-41, 18,-50, 18,-34);
    R(-22,-12,14,9,'#ffe066'); R(8,-12,14,9,'#ffe066'); R(-16,-10,5,5,'#000'); R(11,-10,5,5,'#000');
    R(-20,8,40,11,'#300'); for(let k=-18;k<16;k+=10) poly('#fff',k,8, k+4,15, k+8,8);
    for(const d of [-1,1]) poly('#222', d*4,4, d*44,6+flap/3, d*30,-1);
    poly('#ffb02e', -12,34, 12,34, Math.sin(t*9)*8,56);
  } else if(b.type==='pharaoh'){
    poly('#e0a526', -40,30, -30,-26, -16,-36, 16,-36, 30,-26, 40,30, 22,30, 20,6, -20,6, -22,30);
    for(let k=-24;k<30;k+=10){ poly('#2b55a8', -20,-4, -37+(k+24)*.15,k+4, -36+(k+24)*.15,k-1); poly('#2b55a8', 20,-4, 37-(k+24)*.15,k+4, 36-(k+24)*.15,k-1); }
    R(-20,-28,40,52,'#f2c14e'); R(-6,24,12,14,'#2b55a8'); R(-20,-32,40,6,'#2b55a8'); R(-3,-42,6,12,'#d7263d');
    R(-16,-14,13,7,'#fff'); R(3,-14,13,7,'#fff'); R(-11,-13,5,5,'#d00'); R(6,-13,5,5,'#d00');
    R(-18,-19,16,3,'#111'); R(2,-19,16,3,'#111'); R(-10,9,20,5,'#5a2a0a');
  } else bossArt2(b, t);
  g.restore();
}
function shotArt(s, a){
  const k = s.kind;
  if(k==='dictionary'){ R(a-8,s.y-8,16,16,'#f5efe0'); text(s.letter,a,s.y+5,13,'#6b1f2a'); }
  else if(k==='vendor'){ dot(a,s.y,9,'#e8321f'); R(a-4,s.y-11,8,4,'#3f9b35'); dot(a-3,s.y-3,2,'#ff9a8a'); }
  else if(k==='saucer' || k==='emperor'){ dot(a,s.y,9,'#4dff88aa'); dot(a,s.y,5,'#eafff0'); }
  else if(k==='lanternking' || k==='dragon'){ dot(a,s.y,9,'#ff8c2a'); dot(a,s.y,5,'#ffe066'); }
  else if(k==='plant'){ dot(a,s.y,9,'#7fd12a'); dot(a,s.y,4,'#3a6b10'); }
  else if(k==='yeti' || k==='snowman'){ dot(a,s.y,9,'#fff'); dot(a+2,s.y+2,4,'#bfe3ff'); }
  else if(k==='monkey'){ dot(a,s.y,9,'#6b4320'); dot(a-2,s.y-2,2,'#2d1a0a'); dot(a+3,s.y,2,'#2d1a0a'); }
  else { dot(a,s.y,9,'#8a5f2f'); dot(a-2,s.y-2,4,'#c99a5b'); }
}
// [Name, Farbe am Anzug, Farbe als Schrift]
const BELTS = [['Weiß','#c4c4c4'],['Gelb','#ffd23f'],['Orange','#ff8c2a'],['Grün','#2fbf62'],['Blau','#2f7dff'],['Braun','#8a5224','#c98a52'],['Schwarz','#111','#c9c9d9']];
const beltText = i => BELTS[i][2] || BELTS[i][1];
function peter(p, cam, t, belt){
  if(p.inv>0 && Math.floor(t*12)%2) return;
  g.save(); g.translate(Math.round(p.x - cam + p.w/2), Math.round(p.y)); g.scale(p.face,1);
  const run = p.ground && p.vx ? Math.sin(t*16)*6 : 0;
  if(p.dash>0) for(let k=1;k<4;k++) R(-12-k*12,12+k*5,10,3,'#fff8');
  if(p.kick>0){ R(-9,30,8,14,'#e8e8e8'); R(0,25,26,8,'#fff'); R(24,24,8,9,'#f1c08f'); }
  else if(!p.ground){ R(-11,29,9,11,'#fff'); R(3,31,9,9,'#e8e8e8'); }
  else { R(-9+run/2,30,8,14,'#fff'); R(1-run/2,30,8,14,'#e8e8e8'); }
  const bc = BELTS[belt][1];
  R(-11,15,22,18,'#fff'); R(-3,15,6,8,'#f1c08f'); R(-11,26,22,5,bc); R(-4,30,3,8,bc); R(2,30,3,7,bc);
  for(let k=0;k<dan();k++) R(2,31+k*2,3,1,'#ffd23f');   // Dan-Streifen
  R(8,18,p.kick>0?6:9,6,'#f1c08f');
  R(-9,0,18,15,'#f1c08f'); R(-10,-2,20,6,'#3b2314'); R(-10,4,20,4,'#d7263d'); R(-18,5+run/3,9,3,'#d7263d');
  R(3,9,3,3,'#111');
  g.restore();
}
function petals(cam, t){
  for(let i=0;i<22;i++){
    const a = ((rnd(i)*900 - cam*.7 - t*25) % (W+40) + W+40) % (W+40) - 20, b = (rnd(i+30)*H + t*(18+rnd(i)*20)) % H;
    R(a + Math.sin(t*2+i)*8, b, 4, 3, '#ffb7d5');
  }
}
