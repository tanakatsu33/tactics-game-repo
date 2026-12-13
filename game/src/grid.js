import {COLS,ROWS} from './config.js';
import {terrainAt} from './terrain.js';
import {unitAt} from './units.js';
export function distance(a,b) {return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
export function tileKey(x,y) {return `${x},${y}`;}
export function neighbors(x,y) {return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&b>=0&&a<COLS&&b<ROWS);}
export function movementRange(state,unit) {
 const result=new Map([[tileKey(unit.x,unit.y),{x:unit.x,y:unit.y,cost:0,path:[]}]]);
 if(unit.moved||unit.acted||unit.root) return result;
 const queue=[result.values().next().value];
 while(queue.length) {
  queue.sort((a,b)=>a.cost-b.cost);
  const current=queue.shift();
  for(const [x,y] of neighbors(current.x,current.y)) {
   if(unitAt(state,x,y)&&!(x===unit.x&&y===unit.y)) continue;
   const cost=current.cost+terrainAt(x,y).cost;
   const key=tileKey(x,y);
   if(cost<=unit.move&&(!result.has(key)||cost<result.get(key).cost)) {
    const next={x,y,cost,path:[...current.path,{x,y}]};result.set(key,next);queue.push(next);
   }
  }
 }
 return result;
}
export function attackRange(unit,ability=false) {
 const result=[];const r=ability&&unit.kind==='healer'?3:unit.range;
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(distance(unit,{x,y})<=r&&distance(unit,{x,y})>0)result.push({x,y});
 return result;
}
