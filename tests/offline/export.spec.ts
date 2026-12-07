import {test,expect} from '@playwright/test';
import {mkdtemp,copyFile,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

test('standalone production HTML runs from an isolated file with networking disabled',async({page},info)=>{
  const dir=await mkdtemp(join(tmpdir(),'crystal-run-offline-')),file=join(dir,'index.html');
  try{
    await copyFile(resolve('dist-single/index.html'),file);
    const html=await readFile(file,'utf8');
    expect(html).not.toMatch(/<script[^>]+src=|<link[^>]+(?:stylesheet|modulepreload)/);
    const errors:string[]=[],requests:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
    await page.addInitScript(()=>{
      const Native=window.AudioContext;
      window.AudioContext=class extends Native{constructor(...args:ConstructorParameters<typeof AudioContext>){super(...args);(window as any).__testAudio=this}};
    });
    await page.goto(pathToFileURL(file).href);
    await expect(page.locator('#cinematic')).toBeVisible();
    await page.getByRole('button',{name:'Enable music'}).click();
    await expect.poll(()=>page.evaluate(()=>(window as any).__testAudio?.state)).toBe('running');
    await expect(page.locator('#cinema-caption')).toContainText('sleeping portal',{timeout:10000});
    await page.getByRole('button',{name:'Skip intro'}).click();
    await page.getByRole('button',{name:'Begin adventure'}).click();
    await expect(page.locator('#hud')).toBeVisible();await expect(page.locator('#count')).toHaveText('0 / 5');
    await page.keyboard.down('ArrowDown');await page.waitForTimeout(450);await page.keyboard.up('ArrowDown');await page.keyboard.press('Space');
    await page.waitForTimeout(180);await page.screenshot({path:`test-results/offline-${info.project.name}.png`});
    await page.keyboard.press('Escape');await expect(page.getByText('The island can wait.')).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>(window as any).__testAudio.state)).toBe('suspended');
    await page.getByRole('button',{name:'Keep exploring'}).click();await expect(page.locator('#modal')).toBeHidden();
    await expect.poll(()=>page.evaluate(()=>(window as any).__testAudio.state)).toBe('running');
    expect(await page.evaluate(()=>(window as any).__crystal)).toBeUndefined();
    expect(await page.evaluate(()=>document.querySelector('canvas')!.getContext('webgl2')!.getError())).toBe(0);
    expect(requests.filter(url=>url!==pathToFileURL(file).href&&!url.startsWith('data:'))).toEqual([]);
    expect(errors).toEqual([]);
  }finally{await page.close();await rm(dir,{recursive:true,force:true})}
});
