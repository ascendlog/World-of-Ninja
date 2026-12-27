'use strict';
/* Grafik für Dschungel, Eiswelt und Vulkan. */
const NEW = ['jungle','ice','volcano','spain','paris','moon'];
function background2(theme, cam, t){
  if(THEMES3.includes(theme)) return background3(theme, cam, t);
  const tile = (f, step, draw) => { for(let i = Math.floor(cam*f/step)-1; i*step - cam*f < W+step; i++) draw(i*step - cam*f, i); };
  if(theme==='jungle'){
    gradient('#0d3b33','#2f8a5c','#cfe88f');
    dot(W*.8,66,22,'#fff6b0');
    tile(.12, 170, (a,i)=>{ const h = 120+rnd(i)*70; R(a+60,360-h,16,h,'#1f5c43'); dot(a+68,360-h,48,'#1f5c43'); dot(a+34,378-h,32,'#1f5c43'); dot(a+102,378-h,32,'#1f5c43'); });
    const f = W*.35 - (cam*.06)%(W+200);   // Wasserfall
    R(f,150,46,220,'#8fd8e8aa'); for(let k=0;k<9;k++) R(f+5+(k%3)*14, 150+(k*31+t*90)%200, 4, 22, '#e8fbff');
    tile(.4, 210, (a,i)=>{ R(a+90,120+rnd(i+4)*40,26,260,'#3d2a17'); for(let k=0;k<4;k++) poly('#14492f', a+103,140, a+103+(k-1.5)*70,110+Math.abs(k-1.5)*26, a+103+(k-1.5)*36,166); });
    tile(.6, 130, (a,i)=>{ const l = 40+rnd(i+11)*80; R(a+rnd(i)*80,0,3,l,'#2a6b35'); dot(a+rnd(i)*80+1,l,6,'#3f9b45'); });
  } else if(theme==='ice'){
    gradient('#081833','#2a5f96','#cdeeff');
    for(let i=0;i<30;i++) R(rnd(i)*W, rnd(i+50)*110, 2, 2, '#fff9');
    for(let k=0;k<3;k++){   // Polarlicht
      g.strokeStyle = ['#4dffb055','#5ad8ff44','#c47bff33'][k]; g.lineWidth = 16; g.beginPath();
      for(let a=0;a<=W+20;a+=20) g.lineTo(a, 62+k*22+Math.sin(a/90+t*.6+k*2)*16);
      g.stroke();
    }
    tile(.12, 260, (a,i)=>{ const s = 120+rnd(i)*60; poly('#6e93bd', a,340, a+s,340-s, a+s*2,340); poly('#eef8ff', a+s*.7,340-s*.7, a+s,340-s, a+s*1.3,340-s*.7, a+s*1.1,340-s*.62, a+s*.95,340-s*.72); });
    tile(.35, 110, (a,i)=>{ const b = 320+rnd(i+2)*30; for(let k=0;k<3;k++) poly('#2d5a6e', a+10+k*6,b-k*30, a+40,b-55-k*30, a+70-k*6,b-k*30); poly('#eef8ff', a+28,b-99, a+40,b-115, a+52,b-99); });
  } else {
    gradient('#12040a','#5c1410','#e0641c');
    const v = W*.62 - cam*.04;
    poly('#2a0d10', v-230,340, v-45,130, v+45,130, v+230,340);
    poly('#ff7a1a', v-45,130, v+45,130, v+28,142, v+16,185, v+8,142, v-14,142, v-24,212, v-32,140);
    dot(v,128,22+Math.sin(t*3)*4,'#ffb02e66');
    for(let k=0;k<6;k++){ const f = (t*.12+k/6)%1; dot(v+Math.sin(k*3+t)*18+f*50, 125-f*120, 10+f*30, `rgba(60,40,45,${.6*(1-f)})`); }
    tile(.35, 180, (a,i)=>{ const h = 60+rnd(i)*80; poly('#1c0a0d', a,360, a+30,360-h, a+48,360-h*.7, a+70,360-h*1.15, a+120,360); });
  }
}
function liquid(theme, cam, t){
  if(!['jungle','ice','volcano'].includes(theme)) return;
  const col = {jungle:['#1f7f8a','#6fd0c8'], ice:['#1c5f9e','#9fd8ff'], volcano:['#d63a0a','#ffc02e']}[theme];
  R(0,372,W,H+LIFT-372,col[0]);
  for(let a=-((cam+t*20)%40); a<W+40; a+=40) R(a, 372+Math.sin(t*4+a/30)*2, 22, 4, col[1]);
}
function roofArt(theme, a, ry, rw, bottom, i){
  if(THEMES3.includes(theme)) return roofArt3(theme, a, ry, rw, bottom, i);
  if(theme==='jungle'){
    R(a,ry,rw,bottom-ry, i%2 ? '#6b4426' : '#5c3a22');
    for(let k=0;k<rw/34;k++) dot(a+14+k*33+rnd(i+k)*12, ry+32+rnd(k+i*3)*60, 4+rnd(k)*4, '#8a6238');
    for(let wx=a+30; wx<a+rw-10; wx+=70) R(wx, ry+8, 4, 26+rnd(wx-a)*40, '#2f6b30');
    R(a-4,ry,rw+8,10,'#4fae3c');
    for(let wx=a; wx<a+rw; wx+=14) poly('#4fae3c', wx,ry+9, wx+7,ry+18, wx+14,ry+9);
    R(a-4,ry,rw+8,3,'#8fe05a');
  } else if(theme==='ice'){
    R(a,ry,rw,bottom-ry, i%2 ? '#7fc0e8' : '#6fb0de');
    for(let wy=ry+30; wy<bottom; wy+=30) R(a,wy,rw,2,'#b8e4fb');
    for(let wx=a+20; wx<a+rw-16; wx+=58) poly('#c9ecff88', wx,ry+16, wx+9,ry+16, wx-10,ry+74, wx-19,ry+74);
    R(a-5,ry,rw+10,10,'#fff');
    for(let wx=a+4; wx<a+rw-6; wx+=23) poly('#fff', wx,ry+9, wx+5,ry+17+rnd(wx-a)*9, wx+10,ry+9);
  } else {
    R(a,ry,rw,bottom-ry, i%2 ? '#2b1c22' : '#35212a');
    for(let wx=a+18; wx<a+rw-20; wx+=64){ const y = ry+22+rnd(wx-a+i)*30; poly('#ff6a1a', wx,y, wx+12,y+14, wx+9,y+15, wx-2,y+3); poly('#ffb02e', wx+9,y+15, wx+12,y+14, wx+6,y+34, wx+3,y+32); }
    R(a-3,ry,rw+6,8,'#6a4a52');
    R(a,ry+8,rw,3,'#ff6a1a66');
  }
}
function moverArt(theme, a, m){
  if(THEMES3.includes(theme)) return moverArt3(theme, a, m);
  if(theme==='jungle'){ R(a,m.y,m.w,14,'#8a5a2c'); R(a,m.y,m.w,4,'#4fae3c'); dot(a+7,m.y+8,6,'#c99a5b'); dot(a+m.w-7,m.y+8,6,'#c99a5b'); }
  else if(theme==='ice'){ R(a,m.y,m.w,7,'#fff'); poly('#9fd8ff', a,m.y+7, a+m.w,m.y+7, a+m.w-12,m.y+22, a+14,m.y+19); }
  else { R(a,m.y,m.w,12,'#5a3b44'); poly('#2b1c22', a,m.y+12, a+m.w,m.y+12, a+m.w-18,m.y+26, a+22,m.y+24); R(a+10,m.y+12,m.w-20,3,'#ff6a1a'); }
}
function crumbleArt(theme, a, c, t){
  if(a>W+20 || a+c.w<-20) return;
  const s = c.state==='shake' ? Math.sin(t*70)*2.5 : 0;
  const col = {jungle:['#b07a3c','#6b4426'], ice:['#d8f4ff','#8fc8ea'], volcano:['#7a5560','#3d272e'], spain:['#d2693a','#8f3f22'], paris:['#b5603f','#7a3f2c'], moon:['#9a9ab0','#5d5d74']}[theme] || ['#bbb','#777'];
  R(a+s,c.y,c.w,8,col[0]); poly(col[1], a+s,c.y+8, a+s+c.w,c.y+8, a+s+c.w-14,c.y+20, a+s+16,c.y+17);
  R(a+s+c.w*.35,c.y,2,9,col[1]); R(a+s+c.w*.65,c.y+2,2,9,col[1]);
}
function icicleArt(theme, a, c, t){
  if(a>W+40 || a<-40) return;
  const s = c.state==='shake' ? Math.sin(t*70)*2.5 : 0;
  if(theme==='moon') return meteorArt(a+s, c, t);
  R(a-22,40,44,20, theme==='volcano' ? '#3d272e' : '#cfeeff');
  if(c.y>H+LIFT) return;
  if(theme==='volcano'){ poly('#6a4a52', a+s-9,c.y+4, a+s,c.y, a+s+10,c.y+8, a+s+8,c.y+28, a+s-2,c.y+33, a+s-10,c.y+22); R(a+s-3,c.y+12,3,12,'#ff6a1a'); }
  else { poly('#e8f9ff', a+s-8,c.y, a+s+8,c.y, a+s,c.y+34); poly('#8fd0f5', a+s,c.y, a+s+8,c.y, a+s,c.y+34); }
}
function particles(theme, cam, t){
  if(THEMES3.includes(theme)) return particles3(theme, cam, t);
  if(!NEW.includes(theme)) return;
  for(let i=0;i<26;i++){
    const a = ((rnd(i)*900 - cam*.7 - t*14) % (W+40) + W+40) % (W+40) - 20;
    const fall = (rnd(i+30)*H + t*(16+rnd(i)*26)) % H;
    if(theme==='ice') R(a+Math.sin(t*1.5+i)*10, fall, 3, 3, '#fff');
    else if(theme==='volcano') R(a+Math.sin(t*2+i)*6, H-fall, 3, 3, i%2?'#ffb02e':'#ff6a1a');
    else if(i%3===0) R(a+Math.sin(t*2+i)*14, fall, 6, 3, '#8fe05a');
  }
}
function enemyArt2(e, t){
  if(['bull','vendor','castanet','baguette','cat','alien','saucer'].includes(e.type)) return enemyArt3(e, t);
  const d = e.dir || 1;
  if(e.type==='fish' || e.type==='ember'){
    if(e.hidden){ if(e.warn) for(let k=0;k<3;k++) dot((k-1)*9, H+LIFT-34-e.y-((t*30+k*7)%14), 3, e.type==='ember'?'#ffc02e':'#c8f4ff'); return; }
    if(!e.up) g.scale(1,-1);
    if(e.type==='ember'){ dot(0,0,12,'#ff5a0a'); dot(0,-2,7,'#ffc02e'); poly('#ff8c2a', -9,6, 9,6, Math.sin(t*20)*4,24); R(-6,-6,4,4,'#300'); R(2,-6,4,4,'#300'); }
    else { g.fillStyle='#e8652a'; g.beginPath(); g.ellipse(0,0,10,13,0,0,7); g.fill(); poly('#c23b1a', 0,9, -10,20, 10,20); R(-6,-13,12,6,'#fff'); R(-3,-13,2,6,'#300'); R(2,-13,2,6,'#300'); R(-6,-2,4,4,'#fff'); R(3,-2,4,4,'#fff'); R(-5,-1,2,2,'#000'); R(4,-1,2,2,'#000'); }
    return;
  }
  g.scale(d,1);
  if(e.type==='snake'){
    for(let k=0;k<5;k++) dot(-15+k*7, 3+Math.sin(t*10+k*1.4)*3, 5, k%2?'#6fbf2f':'#4f9b20');
    dot(16,-1,7,'#4f9b20'); R(18,-4,3,3,'#ffd23f'); R(22,1,8,2,'#e33');
  } else if(e.type==='monkey'){
    g.strokeStyle='#5a3717'; g.lineWidth=4; g.beginPath(); g.arc(-12,4,9,0,4.5); g.stroke();
    R(-8,8,6,9,'#5a3717'); R(3,8,6,9,'#5a3717'); R(-9,-4,18,14,'#7a4b22'); R(-4,0,9,9,'#c99a6b');
    dot(0,-10,10,'#7a4b22'); dot(-10,-11,4,'#c99a6b'); dot(10,-11,4,'#c99a6b'); dot(2,-8,7,'#c99a6b'); R(-1,-12,3,3,'#000'); R(5,-12,3,3,'#000');
    const up = e.clock>1.9; R(7,up?-18:-1, 5, up?16:12, '#7a4b22'); if(up) dot(10,-20,5,'#6b4320');
  } else if(e.type==='bat'){
    const f = Math.sin(t*18)*9;
    for(const s of [-1,1]) poly('#5b3a7a', s*5,-2, s*22,-10-f, s*18,3-f/2, s*11,0, s*5,6);
    dot(0,0,8,'#3d2458'); poly('#3d2458', -7,-4, -5,-13, -1,-6); poly('#3d2458', 7,-4, 5,-13, 1,-6);
    R(-4,-3,3,3,'#ff4d4d'); R(2,-3,3,3,'#ff4d4d'); R(-3,3,2,3,'#fff'); R(2,3,2,3,'#fff');
  } else if(e.type==='penguin'){
    const w = Math.sin(t*14)*3;
    g.rotate(.18); g.fillStyle='#1c2433'; g.beginPath(); g.ellipse(0,0,11,16,0,0,7); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.ellipse(3,3,7,11,0,0,7); g.fill();
    R(3,-10,4,4,'#fff'); R(5,-9,2,2,'#000'); poly('#f5a623', 8,-7, 17,-4, 8,-2); R(-7+w,14,8,3,'#f5a623'); R(1-w,14,8,3,'#f5a623'); R(-13,-3+w,5,12,'#1c2433');
  } else if(e.type==='snowman'){
    dot(0,10,13,'#f4fbff'); dot(0,-7,9,'#fff'); R(-8,-20,16,5,'#222'); R(-5,-28,11,9,'#222');
    R(0,-10,3,3,'#000'); R(5,-10,3,3,'#000'); poly('#ff8c2a', 5,-6, 17,-4, 5,-2); R(-9,0,18,4,'#d7263d'); R(1,8,3,3,'#333'); R(1,15,3,3,'#333');
  } else if(e.type==='golem'){
    const s = Math.sin(t*5)*2;
    R(-12+s,10,10,10,'#4a3a40'); R(2-s,10,10,10,'#4a3a40'); R(-14,-10,28,22,'#6b565e'); R(-10,-20,20,12,'#7d666e'); R(-19,-6,7,18,'#5a474e'); R(12,-6,7,18,'#5a474e');
    R(-5,-16,4,4,'#ffc02e'); R(4,-16,4,4,'#ffc02e'); poly('#ff6a1a', -8,-6, 0,2, -3,3, -10,-4); poly('#ff6a1a', 2,0, 9,8, 6,9, 0,3);
    if(e.hp<2) poly('#ffc02e', 6,-9, 0,0, 3,1, 9,-7);
  }
}
function bossArt2(b, t){
  if(['toro','gargoyle','emperor'].includes(b.type)) return bossArt3(b, t);
  const flap = Math.sin(t*9)*12;
  if(b.type==='plant'){
    if(!b.icon){ g.strokeStyle='#2f7a2a'; g.lineWidth=9; g.beginPath(); g.moveTo(0,-b.y-20); g.quadraticCurveTo(26*Math.sin(t*1.7), -b.y/2, 0,-22); g.stroke(); }
    const bite = 5+Math.abs(Math.sin(t*5))*9;
    for(const s of [-1,1]) poly('#3f9b35', s*26,6, s*68,-10+flap/2, s*54,8, s*70,26+flap/2, s*28,18);
    g.fillStyle='#d7263d'; g.beginPath(); g.ellipse(0,-bite,36,22,0,Math.PI,0); g.fill(); g.beginPath(); g.ellipse(0,bite,36,22,0,0,Math.PI); g.fill();
    R(-34,-bite,68,bite*2,'#3a0d0d');
    for(let k=-32;k<30;k+=11){ poly('#fff', k,-bite, k+5,-bite+10, k+10,-bite); poly('#fff', k,bite, k+5,bite-10, k+10,bite); }
    for(const [x,y] of [[-20,-bite-12],[14,-bite-15],[-4,bite+12],[22,bite+8]]) dot(x,y,4,'#ffd9de');
    R(-19,-bite-9,10,8,'#fff'); R(9,-bite-9,10,8,'#fff'); R(-15,-bite-6,4,4,'#000'); R(12,-bite-6,4,4,'#000');
  } else if(b.type==='yeti'){
    R(-22,18,16,14,'#dceaf5'); R(8,18,16,14,'#dceaf5');
    for(const s of [-1,1]){ g.save(); g.translate(s*30,-6); g.rotate(s*(-.3+Math.sin(t*5)*.25)); R(-8,0,16,36,'#eef7ff'); R(-9,32,18,9,'#8fb8d8'); g.restore(); }
    dot(0,4,30,'#f7fcff'); dot(0,-20,22,'#f7fcff');
    for(const s of [-1,1]) poly('#8a9bb0', s*12,-36, s*30,-50, s*24,-28);
    R(-14,-28,28,22,'#8fc0e8'); R(-10,-23,7,6,'#fff'); R(3,-23,7,6,'#fff'); R(-8,-22,4,4,'#123'); R(5,-22,4,4,'#123');
    R(-9,-13,18,7,'#123'); R(-7,-13,4,4,'#fff'); R(3,-13,4,4,'#fff');
    if(b.mode==='low') for(let k=0;k<3;k++){ const w = t*5+k*2.1; text('★', Math.cos(w)*28, -44+Math.sin(w)*7, 15, '#ffd23f'); }
  } else {
    for(const s of [-1,1]) poly('#8a1c12', s*16,-4, s*70,-34-flap, s*64,-6-flap/2, s*52,-12-flap/3, s*44,8, s*32,0, s*20,14);
    g.fillStyle='#c2321c'; g.beginPath(); g.ellipse(0,10,26,24,0,0,7); g.fill(); R(-12,4,24,26,'#f5a623'); for(let k=8;k<30;k+=6) R(-12,k,24,2,'#c2321c');
    R(-21,-34,42,30,'#d63a1f'); R(-14,-12,28,14,'#e0502e');
    for(const s of [-1,1]) poly('#ffe2a0', s*10,-34, s*26,-52, s*20,-30);
    R(-16,-27,10,8,'#ffe066'); R(6,-27,10,8,'#ffe066'); R(-12,-26,3,7,'#000'); R(9,-26,3,7,'#000');
    R(-8,-10,3,3,'#400'); R(5,-10,3,3,'#400'); R(-12,-2,24,5,'#300'); for(let k=-12;k<10;k+=6) poly('#fff', k,-2, k+3,3, k+6,-2);
    if(b.warn) dot(0,6,9,'#ffc02e');
  }
}
