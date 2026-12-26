'use strict';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const LIFT = 40, H = 360, GRAV = 1700, SPEED = 190, JUMP = -620;
let W = 640, scale = 1;
function resize(){
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  cv.width = w*d; cv.height = h*d;
  scale = Math.min(h*d/H, w*d/480);
  W = cv.width/scale;
}
addEventListener('resize', resize); resize();

/* ---------- Level 1: Dächer von New York ---------- */
// Dächer: [x, Breite, Oberkante]
const ROOFS = [
  [0,520,290],[590,330,290],[990,260,245],[1330,420,285],[1830,200,230],
  [2110,460,280],[2650,240,240],[2970,200,200],[3250,520,280],[3850,260,250],
  [4190,700,290]
];
const AWNINGS = [[2040,60,320]];                 // Markisen = Trampolin
const COOKIES = [[200,240],[240,240],[280,240],[550,190],[700,240],[740,240],[1110,190],[1150,190],
  [1500,235],[1540,235],[1790,150],[1930,180],[2070,170],[2250,230],[2290,230],[2730,190],[3070,150],
  [3400,230],[3440,230],[3480,230],[3960,200],[4350,240],[4400,240]];
const BOOKS = [[760,215],[1430,205],[1620,215],[2300,205],[2460,215],[3420,210],[3620,200],[4500,220],[4620,190]];
const GOAL = 4780, END = 4890;

let p, books, cookies, got, lives, state = 'start', cam = 0, t = 0, check = 0;
function reset(full){
  if(full){
    lives = 5; got = 0; check = 0;
    cookies = COOKIES.map(c=>({x:c[0],y:c[1],on:true}));
    books = BOOKS.map((b,i)=>({x:b[0],y:b[1],bx:b[0],by:b[1],ph:i*1.7,dead:0,vy:0}));
  }
  const roof = ROOFS[check];
  p = {x:roof[0]+40, y:roof[2]-44, w:24, h:44, vx:0, vy:0, face:1, ground:false, kick:0, inv:1.5, coyote:0, buffer:0};
  cam = Math.max(0, p.x - 120);
}
reset(true);

/* ---------- Eingabe ---------- */
const key = {l:false,r:false,j:false,k:false};
function press(n,v){
  if(v && !key[n]){
    if(n==='j') p.buffer = .12;
    if(n==='k' && p.kick<=-.12) p.kick = .25;
  }
  key[n] = v;
}
function begin(){
  if(state==='start' || state==='win' || state==='over'){
    reset(true); state = 'play';
    const el = document.documentElement;
    if(matchMedia('(pointer:coarse)').matches && el.requestFullscreen && !document.fullscreenElement){
      el.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{});
    }
  }
}
for(const n of ['l','r','j','k']){
  const b = document.getElementById(n), ids = new Set();
  const set = ()=>{ b.classList.toggle('on', ids.size>0); press(n, ids.size>0); };
  b.addEventListener('pointerdown', e=>{ e.preventDefault(); begin(); b.setPointerCapture(e.pointerId); ids.add(e.pointerId); set(); });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])
    b.addEventListener(ev, e=>{ ids.delete(e.pointerId); set(); });
  b.addEventListener('contextmenu', e=>e.preventDefault());
}
cv.addEventListener('pointerdown', begin);
const MAP = {ArrowLeft:'l',ArrowRight:'r',ArrowUp:'j',Space:'j',KeyX:'k',KeyK:'k'};
addEventListener('keydown', e=>{ const n = MAP[e.code]; if(n){ e.preventDefault(); begin(); press(n,true); } else if(e.code==='Enter') begin(); });
addEventListener('keyup', e=>{ const n = MAP[e.code]; if(n) press(n,false); });
addEventListener('blur', ()=>{ for(const n in key) key[n] = false; });

/* ---------- Spiellogik ---------- */
const hit = (a,b,c,d,e,f,g,h)=> a<e+g && a+c>e && b<f+h && b+d>f;
function hurt(){
  lives--;
  if(lives<=0){ state = 'over'; return; }
  reset(false);
}
function update(dt){
  t += dt;
  if(state!=='play') return;
  p.inv -= dt; p.kick -= dt; p.buffer -= dt;
  p.coyote = p.ground ? .1 : p.coyote - dt;
  p.vx = ((key.r?1:0) - (key.l?1:0)) * SPEED;
  if(p.vx) p.face = Math.sign(p.vx);
  if(p.buffer>0 && p.coyote>0){ p.vy = JUMP; p.buffer = 0; p.coyote = 0; p.ground = false; }
  p.vy = Math.min(p.vy + GRAV*dt, 800);

  // waagerecht: an Hauswänden stoppen
  p.x = Math.max(0, Math.min(END - p.w, p.x + p.vx*dt));
  for(const [rx,rw,ry] of ROOFS)
    if(hit(p.x,p.y,p.w,p.h, rx,ry,rw,H)) p.x = p.vx>0 ? rx - p.w : rx + rw;
  // senkrecht: auf Dächern landen
  const oldBottom = p.y + p.h;
  p.y += p.vy*dt; p.ground = false;
  ROOFS.forEach(([rx,rw,ry],i)=>{
    if(p.x+p.w>rx && p.x<rx+rw && oldBottom<=ry+1 && p.y+p.h>=ry){
      p.y = ry - p.h; p.vy = 0; p.ground = true; check = Math.max(check,i);
    }
  });
  for(const [ax,aw,ay] of AWNINGS)
    if(p.vy>0 && p.x+p.w>ax && p.x<ax+aw && oldBottom<=ay+1 && p.y+p.h>=ay){ p.y = ay-p.h; p.vy = -720; }
  if(p.y>H+40){ hurt(); return; }

  for(const c of cookies)
    if(c.on && hit(p.x,p.y,p.w,p.h, c.x-10,c.y-10,20,20)){ c.on = false; got++; }

  for(const b of books){
    if(b.dead){ b.vy += GRAV*dt; b.y += b.vy*dt; b.x += b.dead*260*dt; continue; }
    b.x = b.bx + Math.sin(t*1.1 + b.ph)*55;
    b.y = b.by + Math.sin(t*3 + b.ph)*22;
    const kx = p.face>0 ? p.x+p.w : p.x-30;
    if(p.kick>0 && hit(kx,p.y+4,30,p.h-8, b.x-16,b.y-12,32,24)){ b.dead = p.face; b.vy = -300; continue; }
    if(hit(p.x,p.y,p.w,p.h, b.x-13,b.y-10,26,20)){
      if(p.vy>80 && p.y+p.h < b.y+8){ b.dead = p.face; b.vy = -100; p.vy = -420; }  // draufspringen
      else if(p.inv<=0){ hurt(); return; }
    }
  }
  if(p.x + p.w > GOAL) state = 'win';
  cam += (Math.max(0, Math.min(END - W, p.x - W*.38)) - cam) * Math.min(1, dt*8);
}

/* ---------- Zeichnen ---------- */
function R(a,b,c,d,col){ x.fillStyle = col; x.fillRect(Math.round(a),Math.round(b),c,d); }
function skyline(f, base, col, step){
  const off = cam*f;
  for(let i = Math.floor(off/step)-1; i*step - off < W; i++){
    const n = Math.abs(Math.sin(i*12.9898)*43758.5453)%1, a = i*step - off, h = base + n*90;
    R(a, H-h, step-6, h, col);
    if(n>.7) R(a+step/2-5, H-h-22, 3, 22, col);
    for(let wy = H-h+10; wy < H; wy += 18)
      for(let wx = a+7; wx < a+step-14; wx += 14)
        if((Math.floor(wy*7 + i*13 + (wx-a)*3))%5 < 2) R(wx, wy, 5, 7, '#ffd97a55');
  }
}
function background(){
  const g = x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#1b1f3b'); g.addColorStop(.7,'#7a4a78'); g.addColorStop(1,'#f08a5d');
  x.fillStyle = g; x.fillRect(0,0,W,H);
  x.fillStyle = '#fff4c2'; x.beginPath(); x.arc(W*.8,62,24,0,7); x.fill();
  // Freiheitsstatue in der Ferne
  const s = W*.6 - cam*.05;
  R(s-12,200,24,120,'#2f4f5e'); R(s-8,150,16,55,'#4f8c82'); R(s-6,136,12,14,'#4f8c82');
  R(s+8,120,4,40,'#4f8c82'); R(s+5,110,10,10,'#ffd34d');
  skyline(.2, 90, '#2c2a55', 64);
  skyline(.45, 40, '#221f45', 90);
}
function roofs(){
  ROOFS.forEach(([rx,rw,ry],i)=>{
    const a = rx - cam; if(a>W || a+rw<0) return;
    R(a,ry,rw,H+LIFT-ry, i%2 ? '#8d4a3b' : '#6f5560');
    R(a-3,ry,rw+6,9,'#c9b8a6');
    for(let wy = ry+22; wy < H+LIFT; wy += 34)
      for(let wx = a+14; wx < a+rw-26; wx += 40){ R(wx,wy,18,22,'#2b2440'); R(wx+2,wy+2,14,9,(wx-a+wy+i)%3<1?'#ffd97a':'#4a5a8a'); }
  });
  for(const [ax,aw,ay] of AWNINGS)
    for(let k = 0; k < aw; k += 12) R(ax-cam+k, ay, 12, 12, k%24 ? '#fff' : '#d7263d');
}
function cookie(a,b){
  x.fillStyle = '#ffcc33'; x.beginPath(); x.arc(a,b,9,Math.PI,0); x.quadraticCurveTo(a,b+3,a-9,b); x.fill();
  R(a-1,b-8,2,7,'#b07d10');
}
function book(b,i){
  const a = b.x - cam, y = b.y; if(a<-40 || a>W+40) return;
  const col = ['#c0392b','#2e86c1','#27864a'][i%3];
  const open = b.dead ? 0 : 4 + Math.abs(Math.sin(t*7 + b.ph))*9;
  const flap = Math.sin(t*14 + b.ph)*9;
  x.fillStyle = '#f5efe0';
  for(const d of [-1,1]){ x.beginPath(); x.moveTo(a+d*14,y); x.lineTo(a+d*34,y-10-flap); x.lineTo(a+d*28,y+4-flap/2); x.fill(); }
  R(a-16,y-open-7,32,8,col); R(a-16,y+open,32,8,col); R(a+12,y-open,4,open*2,col);
  R(a-15,y-open+1,27,open*2-1,'#3a0d0d');
  x.fillStyle = '#fff';
  for(let k = -14; k < 10; k += 6){
    x.beginPath(); x.moveTo(a+k,y-open+1); x.lineTo(a+k+3,y-open+7); x.lineTo(a+k+6,y-open+1);
    x.moveTo(a+k,y+open); x.lineTo(a+k+3,y+open-6); x.lineTo(a+k+6,y+open); x.fill();
  }
  R(a-9,y-open-6,6,5,'#fff'); R(a+3,y-open-6,6,5,'#fff'); R(a-7,y-open-4,3,3,'#000'); R(a+4,y-open-4,3,3,'#000');
}
function peter(){
  if(p.inv>0 && Math.floor(t*12)%2) return;
  x.save(); x.translate(Math.round(p.x - cam + p.w/2), Math.round(p.y)); x.scale(p.face,1);
  const run = p.ground && p.vx ? Math.sin(t*16)*6 : 0;
  if(p.kick>0){
    R(-9,30,8,14,'#e8e8e8'); R(0,25,26,8,'#fff'); R(24,24,8,9,'#f1c08f');
  } else if(!p.ground){
    R(-11,29,9,11,'#fff'); R(3,31,9,9,'#e8e8e8');
  } else {
    R(-9+run/2,30,8,14,'#fff'); R(1-run/2,30,8,14,'#e8e8e8');
  }
  R(-11,15,22,18,'#fff'); R(-3,15,6,8,'#f1c08f'); R(-11,26,22,5,'#111'); R(-4,30,3,8,'#111'); R(2,30,3,7,'#111');
  R(8,18,p.kick>0?6:9,6,'#f1c08f');
  R(-9,0,18,15,'#f1c08f'); R(-10,-2,20,6,'#3b2314'); R(-10,4,20,4,'#d7263d'); R(-18,5+run/3,9,3,'#d7263d');
  R(3,9,3,3,'#111');
  x.restore();
}
function text(s,y,size,col='#fff'){
  x.font = `bold ${size}px system-ui,sans-serif`; x.textAlign = 'center';
  x.lineWidth = 4; x.strokeStyle = '#000a'; x.strokeText(s,W/2,y); x.fillStyle = col; x.fillText(s,W/2,y);
}
function draw(){
  x.setTransform(scale,0,0,scale,0,(cv.height - H*scale)/2);
  background();
  x.save(); x.translate(0,-LIFT); roofs();
  const gx = GOAL - cam; R(gx,150,5,140,'#ddd'); R(gx+5,150,44,28,'#d7263d'); R(gx+20,157,14,14,'#fff');
  for(const c of cookies) if(c.on) cookie(c.x-cam, c.y + Math.sin(t*4+c.x)*3);
  books.forEach(book);
  peter();
  x.restore();
  x.textAlign = 'left'; x.font = 'bold 18px system-ui,sans-serif'; x.fillStyle = '#fff';
  x.fillText(`❤ ${lives}    🥠 ${got}/${COOKIES.length}`, 14, 28);
  if(state!=='play'){
    R(0,0,W,H,'#0008');
    if(state==='start'){ text('WORLD OF NINJA',120,40,'#ffcc33'); text('Level 1: Peter in New York',158,20); text('Tippen zum Starten',215,22); }
    if(state==='win'){ text('GESCHAFFT!',130,44,'#ffcc33'); text(`Glückskekse: ${got}/${COOKIES.length}`,175,22); text('Tippen für eine neue Runde',220,18); }
    if(state==='over'){ text('K. O.',130,48,'#ff6b6b'); text('Ein Ninja steht wieder auf.',175,20); text('Tippen für neuen Versuch',220,18); }
  }
  if(innerHeight > innerWidth){ x.setTransform(scale,0,0,scale,0,0); text('Bitte Handy quer halten ↻', 40, 26, '#ffcc33'); }
}
let last = 0;
function loop(ms){
  const dt = Math.min(.033, (ms - last)/1000 || 0); last = ms;
  if(!(innerHeight > innerWidth && matchMedia('(pointer:coarse)').matches)) update(dt);
  draw(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
