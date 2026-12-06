import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation';
import { activeSolids, ceilingHeight, contact, environmentSolids, explorerBody, moveAgainstSolids, solidFromItem, supportHeight, type Body } from '../src/world/collision';
import { areas, at, buildIsland, local, portalFrame, portalPoint, portalYaw } from '../src/world/island';
const frame=portalFrame().map(item=>solidFromItem(item));
const idle={x:0,y:0,jump:false};
const worldBody=(x:number,z:number,vx:number,vz:number,y=0):Body=>({x,y,z,vx,vz});
const step=(g:Game,n:number,input=idle)=>{for(let i=0;i<n;i++)g.update(1/60,input)};

test('actual pillars stop the explorer from either side at every orientation',()=>{
  for(const a of areas)for(const side of [-1,1])for(const approach of [-1,1]){
    const center=at(a,6.3,side*1.55);
    // Isolate the actual pillar assembly so neighboring shrubs cannot legitimately
    // redirect this head-on approach into a slide around it.
    const solids=activeSolids(new Set()).filter(s=>Math.hypot(s.x-center[0],s.z-center[2])<.01);
    assert.equal(solids.length,3);
    const start=at(a,6.3+approach*1.2,side*1.55);
    const b=worldBody(start[0],start[2],-approach*Math.sin(a.angle)*3,-approach*Math.cos(a.angle)*3);
    moveAgainstSolids(b,1,solids);
    const q=local(a,b.x,b.z);
    assert.ok((q.r-6.3)*approach>.32,`${a.name}: pillar blocks`);
    for(const s of solids)if(b.y<s.top&&b.y+explorerBody.height>s.bottom)assert.equal(contact(b.x,b.z,s),null);
  }
});

test('bushes, rocks, and crystal scenery receive rounded blocking footprints',()=>{
  for(const shape of ['foliage','sphere','crystal']){
    const item=buildIsland().find(i=>i.solid&&i.shape===shape&&i.pos[1]<.6)!;
    assert.ok(item,`${shape} has solid scenery`);
    const solid=solidFromItem(item),b=worldBody(solid.x-2,solid.z,4,0);
    moveAgainstSolids(b,1,[solid]);
    assert.ok(b.x<solid.x);assert.equal(contact(b.x,b.z,solid),null);
  }
});

test('diagonal contact slides along rotated masonry without stopping or jitter',()=>{
  const s=solidFromItem({shape:'box',pos:[0,.8,0],scale:[1,1.6,4],color:[1,1,1],yaw:.63});
  const c=Math.cos(s.yaw),sn=Math.sin(s.yaw);
  const b=worldBody(-1.2*c,1.2*sn,c*2+sn*.7,-sn*2+c*.7);
  moveAgainstSolids(b,.6,[s]);
  const x=c*b.x-sn*b.z,z=sn*b.x+c*b.z;
  assert.ok(Math.abs(x-(-.5-explorerBody.radius))<.001);assert.ok(z>.4);
  assert.ok(Math.hypot(b.vx,b.vz)>.65);assert.equal(contact(b.x,b.z,s),null);
});

test('large movement steps cannot tunnel through a thin post',()=>{
  const s=solidFromItem({shape:'box',pos:[0,.5,0],scale:[.1,1,1],color:[1,1,1]});
  const b=worldBody(-3,0,30,0);moveAgainstSolids(b,.2,[s]);
  assert.ok(b.x<=-.05-explorerBody.radius);assert.equal(b.vx,0);
});

test('low obstacles can be jumped over and landed on; overhead stone stops upward motion',()=>{
  const s=solidFromItem({shape:'box',pos:[0,.2,0],scale:[1,.4,1],color:[1,1,1]});
  const b=worldBody(-1.5,0,3,0,.5);moveAgainstSolids(b,1,[s]);assert.ok(b.x>1);
  assert.equal(supportHeight(0,.8,0,0,[s]),.4);
  assert.equal(supportHeight(0,0,0,0,[s]),0);
  const lintel=solidFromItem({shape:'box',pos:[0,2.3,0],scale:[2,.4,1],color:[1,1,1]});
  assert.ok(Math.abs(ceilingHeight(0,.4,0,1,[lintel])-.6)<1e-9);
});

test('portal frame blocks its columns while its opening remains passable from both sides',()=>{
  for(const sign of [-1,1])for(const x of [0,1.35,-1.35]){
    const start=portalPoint(x,0,sign*2),direction=portalPoint(0,0,-sign*3);
    const b=worldBody(start[0],start[2],direction[0],direction[2]);moveAgainstSolids(b,1,frame);
    const z=Math.sin(portalYaw)*b.x+Math.cos(portalYaw)*b.z;
    assert.ok(x===0?z*sign<-.9:z*sign>.5,`${x}: portal passage`);
  }
});

test('inactive portal can be walked through, active portal wins only inside the opening',()=>{
  for(const active of [false,true])for(const sign of [-1,1]){
    const g=new Game();g.start();if(active)g.collected=new Set([0,1,2,3,4]);
    const start=portalPoint(0,0,sign*2);Object.assign(g.player,{x:start[0],z:start[2]});
    step(g,65,{x:0,y:-sign,jump:false});
    assert.equal(g.state,active?'escaping':'playing');
    if(!active)assert.ok((g.player.x+g.player.z)*Math.SQRT1_2*sign<-.9);
  }
  const g=new Game();g.start();g.collected=new Set([0,1,2,3,4]);
  const beside=portalPoint(.85,0,.7);Object.assign(g.player,{x:beside[0],z:beside[2]});step(g,1);assert.equal(g.state,'playing');
});

test('solid tops support landing and stepping off resumes gravity',()=>{
  const g=new Game();g.start();const a=areas[0],p=at(a,6.3,1.55);
  Object.assign(g.player,{x:p[0],z:p[2],y:1.4,vy:-1,grounded:false});step(g,18);
  assert.ok(Math.abs(g.player.y-1.17)<1e-6);assert.ok(g.player.grounded);
  const clear=at(a,6.3,0);g.player.x=clear[0];g.player.z=clear[2];step(g,50);
  assert.equal(g.player.y,0);assert.ok(g.player.grounded);
});

test('new runs have no invisible bridge posts and reset restores the same solid layout',()=>{
  const g=new Game();g.start();const initial=activeSolids(g.collected).length;
  g.collected.add(0);assert.equal(activeSolids(g.collected).length,initial+4);
  g.start();assert.equal(activeSolids(g.collected).length,initial);
  assert.ok(environmentSolids.length>100);
});
