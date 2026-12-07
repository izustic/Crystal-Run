import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game/simulation';
import {portalPoint,portalYaw} from '../src/world/island';
import {ending} from '../src/game/ending';
const idle={x:0,y:0,jump:false};
const step=(g:Game,n:number)=>{for(let i=0;i<n*60;i++)g.update(1/60,{x:1,y:1,jump:true})};
test('ending crosses the portal from either side, locks gameplay, and delays victory until pullback completes',()=>{
  for(const side of [-1,1]){
    const g=new Game();g.start();g.collected=new Set([0,1,2,3,4]);
    const p=portalPoint(.2,0,side*.3);Object.assign(g.player,{x:p[0],z:p[2]});g.update(1/60,idle);
    assert.equal(g.state,'escaping');const elapsed=g.elapsed,life=g.life;
    step(g,1);assert.ok(Math.abs(g.player.x-p[0])<1e-8);g.damage();assert.equal(g.life,life);
    step(g,4.5);assert.equal(g.state,'escaping');assert.equal(g.player.y,0);
    const z=Math.sin(portalYaw)*g.player.x+Math.cos(portalYaw)*g.player.z;
    assert.ok(z*side<-.9,'walks through to opposite side');assert.equal(g.elapsed,elapsed);
    step(g,ending.duration);assert.equal(g.state,'won');assert.equal(g.events.filter(e=>e.type==='win').length,1);
    g.start();assert.equal(g.state,'playing');assert.equal(g.collected.size,0);assert.equal(g.player.y,0);
  }
});
