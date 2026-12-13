import {createBattleState} from './world.js';
import {renderGame} from './render.js';
import {bindInput} from './input.js';
import {applyScreenshotMode} from './shots.js';
const canvas=document.getElementById('game');
const state=createBattleState();
applyScreenshotMode(state);
const redraw=()=>renderGame(canvas,state);
bindInput(canvas,state,redraw);
function animateBattlefield(){
 state.effects=state.effects.filter(effect=>performance.now()-effect.time<1400);
 redraw();
 requestAnimationFrame(animateBattlefield);
}
redraw();
window.__emberwakeShotReady=true;
requestAnimationFrame(animateBattlefield);
canvas.focus();
// Read-only snapshots make browser playtests possible without giving the UI a cheat path.
window.emberwake={snapshot:()=>JSON.parse(JSON.stringify(state))};
