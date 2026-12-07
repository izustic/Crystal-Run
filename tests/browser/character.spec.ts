import {test,expect} from '@playwright/test';
test.use({reducedMotion:'reduce'});
test('character vocals synthesize audible finite output and respect mute',async({page})=>{
  await page.goto('/?debug');
  const clips=await page.evaluate(async()=>{
    const {Sound}=await import('/src/game/audio.ts');
    const result=[];
    for(const kind of ['jump','happy','scream','muted']){
      const c=new OfflineAudioContext(1,48000,48000),s=new Sound();
      s.context=c;s.master=c.createGain();s.master.connect(c.destination);s.muted=kind==='muted';
      s.vocal(kind==='muted'?'scream':kind);
      const data=(await c.startRendering()).getChannelData(0);
      let peak=0,energy=0;for(const sample of data){peak=Math.max(peak,Math.abs(sample));energy+=sample*sample}
      result.push({kind,peak,energy});
    }
    return result;
  });
  for(const c of clips){expect(Number.isFinite(c.energy)).toBe(true);expect(c.peak).toBeLessThan(1);if(c.kind==='muted')expect(c.peak).toBe(0);else expect(c.energy).toBeGreaterThan(.001)}
  await page.getByRole('button',{name:'Begin adventure'}).click();await page.keyboard.press('Space');
  await expect.poll(()=>page.evaluate(()=>(window as any).__crystal.game.player.y)).toBeGreaterThan(.1);
  expect(await page.evaluate(()=>(window as any).__crystal.renderer.gl.getError())).toBe(0);
});
