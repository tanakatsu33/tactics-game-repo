import {livingUnits} from './units.js';
import {movementRange,distance} from './grid.js';
import {canTarget,damagePreview,resolveAttack,logEvent,guardUnit} from './combat.js';
import {terrainAt} from './terrain.js';
export function chooseEnemyPlan(state,enemy) {
 const targets=livingUnits(state,'player');
 const options=[...movementRange(state,enemy).values()];
 let best={score:-Infinity,tile:{x:enemy.x,y:enemy.y},target:null};
 for(const tile of options) {
  const ghost={...enemy,x:tile.x,y:tile.y};
  const nearest=Math.min(...targets.map(t=>distance(ghost,t)));
  const inRange=targets.filter(t=>canTarget(ghost,t)).sort((a,b)=>(a.hp-damagePreview(ghost,a))-(b.hp-damagePreview(ghost,b)));
  const target=inRange[0];
  const score=(target?24+damagePreview(ghost,target)+(target.hp<=damagePreview(ghost,target)?30:0):0)-nearest*3+terrainAt(tile.x,tile.y).defense-tile.cost*.1;
  if(score>best.score)best={score,tile,target};
 }
 return best;
}
export async function runEnemyTurn(state,onChange) {
 if(state.phase!=='player'||state.screen!=='play')return;
 state.phase='enemy';state.selected=null;state.ability=false;logEvent(state,'The ashbound advance.');onChange();
 const pause=()=>new Promise(r=>setTimeout(r,420));
 for(const enemy of livingUnits(state,'enemy')) {
  if(state.screen!=='play')break;
  enemy.acted=false;enemy.moved=false;enemy.guard=0;
  const plan=chooseEnemyPlan(state,enemy);
  await pause();if(state.screen!=='play')return;
  enemy.x=plan.tile.x;enemy.y=plan.tile.y;enemy.moved=true;
  if(enemy.root)enemy.root--;
  state.focus={x:enemy.x,y:enemy.y};onChange();await pause();
  if(plan.target)resolveAttack(state,enemy,plan.target);else guardUnit(state,enemy);
  onChange();
 }
 if(state.screen!=='play')return;
 state.turn++;state.phase='player';
 for(const unit of livingUnits(state,'player')) {unit.moved=false;unit.acted=false;unit.guard=0;unit.cooldown=Math.max(0,unit.cooldown-1);if(unit.root)unit.root--;}
 state.selected=livingUnits(state,'player')[0]?.id;logEvent(state,`Dawn ${state.turn} · your orders`);onChange();
}
