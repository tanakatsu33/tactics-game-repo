import {createSquads} from './units.js';
export function createBattleState() {
 return {screen:'start',phase:'player',turn:1,units:createSquads(),selected:0,ability:false,hover:null,focus:{x:2,y:3},effects:[],log:['Reach the crossing. Defeat all five ashbound.','Forest shields. High ground empowers.'],defeated:0,victory:false,buttons:[],started:performance.now()};
}
export function selectedUnit(state) {return state.units.find(u=>u.id===state.selected&&u.hp>0);}
