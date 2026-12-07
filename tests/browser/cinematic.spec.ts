import { test, expect } from '@playwright/test';
test('intro plays all five shrines then opens the menu without advancing gameplay',async({page})=>{
  test.setTimeout(45000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?debug');
  await expect(page.locator('#cinematic')).toBeVisible();
  await expect(page.locator('#intro')).toBeHidden();
  await page.getByRole('button',{name:'Enable music'}).click();
  await expect(page.getByRole('button',{name:'Mute music'})).toBeVisible();
  await expect(page.locator('#cinema-caption')).toHaveText('An explorer. A sleeping portal.',{timeout:10000});
  await page.waitForTimeout(4500);await page.screenshot({path:`test-results/intro-portal-${test.info().project.name}.png`});
  for(const name of ['Arrival Gardens','Spike Courtyard','Tidal Steps','Ember Shrine','Portal Terrace']){
    await expect(page.locator('#cinema-caption')).toContainText(name,{timeout:12000});
  }
  await expect(page.getByRole('button',{name:'Begin adventure'})).toBeVisible({timeout:10000});
  const state=await page.evaluate(()=>{const g=(window as any).__crystal.game;return {state:g.state,time:g.elapsed,crystals:g.collected.size,life:g.life}});
  expect(state).toEqual({state:'ready',time:0,crystals:0,life:3});expect(errors).toEqual([]);
});
test('skip, replay, keyboard skip and clean gameplay handoff',async({page})=>{
  await page.goto('/?debug');await page.getByRole('button',{name:'Skip intro'}).click();
  await expect(page.getByRole('button',{name:'Begin adventure'})).toBeFocused();
  await page.getByRole('button',{name:'Watch island intro'}).click();await expect(page.locator('#cinematic')).toBeVisible();
  await page.keyboard.down('ArrowDown');await page.keyboard.press('Escape');await page.keyboard.up('ArrowDown');
  await page.getByRole('button',{name:'Begin adventure'}).click();
  await expect(page.locator('#cinematic')).toBeHidden();await expect(page.locator('#hud')).toBeVisible();
  expect(await page.evaluate(()=>(window as any).__crystal.game.collected.size)).toBe(0);
});
test('reduced motion opens the menu; skip remains reachable on a narrow screen',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});
  await page.goto('/');await expect(page.getByRole('button',{name:'Begin adventure'})).toBeVisible();
  await page.getByRole('button',{name:'Watch island intro'}).click();
  await page.getByRole('button',{name:'Skip intro'}).click();await expect(page.locator('#intro')).toBeVisible();
});
