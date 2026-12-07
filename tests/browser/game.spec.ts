import { test, expect } from '@playwright/test';
test.use({reducedMotion:'reduce'});
test('holding one arrow follows the starting causeway without zigzagging',async({page})=>{
  await page.goto('/?debug');await page.getByRole('button',{name:'Begin adventure'}).click();
  await page.keyboard.down('ArrowDown');await page.waitForTimeout(650);await page.keyboard.up('ArrowDown');
  const position=await page.evaluate(async()=>{const {areas,local}=await import('/src/world/island.ts');const p=(window as any).__crystal.game.player;return local(areas[0],p.x,p.z)});
  expect(position.r).toBeGreaterThan(5);expect(Math.abs(position.l)).toBeLessThan(.02);
});
test('solid portal columns block walking and the open center remains usable',async({page})=>{
  await page.goto('/?debug');await page.getByRole('button',{name:'Begin adventure'}).click();
  await page.evaluate(async()=>{const {portalPoint}=await import('/src/world/island.ts');const p=portalPoint(1.35,0,1.5);Object.assign((window as any).__crystal.game.player,{x:p[0],z:p[2],vx:0,vz:0})});
  await page.keyboard.down('ArrowUp');await page.waitForTimeout(650);await page.keyboard.up('ArrowUp');
  const blocked=await page.evaluate(()=>{const p=(window as any).__crystal.game.player;return (p.x+p.z)*Math.SQRT1_2});
  expect(blocked).toBeGreaterThan(.5);
  await page.evaluate(async()=>{const {portalPoint}=await import('/src/world/island.ts');const p=portalPoint(0,0,1.5);const g=(window as any).__crystal.game;g.collected=new Set([0,1,2,3,4]);Object.assign(g.player,{x:p[0],z:p[2],vx:0,vz:0})});
  await page.keyboard.down('ArrowUp');await page.waitForTimeout(650);await page.keyboard.up('ArrowUp');
  await expect(page.getByText('You found your way.')).toBeVisible({timeout:15000});
});
test('renders, moves, jumps, pauses, and resumes',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?debug');await expect(page.getByRole('button',{name:'Begin adventure'})).toBeVisible();
  await page.screenshot({path:'test-results/title.png'});
  await page.getByRole('button',{name:'Begin adventure'}).click();
  await expect(page.locator('#count')).toHaveText('0 / 5');
  const before=await page.evaluate(()=>(window as any).__crystal.game.player.x);
  await page.keyboard.down('KeyD');await page.waitForTimeout(400);await page.keyboard.up('KeyD');
  expect(await page.evaluate(()=>(window as any).__crystal.game.player.x)).toBeGreaterThan(before);
  await page.keyboard.press('Space');await expect.poll(()=>page.evaluate(()=>(window as any).__crystal.game.player.y),{intervals:[20,40,60]}).toBeGreaterThan(.3);
  await page.keyboard.press('Escape');await expect(page.getByText('The island can wait.')).toBeVisible();
  const time=await page.evaluate(()=>(window as any).__crystal.game.time);await page.waitForTimeout(150);expect(await page.evaluate(()=>(window as any).__crystal.game.time)).toBe(time);
  await page.getByRole('button',{name:'Keep exploring'}).click();await expect(page.locator('#modal')).toBeHidden();
  await page.waitForTimeout(600);await page.locator('#debug').evaluate(e=>e.setAttribute('hidden',''));await page.screenshot({path:'test-results/island.png'});
  expect(errors).toEqual([]);expect(await page.evaluate(()=>(window as any).__crystal.renderer.gl.getError())).toBe(0);
});
test('all five pickups, portal entry, win screen, and complete reset',async({page})=>{
  await page.goto('/?debug');await page.getByRole('button',{name:'Begin adventure'}).click();
  for(const id of [2,0,4,1,3]){
    await page.evaluate(async id=>{const {areas,at}=await import('/src/world/island.ts');const g=(window as any).__crystal.game;const p=at(areas[id],17.5);Object.assign(g.player,{x:p[0],z:p[2],y:0,vx:0,vz:0,vy:0,grounded:true})},id);
    await expect.poll(()=>page.evaluate(id=>(window as any).__crystal.game.collected.has(id),id)).toBe(true);
  }
  await expect(page.locator('#count')).toHaveText('5 / 5');expect(await page.evaluate(()=>(window as any).__crystal.game.state)).toBe('playing');
  await page.screenshot({path:'test-results/activated.png'});
  await page.evaluate(()=>{const g=(window as any).__crystal.game;g.player.x=0;g.player.z=0});
  await expect(page.getByText('You found your way.')).toBeVisible({timeout:15000});
  await page.getByRole('button',{name:'Explore again'}).click();await expect(page.locator('#count')).toHaveText('0 / 5');
  expect(await page.evaluate(()=>{const g=(window as any).__crystal.game;return [g.life,g.shortcutTimes.size,g.state]})).toEqual([3,0,'playing']);
});
test('game over is recoverable and focus loss pauses the run',async({page})=>{
  await page.goto('/?debug');await page.getByRole('button',{name:'Begin adventure'}).click();
  await page.evaluate(()=>{const g=(window as any).__crystal.game;g.life=1;g.damage()});
  await expect(page.getByText('Another adventure awaits.')).toBeVisible();await page.getByRole('button',{name:'Try again'}).click();
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect(page.getByText('The island can wait.')).toBeVisible();
});
test('touch controls and narrow layout work',async({browser,browserName})=>{
  test.skip(browserName==='firefox','Playwright Firefox does not support mobile emulation.');
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await context.newPage();
  await page.goto('http://127.0.0.1:5173/?debug');await page.getByRole('button',{name:'Begin adventure'}).tap();await expect(page.locator('#touch')).toBeVisible();
  await page.locator('#jump').tap();await page.waitForTimeout(120);expect(await page.evaluate(()=>(window as any).__crystal.game.player.y)).toBeGreaterThan(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);await page.screenshot({path:'test-results/mobile.png'});await context.close();
});
