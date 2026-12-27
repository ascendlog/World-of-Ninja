'use strict';
/* 8-Bit-Klang, komplett im Code erzeugt (WebAudio). Alle Melodien sind eigene Kompositionen.
   Schreibweise: ein Eintrag = eine Achtelnote, "-" hält den Ton, "." ist Pause, "|" trennt Takte. */
const Snd = (()=>{
  const bar = (s,n=1) => Array(n).fill(s).join(' | ');
  const bassC='C3 C4 C3 C4 C3 C4 C3 C4', bassG='G2 G3 G2 G3 G2 G3 G2 G3', bassAm='A2 A3 A2 A3 A2 A3 A2 A3', bassF='F2 F3 F2 F3 F2 F3 F2 F3';
  const nyA='A2 . A2 A3 . A2 G2 G#2', nyF='F2 . F2 F3 . F2 E2 F2', nyG='G2 . G2 G3 . G2 F#2 G#2';
  const jpA='A2 . E3 . A2 . E3 A2', jpF='F2 . C3 . F2 . C3 F2', jpE='E2 . B2 . E2 . B2 E2';
  const egE='E2 . B2 E3 . E2 B2 .', egF='F2 . C3 F3 . F2 C3 .', egA='A2 . E3 A3 . A2 E3 .';
  const jgD='D2 . D3 D2 . A2 C3 .', jgF='F2 . F3 F2 . C3 D3 .', jgG='G2 . G3 G2 . D3 F3 .';
  const icE='E2 . . B2 E3 . B2 .', icA='A2 . . E3 A3 . E3 .', icF='F#2 . . C#3 F#3 . C#3 .', icB='B2 . . F#3 B3 . F#3 .';
  const voC='C2 C2 C3 C2 C2 C3 C2 A#2', voE='D#2 D#2 D#3 D#2 D#2 D#3 D#2 D2', voG='G2 G2 G3 G2 G2 G3 F2 G2', voF='F2 F2 F3 F2 F2 F3 F2 D#2';
  const spA='A2 . E3 A2 . E3 A2 E3', spG='G2 . D3 G2 . D3 G2 D3', spF='F2 . C3 F2 . C3 F2 C3', spE='E2 . B2 E2 . B2 E2 B2';
  const moE='E2 - - - E3 - - -', moC='C2 - - - C3 - - -', moA='A2 - - - A3 - - -', moB='B2 - - - B3 - - -';
  const SONGS = {
    menu:{bpm:132, drums:'k h s h k h s h',
      lead:`E5 G5 C6 - G5 . E5 G5 | D5 G5 B5 - G5 . D5 G5 | C5 E5 A5 - B5 A5 G5 E5 | F5 - A5 - C6 B5 A5 G5 |
            C6 . C6 G5 E5 - G5 . | B5 . B5 G5 D5 - G5 . | A5 G5 A5 C6 E6 - D6 C6 | A5 - C6 - B5 - D6 -`,
      bass:[bassC,bassG,bassAm,bassF,bassC,bassG,bassAm,'F2 F3 F2 F3 G2 G3 G2 G3'].join(' | ')},
    ny:{bpm:142, drums:'k h s k h k s h',
      lead:`A4 . C5 A4 E5 . D5 C5 | A4 . C5 D5 D#5 E5 . . | F4 . A4 C5 F5 - E5 C5 | G4 . B4 D5 G5 - F5 D5 |
            A5 . A5 G5 E5 . G5 . | A5 G5 E5 D5 C5 - A4 . | C5 . F5 . A5 G5 F5 C5 | D5 . G5 . B5 - G#5 -`,
      bass:[nyA,nyA,nyF,nyG,nyA,nyA,nyF,nyG].join(' | ')},
    tokyo:{bpm:126, drums:'k . h k s . h h',
      lead:`A5 - B5 C6 B5 - A5 F5 | E5 - - . E5 F5 A5 B5 | C6 - E6 - C6 B5 A5 B5 | A5 - F5 - E5 - - . |
            A4 B4 C5 E5 F5 - E5 C5 | B4 C5 B4 A4 E5 - - . | E5 F5 A5 B5 C6 - E6 F6 | E6 - C6 B5 A5 - - .`,
      bass:[jpA,jpA,jpF,jpA,jpA,jpE,jpF,jpA].join(' | ')},
    egypt:{bpm:118, drums:'k . h s k k h s',
      lead:`E5 F5 G#5 - F5 E5 . . | E5 F5 G#5 A5 B5 - G#5 . | A5 B5 C6 - B5 A5 G#5 F5 | E5 - F5 E5 D5 E5 - . |
            B5 - C6 B5 A5 G#5 A5 B5 | G#5 - F5 - E5 - . B4 | D5 E5 F5 G#5 A5 F5 G#5 A5 | G#5 F5 E5 - E5 - . .`,
      bass:[egE,egE,egA,egE,egA,egF,egF,egE].join(' | ')},
    boss:{bpm:168, drums:'k h s h k k s h',
      lead:`D5 . D5 F5 D5 . G#5 G5 | D5 . D5 F5 D5 . C5 C#5 | D#5 . D#5 G5 D#5 . A5 G#5 | D5 F5 G#5 B5 D6 - C#6 -`,
      bass:[bar('D2 D3 D2 D3 D2 D3 D2 D3',2),'D#2 D#3 D#2 D#3 D#2 D#3 D#2 D#3','D2 D3 F2 F3 G#2 G#3 A2 A3'].join(' | ')},
    jungle:{bpm:132, drums:'k h k s . k s h',
      lead:`D5 . F5 G5 A5 . G5 F5 | D5 . D5 C5 D5 - . . | F5 . G5 A5 C6 . A5 G5 | A5 - G5 F5 D5 - . . |
            A5 A5 . C6 D6 . C6 A5 | G5 G5 . A5 G5 F5 D5 . | F5 G5 A5 G5 F5 D5 C5 F5 | D5 - . A4 D5 - - .`,
      bass:[jgD,jgD,jgF,jgD,jgD,jgG,jgF,jgD].join(' | ')},
    ice:{bpm:112, drums:'k . h . s . h .',
      lead:`E6 . B5 . G#5 . B5 . | C#6 - - . A5 - E5 . | F#5 . A5 . C#6 . E6 . | D#6 - - - B5 - . . |
            E6 . D#6 C#6 B5 . G#5 . | A5 . C#6 . E6 - C#6 . | B5 . A5 G#5 F#5 . D#5 . | E5 - - - - - . .`,
      bass:[icE,icA,icF,icB,icE,icA,icB,icE].join(' | ')},
    volcano:{bpm:152, drums:'k k s h k k s s',
      lead:`C5 C5 D#5 C5 G5 - F#5 G5 | C5 C5 D#5 C5 G#5 - G5 F5 | D#5 D#5 G5 D#5 A#5 - G#5 G5 | F5 - G5 - B5 - D6 - |
            C6 - G5 D#5 C6 - G5 D#5 | G#5 - F5 C5 G#5 - F5 C5 | G5 G#5 G5 F5 D#5 D5 D#5 F5 | G5 - - - B4 D5 G5 -`,
      bass:[voC,voC,voE,voG,voC,voF,voE,voG].join(' | ')},
    spain:{bpm:138, drums:'k h h k h k s h',
      lead:`A4 C5 E5 A5 - G5 A5 E5 | G4 B4 D5 G5 - F5 G5 D5 | F4 A4 C5 F5 - E5 F5 C5 | E5 F5 G#5 B5 G#5 F5 E5 - |
            A5 . A5 B5 C6 - B5 A5 | G5 . G5 A5 B5 - A5 G5 | F5 . F5 G5 A5 G5 F5 E5 | E5 F5 E5 D5 E5 - . .`,
      bass:[spA,spG,spF,spE,spA,spG,spF,spE].join(' | ')},
    paris:{bpm:152, drums:'k . h . h .',   // Walzer
      lead:`E5 - G5 - C6 - | B5 - - A5 G5 - | A5 - C6 - F6 - | E6 - - - D6 - |
            D5 - F5 - B5 - | A5 - - G5 F5 - | E5 G5 C6 E6 D6 C6 | C6 - - - . .`,
      bass:`C3 . G3 . G3 . | C3 . E3 . E3 . | F2 . C3 . C3 . | C3 . G3 . G3 . | G2 . D3 . D3 . | G2 . F3 . F3 . | C3 . G3 . G3 . | C3 . G3 . C3 .`},
    moon:{bpm:120, drums:'k . . h s . . h',
      lead:`E5 B5 G5 B5 E6 B5 G5 B5 | C5 G5 E5 G5 C6 G5 E5 G5 | A4 E5 C5 E5 A5 E5 C5 E5 | B4 F#5 D#5 F#5 B5 - - . |
            E6 - - D6 B5 - G5 - | C6 - - B5 G5 - E5 - | A5 - C6 - E6 - D6 C6 | B5 - - - D#6 - F#6 -`,
      bass:[moE,moC,moA,moB,moE,moC,moA,moB].join(' | ')},
    win:{bpm:150, once:true, drums:'.', lead:'C5 E5 G5 C6 . G5 C6 - - E6 - - - -', bass:'C3 - . . G2 . C3 - - - - - - -'},
    over:{bpm:100, once:true, drums:'.', lead:'E5 - D#5 - D5 - C#5 - - - - -', bass:'A2 - - - G#2 - G2 - - - - -'}
  };
  const SEMI = {C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
  const hz = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440*2**((SEMI[m[1]] + 12*(+m[2]+1) - 69)/12); };
  const tokens = s => s.split(/[\s|]+/).filter(Boolean);
  function notes(s){
    let last = null;
    return tokens(s).map(k=>{
      if(k==='-'){ if(last) last.len++; return null; }
      if(k==='.'){ last = null; return null; }
      return last = {f:hz(k), len:1};
    });
  }
  for(const s of Object.values(SONGS)){
    s.lead = notes(s.lead); s.bass = notes(s.bass); s.dt = 30/s.bpm;
    s.drums = tokens(s.drums).map(d=> d==='.' ? null : d);
  }

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, out, musicBus, fxBus, pulse, noise, muted = false;
  let song = null, name = null, step = 0, next = 0, held = false;

  function unlock(){   // Browser erlauben Ton erst nach einer Berührung
    if(!AC) return;
    if(!ctx){
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = .45; musicBus.connect(out);
      fxBus = ctx.createGain(); fxBus.gain.value = .9; fxBus.connect(out);
      const re = new Float32Array(32), im = new Float32Array(32);   // Rechteckwelle mit 25 % wie bei alten Konsolen
      for(let k=1;k<32;k++){ re[k] = Math.sin(Math.PI*k/2)/(Math.PI*k); im[k] = (1-Math.cos(Math.PI*k/2))/(Math.PI*k); }
      pulse = ctx.createPeriodicWave(re, im);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
      setInterval(tick, 30);
    }
    if(ctx.state!=='running' && !document.hidden) ctx.resume();
  }
  function tone(bus, type, f, t, dur, vol, to){
    const o = ctx.createOscillator(), v = ctx.createGain();
    if(type==='pulse') o.setPeriodicWave(pulse); else o.type = type;
    o.frequency.setValueAtTime(f, t);
    if(to) o.frequency.exponentialRampToValueAtTime(to, t+dur);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t+.005);
    v.gain.setValueAtTime(vol, t+dur*.6); v.gain.linearRampToValueAtTime(0, t+dur);
    o.connect(v); v.connect(bus); o.start(t); o.stop(t+dur+.02);
  }
  function hiss(bus, t, dur, vol, type, f){
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), v = ctx.createGain();
    s.buffer = noise; fl.type = type; fl.frequency.value = f;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t+dur);
    s.connect(fl); fl.connect(v); v.connect(bus); s.start(t, Math.random()*.4); s.stop(t+dur);
  }
  function drum(d, t){
    if(d==='k') tone(musicBus,'sine',150,t,.11,.5,45);
    if(d==='s') hiss(musicBus,t,.12,.25,'bandpass',1800);
    if(d==='h') hiss(musicBus,t,.04,.12,'highpass',7000);
  }
  function tick(){
    if(!song || held || muted || ctx.state!=='running') return;
    if(next < ctx.currentTime) next = ctx.currentTime + .05;
    while(next < ctx.currentTime + .15){
      if(step >= song.lead.length){ if(song.once){ song = null; return; } step = 0; }
      const l = song.lead[step], b = song.bass[step], d = song.drums[step % song.drums.length];
      if(l) tone(musicBus,'pulse',l.f,next,l.len*song.dt*.92,.24);
      if(b) tone(musicBus,'triangle',b.f,next,b.len*song.dt*.85,.45);
      if(d) drum(d, next);
      next += song.dt; step++;
    }
  }
  const FX = {   // [Wellenform, Start-Hz, Verzögerung, Dauer, Lautstärke, End-Hz]
    jump:[['pulse',300,0,.13,.22,720]], jump2:[['pulse',500,0,.13,.22,1100]],
    kick:[['pulse',240,0,.09,.25,80]], cookie:[['pulse',988,0,.06,.2],['pulse',1319,.06,.14,.2]],
    hit:[['pulse',700,0,.14,.28,140]], hurt:[['sawtooth',440,0,.4,.3,70]],
    steal:[['pulse',800,0,.1,.22,500],['pulse',650,.1,.1,.22,400],['pulse',500,.2,.16,.22,250]],
    bossHit:[['pulse',180,0,.22,.4,55]], shot:[['pulse',900,0,.09,.14,450]],
    bossDown:[523,659,784,1047,784,1047,1319].map((f,i)=>['pulse',f,.2+i*.08,.11,.24]),
    crumble:[['sawtooth',130,0,.22,.2,45]],
    boing:[['sine',200,0,.09,.4,620],['sine',620,.09,.14,.3,300]],
    select:[['pulse',1047,0,.05,.18],['pulse',1568,.05,.1,.18]]
  };
  function fx(k){
    if(!ctx || muted || ctx.state!=='running') return;
    const t = ctx.currentTime;
    for(const [type,f,at,dur,vol,to] of FX[k]) tone(fxBus,type,f,t+at,dur,vol,to);
    if(k==='crumble') hiss(fxBus,t,.3,.25,'lowpass',600);
    if(k==='kick') hiss(fxBus,t,.07,.2,'bandpass',1200);
    if(k==='bossHit') hiss(fxBus,t,.18,.35,'lowpass',900);
    if(k==='bossDown') hiss(fxBus,t,.5,.4,'lowpass',700);
  }
  function music(n, pause){
    held = pause;
    if(pause || n===name) return;
    name = n; song = SONGS[n] || null; step = 0; next = 0;
  }
  function setMuted(v){ muted = v; if(out) out.gain.value = v ? 0 : 1; }
  for(const ev of ['pointerdown','pointerup','touchend','keydown']) addEventListener(ev, unlock, true);
  document.addEventListener('visibilitychange', ()=>{ if(ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return {fx, music, setMuted, songs:SONGS};
})();
