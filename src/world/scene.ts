import type { Color, Item, Vec3 } from '../render/renderer';
import type { Game, GameEvent } from '../game/simulation';
import { weatherArchitecture } from './architecture';
import { areas, at, buildIsland, bridgePosts, portalPoint, portalYaw, darkStone, mint, onGround, stone, traps, trapState } from './island';
interface Particle {pos:Vec3;velocity:Vec3;color:Color;age:number;life:number;size:number}
interface Trail {start:Vec3;age:number;color:Color}
export class Scene {
  staticItems=weatherArchitecture(buildIsland());particles:Particle[]=[];trails:Trail[]=[];visualTime=0;
  reset(){this.particles=[];this.trails=[]}
  event(e:GameEvent){
    if(e.type==='pickup'&&e.area!==undefined){const a=areas[e.area];this.trails.push({start:at(a,a.crystal,0,1.3),age:0,color:a.color});this.burst([e.x,1,e.z],a.color,22)}
    if(e.type==='damage')this.burst([e.x,e.y+.5,e.z],[1,.65,.43],18);
    if(e.type==='land')this.burst([e.x,.08,e.z],[.84,.85,.66],7);
  }
  burst(pos:Vec3,color:Color,count:number){for(let i=0;i<count;i++)this.particles.push({pos:[...pos],velocity:[(Math.random()-.5)*3,.8+Math.random()*2,(Math.random()-.5)*3],color,age:0,life:.4+Math.random()*.7,size:.05+Math.random()*.09})}
  update(dt:number){this.visualTime+=dt;for(const p of this.particles){p.age+=dt;p.pos=p.pos.map((v,i)=>v+p.velocity[i]*dt) as Vec3;p.velocity[1]-=dt*2.5}this.particles=this.particles.filter(p=>p.age<p.life);for(const t of this.trails)t.age+=dt;this.trails=this.trails.filter(t=>t.age<1.8)}
  items(game:Game):Item[]{
    const items=[...this.staticItems],t=this.visualTime,count=game.collected.size;
    const add=(shape:Item['shape'],pos:Vec3,scale:Vec3,color:Color,yaw=0,glow=0,alpha=1)=>items.push({shape,pos,scale,color,yaw,glow,alpha});
    for(const a of areas){
      if(!game.collected.has(a.id)){
        const c=at(a,a.crystal,0,1.2+Math.sin(t*2+a.id)*.14);
        add('crystal',c,[.62,.85,.62],a.color,t*.55,1);
        add('cylinder',at(a,a.crystal,0,.31),[1.6,.015,1.6],a.color,0,1,.15);
        for(let k=0;k<4;k++){const angle=t*.8+k*Math.PI/2;add('crystal',[c[0]+Math.cos(angle)*.7,c[1]+Math.sin(angle*2)*.2,c[2]+Math.sin(angle)*.7],[.045,.09,.045],mint,0,1)}
      }else{
        add('crystal',at(a,a.crystal,0,.43),[.22,.3,.22],a.color,0,1);
        // A return boardwalk grows in immediately after collection. It bypasses every hazard.
        const age=game.time-(game.shortcutTimes.get(a.id)??0),growth=Math.min(1,age*2);
        for(let r=5.3;r<18.6;r+=.48){const y=-.03-(1-growth)*Math.max(0,(r-5)/4);add('box',at(a,r,2.85,y),[1.65,.14,.43],[.65,.59,.43],a.angle)}
        for(let r=16.4;r<19;r+=.48)add('box',at(a,r,1.9,-.03),[2.2,.14,.43],[.65,.59,.43],a.angle);
        items.push(...bridgePosts(a));
        for(const r of [6,10,14,18])add('crystal',at(a,r,3.6,.5),[.12,.16,.12],a.color,0,1);
      }
    }
    for(const trap of traps){
      const a=areas[trap.area],state=trapState(trap,game.time),active=state==='active',warning=state==='warning',c:Color=active?[1,.36,.14]:warning?[1,.77,.3]:[.37,.6,.53];
      add('box',at(a,trap.r,0,.035),[3.6,.07,1.1],darkStone,a.angle);
      for(const side of [-1,1])add('box',at(a,trap.r,side*1.8,.09),[.12,.13,1.1],c,a.angle,1);
      if(trap.type==='spikes'){
        for(let i=0;i<8;i++)for(const row of [-.25,.25]){const height=active?.95:warning?.13+Math.sin(t*40)*.045:.06;add('cone',at(a,trap.r+row,(i-3.5)*.42,height/2+.06),[.3,height,.3],active?[.81,.78,.59]:stone,a.angle)}
      }else{
        for(let i=0;i<5;i++){const l=(i-2)*.65;add('cylinder',at(a,trap.r,l,.1),[.42,.14,.42],[.2,.27,.26]);
          if(active||warning)for(let j=0;j<(active?4:1);j++){const f=((t*1.3+j*.26+i*.15)%1),s=.3+f*.45;add('sphere',at(a,trap.r+Math.sin(t+i+j)*.1,l,.2+f*(active?2.4:.5)),[s,s*1.5,s],active?[.85,.88,.77]:[.71,.78,.7],0,.4,(1-f)*(active?.55:.3))}
        }
      }
    }
    // Portal: pale masonry, five sockets, then a rotating inner ring and luminous opening.
    const yaw=portalYaw,portal=portalPoint;
    add('cylinder',[0,.08,0],[3.5,.16,3.5],stone);
    if(count>=1)for(const side of [-1,1])for(let i=0;i<3;i++)add('crystal',portal(side*1.35,.65+i*.45,.37),[.12,.16,.07],mint,0,1);
    if(count>=2)for(let i=0;i<=15;i++){const a=i*Math.PI/15;add('sphere',portal(Math.cos(a)*1.35,2+Math.sin(a)*1.35,.37),[.1,.1,.1],mint,0,1)}
    for(let i=0;i<5;i++){const angle=Math.PI*(.18+i*.16),p=portal(Math.cos(angle)*1.73,2+Math.sin(angle)*1.73,.08);add('crystal',p,[.29,.4,.29],i<count?areas[i].color:[.3,.42,.4],t*.15,i<count?1:0)}
    if(count>=3)for(let i=0;i<24;i++){const angle=i*Math.PI/12+t*.27;add('crystal',portal(Math.cos(angle)*1.05,1.75+Math.sin(angle)*1.05,.05),[.08,.16,.08],mint,angle,1)}
    if(count>=4){
      for(let i=0;i<35;i++){const a=t*.45+i*2.4,r=.85*Math.sqrt(i/35),p=portal(Math.cos(a)*r,1.75+Math.sin(a)*r,.1+Math.sin(t+i)*.1);add('sphere',p,[.06,.06,.06],mint,0,1)}
      if(count===5){for(let i=0;i<12;i++){const y=.5+i*.19,width=1.9*Math.sqrt(Math.max(.1,1-((y-1.6)/1.3)**2));add('box',portal(0,y,.02),[width,.22,.08],[.35+Math.sin(t*2+i)*.1,.85,.71],yaw,1,.48)}add('cylinder',[0,.18,0],[3.2,.025,3.2],mint,0,1,.2)}
    }
    // Explorer. The feet animate independently while the body stays responsive.
    const p=game.player,speed=Math.hypot(p.vx,p.vz),walk=game.time*12,visible=game.state!=='won'&&game.state!=='lost'&&(game.protection<=0||Math.sin(t*30)>-.3);
    if(onGround(p.x,p.z,game.collected))add('cylinder',[p.x,.065,p.z],[.72,.015,.58],[.09,.21,.2],0,0,.28);
    if(visible){
      const base=p.y+(game.state==='respawning'?.08:0),shrink=game.state==='escaping'?Math.max(.05,1-game.stateTime/1.8):1;
      const body=(x:number,y:number,z:number):Vec3=>[p.x+(Math.cos(p.yaw)*x+Math.sin(p.yaw)*z)*shrink,base+y*shrink,p.z+(-Math.sin(p.yaw)*x+Math.cos(p.yaw)*z)*shrink];
      const part=(shape:Item['shape'],pos:Vec3,scale:Vec3,color:Color)=>add(shape,pos,scale.map(n=>n*shrink) as Vec3,color,p.yaw);
      const gait=p.grounded?Math.sin(walk)*Math.min(speed/3.65,1):.45;
      for(const side of [-1,1]){part('box',body(side*.14,.19+Math.max(0,gait*side)*.1,gait*side*.13),[.18,.35,.22],[.22,.3,.28]);part('box',body(side*.14,.07,gait*side*.13+.06),[.2,.14,.3],[.22,.24,.21]);part('box',body(side*.34,.65,-gait*side*.13),[.13,.38,.15],[.85,.63,.33]);part('sphere',body(side*.34,.44,-gait*side*.13),[.14,.15,.14],[.87,.66,.45])}
      part('box',body(0,.61,0),[.49,.5,.32],[.87,.63,.3]);part('box',body(0,.65,-.24),[.34,.36,.18],[.41,.39,.26]);
      part('box',body(0,.88,.02),[.4,.11,.38],[.42,.73,.65]);part('box',body(.17,.7,.22),[.11,.27,.06],[.42,.73,.65]);
      part('sphere',body(0,1.1,0),[.43,.45,.4],[.89,.7,.49]);part('cylinder',body(0,1.3,0),[.7,.08,.62],[.86,.77,.5]);part('cylinder',body(0,1.42,-.02),[.44,.22,.41],[.79,.68,.4]);part('cylinder',body(0,1.34,-.02),[.45,.055,.42],[.38,.36,.23]);
      for(const side of [-1,1])part('box',body(side*.09,1.12,.19),[.04,.04,.025],[.16,.23,.23]);
    }
    for(const particle of this.particles)add('sphere',particle.pos,[particle.size,particle.size,particle.size],particle.color,0,1,1-particle.age/particle.life);
    for(const trail of this.trails)for(let k=0;k<14;k++){const f=Math.max(0,Math.min(1,(trail.age-k*.025)/1.2)),pos:Vec3=[trail.start[0]*(1-f),trail.start[1]*(1-f)+2*f+Math.sin(f*Math.PI)*3,trail.start[2]*(1-f)];add('sphere',pos,[.09,.09,.09],trail.color,0,1,Math.max(0,1-trail.age/1.8))}
    return items;
  }
}
