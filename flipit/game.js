'use strict';
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas');const c=canvas.getContext('2d');
const W=720,X=106,T=44,PI=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let H,B;
function layout(){
 H=innerWidth<550&&innerHeight>innerWidth?810:440;B=H-T;
 canvas.width=W*2;canvas.height=H*2;c.setTransform(2,0,0,2,0,0);
 document.querySelector('main').style.maxWidth=Math.max(200,(innerHeight-(innerHeight<=520?78:150))*W/H)+'px';
}
layout();window.onresize=layout;
const zones=['네온 도시','기계 공장','비밀 연구소','용암 지대','차원 붕괴'];
const themeDuration=3;
const starts=[0,100,250,500,800].map(n=>n*themeDuration);
const bossStart=7200*themeDuration,bossEnd=8100*themeDuration;
const colors=[['#100f3a','#593391','#ff7797','#66f5ff'],['#101c39','#205880','#ffa460','#ffcc57'],['#071731','#174687','#43dbc1','#8bfef8'],['#261036','#842041','#ff853c','#ffb743'],['#19093c','#742cb3','#fb46a0','#91fcff']];
const area=m=>starts.filter(s=>s<=m).length-1;
// Scoring is independent of obstacle timing and world speed.
const unitsPerMeter=60;
const meters=distance=>Math.floor(distance/unitsPerMeter);
let sound=true,ac,best=0;
try{best=Math.max(Number(localStorage.flipItBestV6)||0,meters((Number(localStorage.flipItBestV3)||0)*20),meters((Number(localStorage.flipItBest)||0)*10));sound=localStorage.flipSound!=='off'}catch{}
function fx(from,to,len=.1,type='sine'){
 if(!sound||!window.AudioContext)return;
 try{
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume();
 const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;
 o.type=type;o.frequency.setValueAtTime(from,n);o.frequency.exponentialRampToValueAtTime(to,n+len);
 a.gain.setValueAtTime(.055,n);a.gain.exponentialRampToValueAtTime(.0001,n+len);
 o.connect(a);a.connect(ac.destination);o.start();o.stop(n+len);
 }catch{}
}
let state='ready',d,p,v,g,clock=0,time,obs,next,side,index,bits,fever,shield,charge,combo,maxCombo,perfect,stage,banner,msg,msgTime,kick,ended,record,flips;
function reset(){
 d=0;p=1;g=1;v=0;obs=[];next=510;side=1;index=0;bits=[];
 fever=shield=charge=combo=maxCombo=perfect=stage=msgTime=kick=time=flips=0;
 banner=0;record=false;
}
reset();
function pause(){
 if(state==='run')state='paused';else if(state==='paused')state='run';
}
function action(){
 if(state==='paused'){pause();return}
 if(state!=='run'){reset();state='run'}
 flip();
}
function flip(){
 g=-g;v=g*1.55;flips++;fx(g>0?510:220,g>0?145:650);

}
$('pause').onclick=pause;
$('audio').onclick=()=>{sound=!sound;try{localStorage.flipSound=sound?'on':'off'}catch{}fx(280,780)};
canvas.onpointerdown=e=>{e.preventDefault();if(state==='run')action()};
window.onkeydown=e=>{if(e.repeat)return;if(e.code==='Space'&&e.target.tagName==='BUTTON'&&state!=='run')return;if(e.code==='Space'){e.preventDefault();action()}if(['KeyP','Escape'].includes(e.code))pause()};
document.onvisibilitychange=()=>{if(document.hidden&&state==='run')pause()};
window.onblur=()=>{if(state==='run')pause()};
function burst(x,y,n,color,speed=210){
 for(let i=0;i<n;i++){
 const a=Math.random()*PI*2,b=Math.random()*speed;
 bits.push({x,y,u:Math.cos(a)*b,v:Math.sin(a)*b,life:.22+Math.random()*.45,color});
 }
}
function notify(s){msg=s;msgTime=.82}
function generate(){
 const zone=area((next-X)/10),boss=next-X>=bossStart&&next-X<bossEnd;
 const patterns=[['spike'],['saw','spike','saw','tight'],['laser','spike','saw','gate','tight'],['rise','saw','rise','laser','tight'],['gate','saw','laser','rise','tight','spike']];
 const list=patterns[zone];
 let type=boss?'laser':list[index%list.length];
 const w={spike:36*(index===0?2:1+Math.floor(Math.random()*3)),saw:82,laser:44,rise:82,gate:50,tight:66}[type];
 obs.push({x:next,s:side,type,w,boss,phase:index*1.8,min:Infinity});
 next+=w+Math.max(182,276-zone*19)+Math.random()*50+(type==='gate'?110:0);
 if(type!=='gate'&&(index===0||Math.random()<.78||boss))side*=-1;
 index++;
}
function height(o,x){
 if(o.type==='saw')return 96;
 if(o.type==='rise')return 68+32*Math.sin(time*4+o.phase);
 if(o.type==='laser')return (B-T)*.59;
 if(o.type==='tight')return (B-T)*.32;
 return 48;
}
function gap(o,x,y){
 const h=o.s===1?B-y:y-T,a=X-x,w=o.w;
 if(o.type==='saw')return Math.hypot(a-w/2,h-55)-56;
 if(o.type==='spike'||o.type==='rise'){
 const count=o.type==='rise'?2:w/36,unit=w/count;
 const dx=Math.min(...Array.from({length:count},(_,i)=>Math.abs(a-unit*(i+.5))));
 const k=height(o,x);
 return Math.max(dx-unit/2-13,h-k+Math.max(0,dx-12)*2*k/unit-14);
 }
 const dx=Math.max(-a,a-w)-14;
 if(o.type==='tight')return Math.max(dx,Math.min(h,B-T-h)-height(o,x)-14);
 return Math.max(dx,h-height(o,x)-14);
}
function reward(){
 combo++;perfect++;maxCombo=Math.max(combo,maxCombo);charge++;notify('PERFECT  ×'+combo);
 fx(650,1200+combo*45,.17);burst(X,T+p*(B-T),6,'#ffe468');
 if(charge>=4){fever=5;charge=0;kick=.22;notify('FEVER!');fx(95,1200,.55,'triangle')}
}
function step(dt){
 time+=dt;msgTime-=dt;banner-=dt;
 if(fever>0){fever-=dt;if(fever<=0){shield=1;notify('보호막 1초')}}
 else shield-=dt;
 let speed=Math.min(455,290+d*.019)*(fever>0?1.55:1);
 d+=dt*speed;
 if(area(d/10)!==stage){stage=area(d/10);banner=1.35;fx(300,960,.35)}
 if(d>=bossStart&&d-speed*dt<bossStart){banner=1.6;fx(230,65,.65,'sawtooth')}
 v+=g*8.6*dt;
 // Slow vertical movement in the center of a tunnel so a timed flip can cross it.
 const tunnel=obs.some(o=>o.type==='tight'&&!o.dead&&o.x-d-X<140&&o.x+o.w-d-X>-18);
 if(tunnel&&p>.37&&p<.63)v=clamp(v,-.58,.58);
 p+=v*dt;
 if(p<=0||p>=1){p=clamp(p,0,1);v=0}
 const y=T+19+p*(B-T-38);
 while(next<d+W+60)generate();
 obs=obs.filter(o=>o.x+o.w>d-20&&!o.dead);
 for(const o of obs){
 let x=o.x-d;
 if(o.type==='gate'){
 if(x+o.w/2<=X&&!o.done){o.done=true;if(fever<=0&&shield<=0){flip();notify('강제 반전!')}}
 continue;
 }
 if(o.done)continue;
 if(fever>0||shield>0){
 if(x<X+42){o.dead=true;burst(x+20,o.s>0?B-32:T+32,22,'#ff905d');kick=.11;fx(150,35,.13,'triangle')}
 continue;
 }
 const dist=gap(o,x,y);o.min=Math.min(o.min,dist);
 if(dist<=0){
 state='over';ended=performance.now();record=meters(d)>best;
 saveBest()
 burst(X,y,16,'#'+kit[skin][2],180);kick=.23;fx(330,30,.45,'sawtooth');break;
 }
 if(x+o.w<X-18){o.done=true;if(o.min<=26)reward();else combo=0}
 }
}
function rect(x,y,w,h,col,r=0){
 c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
function poly(a,col){c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
function text(str,x,y,size,col='#fff',italic=false){
 c.font=(italic?'italic ':'')+'900 '+size+'px system-ui,sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(str,x,y);
}
function sky(){
 const [a,b,hue,light]=colors[stage],grad=c.createLinearGradient(0,T,0,B);
 grad.addColorStop(0,a);grad.addColorStop(.56,b);grad.addColorStop(1,hue);
 rect(0,0,W,H,grad);
 for(let i=1;i<99;i++){
 const x=((i*139-d*.065)%W+W)%W,y=T+(i*71)%(B-T-42);
 dot(x,y,1+(i%9===0?1:0),'#fff9');
 if(i%11===0)rect(x-4,y-.5,8,1,'#fff9');
 }
 const moonY=T+(B-T)*.32;
 c.save();c.shadowColor=hue;c.shadowBlur=35;dot(578,moonY,65,hue);c.restore();
 for(let i=0;i<7;i++){let w=Math.sqrt(65**2-(i*9)**2);rect(578-w,moonY+i*9,w*2,1+i*.8,b)}
 if(stage===4)for(let i=0;i<9;i++){
 c.strokeStyle='#aa87ff60';c.lineWidth=3;c.beginPath();c.arc(360,H/2,((i*51+time*65)%465),0,2*PI);c.stroke()
 }
 for(let j=0;j<2;j++){
 const offset=d*(.12+j*.16);
 for(let i=0;i<18;i++){
 let k=i+Math.floor(offset/47),x=i*47-offset%47;
 let y=B-(.12+(.5+Math.sin(k*79+j)*.5)*.28)*(B-T)*(j?.72:1);
 let col=j?'#141433':'#302154';
 rect(x,y,48,B-y,col);
 if(k%3===0){rect(x+8,y-11,28,12,col);rect(x+17,y-30,3,24,col);dot(x+18,y-31,2,'#fa74ad')}
 if(stage===1||stage===3){rect(x+30,y-44,12,44,col);rect(x+28,y-45,16,6,hue)}
 for(let l=0;l<3;l++)for(let m=0;m<5;m++)if((l+k*m)%4<2)rect(x+7+l*12,y+8+m*14,6,6,(k%2?hue:light)+(j?'87':'4a'));
 }}
 if(stage===2)for(let i=0;i<10;i++)rect(i*90-(d*.32)%90,T,5,B-T,'#6ae3ff33');
 if(fever>0||state==='run')for(let i=0;i<24;i++){
 let x=800-(d*1.7+i*73)%840;
 rect(x,T+i*97%(B-T),fever>0?87:22,fever>0?3:1,fever>0?'#ffe87a9c':'#ffffff35')
 }
 for(let s of [1,-1]){
 c.save();c.translate(0,s===1?B:T);c.scale(1,s);
 rect(0,0,W,T,'#0e1026');rect(0,0,W,5,fever>0?'#ffd366':light);
 rect(0,6,W,4,'#623b96');
 for(let x=-d%56;x<W;x+=56){
 poly([[x,15],[x+38,15],[x+20,32],[x-18,32]],'#272346');
 if(stage===3)rect(x,12,39,6,'#ff6a39')
 }c.restore()
 }
}
function hazard(o){
 if(o.dead)return;
 const x=o.x-d,w=o.w,h=height(o,x);
 c.save();c.translate(x,o.s===1?B:T);c.scale(1,-o.s);
 if(o.type==='saw'){
 c.translate(w/2,55);c.rotate(time*4);
 poly(Array.from({length:32},(_,i)=>{const a=PI*i/16,r=i%2?32:42;return [Math.cos(a)*r,Math.sin(a)*r]}),'#ff568b');
 dot(0,0,29,'#ffdec5');dot(0,0,23,'#342048');dot(0,0,10,'#ff5260');
 for(let i=0;i<4;i++){c.rotate(PI/2);dot(15,0,3,'#ffb193')}
 }else if(o.type==='laser'){
 rect(0,-7,w,20,'#ff4974',5);rect(5,0,w-10,7,'#fff');
 if(x>X+260){for(let i=16;i<h;i+=21)rect(w/2-2,i,4,11,'#ff9d92');rect(2,h-5,w-4,5,'#ff4860')}
 else{c.shadowColor='#ff134e';c.shadowBlur=22;rect(0,10,w,h-10,'#ff2f61bf');rect(13,9,w-26,h-9,'#fff2b6')}
 }else if(o.type==='tight'){
 for(let i=0;i<2;i++){c.save();if(i){c.translate(0,B-T);c.scale(1,-1)}
 rect(0,-2,w,h,'#ff527a',7);rect(5,0,w-10,h-8,'#381e44',4);
 for(let k=0;k<h-25;k+=24)rect(9,k,w-18,8,'#8a365b');rect(8,h-10,w-16,5,'#fff4a8');c.restore()}
 }else if(o.type==='gate'){
 c.globalAlpha=o.done?.25:1;rect(0,0,w,B-T,'#7c62ff66');rect(0,0,4,B-T,'#bfbfff');rect(w-4,0,4,B-T,'#bfbfff');
 for(let i=0;i<4;i++)poly([[8,0],[25,13],[42,0],[42,9],[25,23],[8,9]].map(([u,v])=>[u,v+(i+.35)*(B-T)/4]),'#bcfcff')
 }else{
 const unit=o.type==='rise'?w/2:36;
 for(let a=0;a<w;a+=unit){
 poly([[a,0],[a+unit/2,h],[a+unit,0]],'#ffe2ce');
 poly([[a+3,0],[a+unit/2,h-8],[a+unit-3,0]],'#ff356b');
 poly([[a+unit/2,0],[a+unit/2,h-11],[a+unit-4,0]],'#b11b60')
 }}
 c.restore();
}
function slime(x,y){
 drawMotes(c,skin,x,y,clock,g);
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(1,g);
 if(shield>0||fever>0){
  c.strokeStyle=fever>0?'#ffdd62':'#94fff2';c.lineWidth=2;c.beginPath();c.arc(0,0,30,0,PI*2);c.stroke()
 }
 c.imageSmoothingEnabled=false;
 c.drawImage(sprites[skin],0,2,32,28,-22,-19,44,38);
 c.restore()
}
const glyphs={F:['11111','10000','11110','10000','10000'],L:['10000','10000','10000','10000','11111'],I:['111','010','010','010','111'],P:['11110','10001','11110','10000','10000'],T:['11111','00100','00100','00100','00100'],'!':['1','1','1','0','1']};
function title(y){
 c.save();c.translate(W/2,y);c.transform(1,0,-.15,1,0,0);
 for(let layer of [2,1,0]){
 let x=-220;
 for(let letter of 'FLIP IT!'){
 if(letter===' '){x+=20;continue}
 let rows=glyphs[letter];
 rows.forEach((row,i)=>[...row].forEach((z,j)=>{
 if(z==='1'){let m=layer?4:0;rect(x+j*12-m,i*12-m+layer*6,12+2*m,12+2*m,layer===2?'#110d31':layer===1?'#642b88':x<0?'#87ffe2':'#ffdf69')}
 }));x+=(rows[0].length+1)*12
 }}
 c.restore()
}
const skins=kit;
let skin=0,lastMenu='';
try{skin=skins[localStorage.flipSkin]?Number(localStorage.flipSkin):0}catch{}
function saveBest(){
 best=Math.max(best,meters(d));try{localStorage.flipItBestV6=best}catch{}
}
function chooseSkin(id){
 skin=id;
 $('skinName').textContent=skins[id][0]+'  ·  '+skins[id][1];
 Array.from($('skins').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)));
}
function createSkins(){
 const selected=skin;
 skins.forEach(([name],id)=>{
  const icon=sprites[id];

  const b=document.createElement('button'),img=document.createElement('img');
  img.src=icon.toDataURL();img.alt='';b.append(img);b.setAttribute('aria-label',name);b.title=name;
  b.onclick=()=>{chooseSkin(id);try{localStorage.flipSkin=id}catch{}fx(380,620)};
  $('skins').append(b);
 });
 chooseSkin(selected);
}
createSkins();
$('primary').onclick=()=>{if(state!=='run')action()};
$('homeBtn').onclick=()=>{
 if(state!=='paused'&&state!=='over')return;
 saveBest();reset();state='ready';
};
function syncMenu(){
 if(lastMenu===state)return;
 lastMenu=state;
 const home=state==='ready',over=state==='over';
 $('menus').hidden=state==='run';
 $('pause').disabled=state!=='run';
 $('menus').className=home?'home':'';
 $('wardrobe').hidden=!home;
 $('homeBtn').hidden=home;
 $('summary').textContent=home?'★  최고 기록  '+best+' m':(over?(record?'신기록!':'게임 종료'):'일시정지')+'  ·  '+meters(d)+' m';
 $('stats').hidden=home;
 $('stats').textContent=over?'퍼펙트 '+perfect+'회   ·   최대 '+maxCombo+'콤보':zones[stage];
 $('primary').textContent=home?'게임 시작  ▶':over?'다시 도전  ↻':'게임 재개  ▶';
}
function render(){
 syncMenu();
 c.save();if(kick>0)c.translate((Math.random()-.5)*kick*31,(Math.random()-.5)*kick*31);
 sky();
 if(state==='ready'){
 hazard({x:530,w:108,type:'spike',s:1});hazard({x:44,w:72,type:'spike',s:-1});
 slime(X,B-19)
 }else{
 obs.forEach(hazard);
 if(d>bossStart-150&&d<bossEnd){
 const y=H/2+Math.sin(time*3)*70;
 dot(0,y,58,'#200f2e');dot(23,y,26,'#ff3956');dot(27,y,14,'#ffc879');dot(30,y,8,'#270e32');
 }
 if(state!=='over'){
 slime(X,T+19+p*(B-T-38))
 }}
 for(let b of bits){c.globalAlpha=clamp(b.life*4,0,1);rect(b.x,b.y,6,6,b.color)}
 c.globalAlpha=1;c.restore();
 const m=H/2;
 if(state==='run'){
 if(msgTime>0)text(msg,218,T+56,24,'#fff09b',true);
 if(banner>0)text(d>=bossStart&&d<starts[4]*10?'⚠  보스 추격전':zones[stage],W/2,m-55,30);
 if(fever>0)text('FEVER  '+fever.toFixed(1),W/2,32,26,'#ffdd62',true);
 else if(d>bossStart-100&&d<bossEnd)text('BOSS   '+Math.ceil((bossEnd-d)/unitsPerMeter)+' m',W/2,31,22,'#ff8c8c');
 else if(combo)text('COMBO ×'+combo,W/2,31,22,'#89ffe2',true);
 }else if(state==='ready'){title(H===810?124:55)}
 $('meters').textContent=meters(d)+' m';$('best').textContent='★ '+best+' m';
 $('zone').textContent='0'+(stage+1)+'  '+zones[stage];
 $('fill').style.width=(fever>0?fever*20:charge*25)+'%';
 $('fuel').textContent=fever>0?'FEVER '+fever.toFixed(1):'FEVER '+charge+'/4';
 $('pause').textContent=state==='paused'?'▶':'Ⅱ';
 $('waves').setAttribute('d',sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M15 9l7 7m0-7l-7 7');
 $('tip').textContent=state==='ready'?'화면 탭으로 중력 반전 · 아슬아슬한 회피 4번이면 피버!':state==='run'?(stage>=2?'보라색 게이트는 중력을 뒤집어요 · 점선은 레이저 예고':'화면 탭 또는 스페이스바로 중력 반전'):(state==='paused'?'메뉴로 돌아가면 이번 판은 종료되고 최고 기록은 저장돼요':'최고 기록은 이 브라우저에 저장돼요');
}
let last=performance.now();
function frame(now){
 let dt=Math.min(.08,(now-last)/1000);last=now;
 if(state!=='paused'){
 clock+=dt;kick-=dt;
 bits=bits.filter(b=>{b.x+=b.u*dt;b.y+=b.v*dt;b.v+=380*dt;b.life-=dt;return b.life>0});
 while(dt>0&&state==='run'){const h=Math.min(dt,1/120);step(h);dt-=h}
 }
 render();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
