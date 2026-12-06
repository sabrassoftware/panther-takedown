// Dependency-free playable browser preview. Main production source is src/game/ (Phaser + TypeScript).
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const images={}, sounds={};
const RIVAL_ESCAPE_CHANCE=.4;
const PLAYER_ESCAPE_FAILURE_CHANCE=.25;
const PLAYER_DEFEND_FAILURE_CHANCE=.25;
const RIVAL_QUICK_OPENING_CHANCE=.3, RIVAL_QUICK_AFTER_ESCAPE_CHANCE=.7, RIVAL_QUICK_ATTACK_DELAY_MS=500;
function rivalAttackDelay(quickChance,normalDelay){return Math.random()<quickChance?RIVAL_QUICK_ATTACK_DELAY_MS:normalDelay;}
for(const color of ['blue','red']) for(const pose of ['neutral','shoot','defend','top','bottom','victory']){const k=`${color}-${pose}`;images[k]=new Image();images[k].src=`./public/assets/art/${k}.png`;}
images['blue-defeat']=new Image();images['blue-defeat'].src='./public/assets/art/blue-defeat.png';
images.arena=new Image();images.arena.src='./public/assets/art/arena.png';
for(const k of ['whistle','shoot','score','defend','escape']){sounds[k]=new Audio(`./public/assets/audio/${k}.wav`);sounds[k].volume=.35;}
sounds.victory=new Audio('./public/assets/audio/cheer-and-applause.mp3');sounds.victory.volume=.35;
sounds.lose=new Audio('./public/assets/audio/crowd-disappointment.mp3');sounds.lose.volume=.35;
function audio(k){try{sounds[k].currentTime=0;sounds[k].play().catch(()=>{});}catch{}}
let mode='title',state='neutral',p=0,o=0,remaining=45,nextAttack=0,threatUntil=0,busyUntil=0,pinAt=0,groundUntil=0,playerPose='neutral',oppPose='neutral',message='',messageUntil=0,clock=0,last=performance.now(),pin=false;
const buttons=[{key:'shoot',name:'SHOOT',x:72,w:240},{key:'defend',name:'DEFEND',x:360,w:240},{key:'escape',name:'ESCAPE',x:648,w:240}];
function text(s,x,y,size=25,color='white',align='center'){ctx.save();ctx.font=`900 ${size}px Arial`;ctx.fillStyle=color;ctx.textAlign=align;ctx.lineJoin='round';ctx.strokeStyle='#071b36';ctx.lineWidth=5;ctx.strokeText(s,x,y);ctx.fillText(s,x,y);ctx.restore();}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function drawImg(key,x,y,w,h){const a=images[key];if(!a?.complete||!a.naturalWidth)return;ctx.drawImage(a,x,y,w,h);}
function msg(s){message=s;messageUntil=performance.now()+1100;}
function reset(){mode='game';state='neutral';p=0;o=0;remaining=45;clock=0;nextAttack=performance.now()+rivalAttackDelay(RIVAL_QUICK_OPENING_CHANCE,2200);threatUntil=0;busyUntil=0;pinAt=0;groundUntil=0;playerPose='neutral';oppPose='neutral';message='';pin=false;audio('whistle');}
function over(result,wasPin=false){mode=result;pin=wasPin;audio(result==='win'?'victory':'lose');}
function available(key,t){return mode==='game'&&t>busyUntil&&(key==='shoot'?state==='neutral'&&!threatUntil:key==='defend'?state==='neutral'&&!!threatUntil:state==='bottom');}
function act(key){const t=performance.now();if(mode!=='game'){if(mode==='title'||mode==='win'||mode==='lose'||mode==='draw')reset();return;}if(!available(key,t))return;
 if(key==='shoot'){busyUntil=t+1000;playerPose='shoot';oppPose='neutral';audio('shoot');setTimeout(()=>{if(mode!=='game')return;if(Math.random()<.65){p+=3;state='top';playerPose='top';oppPose='bottom';msg('TAKEDOWN! +3');audio('score');pinAt=performance.now()+1000;}else{msg('SHOT BLOCKED!');playerPose='neutral';}busyUntil=performance.now()+350;nextAttack=performance.now()+2400;},480);}
 else if(key==='defend'){threatUntil=0;if(Math.random()<PLAYER_DEFEND_FAILURE_CHANCE){state='bottom';playerPose='bottom';oppPose='top';o+=3;groundUntil=t+1400;msg('RIVAL TAKEDOWN! +3');audio('score');return;}busyUntil=t+700;playerPose='defend';oppPose='shoot';msg('SPRAWL!');audio('defend');setTimeout(()=>{if(mode!=='game')return;playerPose=oppPose='neutral';nextAttack=performance.now()+2200;},650);}
 else if(key==='escape'){if(t>=groundUntil)return;if(Math.random()<PLAYER_ESCAPE_FAILURE_CHANCE){groundUntil=0;over('lose',true);return;}groundUntil=0;busyUntil=t+700;playerPose='bottom';msg('ESCAPE! +1');audio('escape');setTimeout(()=>{if(mode!=='game')return;p+=1;state='neutral';playerPose=oppPose='neutral';nextAttack=performance.now()+2200;},520);}
}
function update(dt,t){if(mode!=='game')return;clock+=dt;while(clock>=1000){clock-=1000;remaining--;if(remaining<=0){over(p>o?'win':p<o?'lose':'draw');return;}}
 if(state==='neutral'&&t>busyUntil){if(threatUntil&&t>threatUntil){threatUntil=0;state='bottom';playerPose='bottom';oppPose='top';o+=3;groundUntil=t+1400;msg('RIVAL TAKEDOWN! +3');audio('score');}else if(!threatUntil&&t>nextAttack){threatUntil=t+1400;oppPose='shoot';msg('DEFEND!');}}
 if(state==='top'&&pinAt&&t>=pinAt){pinAt=0;if(Math.random()<RIVAL_ESCAPE_CHANCE){o++;state='neutral';playerPose=oppPose='neutral';nextAttack=t+rivalAttackDelay(RIVAL_QUICK_AFTER_ESCAPE_CHANCE,2200);msg('RIVAL ESCAPE! +1');audio('escape');}else over('win',true);}
 if(state==='bottom'&&groundUntil&&t>=groundUntil){groundUntil=0;over('lose',true);}
}
function draw(t){ctx.clearRect(0,0,960,540);drawImg('arena',0,0,960,540);
 if(mode==='title'){rect(0,0,960,540,'#06142cc9');text('SPRINGBORO WRESTLING',480,130,31,'#b6d8ff');text('PANTHER',480,231,84);text('TAKEDOWN',480,316,84);text('LIGHTNING FAST TAKEDOWN!',480,369,27,'#ffd94d');rect(365,391,230,62,'#146bd0');text('▶ PLAY',480,434,37);text('Supported by Lightning Landscaping',480,491,18,'#e6edfa');text('Created by Sabras Software — Sabras.io',480,521,16,'#a9cee9');return;}
 if(mode!=='game'){rect(0,0,960,540,'#06142cd9');drawImg(mode==='win'?'blue-victory':'blue-defeat',64,152,270,270);text(mode==='win'?'PANTHERS WIN!':mode==='draw'?'TIE MATCH!':'TRY AGAIN!',624,166,54,mode==='win'?'#ffd94d':'white');text(mode==='win'?'LIGHTNING FAST TAKEDOWN!':'BACK TO THE MAT!',624,222,27);text(`PANTHERS ${p} — RIVALS ${o}${pin?' • PIN!':''}`,624,279,24);rect(483,318,288,65,'#166cce');text('↻ PLAY AGAIN',627,364,31);text('Supported by Lightning Landscaping',624,460,18);text('Created by Sabras Software — Sabras.io',624,498,17,'#aacbea');return;}
 rect(0,0,960,91,'#05142ef2');text('PANTHERS',145,31,22,'#9fd5ff');text('RIVALS',810,31,22,'#ffb3b9');text(`${p}  —  ${o}`,480,48,45);text(`0:${String(Math.max(0,remaining)).padStart(2,'0')}`,480,81,24,'#ffe35e');
 if(state==='neutral'){drawImg(`blue-${playerPose}`,206,186,245,245);drawImg(`red-${oppPose}`,522,186,245,245);}else{drawImg(`red-${oppPose}`,460,220,260,240);drawImg(`blue-${playerPose}`,302,220,270,240);}
 if(t<messageUntil)text(message,480,158,35,'#ffe45f');
 rect(0,434,960,106,'#06152cef');for(const b of buttons){const on=available(b.key,t);rect(b.x,453,b.w,68,on?'#156ad1':'#3b4c65');ctx.strokeStyle=on?'#bce1ff':'#75869d';ctx.lineWidth=3;ctx.strokeRect(b.x,453,b.w,68);text(b.name,b.x+b.w/2,498,30,on?'white':'#aab8c9');}
}
function tick(t){const dt=Math.min(100,t-last);last=t;update(dt,t);draw(t);requestAnimationFrame(tick);}requestAnimationFrame(tick);
function inputAt(clientX,clientY){const r=canvas.getBoundingClientRect(),x=(clientX-r.left)*960/r.width,y=(clientY-r.top)*540/r.height;if(mode!=='game'){act('start');return;}if(y>434){const b=buttons.find(b=>x>=b.x&&x<=b.x+b.w);if(b)act(b.key);}}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();inputAt(e.clientX,e.clientY)});
window.addEventListener('keydown',e=>{const key=({'ArrowDown':'shoot','ArrowUp':'defend','ArrowRight':'escape','Enter':'start',' ':'start'})[e.key];if(key){e.preventDefault();act(key);}});
