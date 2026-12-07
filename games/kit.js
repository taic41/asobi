// こどもあそび 共通部品：キャンバス、音、声、どうぶつの絵、かみふぶき、しゃしん
window.K=(()=>{
const K={};
K.rnd=(a,b)=>a+Math.random()*(b-a);
K.pick=a=>a[Math.floor(Math.random()*a.length)];
K.COLS=['#ff4b4b','#3d8bff','#ffd21f','#36c46a','#ff7fb6','#a46bff','#ff9a2e','#5fd4ff'];

K.canvas=(cv,onResize)=>{
  const o={g:cv.getContext('2d'),W:0,H:0,DPR:1};
  const size=()=>{o.DPR=Math.min(2,devicePixelRatio||1);o.W=innerWidth;o.H=innerHeight;cv.width=o.W*o.DPR;cv.height=o.H*o.DPR};
  addEventListener('resize',()=>{size();onResize&&onResize(o)});size();
  if(onResize)queueMicrotask(()=>onResize(o));
  o.begin=()=>o.g.setTransform(o.DPR,0,0,o.DPR,0,0);
  return o;
};
// ---- 気持ちいい演出（ヒットストップ・スロー・画面ゆれ）----
const FX={stop:0,slowT:0,slowF:1,shakeT:0,shakeA:0,txt:[],fly:[],dust:[],glow:[],pillar:[]};K.FX=FX;
K.hitstop=(sec=.08)=>{FX.stop=Math.max(FX.stop,sec)};
K.slow=(f=.3,sec=.8)=>{FX.slowF=f;FX.slowT=sec};
K.shake=(a=8,sec=.3)=>{FX.shakeA=Math.max(FX.shakeA,a);FX.shakeT=Math.max(FX.shakeT,sec)};
K.tick=dt=>{
  if(FX.shakeT>0){FX.shakeT-=dt;const k=Math.max(0,FX.shakeT)*FX.shakeA*3;document.body.style.transform=FX.shakeT>0?`translate(${(Math.random()-.5)*k}px,${(Math.random()-.5)*k}px)`:''}
  if(FX.stop>0){FX.stop-=dt;return 0}
  if(FX.slowT>0){FX.slowT-=dt;return dt*FX.slowF}
  return dt};
K.loop=fn=>{let last=0;const f=t=>{const raw=Math.min(.05,(t-last)/1000||0);last=t;fn(K.tick(raw),t);requestAnimationFrame(f)};requestAnimationFrame(f)};

// ---- せってい（おうちの人用）----
K.S={name:'',vol:.8,timer:0,hidden:[]};
try{Object.assign(K.S,JSON.parse(localStorage.getItem('asobi-settings')||'{}'))}catch(e){}
K.saveS=()=>{try{localStorage.setItem('asobi-settings',JSON.stringify(K.S))}catch(e){}};
addEventListener('storage',e=>{if(e.key==='asobi-settings'){try{Object.assign(K.S,JSON.parse(e.newValue||'{}'))}catch(_){}if(master)master.gain.value=K.S.vol}});

// ---- 音 ----
let ac=null,master=null;
K.out=()=>{const a=K.ac();if(!master){master=a.createGain();master.connect(a.destination)}master.gain.value=K.S.vol;return master};
K.ac=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}return ac};
addEventListener('pointerdown',()=>K.ac(),{capture:true});
K.note=(f,dur=.5,type='triangle',vol=.22,when=0)=>{try{const a=K.ac(),n=a.currentTime+when,o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(0,n);gn.gain.linearRampToValueAtTime(vol,n+.01);gn.gain.exponentialRampToValueAtTime(.001,n+dur);o.connect(gn).connect(K.out());o.start(n);o.stop(n+dur+.05)}catch(e){}};
K.tone=(freqs,step=.1,type='triangle',vol=.2)=>freqs.forEach((f,i)=>K.note(f,step*2,type,vol,i*step));
K.noise=(len=.18,freq=2500,vol=.6,ftype='lowpass',when=0)=>{try{const a=K.ac(),n=a.currentTime+when,buf=a.createBuffer(1,Math.max(1,a.sampleRate*len|0),a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain();s.buffer=buf;f.type=ftype;f.frequency.value=freq;gn.gain.value=vol;s.connect(f).connect(gn).connect(K.out());s.start(n)}catch(e){}};
K.sweep=(f1,f2,dur=.3,type='sine',vol=.25)=>{try{const a=K.ac(),n=a.currentTime,o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.setValueAtTime(f1,n);o.frequency.exponentialRampToValueAtTime(f2,n+dur);gn.gain.setValueAtTime(vol,n);gn.gain.exponentialRampToValueAtTime(.001,n+dur);o.connect(gn).connect(K.out());o.start(n);o.stop(n+dur+.05)}catch(e){}};
K.yay=()=>K.tone([523,659,784,1047,784,1047],.1,'triangle',.2);
K.PENTA=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880,1047];

// ---- 声 ----
let jp=null,jpKey=null;K.voice=true;
const vScore=v=>(/premium|プレミアム/i.test(v.name+v.voiceURI)?30:/enhanced|拡張|高品質|siri/i.test(v.name+v.voiceURI)?20:0)+(/kyoko|o-ren|otoya|hattori|google/i.test(v.name)?5:0)+(v.localService?1:0);
K.voices=()=>{try{return speechSynthesis.getVoices().filter(v=>/^ja/i.test(v.lang)).sort((a,b)=>vScore(b)-vScore(a))}catch(e){return[]}};
const pickV=()=>{const vs=K.voices();return vs.find(v=>v.name===K.S.voice)||vs[0]||null};
try{speechSynthesis.addEventListener('voiceschanged',()=>{jp=null})}catch(e){}
const tts=(s,rate=.95,pitch=1.3)=>{if(!K.voice)return;try{const ss=speechSynthesis;if(!jp||jpKey!==K.S.voice){jp=pickV();jpKey=K.S.voice}ss.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='ja-JP';if(jp)u.voice=jp;u.rate=rate*(K.S.vrate||1);u.pitch=Math.max(.5,Math.min(2,1+(pitch-1)*.5+((K.S.vpitch||1)-1)));u.volume=Math.min(1,K.S.vol*1.1);ss.speak(u)}catch(e){}};
const VBASE=new URL('../voice/',document.currentScript&&document.currentScript.src||location.href).href;
let VIDX=null,vSrc=null;const vBuf={};
const VP=fetch(VBASE+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{VIDX=j}).catch(()=>{VIDX={}});
const vGet=f=>vBuf[f]||(vBuf[f]=fetch(VBASE+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ng)=>K.ac().decodeAudioData(b,ok,ng))).catch(e=>{delete vBuf[f];throw e}));
K.preVoice=list=>{if(!VIDX)return;for(const s of list){const f=VIDX[s.replace(/\s/g,'')];if(f)vGet(f).catch(()=>{})}};
K.say=(s,rate,pitch)=>{if(!K.voice||!s)return;if(!VIDX&&!K.S.voice){VP.then(()=>K.say(s,rate,pitch));return}let t=s;const nm=K.S.name;if(nm)t=t.split(nm+'、').join('').split('、'+nm).join('');const f=!K.S.voice&&VIDX&&VIDX[t.replace(/\s/g,'')];
  if(!f){tts(s,rate,pitch);return}
  try{speechSynthesis.cancel()}catch(e){}
  const my=Symbol();K._vTok=my;
  vGet(f).then(buf=>{if(K._vTok!==my)return;try{if(vSrc)vSrc.stop()}catch(e){}const a=K.ac(),src=a.createBufferSource(),g=a.createGain();g.gain.value=1.3;src.buffer=buf;src.connect(g);g.connect(K.out());src.start();vSrc=src}).catch(()=>{if(K._vTok===my)tts(s,rate,pitch)})};

K.praise=(w='すごいね！')=>K.say((K.S.name?K.S.name+'、':'')+w,1,1.35);

// ---- 図形 ----
K.star=(g,x,y,R,ri=R*.45,n=5)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?ri:R;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()};
K.heart=(g,x,y,s)=>{g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.3,y,x-s*.9,y-s*.95,x,y-s*.4);g.bezierCurveTo(x+s*.9,y-s*.95,x+s*1.3,y,x,y+s*.9);g.closePath()};
K.shade=(h,k=.72)=>{const n=parseInt(h.slice(1),16);return`rgb(${(n>>16)*k|0},${(n>>8&255)*k|0},${(n&255)*k|0})`};

// ---- どうぶつ（オリジナルのまるい動物たち）----
K.ANIMALS={
  ねこ:{c:'#f6c38e',cry:'にゃーん'},いぬ:{c:'#e9bf8f',cry:'わんわん'},くま:{c:'#b07d55',cry:'ぐおー'},うさぎ:{c:'#fffaf3',cry:'ぴょんぴょん'},
  ぶた:{c:'#ffd0da',cry:'ぶーぶー'},かえる:{c:'#a9dc8e',cry:'けろけろ'},うし:{c:'#fffaf3',cry:'もーもー'},ひよこ:{c:'#ffe68f',cry:'ぴよぴよ'},
  ぞう:{c:'#cdd5e2',cry:'ぱおーん'},ライオン:{c:'#f6c870',cry:'がおー'},にわとり:{c:'#fffaf3',cry:'こけこっこー'}
};
K.ANIMAL_KEYS=Object.keys(K.ANIMALS);
K.drawAnimal=(g,k,x,y,r,rot=0,open=false)=>{
  const C=K.ANIMALS[k].c;
  g.save();g.translate(x,y);g.rotate(rot);g.lineWidth=Math.max(1.5,r*.065);g.strokeStyle='#6b4a35';g.lineJoin='round';g.fillStyle=C;
  const two=f=>{for(const s of[-1,1]){g.save();g.scale(s,1);f();g.restore()}};
  if(k==='ねこ')two(()=>{g.beginPath();g.moveTo(r*.3,-r*.8);g.lineTo(r*.8,-r*1.15);g.lineTo(r*.85,-r*.4);g.closePath();g.fill();g.stroke();g.fillStyle='#ffc2c2';g.beginPath();g.moveTo(r*.45,-r*.78);g.lineTo(r*.74,-r*.98);g.lineTo(r*.76,-r*.55);g.closePath();g.fill();g.fillStyle=C});
  if(k==='うさぎ')two(()=>{g.beginPath();g.ellipse(r*.35,-r*1.2,r*.18,r*.5,.15,0,7);g.fill();g.stroke();g.fillStyle='#ffb3c7';g.beginPath();g.ellipse(r*.35,-r*1.18,r*.08,r*.34,.15,0,7);g.fill();g.fillStyle=C});
  if(k==='くま'||k==='ぶた')two(()=>{g.beginPath();g.arc(r*.7,-r*.7,r*.28,0,7);g.fill();g.stroke()});
  if(k==='いぬ')two(()=>{g.beginPath();g.ellipse(r*.9,-r*.1,r*.22,r*.5,-.3,0,7);g.fillStyle='#c48d5e';g.fill();g.stroke();g.fillStyle=C});
  if(k==='かえる')two(()=>{g.beginPath();g.arc(r*.45,-r*.85,r*.3,0,7);g.fill();g.stroke();g.fillStyle='#6b4a35';g.beginPath();g.arc(r*.45,-r*.85,r*.12,0,7);g.fill();g.fillStyle=C});
  if(k==='うし')two(()=>{g.fillStyle='#f5e6c8';g.beginPath();g.moveTo(r*.35,-r*.85);g.lineTo(r*.5,-r*1.25);g.lineTo(r*.6,-r*.8);g.closePath();g.fill();g.stroke();g.fillStyle=C;g.beginPath();g.ellipse(r*1,-r*.35,r*.3,r*.15,.3,0,7);g.fill();g.stroke()});
  if(k==='ぞう')two(()=>{g.beginPath();g.ellipse(r*.95,-r*.05,r*.55,r*.7,.2,0,7);g.fill();g.stroke();g.fillStyle='#f3c4cf';g.beginPath();g.ellipse(r*1,-r*.05,r*.32,r*.45,.2,0,7);g.fill();g.fillStyle=C});
  if(k==='ライオン'){g.fillStyle='#e0a05a';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.arc(Math.cos(a)*r*1.05,Math.sin(a)*r*1.05,r*.38,0,7);g.fill();g.stroke()}g.fillStyle=C;two(()=>{g.beginPath();g.arc(r*.62,-r*.72,r*.2,0,7);g.fill();g.stroke()})}
  if(k==='にわとり'){g.fillStyle='#ff4b4b';for(const a of[-.25,0,.25]){g.beginPath();g.arc(a*r,-r*1.02,r*.2,0,7);g.fill();g.stroke()}g.fillStyle=C}
  if(k==='ひよこ'){g.beginPath();g.moveTo(-r*.1,-r*.95);g.quadraticCurveTo(0,-r*1.35,r*.15,-r*.95);g.stroke()}
  g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();
  if(k==='うし'){g.fillStyle='#6b4a35';g.beginPath();g.ellipse(-r*.5,-r*.45,r*.28,r*.2,.4,0,7);g.fill();g.beginPath();g.ellipse(r*.6,r*.05,r*.18,r*.14,0,0,7);g.fill()}
  if(['ねこ','いぬ','くま','ライオン','うさぎ'].includes(k)){g.fillStyle='#fff6ea';g.beginPath();g.ellipse(0,r*.34,r*.36,r*.26,0,0,7);g.fill()}
  g.fillStyle='#6b4a35';
  if(k==='かえる'){two(()=>{g.fillStyle=C;g.beginPath();g.arc(r*.45,-r*.85,r*.3,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(r*.45,-r*.85,r*.2,0,7);g.fill();g.fillStyle='#6b4a35';g.beginPath();g.ellipse(r*.45,-r*.82,r*.09,r*.12,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(r*.42,-r*.88,r*.035,0,7);g.fill()});g.fillStyle='#6b4a35'}else two(()=>{g.beginPath();g.ellipse(r*.33,-r*.02,r*.085,r*.11,0,0,7);g.fill()});
  g.fillStyle='#fff';if(k!=='かえる')two(()=>{g.beginPath();g.arc(r*.305,-r*.06,r*.035,0,7);g.fill()});
  if(k==='ぶた'){g.fillStyle='#ff8fae';g.beginPath();g.ellipse(0,r*.25,r*.28,r*.2,0,0,7);g.fill();g.stroke();g.fillStyle='#6b4a35';two(()=>{g.beginPath();g.arc(r*.1,r*.25,r*.05,0,7);g.fill()})}
  else if(k==='うし'){g.fillStyle='#ffc2cf';g.beginPath();g.ellipse(0,r*.38,r*.42,r*.26,0,0,7);g.fill();g.stroke();g.fillStyle='#6b4a35';two(()=>{g.beginPath();g.arc(r*.15,r*.38,r*.06,0,7);g.fill()})}
  else if(k==='ぞう'){g.fillStyle=C;g.beginPath();g.moveTo(-r*.18,r*.05);g.quadraticCurveTo(-r*.2,r*.9,r*.15,r*1.15);g.lineTo(r*.32,r*1.0);g.quadraticCurveTo(r*.1,r*.8,r*.18,r*.05);g.closePath();g.fill();g.stroke();if(open){g.fillStyle='#e0705f';g.beginPath();g.ellipse(r*.42,r*.45,r*.1,r*.13,0,0,7);g.fill();g.stroke()}}
  else if(k==='にわとり'){g.fillStyle='#ff9a2e';g.beginPath();g.moveTo(-r*.16,r*.1);g.lineTo(r*.16,r*.1);g.lineTo(0,open?r*.42:r*.32);g.closePath();g.fill();g.stroke();g.fillStyle='#ff4b4b';g.beginPath();g.ellipse(r*.02,r*.45,r*.08,r*.13,0,0,7);g.fill()}
  else if(k==='ひよこ'){g.fillStyle='#ff9a2e';g.beginPath();g.moveTo(-r*.16,r*.12);g.lineTo(r*.16,r*.12);g.lineTo(0,open?r*.42:r*.32);g.closePath();g.fill();g.stroke()}
  if(!['ひよこ','うし','ぶた','ぞう','にわとり'].includes(k)){
    if(open){g.fillStyle='#e0705f';g.beginPath();g.ellipse(0,r*.32,r*.16,r*.2,0,0,7);g.fill();g.stroke()}
    else{if(k!=='かえる'){g.fillStyle='#6b4a35';g.beginPath();g.ellipse(0,r*.22,r*.07,r*.05,0,0,7);g.fill()}g.beginPath();g.arc(-r*.09,r*.3,r*.09,.1*Math.PI,.9*Math.PI);g.arc(r*.09,r*.3,r*.09,.1*Math.PI,.9*Math.PI);g.stroke()}
  }
  g.fillStyle='rgba(255,140,130,.45)';two(()=>{g.beginPath();g.ellipse(r*.6,r*.2,r*.15,r*.1,0,0,7);g.fill()});
  g.globalAlpha=.35;g.fillStyle='#fff';g.beginPath();g.ellipse(-r*.4,-r*.55,r*.22,r*.12,-.6,0,7);g.fill();g.globalAlpha=1;
  g.restore();
};

// ---- かみふぶき ----
K.parts=[];
// うかぶ もじ（ダメージ表示・コンボ表示 の かわり）
K.popText=(x,y,text,col='#ff5a4e',size=34)=>FX.txt.push({x,y,text,col,size,t:0});
// ひかって しゅっと とんでいく（コインの すいこみ）
K.flyTo=(x,y,tx,ty,col='#ffd21f',done)=>FX.fly.push({x0:x,y0:y,tx,ty,col,t:0,cx:(x+tx)/2+(Math.random()-.5)*200,cy:Math.min(y,ty)-120,done});
// ちゃくちの つちけむり
K.dust=(x,y,n=6,col='rgba(255,255,255,.85)')=>{for(let i=0;i<n;i++){const a=i%2?0:Math.PI;FX.dust.push({x,y,vx:Math.cos(a)*K.rnd(40,110),vy:-K.rnd(5,40),r:K.rnd(5,10),col,t:0})}};
// ヒットフラッシュ
K.flash=(x,y,r)=>FX.glow.push({x,y,r,t:0});
// レベルアップの ひかりの はしら
K.pillar=(x,text)=>FX.pillar.push({x,text,t:0});
K.drawFx=(g,dt)=>{
  const H=innerHeight;
  for(let i=FX.pillar.length-1;i>=0;i--){const p=FX.pillar[i];p.t+=dt;if(p.t>2){FX.pillar.splice(i,1);continue}const a=p.t<.3?p.t/.3:Math.max(0,1-(p.t-1.3)/.7),w=Math.min(1,p.t*4)*120;
    const gr=g.createLinearGradient(p.x-w,0,p.x+w,0);gr.addColorStop(0,'rgba(255,240,170,0)');gr.addColorStop(.5,`rgba(255,250,210,${.7*a})`);gr.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=gr;g.fillRect(p.x-w,0,w*2,H);
    const s=1+Math.max(0,.4-p.t)*1.5;g.save();g.globalAlpha=a;g.translate(p.x,H*.35);g.scale(s,s);g.font='800 54px "M PLUS Rounded 1c",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle='#fff';g.strokeText(p.text,0,0);g.fillStyle='#ff5a4e';g.fillText(p.text,0,0);g.restore();
    if(Math.random()<.5)K.parts.push({x:p.x+K.rnd(-w,w),y:H*K.rnd(.2,.9),vx:0,vy:-200,a:0,va:3,s:K.rnd(6,12),c:'#fff6a0',st:true,life:.6})}
  for(let i=FX.glow.length-1;i>=0;i--){const f=FX.glow[i];f.t+=dt;if(f.t>.18){FX.glow.splice(i,1);continue}g.fillStyle=`rgba(255,255,255,${.85*(1-f.t/.18)})`;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}
  for(let i=FX.dust.length-1;i>=0;i--){const d=FX.dust[i];d.t+=dt;if(d.t>.5){FX.dust.splice(i,1);continue}d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.92;g.globalAlpha=1-d.t/.5;g.fillStyle=d.col;g.beginPath();g.arc(d.x,d.y,d.r*(1+d.t*2),0,7);g.fill();g.globalAlpha=1}
  for(let i=FX.fly.length-1;i>=0;i--){const f=FX.fly[i];f.t+=dt*1.6;if(f.t>=1){FX.fly.splice(i,1);f.done&&f.done();continue}const k=f.t*f.t,u=1-k,x=u*u*f.x0+2*u*k*f.cx+k*k*f.tx,y=u*u*f.y0+2*u*k*f.cy+k*k*f.ty;
    g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x,y,14,0,7);g.fill();g.fillStyle=f.col;g.strokeStyle='#3a2a1a';g.lineWidth=2;K.star(g,x,y,11);g.fill();g.stroke()}
  for(let i=FX.txt.length-1;i>=0;i--){const t=FX.txt[i];t.t+=dt;if(t.t>1.1){FX.txt.splice(i,1);continue}const s=t.t<.15?.5+t.t/.15*.8:1.3-Math.min(.3,(t.t-.15)*1.5);
    g.save();g.globalAlpha=Math.min(1,(1.1-t.t)*3);g.translate(t.x,t.y-t.t*50);g.scale(s,s);g.font=`800 ${t.size}px "M PLUS Rounded 1c",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=t.size*.22;g.strokeStyle='#fff';g.strokeText(t.text,0,0);g.fillStyle=t.col;g.fillText(t.text,0,0);g.restore()}};
K.burst=(x,y,cols=K.COLS,n=30,spd=400,stars=.35)=>{for(let i=0;i<n;i++){const a=Math.random()*7,v=K.rnd(spd*.3,spd);K.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-spd*.4,a:0,va:K.rnd(-8,8),s:K.rnd(8,18),c:K.pick(cols),st:Math.random()<stars,life:K.rnd(.8,1.6)})}};
K.drawParts=(g,dt)=>{K.drawFx(g,dt);for(let i=K.parts.length-1;i>=0;i--){const p=K.parts[i];p.life-=dt;if(p.life<=0){K.parts.splice(i,1);continue}p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
  g.save();g.globalAlpha=Math.min(1,p.life*2);g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;if(p.st){K.star(g,0,0,p.s);g.fill()}else g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()}};

// ---- 「どこかな？」で登録した しゃしん ----
K.photos=()=>{let a=[];try{a=JSON.parse(localStorage.getItem('dokokana-photos')||'[]')}catch(e){}
  return a.map(p=>{const im=new Image();im.src=p.data;return{id:p.id,cut:p.cut,img:im}})};
K.savePhotos=a=>{try{localStorage.setItem('dokokana-photos',JSON.stringify(a));return true}catch(e){return false}};
K.rawPhotos=()=>{try{return JSON.parse(localStorage.getItem('dokokana-photos')||'[]')}catch(e){return[]}};
K.loadPhoto=f=>new Promise((res,rej)=>{const url=URL.createObjectURL(f),im=new Image();im.onerror=()=>{URL.revokeObjectURL(url);rej()};
  im.onload=()=>{const s=220,k=Math.min(1,s/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
    const g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data;let clear=0;for(let i=3;i<d.length;i+=28)if(d[i]<40)clear++;
    const cut=clear>d.length/28*.08;let data;
    if(cut)data=c.toDataURL('image/png');else{const q=document.createElement('canvas');q.width=q.height=s;const qk=Math.max(s/im.width,s/im.height);q.getContext('2d').drawImage(im,(s-im.width*qk)/2,(s-im.height*qk)/2,im.width*qk,im.height*qk);data=q.toDataURL('image/jpeg',.82)}
    URL.revokeObjectURL(url);res({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),data,cut})};im.src=url});
K.drawPhoto=(g,p,x,y,r)=>{const im=p.img;if(!im.complete||!im.width)return;
  if(p.cut){const s=Math.min(2.3*r/im.width,2.3*r/im.height);g.drawImage(im,x-im.width*s/2,y+r-im.height*s,im.width*s,im.height*s);return}
  g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#fff';g.fill();g.clip();const s=Math.max(2*r/im.width,2*r/im.height);g.drawImage(im,x-im.width*s/2,y-im.height*s/2,im.width*s,im.height*s);g.restore();
  g.lineWidth=r*.1;g.strokeStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.stroke()};

document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
return K;
})();
