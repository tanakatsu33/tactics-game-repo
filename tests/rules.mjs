import assert from 'node:assert/strict';
import {createBattleState} from '../game/src/world.js';
import {movementRange,distance} from '../game/src/grid.js';
import {terrainAt} from '../game/src/terrain.js';
import {createUnit,livingUnits} from '../game/src/units.js';
import {damagePreview,resolveAttack,checkMissionOutcome,guardUnit} from '../game/src/combat.js';
import {chooseEnemyPlan,runEnemyTurn} from '../game/src/ai.js';
import {chooseBattleTile,startBattle} from '../game/src/input.js';
let s=createBattleState();startBattle(s);
for(const tile of movementRange(s,s.units[0]).values())assert.ok(Number.isFinite(terrainAt(tile.x,tile.y).cost));
chooseBattleTile(s,{x:3,y:3});assert.equal(s.units[0].x,3);assert.equal(s.units[0].moved,true);
chooseBattleTile(s,{x:4,y:3});assert.equal(s.units[0].x,3,'second movement must fail');
const archer=createUnit(20,'Test archer','archer','player',3,3);
const target=createUnit(21,'Test raider','raider','enemy',4,3);
s.units=[archer,target];s.selected=20;
assert.equal(damagePreview(archer,target),7);
assert.ok(resolveAttack(s,archer,target,true));assert.equal(target.hp,10);assert.equal(target.root,1);
assert.equal(movementRange(s,target).size,1,'pin blocks movement');
assert.equal(resolveAttack(s,archer,target),false,'only one attack per turn');
const plan=chooseEnemyPlan(s,target);assert.equal(plan.tile.x,target.x);assert.equal(plan.tile.y,target.y);
const mage=createUnit(22,'Test mage','mage','player',3,5);
const a=createUnit(23,'One','raider','enemy',4,5),b=createUnit(24,'Two','raider','enemy',4,4);
s.units=[mage,a,b];assert.ok(resolveAttack(s,mage,a,true));assert.equal(b.hp,15,'splash hits adjacent enemy');
const healer=createUnit(25,'Test healer','healer','player',2,3),knight=createUnit(26,'Test knight','knight','player',3,3);
knight.hp=12;s.units=[healer,knight,target];s.screen='play';assert.ok(resolveAttack(s,healer,knight,true));assert.equal(knight.hp,22);
guardUnit(s,knight);assert.equal(knight.guard,4);
s=createBattleState();startBattle(s);await runEnemyTurn(s,()=>{});assert.equal(s.turn,2);assert.equal(s.phase,'player');
const occupied=new Set();for(const u of livingUnits(s)){const key=`${u.x},${u.y}`;assert.ok(!occupied.has(key),'no overlapping units');occupied.add(key);assert.ok(Number.isFinite(terrainAt(u.x,u.y).cost));}
s.units.filter(u=>u.team==='enemy').forEach(u=>u.hp=0);checkMissionOutcome(s);assert.equal(s.screen,'end');assert.equal(s.victory,true);
s=createBattleState();s.units.filter(u=>u.team==='player').forEach(u=>u.hp=0);checkMissionOutcome(s);assert.equal(s.victory,false);assert.equal(s.screen,'end');
// Play a full battle using a deterministic tactical policy: special attacks first, then strongest shot.
s=createBattleState();startBattle(s);
for(let round=0;round<30&&s.screen==='play';round++){
 for(const u of livingUnits(s,'player')){
  if(s.screen!=='play')break;
  u.acted=false;u.moved=false;
  const targets=livingUnits(s,'enemy');
  let best=null;
  for(const tile of movementRange(s,u).values()){
   const ghost={...u,x:tile.x,y:tile.y};
   for(const enemy of targets){
    const d=distance(ghost,enemy),dmg=damagePreview(ghost,enemy);
    const score=(d<=u.range?50+dmg+(enemy.hp<=dmg?60:0):0)-d*3+terrainAt(tile.x,tile.y).defense;
    if(!best||score>best.score)best={score,tile,enemy};
   }
  }
  if(!best)break;
  u.x=best.tile.x;u.y=best.tile.y;u.moved=true;
  if(distance(u,best.enemy)<=u.range)resolveAttack(s,u,best.enemy,u.cooldown===0&&['mage','archer'].includes(u.kind));
  else guardUnit(s,u);
 }
 if(s.screen==='play')await runEnemyTurn(s,()=>{});
}
assert.equal(s.screen,'end','battle must terminate');assert.equal(s.victory,true,'basic tactical play can win');
console.log(`PASS: terrain, movement, damage, pin, splash, healing, guard, AI, victory, defeat; full battle won in ${s.turn} turns with ${livingUnits(s,'player').length} survivors.`);
