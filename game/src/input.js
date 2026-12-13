import {BOARD_X,BOARD_Y,TILE,COLS,ROWS} from './config.js';
import {selectedUnit,createBattleState} from './world.js';
import {unitAt,livingUnits} from './units.js';
import {movementRange,tileKey} from './grid.js';
import {resolveAttack,guardUnit,logEvent} from './combat.js';
import {runEnemyTurn} from './ai.js';
export function startBattle(state){state.screen='play';state.selected=0;state.focus={x:2,y:3};}
export function performAction(state,action,redraw){
 if(action==='start'){startBattle(state);return;}
 if(action==='restart'){Object.assign(state,createBattleState());startBattle(state);return;}
 if(state.screen!=='play'||state.phase!=='player')return;
 if(action.startsWith('unit:')){state.selected=Number(action.split(':')[1]);state.ability=false;const u=selectedUnit(state);if(u)state.focus={x:u.x,y:u.y};return;}
 const u=selectedUnit(state);
 if(action==='endturn'){runEnemyTurn(state,redraw);return;}
 if(!u||u.acted)return;
 if(action==='ability'){
  if(u.cooldown){logEvent(state,`${u.ability} recharges in ${u.cooldown} turns.`);return;}
  if(u.kind==='knight')guardUnit(state,u);else state.ability=!state.ability;
 }
 if(action==='guard')guardUnit(state,u);
}
export function chooseBattleTile(state,tile){
 if(state.screen!=='play'||state.phase!=='player')return;
 const occupant=unitAt(state,tile.x,tile.y),u=selectedUnit(state);
 state.focus=tile;
 if(u&&occupant&&resolveAttack(state,u,occupant,state.ability))return;
 if(occupant?.team==='player'){state.selected=occupant.id;state.ability=false;return;}
 if(u&&!u.acted&&!occupant){
  const move=movementRange(state,u).get(tileKey(tile.x,tile.y));
  if(move&&move.cost>0){u.x=tile.x;u.y=tile.y;u.moved=true;logEvent(state,`${u.name} advances to ${String.fromCharCode(65+u.x)}${u.y+1}.`);}
  else logEvent(state,'Cannot reach that tile. Choose a blue square.');
 }else if(occupant?.team==='enemy')logEvent(state,'Out of range. Move closer, then strike.');
}
export function bindInput(canvas,state,redraw){
 function position(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*800/r.height};}
 function boardTile(p){const x=Math.floor((p.x-BOARD_X)/TILE),y=Math.floor((p.y-BOARD_Y)/TILE);return x>=0&&y>=0&&x<COLS&&y<ROWS?{x,y}:null;}
 canvas.addEventListener('mousemove',e=>{const p=position(e);state.hover=boardTile(p);canvas.style.cursor=state.buttons.some(b=>!b.disabled&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)||state.hover?'pointer':'default';});
 canvas.addEventListener('mouseleave',()=>{state.hover=null;});
 canvas.addEventListener('click',e=>{
  canvas.focus();const p=position(e);
  const button=[...state.buttons].reverse().find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
  if(button){if(!button.disabled)performAction(state,button.action,redraw);return;}
  const tile=boardTile(p);if(tile)chooseBattleTile(state,tile);
 });
 window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();if([' ','tab','arrowup','arrowdown','arrowleft','arrowright','enter'].includes(k))e.preventDefault();
  if(state.screen==='start'){if(k==='enter'||k===' ')startBattle(state);return;}
  if(state.screen==='end'){if(k==='enter'||k==='r')performAction(state,'restart',redraw);return;}
  if(state.phase!=='player')return;
  state.hover=null;
  if(k==='tab'){const squad=livingUnits(state,'player');const i=squad.findIndex(u=>u.id===state.selected);performAction(state,`unit:${squad[(i+(e.shiftKey?squad.length-1:1))%squad.length].id}`,redraw);}
  if(k==='a')performAction(state,'ability',redraw);if(k==='g')performAction(state,'guard',redraw);if(k===' ')performAction(state,'endturn',redraw);
  if(k==='escape'){state.ability=false;state.selected=null;}
  const dirs={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]};
  if(dirs[k]){state.focus={x:Math.max(0,Math.min(COLS-1,state.focus.x+dirs[k][0])),y:Math.max(0,Math.min(ROWS-1,state.focus.y+dirs[k][1]))};}
  if(k==='enter')chooseBattleTile(state,state.focus);
 });
}
