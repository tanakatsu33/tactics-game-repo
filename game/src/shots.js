import {startBattle} from './input.js';
export function applyScreenshotMode(state){
 const mode=new URLSearchParams(location.search).get('shot');
 if(!mode||mode==='start')return;
 startBattle(state);
 if(mode==='play'){
  state.turn=3;
  Object.assign(state.units[0],{x:4,y:3,hp:25});
  Object.assign(state.units[1],{x:3,y:2,hp:19});
  Object.assign(state.units[2],{x:3,y:5,hp:16});
  Object.assign(state.units[3],{x:2,y:4,hp:22});
  Object.assign(state.units[4],{x:5,y:3,hp:12});
  state.selected=1;state.hover={x:5,y:3};state.focus={x:5,y:3};
  state.log=['Ivo has a clear shot · 7 damage.','Sera holds the bridge.','Nyx reaches the high ground.','Dawn 3 · your orders'];
 }
 if(mode==='end'){
  state.turn=7;state.screen='end';state.victory=true;state.defeated=5;
  state.units.filter(u=>u.team==='enemy').forEach(u=>{u.hp=0;});
  [23,14,12,20].forEach((hp,i)=>{state.units[i].hp=hp;});
  state.log=['Cairn falls. The crossing is yours.','Sera → Cairn · 9 damage'];
 }
}
