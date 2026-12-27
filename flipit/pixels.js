// 32 x 32 atlas cells. The 28 central rows are the original character bounds.
const kit=[
 ['민트 기사','물방울','74ffda','22cfac','117990','cefff1'],
 ['벚꽃 무사','꽃잎','ffaccf','ee609a','a63068','ffe4ed'],
 ['망고 탐험가','별빛','ffe462','ffa42c','ce5725','fffabc'],
 ['아쿠아 수호자','눈 결정','82e7ff','348eff','3344ae','dcffff'],
 ['라일락 마법사','마법 룬','daaaff','9a64eb','6332a8','fbe6ff'],
 ['불꽃 전사','불씨','ffb12d','ff592a','b11b3c','fff79c'],
 ['용암 파수꾼','용암 조각','635372','372841','21172c','ff9a34']
];
function buildSprite(id){
 const [, ,body,mid,deep,light]=kit[id];
 const map=Array.from({length:28},()=>Array(32).fill(''));
 const palette={x:'170f2e',b:body,m:mid,d:deep,l:light,w:'ffffff',h:'ff839e',g:'ffd54b',y:'fff5a2',o:'e78024',n:'794027',r:'ef3552',v:'852047',a:'95aecf',s:'506084',t:'303457',i:'defaff',u:'3ce5ff',p:'ac52ef',f:'ff5b16',z:'ffba22'};
 function block(x,y,w,h,ch){for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++)if(j>=1&&j<27&&k>=1&&k<31)map[j][k]=ch}
 function stamp(x,y,rows){rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')block(x+i,y+j,1,1,ch)}))}
 // Jelly body, rim lighting and shadow.
 [11,8,6,5,4,4,3,3,2,2,2,2,1,1,1,1,1,1,1,2,4,6].forEach((inset,j)=>{
  const y=5+j;
  block(inset,y,32-2*inset,1,'d');
  if(j<20)block(inset,y,31-2*inset,1,'m');
  if(j<17)block(inset+1,y,28-2*inset,1,'b');
 });
 stamp(3,14,['.ll','ll','l','l']);stamp(5,21,['mm....mm','..mmmm']);block(10,23,10,1,'b');
 for(const x of [11,22])stamp(x,14,['xxx','xxx','xxx','xxx','xxx']);
 stamp(15,19,['x...x','.xxx.']);block(7,19,3,1,'h');block(25,19,3,1,'h');
 // Mirror fitted equipment around the center of the 32-pixel body.
 function fitted(y,rows){
  rows.forEach((half,i)=>{
   const line=half.padStart(16,'.');
   stamp(0,y+i,[line+[...line].reverse().join('')]);
  });
 }
 if(id===0){
  stamp(5,1,['..rrrrrrrv','.rrhhrrrrvv','rrrvv..vrrvv','rvv.....vvv']);
  fitted(4,['gg','aaaaag','aaaaaaag','aaaaaaaaag','aaaaaaaaaag','aaaaassssssg','iiiiiiiiiiigg','aaaaaaaaaaauu','xtttttttttttt']);
  stamp(5,6,['.....iiiw','...iiii','..iwi','.ia']);
  stamp(2,13,['.xiaax','.xiasx','.xasx','.xsx','.xtx']);
  stamp(25,13,['xast','xast','.xst','..xt','..xt']);
  stamp(3,20,['xrrrrrv','xvrrhhrrrv','xvvvrrrvx','..xrvvx']);
 }
 if(id===1){
  fitted(7,['vvvvvvvvv','rrrrrrrrrr','rrhhhhhhhhh','rrrrrrrrrrr','vvvvvvvvvvvv']);
  stamp(1,2,['....xx','...xwwx','..xwllx','xxwlllhxxx','xwllyyllwx','xwlygghllx','.xlhghhlx','.xlhhlllx','.xwlxxlwx','..xx..xx']);
  stamp(1,12,['vvrrx','rrhhx','rvxrv','v..rv','...vrv','....vv']);
  stamp(23,5,['..gg','..gg','.gyyg','..gg','..g']);
  stamp(9,13,['xx','..xx']);stamp(23,13,['..xx','xx']);
 }
 if(id===2){
  stamp(3,2,['......nnnnnnnn','....nooyyyggggon','...nyygggggggggon','..nygggggggggggoon','.nygggggggggggggoon','.nnnnnnnnnnnnnnnnnn','.nrrrvvvvvvvvvvggvvn','nyygggggggggggggggggggooo','oooooooooooooooooooooooooo','xxxxxxxxxxxxxxxxxxxxxxxxxx']);
  stamp(5,13,['xxxxxxxxxxxxxxxxxxxxxxx','xxxiuutttxxxttiuutttxxx','..xuuttttx..xxuuttttx','..xutttttx..xuutttttx','...xttttx....xtttttx','....xxxx......xxxxx']);
  stamp(2,17,['onnnn','ggggon','goygon','ggggon','ooooon','nnnnn']);
 }
 if(id===3){
  fitted(1,['i','wi','..i...iwi','.iw...iww','..i..iwu.iww','.iwiiiwuuiww','..iwiuuuuuwu','iuuuuuuuuuuu','aaaaaaaaaagg','iiiiiiiiiiig','ssssssssssgwu','gu','g']);
  stamp(3,11,['iuux','iwux','iux','ux']);
  stamp(25,11,['xuui','xuwi','.xui','..xu']);
  stamp(5,21,['iuiiuiiuiuuiiuiiui','uuuuuuuuuuuuuuuuuu','ssuussuuusuuussu']);
 }
 if(id===4){
  stamp(5,1,['..........ttttttt','........tppppppttt','.......tpppppst..t','......tppppsst...g','.....tpppppsst..gyg','....tppppppssst..g']);
  fitted(7,['tgggggggg','tnoooooooyg','ttttttttttttgu','tppppppppppppg','ttttttttttttt']);
  stamp(3,20,['pptt..............ttp','pppppptt......ttppppt','tpppppppttggttpppppt','tttttttttgyygtttttt','...tttttttggtttt']);
  stamp(10,4,['.y.','ygy','.y.']);
 }
 if(id===5){
  stamp(3,1,['...........f','..........fzf....f','.....f...fzzf...ff','.....ff.ffzzzf.ffzf','..f..fzffzyyzffzzzf','.ff.fzzzzyyyzzzyzf.f','.fzffzyzyywyyzyyzfff','.fzzzyyyyyyyyyyyzzzf','..ffzzzyyyzyyyzzzff']);
  fitted(10,['vrrrrrrrrrrr','vggggggggggg']);
  stamp(2,11,['xvvrrv','xvrrgg','xvrggn','xvggn','xvgn']);stamp(8,12,['xxx','..xxx','....xx']);stamp(22,12,['...xxx','.xxx','xx']);
  stamp(2,20,['rrrvv','rgggrrvvv','vrgggggrrrrv','..vvvvvrrrrv','.....vvv']);
 }
 if(id===6){
  fitted(1,['a............','ia...........','saa.......ttt','staa....ttass','staataassssf','sttaasssssfz','tassssssfzy','tasssssssfz','tttttttttttf','affffffffffz','ttttttttttff']);
  stamp(3,12,['tsst','tsx','tx']);stamp(25,12,['tsst','.xst','..xt']);
  stamp(3,12,['sfst','ssfxt','tsff','tszf','tfzz','ff..f','z....ff','......fz','.....ff','...ff']);stamp(21,20,['.....ff','...ffz','..fz','...ff','...fz','..ff']);
  for(const x of [10,21])stamp(x,14,['xxxxx','fzzzf','fyyyf','.zzf.','.xx..']);
  stamp(15,19,['fffff','xzzzx']);block(25,19,3,1,'d');
 }
 const tile=document.createElement('canvas');tile.width=tile.height=32;
 const pen=tile.getContext('2d');
 map.forEach((row,y)=>row.forEach((ch,x)=>{
  if(!ch&&[map[y-1]?.[x],map[y+1]?.[x],row[x-1],row[x+1]].some(Boolean))ch='x';
  if(ch){pen.fillStyle='#'+palette[ch];pen.fillRect(x,y+2,1,1)}
 }));
 return tile;
}
const sprites=kit.map((_,i)=>buildSprite(i));
const motes=[
 ['..a..','.awa.','awwaa','aaaaa','.aaa.'],
 ['...aa','..awa','.awa.','aaa..'],
 ['..a..','..w..','awwwa','..w..','..a..'],
 ['a.a.a','.aaa.','aawaa','.aaa.','a.a.a'],
 ['..a..','.a.a.','a.w.a','.a.a.','..a..'],
 ['..a.','.aa.','awa.','wwaa','.aa.'],
 ['.aa.','awaa','aawa','.aa.']
];
const sparks=['#50eec8','#fe81b2','#ffcf29','#94e8ff','#c799ff','#ff7530','#ef4423'];
let effects=true;
try{effects=localStorage.flipPixels!=='off'}catch{}
function setEffectLabel(){
 document.getElementById('effects').textContent=effects?'FX 켬':'FX 끔';
 document.getElementById('effects').setAttribute('aria-pressed',String(effects));
}
document.getElementById('effects').onclick=()=>{effects=!effects;setEffectLabel();try{localStorage.flipPixels=effects?'on':'off'}catch{}};
setEffectLabel();
function drawMotes(ctx,id,x,y,t,dir){
 if(!effects)return;
 ctx.save();
 for(let n=0;n<3;n++){
  const age=(t/.33+n/3)%1;
  const left=Math.round(x-30-43*age),rise=[-12,9,-5,-7,-10,-16,10][id];
  const top=Math.round(y-4+dir*(rise*age+Math.sin(n*4+age*5)*4));
  const size=age<.55?2:1;
  ctx.globalAlpha=.83*(1-age);
  motes[id].forEach((row,j)=>{for(let i=0;i<row.length;i++){
   if(row[i]==='.')continue;
   ctx.fillStyle=row[i]==='w'?(id>=5?'#ffdd52':'#fff'):sparks[id];
   ctx.fillRect(left+i*size,top+j*size,size,size)
  }});
 }
 ctx.restore();
}
