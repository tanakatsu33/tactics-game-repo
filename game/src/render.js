import {BOARD_X as BX,BOARD_Y as BY,TILE as T,COLS,ROWS,COLORS as C} from './config.js';
import {MAP,terrainAt} from './terrain.js';
import {livingUnits,unitAt} from './units.js';
import {selectedUnit} from './world.js';
import {movementRange,attackRange,tileKey} from './grid.js';
import {damagePreview,canTarget} from './combat.js';
import {tileNoise} from './random.js';
let ctx;
function rect(x,y,w,h,color,r=0){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function line(x,y,a,b,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();}
function text(str,x,y,size=14,color=C.text,font='sans-serif',align='left'){ctx.font=`${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(str,x,y);ctx.textAlign='left';}
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function border(x,y,w,h,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.strokeRect(x,y,w,h);}
function button(state,label,x,y,w,h,action,accent=false,disabled=false){
 rect(x,y,w,h,disabled?'#20343b':accent?'#dfc087':'#233e49',5);
 border(x+.5,y+.5,w-1,h-1,accent?'#f5d69b':'#3c5861');
 text(label,x+w/2,y+h/2+5,14,disabled?'#697f81':accent?'#192b30':C.text,'sans-serif','center');
 state.buttons.push({x,y,w,h,action,disabled});
}
function drawPine(x,y,size=1){
 rect(x-2,y,4,12,'#273e35');
 polygon([[x,y-24*size],[x-15*size,y+3],[x+15*size,y+3]],'#193f36');
 polygon([[x,y-29*size],[x-12*size,y-6],[x+12*size,y-6]],'#356c55');
 line(x,y-24*size,x-8*size,y-8,'#619477',1.4);
}
export function drawTerrainTile(x,y){
 const px=BX+x*T,py=BY+y*T,key=MAP[y][x],terrain=terrainAt(x,y);
 rect(px,py,T,T,terrain.color);
 const n=tileNoise(x,y);
 rect(px+2,py+2,T-4,T-4,n>.5?'#ffffff04':'#00000005');
 if(key==='~'){
  for(let i=0;i<4;i++){const xx=px+9+tileNoise(x,y,i)*12;line(xx,py+14+i*13,xx+30,py+14+i*13,'#79b7bc35',2);}
 }else if(key==='f'){
  drawPine(px+23,py+39,.85);drawPine(px+48,py+48,1);drawPine(px+19,py+60,.65);
 }else if(key==='^'){
  polygon([[px+6,py+54],[px+31,py+18],[px+62,py+54]],'#5b6055');
  polygon([[px+31,py+18],[px+44,py+33],[px+34,py+30],[px+27,py+35],[px+22,py+32]],'#b6b59b');
  line(px+10,py+60,px+61,py+60,'#b0a77d',2);
 }else if(key==='='){
  rect(px,py+5,T,T-10,'#4d5146');for(let i=0;i<6;i++)rect(px+3+i*12,py+9,9,T-18,'#b29c71');
  line(px,py+7,px+T,py+7,'#dec79a',3);line(px,py+T-7,px+T,py+T-7,'#dec79a',3);
 }else if(key==='o'){
  rect(px+13,py+20,43,37,'#9c9d84');rect(px+20,py+25,28,24,'#5b645c');
  rect(px+12,py+12,9,25,'#c0bba0');rect(px+48,py+17,9,25,'#c0bba0');
 }else{
  for(let i=0;i<5;i++){const xx=px+8+tileNoise(x,y,i+8)*56,yy=py+10+tileNoise(y,x,i+4)*52;line(xx,yy,xx+3,yy-5,'#b6bd8537');}
  if(n>.8){circle(px+54,py+54,2,'#d3bb83');circle(px+58,py+58,1,'#ead7a1');}
 }
 border(px+.5,py+.5,T-1,T-1,'#0d23253d');
}
export function drawUnitPortrait(unit,x,y,scale=1,selected=false){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const ally=unit.team==='player',color=ally?'#76d8d5':'#ef9980',dark=ally?'#254e5c':'#6f3f3e';
 ctx.globalAlpha=unit.acted?.6:1;
 ctx.save();ctx.scale(1,.4);circle(0,45,25,'#0b1c2577');ctx.restore();
 if(selected){ctx.strokeStyle=C.gold;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,17,27,12,0,0,7);ctx.stroke();}
 polygon([[-15,14],[-14,-10],[0,-20],[14,-10],[18,15],[0,22]],dark);
 polygon([[-11,13],[-9,-10],[0,-14],[9,-10],[11,13]],color);
 rect(-9,15,6,9,'#142b35',1);rect(4,15,6,9,'#142b35',1);
 circle(0,-18,10,'#e2c6a1');
 if(unit.kind==='knight'||unit.kind==='warden'){
  rect(-11,-28,22,16,'#c1d2cd',3);rect(-8,-19,16,5,'#233b46');rect(-2,-33,4,9,C.gold);
  polygon([[-24,-6],[-10,-9],[-10,10],[-17,17],[-24,10]],'#b5cacc');
  polygon([[-22,-4],[-13,-6],[-13,8],[-17,12],[-21,8]],dark);
  line(19,-21,19,12,'#dfe7d6',4);line(13,3,25,3,C.gold,3);
 }else if(unit.kind==='archer'||unit.kind==='hunter'){
  polygon([[-13,-17],[0,-34],[13,-17]],dark);line(-8,-19,8,-19,color,2);
  ctx.strokeStyle=C.gold;ctx.lineWidth=3;ctx.beginPath();ctx.arc(10,-2,19,-1.15,1.15);ctx.stroke();line(18,-19,18,15,'#e8dec2');line(5,-1,28,-1,'#dce4cf',2);
 }else if(unit.kind==='mage'){
  polygon([[-18,19],[-9,-10],[10,-10],[19,19]],'#7988ad');
  polygon([[-17,-22],[0,-43],[16,-22]],'#abb7ca');rect(-4,-30,5,4,C.gold);
  line(21,-28,19,20,'#d4c292',3);circle(22,-30,8,'#dfba78');circle(22,-31,4,'#fff1be');
 }else if(unit.kind==='healer'){
  polygon([[-16,19],[-8,-10],[8,-10],[16,19]],'#d4d7b7');
  rect(-11,-28,22,10,'#8fac9d',3);line(21,-25,21,20,'#d2bf96',3);
  circle(21,-28,8,'#add8b3');line(21,-33,21,-23,'#f6f2cf',2);line(16,-28,26,-28,'#f6f2cf',2);
 }else{
  polygon([[-12,-23],[-10,-35],[-3,-27],[8,-34],[12,-22]],'#ab9380');
  line(20,-23,14,18,'#c3c5af',4);polygon([[13,-26],[29,-18],[24,-8],[15,-13]],'#d1c5a7');
 }
 ctx.restore();
}
function drawBattlefield(state){
 rect(BX-13,BY-13,COLS*T+26,ROWS*T+26,'#07151a',7);
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)drawTerrainTile(x,y);
 for(let x=0;x<COLS;x++)text(String.fromCharCode(65+x),BX+x*T+T/2,BY-20,11,C.muted,'monospace','center');
 for(let y=0;y<ROWS;y++)text(`${y+1}`,BX-28,BY+y*T+T/2+4,11,C.muted,'monospace','center');
 const unit=selectedUnit(state);
 if(unit&&state.phase==='player'&&state.screen!=='end'){
  const moves=movementRange(state,unit);
  if(!unit.acted)for(const tile of attackRange(unit,state.ability)){
   const x=BX+tile.x*T,y=BY+tile.y*T;rect(x+3,y+3,T-6,T-6,'#ee997517');border(x+4,y+4,T-8,T-8,'#eb9b7150');
  }
  for(const tile of moves.values())if(tile.cost>0){const x=BX+tile.x*T,y=BY+tile.y*T;rect(x+3,y+3,T-6,T-6,'#63d6da28');border(x+4,y+4,T-8,T-8,'#78d9d77a');circle(x+T/2,y+T/2,3,'#b6eeed88');}
  const h=state.hover;
  if(h&&moves.has(tileKey(h.x,h.y))&&!unitAt(state,h.x,h.y)){
   let last=unit;for(const p of moves.get(tileKey(h.x,h.y)).path){line(BX+last.x*T+T/2,BY+last.y*T+T/2,BX+p.x*T+T/2,BY+p.y*T+T/2,'#ece4bb',3);last=p;}
  }
 }
 for(const u of livingUnits(state).sort((a,b)=>a.y-b.y)){
  const x=BX+u.x*T+T/2,y=BY+u.y*T+T/2+3;
  drawUnitPortrait(u,x,y,.88,u.id===state.selected);
  rect(x-24,y+24,48,5,'#10242a',2);rect(x-24,y+24,48*u.hp/u.maxHp,5,u.team==='player'?C.blue:C.red,2);
  if(u.guard)text('◇',x-30,y+3,16,C.gold);if(u.root)text('⌁',x+23,y-12,18,C.gold);
  if(u.team==='player'){circle(x+24,y+20,4,u.acted?'#526464':C.gold);}
 }
 const h=state.hover||state.focus;
 if(h){border(BX+h.x*T+2,BY+h.y*T+2,T-4,T-4,C.gold,2);}
 if(unit&&h){const target=unitAt(state,h.x,h.y);if(target&&canTarget(unit,target,state.ability)){
  const heal=state.ability&&unit.kind==='healer';const label=heal?`MEND +${Math.min(10,target.maxHp-target.hp)}`:`${damagePreview(unit,target,state.ability)} DAMAGE · CERTAIN`;
  const px=Math.min(BX+h.x*T-20,650),py=BY+h.y*T-35;rect(px,py,174,27,'#10252a',4);border(px,py,174,27,C.gold);text(label,px+87,py+18,11,C.gold,'monospace','center');
 }}
 for(const effect of state.effects){const age=(performance.now()-effect.time)/1000;if(age<1.4){ctx.globalAlpha=1-age/1.4;text(effect.text,BX+effect.x*T+T/2,BY+effect.y*T+14-age*30,26,effect.color,'serif','center');ctx.globalAlpha=1;}}
}
function drawHeader(state){
 text('EMBERWAKE',48,47,29,C.gold,'Georgia');text('THE LAST CROSSING',49,69,11,C.muted,'monospace');
 line(293,23,293,76,C.edge);
 text('01 / THE SUNDERED VALE',320,37,11,C.muted,'monospace');text('Break the ashbound line',320,64,22,C.text,'Georgia');
 rect(872,24,360,54,'#1c3540',5);circle(897,51,6,state.phase==='player'?C.blue:C.red);
 text(`TURN ${String(state.turn).padStart(2,'0')}  /  ${state.phase==='player'?'YOUR ORDERS':'ENEMY ADVANCE'}`,916,56,16,state.phase==='player'?C.blue:C.red,'monospace');
 text('OBJECTIVE  /  DEFEAT ALL ASHBOUND',65,109,11,C.gold,'monospace');
 text(`${livingUnits(state,'enemy').length} HOSTILES REMAIN`,795,109,11,C.muted,'monospace','right');
}
function drawSidebar(state){
 const x=842,w=390;rect(x,94,w,640,'#132a34',7);border(x,94,w,640,'#2a4650');
 const unit=selectedUnit(state);
 text('THE LANTERN COMPANY',x+23,122,12,C.gold,'monospace');
 livingUnits(state,'player').forEach((u,i)=>{
  const px=x+22+i*87;rect(px,139,78,64,u.id===state.selected?'#31515a':'#1d3741',5);
  drawUnitPortrait(u,px+22,169,.47);text(u.name,px+41,162,12,C.text);text(`${u.hp}`,px+41,183,14,C.blue,'monospace');
  state.buttons.push({x:px,y:139,w:78,h:64,action:`unit:${u.id}`});
 });
 line(x+23,219,x+w-23,219,C.edge);
 if(unit){
  text(unit.name,x+24,253,27,C.text,'Georgia');text(unit.label.toUpperCase(),x+w-25,251,12,C.blue,'monospace','right');
  rect(x+24,271,342,7,'#081c24',3);rect(x+24,271,342*unit.hp/unit.maxHp,7,C.blue,3);
  text(`${unit.hp} / ${unit.maxHp} HP`,x+24,301,12,C.muted,'monospace');
  text(`ATK ${unit.power}   MOV ${unit.move}   RNG ${unit.range}`,x+365,301,12,C.text,'monospace','right');
  text(unit.acted?'Orders complete':unit.moved?'Movement used · attack or guard':'Move, then attack or use an ability',x+24,328,13,unit.acted?C.muted:C.gold);
  button(state,state.ability?'ABILITY SELECTED [A]':`${unit.ability.toUpperCase()} [A]`,x+24,344,342,36,'ability',state.ability,unit.acted||unit.cooldown>0);
  const help=unit.cooldown?`Recharging · ${unit.cooldown} turns`:unit.kind==='knight'?'Absorb 4 damage until your next turn.':unit.kind==='archer'?'+2 damage. Root target for one turn.':unit.kind==='mage'?'+2 damage. Adjacent enemies take 4.':'Restore 10 HP to an ally within 3 tiles.';
  text(help,x+24,401,12,C.muted);
  button(state,'GUARD [G]',x+24,418,164,33,'guard',false,unit.acted);button(state,'END TURN [SPACE]',x+201,418,165,33,'endturn',true,state.phase!=='player');
 }else{
  text(state.phase==='enemy'?'The ashbound advance…':'Awaiting your orders',x+24,275,23,state.phase==='enemy'?C.red:C.gold,'Georgia');
  text(state.phase==='enemy'?'Hold the crossing. Dawn will return.':'Select a hero on the field or in your company.',x+24,305,14,C.muted);
  button(state,'END TURN [SPACE]',x+24,418,342,33,'endturn',true,state.phase!=='player');
 }
 line(x+23,470,x+w-23,470,C.edge);text('FIELD DISPATCHES',x+24,495,11,C.gold,'monospace');
 state.log.slice(0,4).forEach((s,i)=>text(s,x+24,520+i*24,12,i===0?C.text:C.muted));
 const h=state.hover||state.focus;if(h){const t=terrainAt(h.x,h.y);const u=unitAt(state,h.x,h.y);line(x+23,608,x+w-23,608,C.edge);text(`${String.fromCharCode(65+h.x)}${h.y+1}  /  ${t.name.toUpperCase()}`,x+24,632,12,C.gold,'monospace');text(t.detail,x+24,655,12,C.muted);if(u)text(`${u.name} · ${u.label} · ${u.hp}/${u.maxHp} HP${u.root?' · PINNED':''}`,x+24,681,14,u.team==='player'?C.blue:C.red);}
 text('BLUE / MOVE',65,758,11,C.blue,'monospace');text('CORAL / ATTACK',190,758,11,C.red,'monospace');text('◇ COVER   ▲ HEIGHT   ≋ DEEP WATER',350,758,11,C.muted,'monospace');
 text('TAB select   ·   ARROWS + ENTER   ·   A ability   ·   G guard',842,758,11,C.muted,'monospace');
 text('PHASE ORDER',65,786,10,C.muted,'monospace');
 text('01  COMPANY  →  02  ASHBOUND  →  NEXT DAWN',174,786,11,state.phase==='player'?C.blue:C.red,'monospace');
 text('No misses: damage is exact. Cover and elevation modify every strike.',842,786,10,C.muted);
}
function drawTitleScreen(state){
 rect(842,94,390,640,'#0b2029',8);border(842,94,390,640,'#8e855c');
 text('AN ORIGINAL TACTICAL CHRONICLE',871,136,11,C.gold,'monospace');
 text('EMBER',868,226,66,C.text,'Georgia');text('WAKE',868,291,66,C.text,'Georgia');
 line(871,318,1203,318,'#8d8058');text('THE LAST CROSSING',871,353,20,C.gold,'Georgia');
 text('Four lanterns against the falling dark.',871,399,15,C.text);text('Take the high ground. Hold the bridge.',871,427,15,C.muted);text('Bring your company home.',871,455,15,C.muted);
 button(state,'BEGIN EXPEDITION  →',871,493,332,52,'start',true);
 text('4 HEROES / 5 FOES / ONE CROSSING',871,583,11,C.gold,'monospace');
 text('Click a hero, then a blue tile to move.',871,619,14,C.muted);
 text('Click an enemy to strike. Space ends turn.',871,645,14,C.muted);
 text('No timers. Every decision matters.',871,698,13,C.gold);
}
function drawMissionSummary(state){
 rect(0,0,1280,800,'#07151ab8');rect(275,137,730,526,'#102730f5',8);border(275,137,730,526,C.gold);
 text(state.victory?'✦  CROSSING SECURED  ✦':'THE LANTERNS FADE',640,189,13,C.gold,'monospace','center');
 text(state.victory?'A dawn worth fighting for.':'The vale remembers.',640,248,43,C.text,'Georgia','center');
 text(state.victory?'The ashbound are scattered. Your company lights the way home.':'Your company has fallen. Return with a different plan.',640,289,16,C.muted,'sans-serif','center');
 const survived=livingUnits(state,'player').length;
 [['TURNS TAKEN',state.turn],['SURVIVORS',`${survived} / 4`],['ENEMIES DEFEATED',5-livingUnits(state,'enemy').length]].forEach(([label,value],i)=>{const x=410+i*230;text(String(value),x,359,38,C.gold,'Georgia','center');text(label,x,387,11,C.muted,'monospace','center');});
 line(319,411,959,411,C.edge);
 state.units.filter(u=>u.team==='player').forEach((u,i)=>{const x=380+i*174;drawUnitPortrait({...u,acted:false},x,465,.75);text(u.name,x,510,17,C.text,'Georgia','center');text(u.hp>0?`${u.hp} HP · returned`:'Remembered',x,534,11,u.hp>0?C.blue:C.red,'monospace','center');});
 button(state,'PLAY AGAIN  ↻',470,574,340,47,'restart',true);
}
export function renderGame(canvas,state){
 ctx=canvas.getContext('2d');state.buttons=[];rect(0,0,1280,800,'#0d1f28');
 const gradient=ctx.createRadialGradient(420,330,20,420,330,850);gradient.addColorStop(0,'#29403c55');gradient.addColorStop(1,'#07151a00');ctx.fillStyle=gradient;ctx.fillRect(0,0,1280,800);
 drawHeader(state);drawBattlefield(state);drawSidebar(state);
 if(state.screen==='start')drawTitleScreen(state);if(state.screen==='end')drawMissionSummary(state);
}
