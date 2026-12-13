export const CLASSES = {
 knight:{label:'Knight', hp:30, power:9, armor:2, move:3, range:1, ability:'Shield oath', help:'Guard: absorb 4 damage until next turn.'},
 archer:{label:'Archer', hp:22, power:8, armor:0, move:4, range:3, ability:'Pinning arrow', help:'Pin: +2 damage and root target for one turn.'},
 mage:{label:'Mage', hp:20, power:9, armor:0, move:3, range:2, ability:'Cinder bloom', help:'Bloom: +2 damage; adjacent enemies take 4.'},
 healer:{label:'Healer', hp:24, power:6, armor:1, move:3, range:2, ability:'Mend', help:'Mend: restore 10 HP to an ally within 3 tiles.'},
 raider:{label:'Raider', hp:19, power:7, armor:1, move:3, range:1},
 hunter:{label:'Hunter', hp:16, power:6, armor:0, move:3, range:3},
 warden:{label:'Ash warden', hp:29, power:9, armor:2, move:2, range:1}
};
export function createUnit(id,name,kind,team,x,y) {
 const c=CLASSES[kind];
 return {id,name,kind,team,x,y,...c,maxHp:c.hp,moved:false,acted:false,guard:0,root:0,cooldown:0,kills:0};
}
export function createSquads() {
 return [createUnit(0,'Sera','knight','player',2,3),createUnit(1,'Ivo','archer','player',2,2),createUnit(2,'Nyx','mage','player',1,5),createUnit(3,'Lumen','healer','player',1,4),
 createUnit(4,'Flint','raider','enemy',6,3),createUnit(5,'Briar','raider','enemy',7,5),createUnit(6,'Vex','hunter','enemy',8,2),createUnit(7,'Cairn','warden','enemy',8,4),createUnit(8,'Soot','hunter','enemy',7,0)];
}
export function livingUnits(state,team) {return state.units.filter(u=>u.hp>0&&(!team||u.team===team));}
export function unitAt(state,x,y) {return state.units.find(u=>u.hp>0&&u.x===x&&u.y===y);}
