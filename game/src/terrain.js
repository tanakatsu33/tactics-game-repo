export const TERRAIN = {
 '.': {name:'Meadow', cost:1, defense:0, color:'#526856', detail:'Open ground · move cost 1'},
 'f': {name:'Pine grove', cost:2, defense:2, color:'#34594c', detail:'Cover · incoming damage −2 · move cost 2'},
 '^': {name:'High ground', cost:2, defense:1, color:'#7b7960', detail:'Elevation · damage +2 · defense +1 · move cost 2'},
 '~': {name:'River', cost:Infinity, defense:0, color:'#285462', detail:'Deep water · impassable'},
 '=': {name:'Old bridge', cost:1, defense:0, color:'#8a8064', detail:'The crossing · move cost 1'},
 'o': {name:'Beacon ruins', cost:1, defense:1, color:'#717669', detail:'Broken stone · defense +1'}
};
export const MAP = [
 '...f~~..^.',
 '.ff..~.ff.',
 '..^..~....',
 '....==..o.',
 '.f..==....',
 '...^.~.f..',
 '.ff.~~..^.',
 '....~~....'
];
export function terrainAt(x,y) { return TERRAIN[MAP[y]?.[x]]; }
