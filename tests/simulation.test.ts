import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, movementDirection } from '../src/game/simulation';
import { areas, at, onGround, trapState, traps, local } from '../src/world/island';
const idle={x:0,y:0,jump:false};
const step=(g:Game,seconds:number,input=idle)=>{for(let i=0;i<Math.round(seconds*60);i++)g.update(1/60,input)};
function place(g:Game,area:number,r:number,l=0){const p=at(areas[area],r,l);Object.assign(g.player,{x:p[0],z:p[2],y:0,vx:0,vz:0,vy:0,grounded:true})}
test('a new run starts with three lives and no crystals',()=>{const g=new Game();g.start();assert.equal(g.life,3);assert.equal(g.collected.size,0);assert.equal(g.state,'playing')});
test('every crystal can be collected first; pickups do not duplicate',()=>{for(const a of areas){const g=new Game();g.start();place(g,a.id,a.crystal);step(g,.2);assert.equal(g.collected.size,1);assert.ok(g.collected.has(a.id));step(g,.5);assert.equal(g.events.filter(e=>e.type==='pickup').length,1)}});
test('fifth crystal activates escape but does not end the run',()=>{const g=new Game();g.start();for(const id of [4,1,3,0,2]){place(g,id,areas[id].crystal);step(g,.02)}assert.equal(g.collected.size,5);assert.equal(g.state,'playing');g.player.x=0;g.player.z=0;step(g,.02);assert.equal(g.state,'escaping');step(g,11);assert.equal(g.state,'won')});
test('an inactive portal never ends the run',()=>{const g=new Game();g.start();g.player.x=0;g.player.z=0;step(g,2);assert.equal(g.state,'playing')});
test('damage is single-hit, preserves progress, and recovers to checkpoint',()=>{const g=new Game();g.start();place(g,0,17.5);step(g,.02);g.checkpoint=[4,2];g.damage();g.damage();assert.equal(g.life,2);assert.equal(g.state,'respawning');step(g,.8);assert.equal(g.state,'playing');assert.equal(g.player.x,4);assert.equal(g.player.z,2);assert.ok(g.protection>0);assert.equal(g.collected.size,1);g.damage();assert.equal(g.life,2)});
test('last life ends run and retry resets all persistent state',()=>{const g=new Game();g.start();place(g,0,17.5);step(g,.02);for(let i=0;i<3;i++){g.protection=0;g.damage();if(i<2)step(g,.8)}assert.equal(g.state,'lost');assert.equal(g.life,0);g.start();assert.equal(g.state,'playing');assert.equal(g.collected.size,0);assert.equal(g.shortcutTimes.size,0);assert.equal(g.life,3);assert.equal(g.elapsed,0)});
test('falling costs a life and respawns safely',()=>{const g=new Game();g.start();g.player.x=40;step(g,1.5);assert.equal(g.life,2);assert.ok(g.state==='respawning'||g.state==='playing')});
test('unlocked boardwalk bridges each gap and bypasses each trap',()=>{for(const a of areas){const unlocked=new Set([a.id]);for(let r=5.3;r<18.6;r+=.2){const p=at(a,r,2.85);assert.ok(onGround(p[0],p[2],unlocked),`${a.name} ${r}`)}for(const [left,right] of a.spans.slice(0,-1).map((span,i)=>[span[1],a.spans[i+1][0]])){const p=at(a,(left+right)/2);assert.equal(onGround(p[0],p[2],new Set()),false)}}});
test('trap cycle gives safe, warning, and active periods; vents alternate',()=>{const t=traps[0];assert.equal(trapState(t,0),'safe');assert.equal(trapState(t,3),'warning');assert.equal(trapState(t,4),'active');assert.equal(trapState(t,6),'safe');assert.notEqual(trapState(traps[1],4),trapState(traps[2],4))});
test('active trap costs a life; a warning does not',()=>{const g=new Game();g.start();place(g,1,11);g.time=2.7;step(g,.1);assert.equal(g.life,3);g.time=4;step(g,.02);assert.equal(g.life,2)});
test('jump has a predictable arc and returns to ground',()=>{const g=new Game();g.start();g.update(1/60,{...idle,jump:true});assert.ok(g.player.vy>0);step(g,.25);assert.ok(g.player.y>.8);step(g,1);assert.equal(g.player.y,0);assert.ok(g.player.grounded)});
test('buffered jump fires on landing',()=>{const g=new Game();g.start();Object.assign(g.player,{y:.1,vy:-2,grounded:false});g.update(1/60,{...idle,jump:true});step(g,.08);assert.ok(g.player.vy>0)});
test('coyote time permits jumping just beyond an edge',()=>{const g=new Game();g.start();place(g,0,7.99);g.coyote=.12;const p=at(areas[0],8.2);g.player.x=p[0];g.player.z=p[2];g.update(1/60,idle);assert.equal(g.player.grounded,false);g.update(1/60,{...idle,jump:true});assert.ok(g.player.vy>0)});
test('pause freezes simulation, hazards, and completion time',()=>{const g=new Game();g.start();step(g,.5);const time=g.time;g.paused=true;step(g,10,{x:1,y:0,jump:true});assert.equal(g.time,time);assert.equal(g.elapsed,time)});
test('diagonal input does not increase movement speed',()=>{const a=new Game(),b=new Game();a.start();b.start();step(a,.3,{x:1,y:0,jump:false});step(b,.3,{x:1,y:1,jump:false});assert.ok(Math.abs(Math.hypot(a.player.vx,a.player.vz)-Math.hypot(b.player.vx,b.player.vz))<.001)});
test('each challenge can be traversed with normal movement and jumps without losing a life',()=>{
  for(const a of areas)for(const initialTime of [0,2,4]){
    const g=new Game();g.start();g.time=initialTime;place(g,a.id,6.2);
    for(let frame=0;frame<2400&&!g.collected.has(a.id);frame++){
      const r=g.player.x*Math.sin(a.angle)+g.player.z*Math.cos(a.angle);
      const nextTrap=traps.find(t=>t.area===a.id&&t.r>r&&t.r-r<1.5);
      const phase=nextTrap?(g.time+nextTrap.offset)%6:0;
      const wait=nextTrap&&(phase>1.7);
      const gap=a.spans.find(([s,e],i)=>i<a.spans.length-1&&r>e-.65&&r<e+.05);
      const screenX=(Math.sin(a.angle)-Math.cos(a.angle))*Math.SQRT1_2,screenY=(Math.sin(a.angle)+Math.cos(a.angle))*Math.SQRT1_2;
      // Use just one arrow throughout the challenge, with manual jumps and waits.
      const horizontal=Math.abs(screenX)>Math.abs(screenY);
      g.update(1/60,{x:!wait&&horizontal?Math.sign(screenX):0,y:!wait&&!horizontal?Math.sign(screenY):0,jump:!!gap&&g.player.grounded});
    }
    assert.equal(g.life,3,`${a.name} at time ${initialTime}: no damage`);
    assert.ok(g.collected.has(a.id),`${a.name} at time ${initialTime}: reaches crystal`);
  }
});
test('one arrow stays straight along every causeway and unlocked return bridge',()=>{
  for(const a of areas)for(const lane of [0,2.85])for(const sign of [-1,1]){
    const g=new Game();g.start();g.collected.add(a.id);place(g,a.id,6.4,lane);
    const sx=(Math.sin(a.angle)-Math.cos(a.angle))*Math.SQRT1_2,sy=(Math.sin(a.angle)+Math.cos(a.angle))*Math.SQRT1_2;
    const horizontal=Math.abs(sx)>Math.abs(sy),input={x:horizontal?Math.sign(sx)*sign:0,y:horizontal?0:Math.sign(sy)*sign,jump:false};
    step(g,.25,input);step(g,.12);
    const q=local(a,g.player.x,g.player.z);
    assert.ok(Math.abs(q.l-lane)<1e-6,`${a.name}: lane drift`);
    assert.ok((q.r-6.4)*sign>.4,`${a.name}: moves in intended direction`);
  }
});
test('assistance preserves free clearing movement, side steps, idle, and analog speed',()=>{
  const none=new Set<number>();
  const free=movementDirection(0,0,{x:1,y:0,jump:false},none);
  assert.ok(Math.abs(free.x-Math.SQRT1_2)<1e-9);assert.ok(Math.abs(free.z+Math.SQRT1_2)<1e-9);
  const p=at(areas[0],7);
  const side=movementDirection(p[0],p[2],{x:1,y:0,jump:false},none);
  assert.ok(Math.abs(side.x*Math.cos(areas[0].angle)-side.z*Math.sin(areas[0].angle))>.5);
  assert.deepEqual(movementDirection(p[0],p[2],idle,none),{x:0,z:0});
  const analog=movementDirection(p[0],p[2],{x:0,y:.3,jump:false},none);
  assert.ok(Math.abs(Math.hypot(analog.x,analog.z)-.3)<1e-9);
});
