'use strict';
/* Grafik für Spanien, Paris und Mond. */
const THEMES3 = ['spain','paris','moon'];
function tiles(cam, f, step, draw){ for(let i = Math.floor(cam*f/step)-1; i*step - cam*f < W+step; i++) draw(i*step - cam*f, i); }
function background3(theme, cam, t){
  if(theme==='spain'){
    gradient('#2f74c0','#f29b5a','#ffe09a');
    dot(W*.22,82,30,'#fff2a8'); dot(W*.22,82,44,'#fff2a833');
    const c = W*.72 - cam*.03;   // Kirche mit vielen Türmen
    for(const [dx,h] of [[-52,120],[-30,165],[-8,190],[16,175],[40,135]]){
      poly('#b0704a', c+dx,300, c+dx+3,300-h, c+dx+9,300-h-16, c+dx+15,300-h, c+dx+18,300);
      dot(c+dx+9,300-h-19,4,'#e8b45a');
      for(let y=300-h+16;y<280;y+=20) R(c+dx+7,y,4,9,'#7a4530');
    }
    R(c-60,262,130,60,'#b0704a');
    R(0,268,W,100,'#2f8fb8');   // Meer
    for(let k=0;k<22;k++) R((rnd(k)*W*1.3 + t*9) % W, 274+rnd(k+40)*46, 16, 2, '#bfeaff99');
    tiles(cam,.2,330,(a,i)=>{   // Hügel mit Windmühlen
      g.fillStyle='#a98a4a'; g.beginPath(); g.ellipse(a+120,335,150,55+rnd(i)*25,0,Math.PI,0); g.fill();
      const x = a+120, y = 232-rnd(i)*22;
      poly('#f7f0e2', x-15,y+52, x-10,y, x+10,y, x+15,y+52); poly('#6b4a30', x-13,y+2, x,y-14, x+13,y+2); R(x-4,y+30,8,12,'#3d5a80');
      for(let k=0;k<4;k++){ const w = t*.9+k*Math.PI/2+i; poly('#5a3d28', x,y+4, x+Math.cos(w)*36, y+4+Math.sin(w)*36, x+Math.cos(w+.22)*36, y+4+Math.sin(w+.22)*36); }
    });
    tiles(cam,.45,120,(a,i)=>{   // weißes Dorf
      const h = 40+rnd(i+5)*55;
      R(a,360-h,88,h,'#f3ebdd'); poly('#c4572f', a-6,360-h, a+44,340-h, a+94,360-h);
      for(let k=0;k<3;k++){ R(a+12+k*26,372-h,10,14,'#3d5a80'); }
    });
  } else if(theme==='paris'){
    gradient('#141a44','#5b4a8a','#f0a090');
    for(let i=0;i<30;i++) R(rnd(i)*W, rnd(i+50)*130, 2, 2, '#fff8');
    dot(W*.82,66,20,'#fff4d6');
    const e = W*.55 - cam*.04;   // Eiffelturm
    const gold = '#e8b45a';
    poly(gold, e-62,330, e-22,210, e-8,120, e-3,62, e+3,62, e+8,120, e+22,210, e+62,330, e+38,330, e+16,250, e-16,250, e-38,330);
    R(e-30,208,60,9,gold); R(e-16,148,32,7,gold); R(e-1,40,2,24,gold);
    for(let k=0;k<7;k++) if(Math.floor(t*3+k*2)%5===0) dot(e+(rnd(k)-.5)*26, 80+k*30, 2.5, '#fff');
    const house = (f, step, base, wall, roof, light) => tiles(cam,f,step,(a,i)=>{
      const h = base+rnd(i)*55, w = step-8;
      R(a,360-h,w,h,wall); poly(roof, a-3,360-h, a+9,340-h, a+w-9,340-h, a+w+3,360-h);
      R(a+14,328-h,8,14,wall); R(a+w-24,330-h,8,12,wall);
      for(let y=370-h;y<360;y+=22) for(let x=a+8;x<a+w-10;x+=18) R(x,y,7,12, Math.floor(y+x-a+i*7)%3===0 ? light : '#2a2548');
    });
    house(.22, 96, 70, '#4a3f6e', '#332c52', '#ffd97a77');
    house(.48, 130, 36, '#332b54', '#241e3e', '#ffd97a');
  } else {
    gradient('#02010a','#0b0a24','#1d1a40');
    for(let i=0;i<90;i++) if(Math.floor(t*2+i)%11) R(rnd(i)*W, rnd(i+200)*290, i%9?1.5:3, i%9?1.5:3, '#fff');
    const x = W*.78, y = 84;   // Erde
    dot(x,y,44,'#2f7ddb'); g.save(); g.beginPath(); g.arc(x,y,44,0,7); g.clip();
    for(const [dx,dy,r] of [[-18,-14,17],[-6,-2,12],[14,18,16],[24,-20,10],[-24,24,9]]) dot(x+dx,y+dy,r,'#3fa85a');
    for(const [dx,dy] of [[-30,-4],[4,-30],[0,30]]) R(x+dx,y+dy,30,5,'#ffffff99');
    dot(x+22,y+14,44,'#02010a66'); g.restore();
    tiles(cam,.14,240,(a,i)=>{ const h = 60+rnd(i)*60; poly('#33324d', a,360, a+70,360-h, a+100,360-h*.8, a+140,360-h*1.1, a+250,360); });
    tiles(cam,.4,300,(a,i)=>{   // Mondstation
      g.fillStyle='#565a7d'; g.beginPath(); g.arc(a+80,335,34+rnd(i)*14,Math.PI,0); g.fill();
      R(a+66,318,8,8,'#6fe3ff'); R(a+84,318,8,8,'#6fe3ff'); R(a+140,262,3,75,'#8a8fb0'); dot(a+141,260,4, Math.floor(t*2+i)%2 ? '#ff4d4d' : '#601515');
    });
  }
}
function roofArt3(theme, a, ry, rw, bottom, i){
  if(theme==='spain'){
    R(a,ry,rw,bottom-ry, i%2 ? '#f4ead8' : '#ecd9b8');
    for(let wx=a+26; wx<a+rw-34; wx+=74){
      g.fillStyle='#33486b'; g.beginPath(); g.arc(wx+11,ry+36,11,Math.PI,0); g.fill(); R(wx,ry+36,22,26,'#33486b');
      R(wx-6,ry+34,6,28,'#2b7bbd'); R(wx+22,ry+34,6,28,'#2b7bbd');
      R(wx-2,ry+62,26,7,'#b5532d'); for(let k=0;k<4;k++) dot(wx+2+k*7,ry+61,3.5,'#e8324a');
    }
    R(a-4,ry,rw+8,8,'#c4572f');
    for(let wx=a; wx<a+rw-6; wx+=13) dot(wx+6,ry+9,6.5, '#a9441f');
    R(a-4,ry,rw+8,3,'#e8835a');
  } else if(theme==='paris'){
    R(a,ry,rw,bottom-ry, i%2 ? '#d9c7a3' : '#c9b38c');
    for(let wy=ry+24; wy<bottom; wy+=52)
      for(let wx=a+18; wx<a+rw-24; wx+=42){
        R(wx,wy,18,32,(wx-a+wy+i)%4<1 ? '#ffd97a' : '#3a3f66'); R(wx+8,wy,2,32,'#efe6cf');
        R(wx-4,wy+24,26,2,'#1d1a22'); for(let k=-4;k<=20;k+=6) R(wx+k,wy+24,2,10,'#1d1a22');
      }
    R(a-5,ry,rw+10,12,'#5f6f8f'); R(a-5,ry,rw+10,3,'#9fb0d0');
    for(let wx=a+8; wx<a+rw; wx+=28) R(wx,ry+3,2,9,'#475572');
  } else {
    R(a,ry,rw,bottom-ry, i%2 ? '#6f6f86' : '#62627a');
    for(let k=0;k<rw/48;k++){ const x = a+22+k*48+rnd(i+k)*14, y = ry+30+rnd(k*3+i)*56, r = 5+rnd(k+i)*9; if(x+r<a+rw){ dot(x,y,r,'#4c4c62'); dot(x+1,y+2,r*.65,'#57576e'); } }
    R(a-3,ry,rw+6,7,'#c2c2d4');
    for(let wx=a; wx<a+rw-8; wx+=17) dot(wx+8,ry+7,4+rnd(wx-a+i)*3,'#c2c2d4');
  }
}
function moverArt3(theme, a, m){
  if(theme==='paris' && m.lift){   // Heißluftballon
    const x = a+m.w/2, y = m.y;
    g.strokeStyle='#e8dcc0'; g.lineWidth=1.5;
    for(const [from,to] of [[-22,8],[22,m.w-8]]){ g.beginPath(); g.moveTo(x+from,y-66); g.lineTo(a+to,y); g.stroke(); }
    g.fillStyle='#d7263d'; g.beginPath(); g.ellipse(x,y-92,34,36,0,0,7); g.fill();
    g.fillStyle='#f4ead8'; g.beginPath(); g.ellipse(x,y-92,19,36,0,0,7); g.fill();
    g.fillStyle='#2b55a8'; g.beginPath(); g.ellipse(x,y-92,7,36,0,0,7); g.fill();
    R(a,y,m.w,18,'#9a6a35'); R(a,y,m.w,5,'#c99a5b'); for(let k=8;k<m.w;k+=12) R(a+k,y+5,3,13,'#7a4f24');
  } else if(theme==='spain'){ R(a,m.y,m.w,12,'#a5682a'); R(a,m.y,m.w,3,'#d99a55'); dot(a+18,m.y+17,8,'#5a3a1e'); dot(a+m.w-18,m.y+17,8,'#5a3a1e'); }
  else if(theme==='paris'){ R(a,m.y,m.w,10,'#475572'); R(a,m.y,m.w,3,'#9fb0d0'); for(let k=6;k<m.w-8;k+=16) poly('#2c3550', a+k,m.y+10, a+k+8,m.y+20, a+k+16,m.y+10); }
  else { R(a,m.y,m.w,10,'#aab0d0'); R(a+8,m.y+10,m.w-16,6,'#5a5f88'); for(let k=0;k<3;k++) dot(a+20+k*27,m.y+21,6,'#6fe3ff99'); }
}
function meteorArt(a, c, t){
  if(c.y>H+LIFT) return;
  if(c.state==='fall') poly('#ff8c2a99', a-8,c.y+8, a,c.y-30-Math.sin(t*30)*6, a+8,c.y+8);
  dot(a,c.y+16,13,'#8a6a5a'); dot(a-4,c.y+12,4,'#5a4034'); dot(a+5,c.y+20,3,'#5a4034');
}
function vent3(theme, a, ground, phase, on, warn){
  if(theme==='spain'){
    R(a-14,ground-10,28,10,'#c9b38c'); R(a-4,ground-22,8,14,'#c9b38c'); R(a-9,ground-25,18,4,'#e8d8b4');
    if(on) for(let k=0;k<9;k++) dot(a+Math.sin(k*2+phase*18)*6, ground-28-k*9, 6, '#8fd8ffcc');
    if(warn) dot(a,ground-30-((phase*40)%10),3,'#8fd8ff');
  } else if(theme==='paris'){
    R(a-9,ground-18,18,18,'#b5603f'); R(a-11,ground-22,22,5,'#7a3f2c');
    if(on) for(let k=0;k<8;k++) dot(a+Math.sin(k+phase*9)*5, ground-28-k*10, 6+k, '#3a3440cc');
    if(warn) dot(a,ground-30-((phase*30)%12),4,'#3a344099');
  } else {
    R(a-14,ground-6,28,6,'#2a7a4a');
    if(on){ R(a-5,ground-100,10,94,'#4dff8877'); for(let k=0;k<8;k++) dot(a+Math.sin(k*2+phase*25)*7, ground-12-k*12, 5,'#c8ffdc'); }
    if(warn) dot(a,ground-12-((phase*40)%10),4,'#4dff88');
  }
}
function particles3(theme, cam, t){
  if(theme==='moon'){
    const f = (t%5)/5; if(f<.12){ const x = W*.6 - f*1400, y = 40+f*500; g.strokeStyle='#ffffffaa'; g.lineWidth=2; g.beginPath(); g.moveTo(x,y); g.lineTo(x+40,y-14); g.stroke(); }
    return;
  }
  for(let i=0;i<20;i++){
    const a = ((rnd(i)*900 - cam*.7 - t*12) % (W+40) + W+40) % (W+40) - 20, b = (rnd(i+30)*H + t*(18+rnd(i)*24)) % H;
    const col = theme==='spain' ? ['#ff3b6b','#ffd23f','#3ff3ff','#4dff88'][i%4] : ['#e8934a','#c4572f'][i%2];
    R(a+Math.sin(t*2+i)*10, b, 4, 3, col);
  }
}
function enemyArt3(e, t){
  const d = e.dir || 1;
  g.scale(d,1);
  if(e.type==='bull'){
    const run = e.mode==='charge' ? Math.sin(t*24)*4 : e.mode==='walk' ? Math.sin(t*8)*2 : 0;
    R(-16+run,6,6,9,'#2b1a12'); R(6-run,6,6,9,'#2b1a12');
    g.fillStyle='#4a2c1c'; g.beginPath(); g.ellipse(-3,-1,19,12,0,0,7); g.fill();
    R(8,-10,14,14,'#3a2216'); poly('#f4ead8', 10,-9, 6,-20, 15,-11); poly('#f4ead8', 19,-9, 26,-20, 23,-7);
    R(16,-6,3,3,'#ff3b3b'); R(17,0,7,5,'#7a5040'); R(-24,-8+run,4,10,'#2b1a12');
    if(e.mode==='scrape') for(let k=0;k<3;k++) dot(-20-k*7, 12-((t*30+k*5)%9), 3, '#e8d8b4aa');
    if(e.hp<2) text('★', 2, -18, 11, '#ffd23f');
  } else if(e.type==='vendor'){
    R(-8,8,6,12,'#2c3550'); R(3,8,6,12,'#2c3550');
    R(-10,-8,20,17,'#2b7bbd'); R(-7,-3,14,14,'#fff'); R(-9,-20,18,13,'#e8b48a'); R(-10,-23,20,6,'#d7263d');
    R(2,-16,3,3,'#000'); R(-2,-11,9,3,'#3b2314');
    const up = e.clock>1.9; R(8,up?-20:-4,5,up?16:12,'#e8b48a'); if(up) dot(11,-23,5,'#e8321f');
  } else if(e.type==='castanet'){
    const o = 2+Math.abs(Math.sin(t*9+e.ph))*7;
    for(const s of [-1,1]){ g.fillStyle='#7a1f1f'; g.beginPath(); g.ellipse(0,s*o,13,8,0,s<0?Math.PI:0,s<0?0:Math.PI); g.fill(); }
    R(-11,-o+1,22,Math.max(0,o*2-2),'#250505');
    for(let k=-10;k<8;k+=6){ poly('#fff', k,-o, k+3,-o+4, k+6,-o); poly('#fff', k,o, k+3,o-4, k+6,o); }
    R(-6,-o-5,4,4,'#fff'); R(2,-o-5,4,4,'#fff'); R(-5,-o-4,2,2,'#000'); R(3,-o-4,2,2,'#000');
    g.strokeStyle='#d7263d'; g.lineWidth=2; g.beginPath(); g.moveTo(-12,0); g.quadraticCurveTo(-20,8,-14,14); g.stroke();
  } else if(e.type==='baguette'){
    const f = Math.sin(t*15)*8;
    for(const s of [-1,1]) poly('#fff', s*5,-6, s*18,-18-f, s*14,-5);
    g.fillStyle='#d99a3d'; g.beginPath(); g.ellipse(0,0,19,8,0,0,7); g.fill();
    for(const k of [-11,-3,5]) poly('#f4cf82', k,-7, k+4,-6, k-1,2, k-4,1);
    R(5,1,13,5,'#4a1c08'); for(let k=6;k<17;k+=4) poly('#fff', k,1, k+2,4, k+4,1);
    R(9,-5,4,4,'#fff'); R(11,-4,2,2,'#000');
  } else if(e.type==='cat'){
    g.strokeStyle='#14101c'; g.lineWidth=4; g.beginPath(); g.moveTo(-12,0); g.quadraticCurveTo(-24,-4,-18+Math.sin(t*5)*4,-16); g.stroke();
    const run = Math.sin(t*16)*3;
    R(-11+run,3,4,8,'#14101c'); R(6-run,3,4,8,'#14101c');
    g.fillStyle='#221b2e'; g.beginPath(); g.ellipse(-2,1,12,7,0,0,7); g.fill();
    dot(10,-4,7,'#221b2e'); poly('#221b2e', 4,-8, 6,-16, 10,-10); poly('#221b2e', 11,-10, 16,-16, 16,-7);
    R(9,-6,3,3,'#ffe23b'); R(14,-6,2,3,'#ffe23b');
  } else if(e.type==='alien'){
    const step = Math.sin(t*9)*3;
    R(-8+step,8,6,9,'#2f9b57'); R(3-step,8,6,9,'#2f9b57'); R(-9,-3,18,13,'#8a8fd0');
    g.fillStyle='#5fd37a'; g.beginPath(); g.ellipse(0,-10,12,10,0,0,7); g.fill();
    for(const s of [-1,1]){ R(s*7-1,-26,2,9,'#5fd37a'); dot(s*7,-26,3,'#ff7ab8'); }
    dot(1,-11,4,'#000'); dot(9,-11,3,'#000'); R(0,-13,2,2,'#fff'); R(8,-13,2,2,'#fff');
  } else {
    g.fillStyle='#9fd8ff'; g.beginPath(); g.arc(0,-3,8,Math.PI,0); g.fill();
    g.fillStyle='#aab0d0'; g.beginPath(); g.ellipse(0,1,16,6,0,0,7); g.fill();
    for(let k=-1;k<=1;k++) dot(k*9,2,2.2, Math.floor(t*6+k+3)%2 ? '#4dff88' : '#ff4d4d');
    dot(0,-5,3,'#2f9b57');
  }
}
function bossArt3(b, t){
  const flap = Math.sin(t*9)*12;
  if(b.type==='toro'){
    g.scale(b.dir>0 ? 1 : -1, 1);
    const run = b.mode==='dive' ? Math.sin(t*24)*6 : 0;
    R(-30+run,14,12,18,'#1c100a'); R(10-run,14,12,18,'#1c100a');
    g.fillStyle='#3a2014'; g.beginPath(); g.ellipse(-6,0,36,24,0,0,7); g.fill();
    R(12,-22,28,30,'#2b170e');
    poly('#f4ead8', 16,-20, 0,-44, 28,-24); poly('#f4ead8', 32,-20, 52,-44, 42,-14);
    R(20,-13,7,6,'#ffe066'); R(32,-13,7,6,'#ffe066'); R(23,-12,3,4,'#d00'); R(35,-12,3,4,'#d00'); poly('#111', 18,-18, 30,-13, 30,-16); poly('#111', 42,-18, 31,-13, 31,-16);
    R(24,-1,18,11,'#8a5a48'); R(27,3,3,3,'#200'); R(36,3,3,3,'#200');
    g.strokeStyle='#ffd23f'; g.lineWidth=2.5; g.beginPath(); g.arc(33,12,5,0,Math.PI); g.stroke();
    R(-46,-14+run,6,22,'#1c100a');
    if(b.warn) for(let k=0;k<3;k++) dot(46+k*7, 4-((t*34+k*6)%12), 4, '#fff9');
    if(b.mode==='low') for(let k=0;k<3;k++){ const w = t*5+k*2.1; text('★', 24+Math.cos(w)*24, -40+Math.sin(w)*6, 15, '#ffd23f'); }
  } else if(b.type==='gargoyle'){
    for(const s of [-1,1]) poly('#5a5f70', s*16,-6, s*70,-36-flap, s*62,-6-flap/2, s*50,-14-flap/3, s*44,8, s*32,0, s*18,14);
    g.fillStyle='#8a90a0'; g.beginPath(); g.ellipse(0,8,24,24,0,0,7); g.fill();
    R(-19,-32,38,28,'#9ba1b0'); poly('#6c7282', -19,-28, -30,-50, -8,-32); poly('#6c7282', 19,-28, 30,-50, 8,-32);
    R(-14,-23,10,7,'#ff8c2a'); R(4,-23,10,7,'#ff8c2a'); R(-10,-22,3,5,'#300'); R(7,-22,3,5,'#300');
    R(-13,-13,26,8,'#2a2e3a'); for(let k=-12;k<10;k+=7) poly('#fff', k,-13, k+3,-7, k+6,-13);
    for(const s of [-1,1]){ R(s*14-6,28,12,8,'#6c7282'); }
    poly('#777d8d', -10,2, 4,12, -3,22);
  } else {
    g.fillStyle='#9fd8ff88'; g.beginPath(); g.arc(0,-6,28,Math.PI,0); g.fill();
    dot(0,-14,14,'#5fd37a'); dot(-5,-16,4,'#000'); dot(6,-16,4,'#000'); R(-5,-8,11,3,'#14401f');
    poly('#ffd23f', -13,-25, -13,-40, -6,-32, 0,-43, 6,-32, 13,-40, 13,-25);
    g.fillStyle='#8a8fc0'; g.beginPath(); g.ellipse(0,8,50,17,0,0,7); g.fill();
    g.fillStyle='#b9bee8'; g.beginPath(); g.ellipse(0,3,44,10,0,0,7); g.fill();
    for(let k=-3;k<=3;k++) dot(k*13,12,4, Math.floor(t*7+k+7)%3 ? '#4dff88' : '#ff4df0');
    poly('#4dff8855', -16,22, 16,22, 26,42+Math.sin(t*12)*4, -26,42+Math.sin(t*12)*4);
  }
}
