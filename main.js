'use strict';
/* Spiellogik, Eingabe, Punkte und Menüs. */
const GRAV = 1700, SPEED = 190, JUMP = -620, KEY = 'world-of-ninja';
const PTS = {cookie:100, enemy:200, boss:2000, time:10, allCookies:1000, noLoss:1000, life:-500, missed:-50};
const coarse = matchMedia('(pointer:coarse)').matches;
let scale = 1, offY = 0, dpr = 1;
function resize(){
  const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = w*dpr; cv.height = h*dpr;
  scale = Math.min(h*dpr/H, w*dpr/480);
  W = cv.width/scale; offY = (cv.height - H*scale)/2;
}
addEventListener('resize', resize); resize();

/* ---------- Spielstand (bleibt auf dem Gerät) ---------- */
let save = {done:0, scores:[]};
try{ const s = JSON.parse(localStorage.getItem(KEY)); if(s && Array.isArray(s.scores)) save = s; }catch(e){}
function persist(){ try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch(e){} }
Snd.setMuted(!!save.mute);
function toggleSound(){ save.mute = !save.mute; Snd.setMuted(save.mute); persist(); }
const best = i => save.scores[i]?.[0]?.p;
const belt = () => Math.min(6, save.done);
const dan = () => Math.max(0, Math.min(save.done, LEVELS.length) - 6);   // Stufen über dem Schwarzgurt

/* ---------- Zustand ---------- */
let state = 'title', since = 0, t = 0;
let L, li = 0, p, lives, got, kills, lost, time, check, cam = 0, crumbles, icicles, enemies, cookies, shots, pops, boss, result;
function setState(s){
  state = s; since = t;
  document.body.classList.toggle('playing', s==='play');
  if(s!=='play') releaseAll();
}
function newBoss(){
  return {...L.boss, max:L.boss.hp, x:L.arena[0]+540, y:120, mode:'wait', clock:0, shotClock:0, inv:0, warn:false, dead:false, vy:0};
}
function load(i){
  li = i; L = LEVELS[i];
  lives = belt()>=4 ? 6 : 5; got = kills = lost = time = check = 0;
  cookies = L.cookies.map(c=>({x:c[0], y:c[1], on:true}));
  enemies = L.enemies.map((e,n)=>{
    const size = {book:[26,20], pigeon:[24,18], lantern:[22,28], ninja:[22,40], scarab:[30,18], mummy:[22,44],
      snake:[34,16], monkey:[24,34], fish:[20,22], ember:[20,22], bat:[26,18], penguin:[22,32], snowman:[26,40], golem:[28,40],
      bull:[40,30], vendor:[24,40], castanet:[26,20], baguette:[32,16], cat:[28,20], alien:[24,34], saucer:[30,16]}[e.type];
    const walk = ['ninja','scarab','mummy','snake','penguin','golem','bull','cat','alien'].includes(e.type);
    const stand = ['monkey','snowman','vendor'].includes(e.type);
    const roof = L.roofs.find(r=>e.x>=r[0] && e.x<=r[0]+r[1]) || [e.x-100, 200];
    const lo = roof[0]+24, hi = roof[0]+roof[1]-24;
    const y = walk || stand ? e.ground - size[1]/2 : e.ground - e.h;
    return {...e, n, lo, hi, mode:'walk', w:size[0], hh:size[1], walk, x:e.x, y, bx:e.x, by:y, ph:n*1.7, dir:n%2?1:-1, hp:['mummy','golem','bull'].includes(e.type)?2:1, clock:1.2, hurt:0, dead:0, vy:0, flee:false, gone:false};
  });
  for(const m of L.movers){ if(m.lift) m.y = m.lo; else m.x = m.min; }
  boss = newBoss(); pops = [];
  respawn();
}
function respawn(){
  const roof = L.roofs[check];
  p = {x:roof[0]+40, y:roof[2]-44, w:24, h:44, vx:0, vy:0, face:1, ground:true, on:null, air:true, dashReady:true, dash:0, kick:0, inv:1.5, coyote:0, buffer:0};
  shots = [];
  for(const e of enemies) if(!e.dead){   // Stier zurück, Werfer laden neu
    if(e.type==='bull'){ e.x = e.bx; e.mode = 'walk'; }
    if(['monkey','snowman','vendor','saucer'].includes(e.type)) e.clock = 0;
  }
  crumbles = L.crumbles.map(c=>({...c, y0:c.y, state:'ok', t:0, vy:0}));
  icicles = L.icicles.map(x=>({x, y:60, state:'hang', t:0, vy:0}));
  cam = Math.max(0, Math.min(L.end - W, p.x - W*.38));
}
function goFull(){
  const el = document.documentElement;
  if(coarse && el.requestFullscreen && !document.fullscreenElement)
    el.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{});
}
function start(i){ load(i); setState('play'); goFull(); }

/* ---------- Eingabe ---------- */
const key = {l:false,r:false,j:false,k:false}, fingers = {};
function press(n,v){
  if(v && !key[n] && state==='play'){
    if(n==='j') p.buffer = .12;
    if(n==='k' && p.kick<=-.12){
      p.kick = .25; Snd.fx('kick');
      if(!p.ground && p.dashReady && belt()>=1){ p.dash = .22; p.dashReady = false; }   // Sprungkick (Gelbgurt)
    }
  }
  key[n] = v;
}
function releaseAll(){ for(const n in key){ key[n] = false; fingers[n]?.clear(); document.getElementById(n)?.classList.remove('on'); } }
for(const n of ['l','r','j','k']){
  const b = document.getElementById(n), ids = fingers[n] = new Set();
  const set = ()=>{ b.classList.toggle('on', ids.size>0); press(n, ids.size>0); };
  b.addEventListener('pointerdown', e=>{ e.preventDefault(); b.setPointerCapture(e.pointerId); ids.add(e.pointerId); set(); });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])
    b.addEventListener(ev, e=>{ ids.delete(e.pointerId); set(); });
  b.addEventListener('contextmenu', e=>e.preventDefault());
}
let spots = [], downId = null, downAt = 0;
cv.addEventListener('pointerdown', e=>{ downId = e.pointerId; downAt = t; });
cv.addEventListener('pointerup', e=>{
  if(e.pointerId!==downId || downAt < since) return;   // nur Tipper, die auf diesem Bildschirm begonnen haben
  downId = null;
  const a = e.clientX*dpr/scale, b = (e.clientY*dpr - offY)/scale;
  const s = spots.find(s=>a>=s.x && a<=s.x+s.w && b>=s.y && b<=s.y+s.h);
  if(s){ s.fn(); Snd.fx('select'); }
});
const MAP = {ArrowLeft:'l',ArrowRight:'r',ArrowUp:'j',Space:'j',KeyX:'k',KeyK:'k'};
addEventListener('keydown', e=>{
  const n = MAP[e.code];
  if(n){ e.preventDefault(); press(n,true); }
  if(e.code==='KeyM') toggleSound();
  if(e.code==='Escape') state==='play' ? setState('pause') : state==='pause' && setState('play');
  if(e.code==='Enter'){
    if(state==='title') setState('menu');
    else if(state==='menu') start(Math.min(save.done, LEVELS.length-1));
    else if(state==='pause') setState('play');
    else if(state==='over') start(li);
    else if(state==='result') setState('menu');
  }
  if(state==='menu' && /^Digit[1-9]$/.test(e.code)){ const i = +e.code.slice(5)-1; if(i<=save.done) start(i); }
});
addEventListener('keyup', e=>{ const n = MAP[e.code]; if(n) press(n,false); });
addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', ()=>{ if(document.hidden && state==='play') setState('pause'); });

/* ---------- Spiellogik ---------- */
const hit = (a,b,c,d,e,f,gg,h)=> a<e+gg && a+c>e && b<f+h && b+d>f;
function pop(x,y,s,col='#fff'){ pops.push({x,y,s,col,life:1}); }
function hurt(){
  lives--; lost++; Snd.fx('hurt');
  if(lives<=0){ setState('over'); return; }
  respawn();
  if(!boss.dead) boss = newBoss();
  pop(p.x+12, p.y-10, `${PTS.life}`, '#ff6b6b');
}
function attack(){
  const r = belt()>=5 ? 18 : 0;   // Braungurt: längerer Tritt
  return p.face>0 ? [p.x+4, p.y+4, p.w+28+r, p.h-4] : [p.x-30-r, p.y+4, p.w+26+r, p.h-4];
}
function throwAt(e){
  Snd.fx('shot');
  const x0 = e.x + e.dir*14;
  if(e.type==='saucer'){   // Laser in Richtung Peter
    const angle = Math.atan2(p.y+22 - e.y, p.x+12 - e.x);
    shots.push({kind:'saucer', x:e.x, y:e.y+8, vx:Math.cos(angle)*160, vy:Math.sin(angle)*160, life:3, floor:e.ground+20});
  } else if(e.type==='monkey' || e.type==='vendor'){   // Kokosnuss oder Tomate im Bogen
    const y0 = e.y-16, T = .95, fall = 600;
    shots.push({kind:e.type, x:x0, y:y0, vx:(p.x+12-x0)/T, vy:(p.y+22-y0 - fall*T*T/2)/T, g:fall, life:3, floor:e.ground+10});
  } else shots.push({kind:'snowman', x:x0, y:e.ground-22, vx:e.dir*150, vy:0, life:2.6, floor:e.ground});
}
function damage(e){
  e.hp--; e.hurt = .4; Snd.fx('hit');
  if(e.hp<=0){ e.dead = p.face; e.vy = -300; kills++; pop(e.x, e.y-20, `+${PTS.enemy}`, '#8f8'); }
}
function steal(e){
  const n = Math.min(3, got); got -= n; e.flee = true; e.loot = n>0; Snd.fx('steal');
  pop(e.x, e.y-20, n ? `${n} Kekse geklaut!` : 'Gurr!', '#ff6b6b');
}
function updateEnemies(dt){
  for(const e of enemies){
    if(e.gone) continue;
    if(e.dead){ e.vy += GRAV*dt; e.y += e.vy*dt; e.x += e.dead*260*dt; if(e.y>H+100) e.gone = true; continue; }
    if(e.flee){ e.y -= 220*dt; e.x += e.dir*160*dt; if(e.y<-60) e.gone = true; continue; }
    e.hurt -= dt;
    if(e.type==='bull'){   // scharrt kurz und stürmt dann los
      const d = p.x+12 - e.x, see = Math.abs(d)<230 && Math.abs(p.y+p.h - e.ground)<40;
      e.clock += dt;
      if(e.mode==='charge'){
        e.x += e.dir*240*dt;
        if(e.x<e.lo || e.x>e.hi){ e.x = Math.max(e.lo, Math.min(e.hi, e.x)); e.mode = 'rest'; e.clock = 0; }
      } else if(e.mode==='scrape'){ if(e.clock>.6) e.mode = 'charge'; }
      else if(e.mode==='rest'){ if(e.clock>1.3) e.mode = 'walk'; }
      else {
        e.x += e.dir*35*dt;
        if(e.x > e.bx + e.range/2) e.dir = -1;
        if(e.x < e.bx - e.range/2) e.dir = 1;
        if(see){ e.dir = d>0 ? 1 : -1; e.mode = 'scrape'; e.clock = 0; }
      }
    } else if(e.walk){
      e.x += e.dir * {ninja:70, scarab:110, mummy:35, snake:55, penguin:120, golem:30, cat:85, alien:50}[e.type] * dt;
      if(e.x > e.bx + e.range/2) e.dir = -1;
      if(e.x < e.bx - e.range/2) e.dir = 1;
      if(e.type==='cat') e.y = e.ground - e.hh/2 - Math.max(0, Math.sin(time*3 + e.ph))*34;   // Katzensprung
    } else if(e.type==='saucer'){
      e.x = e.bx + Math.sin(time*.9 + e.ph)*70; e.y = e.by + Math.sin(time*2.3 + e.ph)*10;
      e.clock += dt;
      if(Math.abs(p.x-e.x)<250 && e.clock>2.2){ e.clock = 0; throwAt(e); }
    } else if(e.type==='monkey' || e.type==='snowman' || e.type==='vendor'){
      e.dir = p.x > e.x ? 1 : -1; e.clock += dt;
      if(Math.abs(p.x-e.x)<330 && e.clock>2.4){ e.clock = 0; throwAt(e); }
    } else if(e.type==='fish' || e.type==='ember'){   // springt aus der Lücke
      const f = (time + e.ph) % 2.6;
      e.hidden = f>1.4; e.warn = f>2.1; e.up = f<.7;
      e.y = e.hidden ? H+LIFT+40 : H+LIFT+10 - Math.sin(Math.PI*f/1.4)*225;
      if(e.hidden) continue;
    } else {
      const old = e.x;
      if(e.type==='pigeon'){
        e.x = e.bx + Math.sin(time*1.3 + e.ph)*e.range;
        e.y = e.by + Math.sin(time*2.6 + e.ph)*8 + Math.max(0, Math.sin(time*.9 + e.ph))**4*55;
      } else if(e.type==='bat'){
        e.x = e.bx + Math.sin(time*1.4 + e.ph)*65; e.y = e.by + Math.sin(time*3.4 + e.ph)*26;
      } else if(e.type==='lantern'){
        e.x = e.bx + Math.sin(time*.7 + e.ph)*25; e.y = e.by + Math.sin(time*2 + e.ph)*42;
      } else {
        e.x = e.bx + Math.sin(time*1.1 + e.ph)*55; e.y = e.by + Math.sin(time*3 + e.ph)*22;
      }
      e.dir = e.x>=old ? 1 : -1;
    }
    if(e.hurt>0) continue;
    const box = [e.x-e.w/2, e.y-e.hh/2, e.w, e.hh];
    if(p.kick>0 && hit(...attack(), ...box)){ damage(e); continue; }
    if(hit(p.x,p.y,p.w,p.h, ...box)){
      if(p.vy>80 && p.y+p.h-box[1] < Math.max(16, e.hh*.6)){ damage(e); p.vy = -420; p.dashReady = true; p.air = true; }
      else if(p.inv<=0){
        if(e.type==='pigeon') steal(e);
        else { hurt(); return true; }
      }
    }
  }
}
function updateBoss(dt){
  const b = boss, ax = L.arena[0], ground = L.arena[2], floor = ground-31;
  const bull = b.type==='toro', runner = bull || b.type==='yeti';   // Yeti und Stier bleiben am Boden
  const lo = ax+50, hi = ax+L.arena[1]-60;
  const triple = b.type==='dragon' || b.type==='emperor';
  if(b.dead){ b.vy += GRAV*.5*dt; b.y += b.vy*dt; return; }
  if(b.mode==='wait'){
    b.y = runner ? floor : 120 + Math.sin(t*2)*8;
    if(p.x > ax+110){ b.mode = 'hover'; b.clock = 0; b.shotClock = 0; }
    return;
  }
  b.clock += dt; b.inv -= dt; b.warn = false;
  const ease = (v,to,k)=> v + (to-v)*Math.min(1,dt*k);
  if(b.mode==='hover' && bull){   // scharren, zielen, losstürmen
    b.y = floor; b.warn = b.clock > .9; b.dir = p.x+12 > b.x ? 1 : -1;
    if(b.clock > 1.8){ b.mode = 'dive'; b.clock = 0; Snd.fx('shot'); }
  } else if(b.mode==='hover'){
    b.x = ease(b.x, ax + 400 + Math.sin(time*(runner?.9:1.2))*220, runner?1.6:2);
    b.y = runner ? floor : ease(b.y, 130, 3);
    b.shotClock += dt; b.warn = b.shotClock > 1.05;
    if(b.shotClock > (triple ? 1.6 : 1.45)){
      b.shotClock = 0; Snd.fx('shot');
      const angle = Math.atan2(p.y+22 - b.y, p.x+12 - b.x);
      for(const off of triple ? [-.3,0,.3] : [0])
        shots.push({kind:b.type, x:b.x, y:b.y, vx:Math.cos(angle+off)*b.shot, vy:Math.sin(angle+off)*b.shot,
          letter:'ABCKQXZ'[Math.floor(Math.random()*7)], life:4, floor:ground});
    }
    if(b.clock > 3.4){
      b.mode = 'dive'; b.clock = 0; b.from = b.x;
      b.tx = Math.max(ax+50, Math.min(ax+L.arena[1]-60, p.x + (b.x>p.x ? 100 : -80)));
    }
  } else if(b.mode==='dive' && bull){
    b.x += b.dir*340*dt;
    if(b.x<lo || b.x>hi){ b.x = Math.max(lo, Math.min(hi, b.x)); b.mode = 'low'; b.clock = 0; Snd.fx('crumble'); }
  } else if(b.mode==='dive'){
    if(runner){ const f = Math.min(1, b.clock/.9); b.x = b.from + (b.tx-b.from)*f; b.y = floor - Math.sin(Math.PI*f)*150; }
    else { b.x = ease(b.x, b.tx, 4); b.y = ease(b.y, floor, 4); }
    if(b.clock > .9){ b.mode = 'low'; b.clock = 0; b.y = floor; }
  } else if(b.mode==='low'){
    if(b.clock > 1.8){ b.mode = 'rise'; b.clock = 0; }
  } else {
    b.y = runner ? floor : ease(b.y, 130, 3);
    if(b.clock > .8){ b.mode = 'hover'; b.clock = 0; b.shotClock = 0; }
  }
  const box = [b.x-32, b.y-26, 64, 52];
  const stomp = p.vy>80 && p.y+p.h-box[1] < 20 && hit(p.x,p.y,p.w,p.h, ...box);
  const dizzy = runner && b.mode==='low';   // benommen tut nicht weh
  if(b.inv<=0 && (stomp || (p.kick>0 && hit(...attack(), ...box)))){
    b.hp--; b.inv = .9; b.mode = 'rise'; b.clock = 0; Snd.fx(b.hp>0 ? 'bossHit' : 'bossDown');
    if(stomp){ p.vy = -430; p.dashReady = true; p.air = true; }
    if(b.hp<=0){ b.dead = true; b.vy = -250; shots = []; pop(b.x, b.y-30, `+${PTS.boss}`, '#ffd23f'); pop(b.x, b.y, 'K. O.!', '#ffd23f'); }
    else pop(b.x, b.y-40, 'Treffer!', '#ffd23f');
  } else if(!dizzy && b.inv<=0 && p.inv<=0 && hit(p.x,p.y,p.w,p.h, ...box)){ hurt(); return true; }
}
const ventPhase = v => (time + (v[0]%7)*.43) % 3;
function update(dt){
  t += dt;
  if(state!=='play') return;
  time += dt;
  p.inv -= dt; p.kick -= dt; p.buffer -= dt; p.dash -= dt;
  p.coyote = p.ground ? .1 : p.coyote - dt;
  if(p.ground){ p.air = true; p.dashReady = true; }
  for(const m of L.movers){
    const old = m.x, k = .5 - .5*Math.cos(time*(m.lift?1.1:.9) + m.ph);
    if(m.lift){ m.y = m.lo + (m.hi-m.lo)*k; if(p.on===m) p.y = m.y - p.h; }
    else { m.x = m.min + (m.max-m.min)*k; if(p.on===m) p.x += m.x - old; }
  }
  const dir = (key.r?1:0) - (key.l?1:0);
  if(dir) p.face = dir;
  if(L.slippery){   // Eis: anfahren und ausrutschen
    p.vx += (dir*SPEED - p.vx) * Math.min(1, dt*(p.ground ? 4.5 : 9));
    if(!dir && Math.abs(p.vx)<14) p.vx = 0;
  } else p.vx = dir*SPEED;
  for(const c of crumbles){
    if(c.state==='shake'){ c.t += dt; if(c.t>.55){ c.state = 'fall'; c.t = 0; Snd.fx('crumble'); } }
    else if(c.state==='fall'){ c.t += dt; c.vy += GRAV*.5*dt; c.y += c.vy*dt; if(c.t>2.8){ c.state = 'ok'; c.y = c.y0; c.vy = 0; c.t = 0; } }
  }
  if(p.dash>0) p.vx = p.face*340;
  if(p.buffer>0){
    if(p.coyote>0){ Snd.fx('jump'); p.vy = JUMP*(L.low?.87:1); p.buffer = 0; p.coyote = 0; p.ground = false; }
    else if(p.air && belt()>=2){ Snd.fx('jump2'); p.vy = JUMP*(L.low?.7:.85); p.buffer = 0; p.air = false; }   // Doppelsprung (Orangegurt)
  }
  p.vy = p.dash>0 ? 0 : Math.min(p.vy + GRAV*(L.low?.55:1)*dt, 800);   // Mond: weniger Schwerkraft

  // waagerecht: an Hauswänden stoppen
  p.x = Math.max(0, Math.min(L.end - p.w, p.x + p.vx*dt));
  for(const [rx,rw,ry] of L.roofs)
    if(hit(p.x,p.y,p.w,p.h, rx,ry,rw,H)) p.x = p.vx>0 ? rx - p.w : rx + rw;
  // senkrecht: auf Dächern und Plattformen landen
  const oldBottom = p.y + p.h;
  p.y += p.vy*dt; p.ground = false; p.on = null;
  const lands = (a,w,y,tol=1) => p.vy>=0 && p.x+p.w>a && p.x<a+w && oldBottom<=y+tol && p.y+p.h>=y;
  L.roofs.forEach(([rx,rw,ry],i)=>{
    if(lands(rx,rw,ry)){ p.y = ry - p.h; p.vy = 0; p.ground = true; check = Math.max(check,i); }
  });
  for(const m of L.movers)
    if(lands(m.x,m.w,m.y, m.lift?4:1)){ p.y = m.y - p.h; p.vy = 0; p.ground = true; p.on = m; }
  for(const c of crumbles)
    if(c.state!=='fall' && lands(c.x,c.w,c.y)){ p.y = c.y - p.h; p.vy = 0; p.ground = true; if(c.state==='ok'){ c.state = 'shake'; c.t = 0; } }
  for(const [ax,aw,ay] of L.awnings)
    if(p.vy>0 && lands(ax,aw,ay)){ Snd.fx('boing'); p.y = ay-p.h; p.vy = -720; p.air = true; p.dashReady = true; }
  if(L.low && p.y<LIFT+4){ p.y = LIFT+4; p.vy = Math.max(0, p.vy); }   // Bildrand oben
  if(p.y>H+40){ hurt(); return; }

  if(belt()>=6) for(const c of cookies){   // Schwarzgurt: Keks-Magnet
    const dx = p.x+12-c.x, dy = p.y+22-c.y, d = Math.hypot(dx,dy);
    if(c.on && d>1 && d<85){ c.x += dx/d*320*dt; c.y += dy/d*320*dt; }
  }
  for(const c of cookies)
    if(c.on && hit(p.x,p.y,p.w,p.h, c.x-10,c.y-10,20,20)){ c.on = false; got++; Snd.fx('cookie'); pop(c.x, c.y-8, `+${PTS.cookie}`, '#ffd23f'); }
  if(updateEnemies(dt)) return;
  for(const v of L.vents)
    if(ventPhase(v)<1.1 && p.inv<=0 && hit(p.x,p.y,p.w,p.h, v[0]-6, v[1]-100, 12, 100)){ hurt(); return; }
  for(const c of icicles){
    if(c.state==='hang'){ if(Math.abs(p.x+12-c.x)<90){ c.state = 'shake'; c.t = 0; } }
    else if(c.state==='shake'){ c.t += dt; if(c.t>.3){ c.state = 'fall'; c.t = 0; Snd.fx('shot'); } }
    else {
      c.vy += 1500*dt; c.y += c.vy*dt;
      if(c.y > H+LIFT){ c.t += dt; if(c.t>2.5){ c.state = 'hang'; c.y = 60; c.vy = 0; c.t = 0; } }
      else if(p.inv<=0 && hit(p.x,p.y,p.w,p.h, c.x-6,c.y,12,32)){ hurt(); return; }
    }
  }
  if(updateBoss(dt)) return;
  for(const s of shots){
    if(s.g) s.vy += s.g*dt;
    s.x += s.vx*dt; s.y += s.vy*dt; s.life -= dt;
    if(s.y > s.floor) s.life = 0;
    if(s.life>0 && p.kick>0 && hit(...attack(), s.x-8,s.y-8,16,16)){ s.life = 0; Snd.fx('hit'); }
    else if(s.life>0 && p.inv<=0 && hit(p.x,p.y,p.w,p.h, s.x-7,s.y-7,14,14)){ hurt(); return; }
  }
  shots = shots.filter(s=>s.life>0);
  for(const q of pops){ q.y -= 34*dt; q.life -= dt; }
  pops = pops.filter(q=>q.life>0);
  if(boss.dead && p.x+p.w > L.goal){ finish(); return; }
  cam += (Math.max(0, Math.min(L.end - W, p.x - W*.38)) - cam) * Math.min(1, dt*8);
}

/* ---------- Punkte ---------- */
const points = () => Math.max(0, got*PTS.cookie + kills*PTS.enemy + (boss.dead?PTS.boss:0) + lost*PTS.life);
const clock = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function finish(){
  const total = cookies.length, missed = total - got;
  const rows = [
    [`Glückskekse ${got}/${total}`, got*PTS.cookie],
    [`Gegner besiegt: ${kills}`, kills*PTS.enemy],
    ['Boss besiegt', PTS.boss],
    [`Zeitbonus (${clock(time)})`, Math.max(0, Math.round(L.par - time))*PTS.time],
  ];
  if(!missed) rows.push(['Alle Kekse!', PTS.allCookies]);
  else rows.push([`Kekse übrig: ${missed}`, missed*PTS.missed]);
  if(!lost) rows.push(['Kein Leben verloren', PTS.noLoss]);
  else rows.push([`Leben verloren: ${lost}`, lost*PTS.life]);
  const sum = Math.max(0, rows.reduce((s,r)=>s+r[1], 0));
  const entry = {p:sum, d:new Date().toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})};
  const list = [...(save.scores[li]||[]), entry].sort((a,b)=>b.p-a.p).slice(0,3);
  const oldDone = save.done;
  save.scores[li] = list; save.done = Math.max(save.done, li+1); persist();
  result = {rows, sum, list, rank:list.indexOf(entry), award: save.done<=oldDone ? '' : save.done<=6 ? `Neuer Gürtel: ${BELTS[belt()][0]}!` : `${dan()}. Dan erreicht!`};
  setState('result');
}

/* ---------- Zeichnen ---------- */
function button(label, x, y, w, h, fn, main){
  g.fillStyle = main ? '#d7263d' : '#ffffff2a'; g.strokeStyle = '#ffffffaa'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(x,y,w,h,10); g.fill(); g.stroke();
  text(label, x+w/2, y+h/2+6, 17);
  spots.push({x,y,w,h,fn});
}
function world(){
  g.save(); g.translate(0,-LIFT);
  liquid(L.theme, cam, t);
  platforms(L, cam, t);
  for(const c of crumbles) crumbleArt(L.theme, c.x-cam, c, t);
  for(const c of icicles) icicleArt(L.theme, c.x-cam, c, t);
  if(boss.dead) flag(L.goal - cam, L.arena[2]);
  for(const v of L.vents){ const a = v[0]-cam; if(a>-30 && a<W+30) vent(L.theme, a, v[1], ventPhase(v)); }
  for(const c of cookies) if(c.on) cookie(c.x-cam, c.y + Math.sin(t*4+c.x)*3);
  for(const e of enemies){ const a = e.x-cam; if(!e.gone && a>-50 && a<W+50) enemyArt(e, a, t, L.theme); }
  if(boss.y < H+120) bossArt(boss, boss.x-cam, t);
  for(const s of shots) shotArt(s, s.x-cam);
  peter(p, cam, t, belt());
  for(const q of pops) text(q.s, q.x-cam, q.y, 15, q.col);
  g.restore();
  if(L.theme==='tokyo') petals(cam, t);
  particles(L.theme, cam, t);
}
function hud(){
  text(`❤ ${lives}   🥠 ${got}/${cookies.length}`, 14, 26, 17, '#fff', 'left');
  text(`★ ${points()}`, 14, 48, 17, '#ffd23f', 'left');
  if(best(li)!==undefined) text(`Rekord ${best(li)}`, 14, 66, 11, '#ddd', 'left');
  if(boss.mode!=='wait' && !boss.dead){
    text(boss.name, W/2, 22, 13);
    R(W/2-80,29,160,9,'#000a'); R(W/2-78,31,156*boss.hp/boss.max,5,'#ff4d4d');
  } else if(boss.dead) text('Ab zur Flagge! ▶', W/2, 30, 16, '#ffd23f');
  else text(clock(time), W/2, 24, 14);
  if(state==='play') button('II', W-52, 8, 40, 36, ()=>setState('pause'));
}
function resultScreen(){
  R(0,0,W,H,'#000c');
  text(`${L.name} geschafft!`, W/2, 36, 26, '#ffd23f');
  const a = W/2 - 225;
  result.rows.forEach(([label,v],i)=>{
    const y = 72 + i*24;
    text(label, a, y, 14, '#eee', 'left');
    text((v>0?'+':'')+v, a+255, y, 14, v<0?'#ff6b6b':'#8f8', 'right');
  });
  R(a,224,255,2,'#fff8');
  text('Punkte', a, 250, 19, '#fff', 'left'); text(`${result.sum}`, a+255, 250, 22, '#ffd23f', 'right');
  const b = W/2 + 75;
  text('Bestenliste', b+75, 74, 15);
  result.list.forEach((s,i)=>{
    const col = i===result.rank ? '#ffd23f' : '#ddd';
    text(`${i+1}.  ${s.p}`, b+20, 102+i*24, 16, col, 'left'); text(s.d, b+150, 102+i*24, 12, col, 'right');
  });
  if(result.rank===0) text('NEUER REKORD!', b+75, 188, 17, '#ff8c2a');
  if(result.award) text(result.award, b+75, 214, 14, dan() ? '#ffd23f' : beltText(belt()));
  if(t-since < .8) return;
  const last = li===LEVELS.length-1;
  button('Menü', W/2-225, 288, 135, 44, ()=>setState('menu'));
  button('Nochmal', W/2-67, 288, 135, 44, ()=>start(li), last);
  if(!last) button('Weiter ▶', W/2+91, 288, 135, 44, ()=>start(li+1), true);
}
function draw(){
  spots = [];
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height);
  g.setTransform(scale,0,0,scale,0,offY);
  const front = state==='title' || state==='menu';
  if(!front){ background(L.theme, cam, t); world(); }
  if(state==='title') titleScreen();
  else if(state==='menu') selectScreen();
  else if(state==='result') resultScreen();
  else {
    hud();
    if(state==='pause'){
      spots = []; R(0,0,W,H,'#0009'); text('Pause', W/2, 120, 36);
      button('Weiter', W/2-90, 160, 180, 46, ()=>setState('play'), true);
      button('Menü', W/2-90, 222, 180, 46, ()=>setState('menu'));
      button(save.mute ? 'Ton: aus' : 'Ton: an', W/2-90, 284, 180, 46, toggleSound);
    }
    if(state==='over'){
      spots = []; R(0,0,W,H,'#000b'); text('K. O.', W/2, 110, 48, '#ff6b6b');
      text('Ein Ninja steht wieder auf.', W/2, 148, 18);
      if(t-since > .8){
        button('Neuer Versuch', W/2-90, 180, 180, 46, ()=>start(li), true);
        button('Menü', W/2-90, 242, 180, 46, ()=>setState('menu'));
      }
    }
  }
  if(portrait()){ g.setTransform(scale,0,0,scale,0,0); text('Bitte Handy quer halten ↻', W/2, 26, 22, '#ffd23f'); }
}
const portrait = () => coarse && innerHeight > innerWidth;
function soundTrack(){
  if(state==='title' || state==='menu') return 'menu';
  if(state==='play') return boss.mode!=='wait' && !boss.dead ? 'boss' : L.theme;
  return state==='result' ? 'win' : state==='over' ? 'over' : null;
}
let lastMs = 0;
function loop(ms){
  const dt = Math.min(.033, (ms - lastMs)/1000 || 0); lastMs = ms;
  if(!portrait()) update(dt);
  Snd.music(soundTrack(), state==='pause' || portrait());
  draw(); requestAnimationFrame(loop);
}
load(0);
requestAnimationFrame(loop);
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
