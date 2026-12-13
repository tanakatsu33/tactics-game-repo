import {distance} from './grid.js';
import {livingUnits} from './units.js';
import {terrainAt,MAP} from './terrain.js';
export function damagePreview(attacker,target,ability=false) {
 const elevation=MAP[attacker.y][attacker.x]==='^'?2:0;
 const cover=terrainAt(target.x,target.y).defense;
 const magic=attacker.kind==='mage';
 return Math.max(2,attacker.power+elevation+(ability?2:0)-(magic?0:target.armor)-cover-target.guard);
}
export function canTarget(attacker,target,ability=false) {
 if(!target||attacker.acted||attacker.hp<=0||target.hp<=0) return false;
 if(ability&&attacker.cooldown>0) return false;
 if(ability&&attacker.kind==='healer')return attacker.team===target.team&&distance(attacker,target)<=3;
 return attacker.team!==target.team&&distance(attacker,target)<=attacker.range;
}
export function logEvent(state,text) {state.log.unshift(text);state.log=state.log.slice(0,6);}
export function floatingText(state,unit,text,color='#f4ddad') {state.effects.push({x:unit.x,y:unit.y,text,color,time:performance.now()});}
function applyDamage(state,source,target,amount) {
 target.hp=Math.max(0,target.hp-amount);floatingText(state,target,`−${amount}`);
 if(target.hp===0){source.kills++;state.defeated++;logEvent(state,`${target.name} falls.`);}
}
export function resolveAttack(state,attacker,target,ability=false) {
 if(!canTarget(attacker,target,ability))return false;
 if(ability&&attacker.kind==='healer') {
  const heal=Math.min(10,target.maxHp-target.hp);target.hp+=heal;floatingText(state,target,`+${heal}`,'#a8e3b2');logEvent(state,`${attacker.name} mends ${target.name} · +${heal} HP`);
 }else{
  const amount=damagePreview(attacker,target,ability);applyDamage(state,attacker,target,amount);
  logEvent(state,`${attacker.name} → ${target.name} · ${amount} damage`);
  if(ability&&attacker.kind==='archer')target.root=1;
  if(ability&&attacker.kind==='mage')for(const other of livingUnits(state))if(other.team!==attacker.team&&other.id!==target.id&&distance(other,target)===1)applyDamage(state,attacker,other,4);
 }
 if(ability)attacker.cooldown=3;
 attacker.acted=true;attacker.moved=true;state.ability=false;
 checkMissionOutcome(state);return true;
}
export function guardUnit(state,unit) {
 if(unit.acted)return;
 unit.guard=unit.kind==='knight'?4:2;unit.acted=true;unit.moved=true;
 logEvent(state,`${unit.name} takes guard · damage −${unit.guard}`);state.ability=false;
}
export function checkMissionOutcome(state) {
 if(!livingUnits(state,'enemy').length){state.screen='end';state.victory=true;}
 else if(!livingUnits(state,'player').length){state.screen='end';state.victory=false;}
}
