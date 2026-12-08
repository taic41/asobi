/* =========================================================
   あそぼう！ キャラクター図鑑（全ゲーム共通）
   ---------------------------------------------------------
   使い方（ゲーム側）:
     <script src="kit.js"></script><script src="chara.js"></script>
     K.drawAnimal(g, 'ねこ', x, y, r, rot, open)   // r=頭の半径, open=口を開ける
     K.ANIMALS['ねこ'].cry      // 鳴き声（なきごえ）
     K.ANIMAL_KEYS              // 全キャラ（図鑑の並び順）
     K.QUIZ_KEYS                // 本物の鳴き声がある子だけ（なきごえクイズ用）
     K.charaList({rare:true})   // 条件で絞り込み
   新しいキャラの足し方:
     CH['なまえ']={c:'頭の色', cry:'なきごえ', quiz:true/false, g:'グループ',
       muz:'口元の色'|null, mouth:'w'|'smile'|'none', eye:'#色',
       back(g,r,C,o){ 頭のうしろに描く（耳・角・たてがみ） },
       pat(g,r,C,o){ 頭の中の模様（自動で頭の形に切り抜き） },
       top(g,r,C,o){ 顔の上に描く（くちばし・鼻など） } }
   絵のルール: 線は茶色 INK、パステル色、ほっぺ、てっぺんに光
   ========================================================= */
(()=>{
const INK='#6b4a35',CREAM='#fff6ea',PINK='#ffc2c2';
const two=(g,f)=>{for(const s of[-1,1]){g.save();g.scale(s,1);f(s);g.restore()}};
const E=(g,x,y,rx,ry,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7)};
const C0=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7)};
const fs=(g,col,st=true)=>{g.fillStyle=col;g.fill();if(st)g.stroke()};
const poly=(g,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
// よく使う耳
const earTri=(col,inner=PINK,w=.28,h=1.18)=>(g,r)=>two(g,()=>{poly(g,[[r*.28,-r*.82],[r*(.5+w*.9),-r*h],[r*.88,-r*.38]]);fs(g,col);if(inner){poly(g,[[r*.43,-r*.78],[r*(.5+w*.75),-r*(h-.2)],[r*.78,-r*.52]]);fs(g,inner,false)}});
const earRound=(col,inner,x=.7,y=-.7,s=.28)=>(g,r)=>two(g,()=>{C0(g,r*x,r*y,r*s);fs(g,col);if(inner){C0(g,r*x,r*y,r*s*.55);fs(g,inner,false)}});
const earSide=(col,inner)=>(g,r)=>two(g,()=>{E(g,r*.98,-r*.28,r*.3,r*.15,.35);fs(g,col);if(inner){E(g,r*.98,-r*.28,r*.17,r*.07,.35);fs(g,inner,false)}});
const nostrils=(g,r,y=.3,dx=.13,col=INK)=>{g.fillStyle=col;two(g,()=>{E(g,r*dx,r*y,r*.045,r*.06);g.fill()})};
const beak=(col='#ffb347')=>(g,r,C,o)=>{g.fillStyle=col;g.beginPath();g.moveTo(-r*.16,r*.12);g.lineTo(r*.16,r*.12);g.lineTo(0,o.open?r*.44:r*.34);g.closePath();g.fill();g.stroke();if(o.open){g.fillStyle='#e0705f';poly(g,[[-r*.1,r*.2],[r*.1,r*.2],[0,r*.3]]);g.fill()}};

const CH={
// ---------- いつもの なかま ----------
ねこ:{c:'#f6c38e',cry:'にゃーん',quiz:1,g:'pet',muz:CREAM,back:earTri('#f6c38e')},
いぬ:{c:'#e9bf8f',cry:'わんわん',quiz:1,g:'pet',muz:CREAM,back:(g,r)=>two(g,()=>{E(g,r*.9,-r*.1,r*.22,r*.5,-.3);fs(g,'#c48d5e')})},
くま:{c:'#b07d55',cry:'ぐおー',quiz:1,g:'forest',muz:CREAM,back:earRound('#b07d55','#e3b48c')},
うさぎ:{c:'#fffaf3',cry:'ぴょんぴょん',quiz:1,g:'pet',muz:CREAM,back:(g,r)=>two(g,()=>{E(g,r*.35,-r*1.2,r*.18,r*.5,.15);fs(g,'#fffaf3');E(g,r*.35,-r*1.18,r*.08,r*.34,.15);fs(g,'#ffb3c7',false)})},
ぶた:{c:'#ffd0da',cry:'ぶーぶー',quiz:1,g:'farm',mouth:'none',back:earRound('#ffd0da','#ffb0c2'),
  top:(g,r,C,o)=>{E(g,0,r*.25,r*.28,r*.2);fs(g,'#ff9fb8');nostrils(g,r,.25,.1);if(o.open){E(g,0,r*.58,r*.1,r*.08);fs(g,'#e0705f')}}},
かえる:{c:'#a9dc8e',cry:'けろけろ',quiz:1,g:'water',eye:'none',mouth:'smile',
  top:(g,r,C)=>two(g,()=>{C0(g,r*.45,-r*.85,r*.3);fs(g,C);C0(g,r*.45,-r*.85,r*.2);fs(g,'#fff',false);E(g,r*.45,-r*.82,r*.09,r*.12);fs(g,INK,false);C0(g,r*.42,-r*.88,r*.035);fs(g,'#fff',false)})},
うし:{c:'#fffaf3',cry:'もーもー',quiz:1,g:'farm',mouth:'none',
  back:(g,r,C)=>two(g,()=>{poly(g,[[r*.35,-r*.85],[r*.5,-r*1.25],[r*.6,-r*.8]]);fs(g,'#f5e6c8');E(g,r*1,-r*.35,r*.3,r*.15,.3);fs(g,C)}),
  pat:g=>{},
  top:(g,r,C,o)=>{g.fillStyle=INK;E(g,-r*.5,-r*.45,r*.28,r*.2,.4);g.fill();E(g,r*.62,-r*.55,r*.16,r*.12,0);g.fill();E(g,0,r*.4,r*.42,r*.26);fs(g,'#ffc2cf');nostrils(g,r,.4,.15);if(o.open){E(g,0,r*.72,r*.1,r*.07);fs(g,'#e0705f')}}},
ひよこ:{c:'#ffe68f',cry:'ぴよぴよ',quiz:1,g:'farm',mouth:'none',back:(g,r)=>{g.beginPath();g.moveTo(-r*.1,-r*.95);g.quadraticCurveTo(0,-r*1.35,r*.15,-r*.95);g.stroke()},top:beak('#ffa64d')},
ぞう:{c:'#cdd5e2',cry:'ぱおーん',quiz:1,g:'safari',mouth:'none',
  back:(g,r,C)=>two(g,()=>{E(g,r*.95,-r*.05,r*.55,r*.7,.2);fs(g,C);E(g,r*1,-r*.05,r*.32,r*.45,.2);fs(g,'#f3c4cf',false)}),
  top:(g,r,C,o)=>{g.fillStyle=C;g.beginPath();g.moveTo(-r*.18,r*.05);g.quadraticCurveTo(-r*.2,r*.9,r*.15,r*1.15);g.lineTo(r*.32,r*1.0);g.quadraticCurveTo(r*.1,r*.8,r*.18,r*.05);g.closePath();g.fill();g.stroke();if(o.open){E(g,r*.42,r*.45,r*.1,r*.13);fs(g,'#e0705f')}}},
ライオン:{c:'#f6c870',cry:'がおー',quiz:1,g:'safari',muz:CREAM,
  back:(g,r,C)=>{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;C0(g,Math.cos(a)*r*1.05,Math.sin(a)*r*1.05,r*.38);fs(g,'#e0a05a')}two(g,()=>{C0(g,r*.62,-r*.72,r*.2);fs(g,C)})}},
にわとり:{c:'#fffaf3',cry:'こけこっこー',quiz:1,g:'farm',mouth:'none',
  back:g=>{},top:(g,r,C,o)=>{for(const a of[-.25,0,.25]){C0(g,a*r,-r*1.02,r*.2);fs(g,'#ff6b6b')}beak('#ffa64d')(g,r,C,o);E(g,r*.02,r*.47,r*.08,r*.13);fs(g,'#ff6b6b',false)}},

// ---------- あたらしい なかま ----------
ドラゴン:{c:'#9fd88a',cry:'ぼわーっ',g:'fantasy',rare:1,muz:'#d6f0b8',mouth:'smile',
  back:(g,r,C)=>{two(g,()=>{g.beginPath();g.moveTo(r*.3,-r*.82);g.quadraticCurveTo(r*.45,-r*1.35,r*.75,-r*1.45);g.quadraticCurveTo(r*.6,-r*1.1,r*.62,-r*.68);g.closePath();fs(g,'#fff1c9');E(g,r*.98,-r*.3,r*.26,r*.12,-.3);fs(g,C)});
    for(const x of[-.18,.18])poly(g,[[r*x-r*.12,-r*.95],[r*x,-r*1.2],[r*x+r*.12,-r*.95]]),fs(g,'#ffb3c7')},
  top:(g,r)=>{nostrils(g,r,.25,.1);g.fillStyle='#fff';poly(g,[[r*.12,r*.4],[r*.2,r*.4],[r*.16,r*.5]]);g.fill()}},
ユニコーン:{c:'#fffaf3',cry:'きらりーん',g:'fantasy',rare:1,mouth:'smile',
  back:(g,r,C)=>{const M=['#ffc2dc','#d9c2ff','#bfe9ff','#c9f2d0'];for(let i=0;i<6;i++){C0(g,r*(.95-i*.05),-r*(.7-i*.28),r*.3);fs(g,M[i%4])}two(g,()=>{poly(g,[[r*.35,-r*.8],[r*.6,-r*1.25],[r*.72,-r*.62]]);fs(g,C)})},
  top:(g,r)=>{poly(g,[[-r*.13,-r*.72],[0,-r*1.5],[r*.13,-r*.72]]);fs(g,'#ffd56b');g.beginPath();for(const t of[.3,.55,.78]){g.moveTo(-r*.13*(1-t),-r*(.72+t*.78)+r*.05);g.lineTo(r*.13*(1-t),-r*(.72+t*.78)-r*.04)}g.stroke();
    for(let i=0;i<3;i++){C0(g,-r*(.25-i*.2),-r*.85,r*.17);fs(g,['#ffc2dc','#d9c2ff','#bfe9ff'][i])}}},
パンダ:{c:'#ffffff',cry:'ころころ',g:'rare',rare:1,eye:'#2a1f1a',
  back:earRound('#5a4a45',null,.68,-.72,.27),
  pat:(g,r)=>two(g,()=>{E(g,r*.34,-r*.02,r*.2,r*.25,-.5);fs(g,'#5a4a45',false)})},
くろひょう:{c:'#5b5262',cry:'ぐるるる',g:'rare',rare:1,muz:'#7d7386',eye:'#ffd34d',
  back:earTri('#5b5262','#8a7f93',.22,1.1)},
とら:{c:'#f7b46a',cry:'がるるる',g:'safari',rare:1,muz:CREAM,
  back:earRound('#f7b46a',CREAM,.66,-.74,.24),
  pat:(g,r)=>{g.fillStyle='#8a5a3a';for(const x of[-.18,0,.18]){E(g,r*x,-r*.82,r*.06,r*.2);g.fill()}two(g,()=>{for(const y of[-.15,.12]){E(g,r*.95,r*y,r*.25,r*.06,-.15);g.fill()}})}},
きりん:{c:'#ffd97a',cry:'のびーん',g:'safari',muz:'#f2c48e',mouth:'smile',
  back:(g,r,C)=>two(g,()=>{g.lineWidth*=1.6;g.beginPath();g.moveTo(r*.25,-r*.8);g.lineTo(r*.3,-r*1.3);g.stroke();g.lineWidth/=1.6;C0(g,r*.3,-r*1.32,r*.11);fs(g,'#c9874d');E(g,r*.95,-r*.45,r*.28,r*.13,-.3);fs(g,C)}),
  pat:(g,r)=>{g.fillStyle='#e7a25c';for(const[x,y,s]of[[-.55,-.45,.16],[.5,-.55,.13],[-.1,-.75,.1],[.7,.05,.12],[-.75,.15,.1]]){C0(g,r*x,r*y,r*s);g.fill()}},
  top:(g,r)=>nostrils(g,r,.33,.12)},
ペンギン:{c:'#55617f',cry:'ぺたぺた',g:'water',mouth:'none',
  pat:(g,r)=>{g.fillStyle='#fffaf3';C0(g,-r*.3,-r*.1,r*.42);g.fill();C0(g,r*.3,-r*.1,r*.42);g.fill();E(g,0,r*.4,r*.62,r*.55);g.fill()},
  top:(g,r,C,o)=>{g.fillStyle='#ffb347';E(g,0,r*.2,r*.15,r*.09);g.fill();g.stroke();if(o.open){E(g,0,r*.34,r*.08,r*.06);fs(g,'#e0705f')}}},
いるか:{c:'#8fc8ec',cry:'きゅいきゅい',quiz:1,g:'water',mouth:'smile',
  back:(g,r,C)=>{g.beginPath();g.moveTo(-r*.2,-r*.9);g.quadraticCurveTo(r*.1,-r*1.5,r*.35,-r*1.3);g.quadraticCurveTo(r*.2,-r*1.1,r*.3,-r*.85);g.closePath();fs(g,C)},
  pat:(g,r)=>{E(g,0,r*.65,r*.8,r*.5);fs(g,'#e6f4fc',false)},
  top:(g,r)=>{E(g,0,r*.22,r*.2,r*.1);fs(g,'#a9d6f2')}},
さめ:{c:'#9dbbd6',cry:'がぶがぶ',g:'water',rare:1,mouth:'none',
  back:(g,r,C)=>{poly(g,[[-r*.35,-r*.85],[r*.05,-r*1.55],[r*.35,-r*.85]]);fs(g,C);two(g,()=>{poly(g,[[r*.85,r*.2],[r*1.35,r*.45],[r*.8,r*.55]]);fs(g,C)})},
  pat:(g,r)=>{E(g,0,r*.75,r*.95,r*.55);fs(g,'#f4f8fb',false)},
  top:(g,r,C,o)=>{g.beginPath();g.moveTo(-r*.35,r*.32);g.quadraticCurveTo(0,o.open?r*.75:r*.55,r*.35,r*.32);g.closePath();fs(g,o.open?'#e0705f':'#fff');g.fillStyle='#fff';for(let i=0;i<4;i++){const x=-r*.27+i*r*.18;poly(g,[[x-r*.06,r*.34],[x+r*.06,r*.34],[x,r*.45]]);g.fill()}}},
わし:{c:'#fffaf3',cry:'ばさばさ',g:'sky',rare:1,mouth:'none',eye:'#4a3020',
  back:(g,r)=>{for(let i=0;i<9;i++){const a=Math.PI*(.05+i*.1125);C0(g,Math.cos(a)*r*.95,Math.sin(a)*r*.75+r*.2,r*.3);fs(g,'#a8744f')}},
  top:(g,r,C,o)=>{g.strokeStyle=INK;g.beginPath();two(g,()=>{g.moveTo(r*.15,-r*.22);g.lineTo(r*.5,-r*.28)});g.stroke();g.beginPath();g.moveTo(-r*.17,r*.08);g.quadraticCurveTo(0,r*.02,r*.17,r*.08);g.quadraticCurveTo(r*.12,r*.35,0,o.open?r*.5:r*.42);g.quadraticCurveTo(-r*.05,r*.25,-r*.17,r*.08);fs(g,'#ffc94a')}},
おおかみ:{c:'#b9bfcc',cry:'わおーん',quiz:1,g:'forest',rare:1,
  back:earTri('#b9bfcc',PINK,.24,1.25),
  pat:(g,r)=>{g.fillStyle='#f4f4f6';g.beginPath();g.moveTo(-r*1,r*.05);g.quadraticCurveTo(-r*.4,-r*.05,0,r*.15);g.quadraticCurveTo(r*.4,-r*.05,r*1,r*.05);g.lineTo(r,r);g.lineTo(-r,r);g.closePath();g.fill()}},
はくちょう:{c:'#ffffff',cry:'こーこー',g:'water',mouth:'none',
  back:(g,r)=>{g.beginPath();g.moveTo(-r*.05,-r*.95);g.quadraticCurveTo(r*.1,-r*1.25,r*.25,-r*1.05);g.stroke()},
  top:(g,r,C,o)=>{g.fillStyle='#ff9a4a';g.beginPath();g.moveTo(-r*.17,r*.12);g.quadraticCurveTo(0,r*.04,r*.17,r*.12);g.lineTo(0,o.open?r*.48:r*.4);g.closePath();g.fill();g.stroke();C0(g,0,r*.1,r*.08);fs(g,'#4a3a35',false)}},
へび:{c:'#a6d98a',cry:'にょろにょろ',g:'forest',mouth:'smile',
  pat:(g,r)=>{g.fillStyle='#86c46a';for(const[x,y]of[[0,-.7],[-.45,-.5],[.45,-.5],[-.75,0],[.75,0]]){poly(g,[[r*x,r*(y-.12)],[r*(x+.1),r*y],[r*x,r*(y+.12)],[r*(x-.1),r*y]]);g.fill()}E(g,0,r*.75,r*.6,r*.35);fs(g,'#e6f5c9',false)},
  top:(g,r,C,o)=>{g.strokeStyle='#ff6b7a';g.lineWidth*=1.3;g.beginPath();g.moveTo(0,r*.38);g.lineTo(0,r*.62);g.lineTo(-r*.07,r*.72);g.moveTo(0,r*.62);g.lineTo(r*.07,r*.72);g.stroke()}},
たこ:{c:'#ff9c8f',cry:'くねくね',g:'water',mouth:'none',hs:[1,1.05],
  back:(g,r,C)=>{for(let i=0;i<6;i++){const x=-r*.85+i*r*.34;C0(g,x,r*.95,r*.2);fs(g,C)}},
  pat:(g,r)=>{g.fillStyle='#ffc0b5';for(const[x,y,s]of[[-.35,-.6,.1],[.3,-.7,.08],[.05,-.85,.06]]){C0(g,r*x,r*y,r*s);g.fill()}},
  top:(g,r,C,o)=>{E(g,0,r*.35,r*.11,o.open?r*.15:r*.09);fs(g,'#ff8070')}},
しまうま:{c:'#ffffff',cry:'ぱかぱか',g:'safari',muz:'#d9d2cc',mouth:'smile',
  back:(g,r,C)=>{for(let i=0;i<5;i++){poly(g,[[r*(-.3+i*.15),-r*.9],[r*(-.22+i*.15),-r*1.22],[r*(-.14+i*.15),-r*.9]]);fs(g,'#4a3f3a')}two(g,()=>{E(g,r*.62,-r*.85,r*.13,r*.28,.5);fs(g,C)})},
  pat:(g,r)=>{g.strokeStyle='#4a3f3a';g.lineWidth=r*.1;g.beginPath();for(const y of[-.55,-.25])two(g,()=>{g.moveTo(r*1,r*y);g.quadraticCurveTo(r*.75,r*(y+.08),r*.6,r*(y+.02))});g.stroke();g.beginPath();for(const x of[-.15,.15]){g.moveTo(r*x,-r*1);g.lineTo(r*x*.6,-r*.62)}g.stroke()},
  top:(g,r)=>nostrils(g,r,.36,.12)},
きつね:{c:'#f6a25c',cry:'こんこん',quiz:1,g:'forest',
  back:earTri('#f6a25c',CREAM,.3,1.3),
  pat:(g,r)=>{g.fillStyle='#fffaf3';g.beginPath();g.moveTo(-r*1,r*.0);g.quadraticCurveTo(-r*.3,-r*.05,0,r*.2);g.quadraticCurveTo(r*.3,-r*.05,r*1,r*.0);g.lineTo(r,r);g.lineTo(-r,r);g.closePath();g.fill()}},
しか:{c:'#d9a066',cry:'ぴょこぴょこ',g:'forest',muz:CREAM,
  back:(g,r,C)=>two(g,()=>{g.strokeStyle='#e9c890';g.lineWidth=r*.11;g.lineCap='round';g.beginPath();g.moveTo(r*.3,-r*.8);g.lineTo(r*.45,-r*1.35);g.moveTo(r*.38,-r*1.08);g.lineTo(r*.65,-r*1.2);g.moveTo(r*.43,-r*1.25);g.lineTo(r*.3,-r*1.45);g.stroke();g.strokeStyle=INK;g.lineWidth=r*.065;E(g,r*.95,-r*.42,r*.28,r*.13,-.35);fs(g,C);E(g,r*.95,-r*.42,r*.15,r*.06,-.35);fs(g,PINK,false)}),
  pat:(g,r)=>{g.fillStyle='#fff6ea';for(const[x,y]of[[-.15,-.7],[.2,-.75],[0,-.5]]){C0(g,r*x,r*y,r*.06);g.fill()}}},
かめ:{c:'#bfe3a0',cry:'のそのそ',g:'water',mouth:'smile',
  back:(g,r)=>{E(g,0,-r*.15,r*1.32,r*1.05);fs(g,'#8cc070');g.beginPath();for(const a of[0,1.05,2.1,3.14,4.2,5.25]){g.moveTo(Math.cos(a)*r*1.05,Math.sin(a)*r*.85-r*.15);g.lineTo(Math.cos(a)*r*1.3,Math.sin(a)*r*1.03-r*.15)}g.stroke()}},
アライグマ:{c:'#b8b3ae',cry:'ごしごし',g:'forest',muz:'#fffaf3',eye:'#1f1612',
  back:earRound('#b8b3ae','#fffaf3',.64,-.74,.25),
  pat:(g,r)=>{g.fillStyle='#5a4f4a';two(g,()=>{E(g,r*.36,-r*.02,r*.3,r*.2,-.15);g.fill()});E(g,0,-r*.06,r*.2,r*.1);g.fill();g.fillStyle='#fffaf3';two(g,()=>{E(g,r*.32,-r*.32,r*.17,r*.07,-.1);g.fill()})}},
さる:{c:'#c98d5e',cry:'うっきー',quiz:1,g:'forest',
  back:(g,r,C)=>two(g,()=>{C0(g,r*1,-r*.05,r*.28);fs(g,C);C0(g,r*1,-r*.05,r*.16);fs(g,'#ffd9b8',false)}),
  pat:(g,r)=>{g.fillStyle='#ffe0c2';C0(g,-r*.3,-r*.12,r*.38);g.fill();C0(g,r*.3,-r*.12,r*.38);g.fill();E(g,0,r*.32,r*.6,r*.45);g.fill()}},
りす:{c:'#e0a06a',cry:'かりかり',g:'forest',muz:CREAM,
  back:(g,r,C)=>{g.save();g.translate(r*.85,r*.2);g.rotate(.3);g.beginPath();g.moveTo(0,r*.6);g.bezierCurveTo(r*1.1,r*.6,r*1.1,-r*1.2,r*.3,-r*1.1);g.bezierCurveTo(r*.9,-r*.6,r*.4,r*.2,0,r*.2);g.closePath();fs(g,'#eab585');g.restore();
    two(g,()=>{poly(g,[[r*.35,-r*.8],[r*.6,-r*1.25],[r*.75,-r*.6]]);fs(g,C);g.beginPath();g.moveTo(r*.6,-r*1.25);g.lineTo(r*.6,-r*1.4);g.stroke()})},
  top:(g,r,C,o)=>{if(!o.open){g.fillStyle='#fff';g.fillRect(-r*.07,r*.36,r*.14,r*.1);g.strokeRect(-r*.07,r*.36,r*.14,r*.1)}}},
うま:{c:'#c98a5a',cry:'ひひーん',quiz:1,g:'farm',muz:'#e8c3a0',mouth:'smile',
  back:(g,r,C)=>two(g,()=>{poly(g,[[r*.3,-r*.8],[r*.48,-r*1.25],[r*.66,-r*.7]]);fs(g,C)}),
  top:(g,r)=>{g.fillStyle='#7a5236';g.beginPath();g.moveTo(-r*.35,-r*.9);g.quadraticCurveTo(-r*.1,-r*1.25,r*.2,-r*1.05);g.quadraticCurveTo(r*.25,-r*.7,r*.05,-r*.5);g.quadraticCurveTo(-r*.05,-r*.75,-r*.35,-r*.9);g.fill();g.stroke();nostrils(g,r,.33,.14)}},
ハムスター:{c:'#f6c38e',cry:'もぐもぐ',g:'pet',
  back:earRound('#f6c38e','#ffb0c2',.6,-.78,.2),
  pat:(g,r)=>{E(g,0,r*.55,r*1.1,r*.75);fs(g,'#fffaf3',false)},
  top:(g,r)=>two(g,()=>{C0(g,r*.62,r*.28,r*.2);fs(g,'rgba(255,170,160,.5)',false)})},
やぎ:{c:'#fffaf3',cry:'めえー',g:'farm',mouth:'smile',
  back:(g,r,C)=>two(g,()=>{g.beginPath();g.moveTo(r*.25,-r*.8);g.quadraticCurveTo(r*.5,-r*1.4,r*.85,-r*1.05);g.quadraticCurveTo(r*.55,-r*1.1,r*.48,-r*.72);g.closePath();fs(g,'#d9cfc4');E(g,r*1,-r*.3,r*.3,r*.13,.35);fs(g,C)}),
  top:(g,r)=>{g.beginPath();g.moveTo(-r*.12,r*.85);g.quadraticCurveTo(0,r*1.35,r*.12,r*.85);fs(g,'#efe6dc');nostrils(g,r,.3,.1)}},
ひつじ:{c:'#fff1dd',cry:'めえめえ',quiz:1,g:'farm',
  back:(g,r)=>{for(let i=0;i<14;i++){const a=i/14*Math.PI*2;C0(g,Math.cos(a)*r*1.02,Math.sin(a)*r*1.02,r*.33);fs(g,'#ffffff')}two(g,()=>{E(g,r*1.08,-r*.15,r*.3,r*.13,.3);fs(g,'#f0d9bd')})},
  top:(g,r)=>{for(let i=0;i<5;i++){C0(g,r*(-.5+i*.25),-r*(.8+(i%2)*.08),r*.2);fs(g,'#ffffff')}}},
かも:{c:'#5fae7e',cry:'があがあ',quiz:1,g:'water',mouth:'none',
  pat:(g,r)=>{g.fillStyle='#fffaf3';g.fillRect(-r,r*.72,r*2,r*.14);g.fillStyle='#b58a6a';g.fillRect(-r,r*.86,r*2,r*.3)},
  top:(g,r,C,o)=>{E(g,0,r*.25,r*.3,o.open?r*.17:r*.13);fs(g,'#ffcf4a');g.beginPath();g.moveTo(-r*.27,r*.25);g.lineTo(r*.27,r*.25);g.stroke()}},
はと:{c:'#c3c6dc',cry:'くるっぽー',quiz:1,g:'sky',mouth:'none',
  pat:(g,r)=>{g.fillStyle='#9fd3bf';g.fillRect(-r,r*.6,r*2,r*.18);g.fillStyle='#c3a9e0';g.fillRect(-r,r*.78,r*2,r*.3)},
  top:(g,r,C,o)=>{g.fillStyle='#7a6f80';g.beginPath();g.moveTo(-r*.1,r*.1);g.lineTo(r*.1,r*.1);g.lineTo(0,o.open?r*.36:r*.3);g.closePath();g.fill();g.stroke();E(g,0,r*.1,r*.09,r*.05);fs(g,'#fff',false)}},
ふくろう:{c:'#b98a62',cry:'ほーほー',quiz:1,g:'forest',mouth:'none',eye:'none',
  back:(g,r,C)=>two(g,()=>{poly(g,[[r*.35,-r*.85],[r*.75,-r*1.3],[r*.8,-r*.55]]);fs(g,C)}),
  pat:(g,r)=>{g.fillStyle='#f3dcc0';two(g,()=>{C0(g,r*.36,-r*.1,r*.36);g.fill()});g.fillStyle='#d9b08a';for(const[x,y]of[[-.3,.6],[0,.7],[.3,.6],[-.15,.85],[.15,.85]]){g.beginPath();g.arc(r*x,r*y,r*.09,0,Math.PI);g.fill()}},
  top:(g,r,C,o)=>{two(g,()=>{C0(g,r*.36,-r*.1,r*.36);g.stroke();C0(g,r*.36,-r*.08,r*.15);fs(g,'#4a3020',false);C0(g,r*.32,-r*.14,r*.05);fs(g,'#fff',false)});poly(g,[[-r*.09,r*.18],[r*.09,r*.18],[0,o.open?r*.42:r*.36]]);fs(g,'#ffb347')}},
};

// 図鑑の並び（なじみのある子 → めずらしい子）
const ORDER=['ねこ','いぬ','くま','うさぎ','ぶた','かえる','うし','ひよこ','ぞう','ライオン','にわとり',
  'ハムスター','うま','ひつじ','やぎ','かも','はと','ふくろう','さる','りす','きつね','しか','アライグマ','かめ','へび','たこ',
  'しまうま','きりん','とら','おおかみ','ペンギン','いるか','さめ','わし','はくちょう',
  'くろひょう','パンダ','ユニコーン','ドラゴン'];
// レア度（★1〜5）: ガチャや図鑑で使う
const STAR={ドラゴン:5,ユニコーン:5,パンダ:4,くろひょう:4,とら:4,ぞう:3,きりん:3,ライオン:3,わし:3,さめ:3,いるか:3,ペンギン:3,おおかみ:3,
  くま:2,はくちょう:2,へび:2,たこ:2,しまうま:2,きつね:2,しか:2,かめ:2,アライグマ:2,さる:2,ふくろう:2};
K.ANIMALS={};for(const k of ORDER)K.ANIMALS[k]=Object.assign({n:k,star:STAR[k]||1},CH[k]);
// あつめた キャラ（ガチャ）: 最初から いつもの なかま は いる
K.coll=()=>{try{const c=JSON.parse(localStorage.getItem('asobi-coll')||'null');if(c)return c}catch(e){}const c={};for(const k of ORDER.slice(0,11))c[k]=1;return c};
K.saveColl=c=>{try{localStorage.setItem('asobi-coll',JSON.stringify(c))}catch(e){}};
K.ANIMAL_KEYS=ORDER.slice();
K.QUIZ_KEYS=ORDER.filter(k=>CH[k].quiz);
K.BASIC_KEYS=ORDER.slice(0,11);
K.charaList=(f={})=>ORDER.filter(k=>(!f.g||CH[k].g===f.g)&&(f.rare===undefined||!!CH[k].rare===f.rare)&&(!f.quiz||CH[k].quiz));

K.drawAnimal=(g,k,x,y,r,rot=0,open=false)=>{
  const A=K.ANIMALS[k]||K.ANIMALS['ねこ'],C=A.c,o={open},hs=A.hs||[1,1];
  g.save();g.translate(x,y);g.rotate(rot);g.lineWidth=Math.max(1.5,r*.065);g.strokeStyle=INK;g.lineJoin='round';g.lineCap='round';
  if(A.back){g.save();A.back(g,r,C,o);g.restore()}
  const head=()=>E(g,0,0,r*hs[0],r*hs[1]);
  head();g.fillStyle=C;g.fill();
  g.save();head();g.clip();
  if(A.pat)A.pat(g,r,C,o);
  if(A.muz){E(g,0,r*.34,r*.36,r*.26);g.fillStyle=A.muz;g.fill()}
  g.restore();
  head();g.stroke();
  if(A.eye!=='none'){g.fillStyle=A.eye||INK;two(g,()=>{E(g,r*.33,-r*.02,r*.085,r*.11);g.fill()});g.fillStyle='#fff';two(g,()=>{C0(g,r*.305,-r*.06,r*.035);g.fill()})}
  const m=A.mouth||'w';
  if(m!=='none'){
    if(open){E(g,0,r*.34,r*.15,r*.18);fs(g,'#e0705f')}
    else if(m==='w'){g.fillStyle=INK;E(g,0,r*.22,r*.07,r*.05);g.fill();g.beginPath();g.arc(-r*.09,r*.3,r*.09,.1*Math.PI,.9*Math.PI);g.arc(r*.09,r*.3,r*.09,.1*Math.PI,.9*Math.PI);g.stroke()}
    else{g.beginPath();g.arc(0,r*.2,r*.16,.2*Math.PI,.8*Math.PI);g.stroke()}
  }
  if(A.top){g.save();A.top(g,r,C,o);g.restore()}
  g.fillStyle='rgba(255,140,130,.45)';two(g,()=>{E(g,r*.6,r*.2,r*.15,r*.1);g.fill()});
  g.globalAlpha=.35;g.fillStyle='#fff';E(g,-r*.4,-r*.55*hs[1],r*.22,r*.12,-.6);g.fill();g.globalAlpha=1;
  g.restore();
};
})();
