const {chromium}=require('/home/hatch/workspace/tools/playwright-local/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];const external=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8087/'))external.push(r.url());});
 await page.goto('http://127.0.0.1:8087/');await page.waitForFunction(()=>window.__emberwakeShotReady);
 const snapshot=()=>page.evaluate(()=>window.emberwake.snapshot());
 await page.keyboard.press('Enter');assert.equal((await snapshot()).screen,'play');
 const tile=async(x,y)=>page.mouse.click(65+x*73+36,139+y*73+36);
 await tile(3,3);assert.equal((await snapshot()).units[0].x,3);
 await page.keyboard.press('g');assert.equal((await snapshot()).units[0].guard,4);
 await page.keyboard.press('Tab');assert.equal((await snapshot()).selected,1);
 await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');assert.equal((await snapshot()).units[1].x,3);
 await page.keyboard.press('Space');await page.waitForFunction(()=>window.emberwake.snapshot().turn===2,{timeout:15000});
 assert.equal((await snapshot()).phase,'player');
 for(const [mode,name] of [['start','1-start.jpg'],['play','2-play.jpg'],['end','3-end.jpg']]){
  await page.goto(`http://127.0.0.1:8087/?shot=${mode}&seed=1`);
  await page.waitForFunction(()=>window.__emberwakeShotReady);
  await page.mouse.move(1270,10);await page.waitForTimeout(100);
  // Restore the intentional deterministic preview after the real pointer leaves the map.
  if(mode==='play')await page.mouse.move(65+5*73+36,139+3*73+36);
  await page.waitForTimeout(100);
  await page.screenshot({path:`screenshots/${name}`,type:'jpeg',quality:70});
  const size=fs.statSync(`screenshots/${name}`).size;assert.ok(size<=262144);console.log(`${name}: ${size} bytes · 1280×800`);
  if(mode==='end'){await page.keyboard.press('Enter');assert.equal((await snapshot()).screen,'play');assert.equal((await snapshot()).turn,1);}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await browser.close();console.log('PASS: real Chrome, mouse movement, keyboard selection/movement, guard, enemy turn, restart, no runtime errors, no external requests.');
})().catch(e=>{console.error(e);process.exit(1);});
