import { areas, areaAt, at, onGround, portalYaw, trapHit, trapState, traps, local } from '../world/island';
import { activeSolids, ceilingHeight, moveAgainstSolids, supportHeight } from '../world/collision';
import { ending, ease } from './ending';
export const tuning={speed:3.65,acceleration:23,gravity:18,jumpSpeed:6.7,coyote:.12,buffer:.15,protection:1.8,pathAssistAngle:Math.PI/4};
export type State='ready'|'playing'|'respawning'|'escaping'|'won'|'lost';
export interface Input {x:number;y:number;jump:boolean}
export interface Player {x:number;y:number;z:number;vx:number;vz:number;vy:number;grounded:boolean;yaw:number}
export interface GameEvent {type:'pickup'|'damage'|'land'|'jump'|'win'|'lose'|'warning';area?:number;x:number;y:number;z:number;variant?:string}
const spawn=at(areas[0],4.4);
/** Preserve screen-relative controls, but align a forward/backward intention to
 * the nearby causeway. Position is never snapped: side steps and jumps remain manual. */
export function movementDirection(x:number,z:number,input:Input,collected:Set<number>){
  let dx=(input.x+input.y)*Math.SQRT1_2,dz=(-input.x+input.y)*Math.SQRT1_2;
  const magnitude=Math.hypot(dx,dz),strength=Math.min(1,magnitude);
  if(magnitude<.001)return {x:0,z:0};
  dx/=magnitude;dz/=magnitude;
  let candidate:typeof areas[number]|undefined,best=Infinity;
  for(const a of areas){
    const q=local(a,x,z);
    const inLane=Math.abs(q.l)<=2.05||(collected.has(a.id)&&q.l>=2&&q.l<=3.65);
    if(q.r>=4.2&&q.r<=19.1&&inLane&&Math.abs(q.l)<best){candidate=a;best=Math.abs(q.l)}
  }
  if(candidate){
    const forwardX=Math.sin(candidate.angle),forwardZ=Math.cos(candidate.angle);
    const alignment=dx*forwardX+dz*forwardZ;
    if(Math.abs(alignment)>=Math.cos(tuning.pathAssistAngle)){
      dx=forwardX*Math.sign(alignment);dz=forwardZ*Math.sign(alignment);
    }
  }
  return {x:dx*strength,z:dz*strength};
}
export class Game {
  private escapeStart={x:0,y:0,z:0,side:1};
  state:State='ready';paused=false;time=0;elapsed=0;life=3;collected=new Set<number>();checkpoint:[number,number]=[spawn[0],spawn[2]];area=-1;protection=0;stateTime=0;coyote=0;buffer=0;events:GameEvent[]=[];shortcutTimes=new Map<number,number>();
  player:Player={x:spawn[0],y:0,z:spawn[2],vx:0,vz:0,vy:0,grounded:true,yaw:areas[0].angle};
  start(){this.state='playing';this.paused=false;this.time=0;this.elapsed=0;this.life=3;this.collected.clear();this.shortcutTimes.clear();this.checkpoint=[spawn[0],spawn[2]];this.area=-1;this.protection=0;this.stateTime=0;this.coyote=0;this.buffer=0;this.events=[];this.player={x:spawn[0],y:0,z:spawn[2],vx:0,vz:0,vy:0,grounded:true,yaw:areas[0].angle}}
  emit(type:GameEvent['type'],area?:number,variant?:string){this.events.push({type,area,variant,x:this.player.x,y:this.player.y,z:this.player.z})}
  damage(){if(this.state!=='playing'||this.protection>0)return;this.life--;this.emit('damage');this.player.vx=0;this.player.vz=0;this.player.vy=0;this.stateTime=0;this.buffer=0;this.coyote=0;if(this.life<=0){this.state='lost';this.emit('lose')}else this.state='respawning'}
  update(dt:number,input:Input){
    if(this.paused||this.state==='won'||this.state==='lost'||this.state==='ready')return;
    const oldTime=this.time;this.time+=dt;this.stateTime+=dt;this.protection=Math.max(0,this.protection-dt);
    if(this.state==='escaping'){
      const p=this.player,start=this.escapeStart,f=ease((this.stateTime-ending.approach)/(ending.walkEnd-ending.approach));
      const targetX=-Math.sin(portalYaw)*start.side*.95,targetZ=-Math.cos(portalYaw)*start.side*.95;
      const x=start.x+(targetX-start.x)*f,z=start.z+(targetZ-start.z)*f;
      p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;p.x=x;p.z=z;p.y=start.y*(1-ease(this.stateTime/ending.approach));p.grounded=true;
      if(this.stateTime>=ending.duration){this.state='won';p.vx=0;p.vz=0;this.emit('win')}return;
    }
    this.elapsed+=dt;
    if(this.state==='respawning'){
      if(this.stateTime>.65){this.player.x=this.checkpoint[0];this.player.z=this.checkpoint[1];this.player.y=0;this.player.grounded=true;this.state='playing';this.stateTime=0;this.protection=tuning.protection}return;
    }
    for(const trap of traps)if(trapState(trap,oldTime)!=='warning'&&trapState(trap,this.time)==='warning'&&this.area===trap.area)this.emit('warning',trap.area,trap.type);
    const p=this.player;
    this.buffer=input.jump?tuning.buffer:Math.max(0,this.buffer-dt);
    this.coyote=p.grounded?tuning.coyote:Math.max(0,this.coyote-dt);
    const direction=movementDirection(p.x,p.z,input,this.collected),dx=direction.x,dz=direction.z;
    const len=Math.hypot(dx,dz);
    // Accelerate the velocity vector uniformly so starting/stopping cannot drift
    // sideways on a path whose world X and Z components have different lengths.
    const changeX=dx*tuning.speed-p.vx,changeZ=dz*tuning.speed-p.vz;
    const blend=Math.min(1,tuning.acceleration*dt/(Math.hypot(changeX,changeZ)||1));
    p.vx+=changeX*blend;p.vz+=changeZ*blend;
    if(len>.1)p.yaw=Math.atan2(dx,dz);
    if(this.buffer>0&&this.coyote>0){p.vy=tuning.jumpSpeed;p.grounded=false;this.buffer=0;this.coyote=0;this.emit('jump')}
    const solids=activeSolids(this.collected);
    moveAgainstSolids(p,dt,solids);
    const beforeY=p.y,floor=supportHeight(p.x,p.y,p.z,onGround(p.x,p.z,this.collected)?0:-Infinity,solids);
    if(!p.grounded||Math.abs(p.y-floor)>.015){p.grounded=false;p.vy-=tuning.gravity*dt;p.y+=p.vy*dt}
    if(p.vy>0){const ceiling=ceilingHeight(p.x,beforeY,p.z,p.y,solids);if(ceiling<p.y){p.y=ceiling;p.vy=0}}
    if(p.y<=floor&&beforeY>=floor-.015&&p.vy<=0){if(!p.grounded&&p.vy<-2)this.emit('land');p.y=floor;p.vy=0;p.grounded=true}
    if(p.y< -2.2){if(this.protection>0){p.x=this.checkpoint[0];p.z=this.checkpoint[1];p.y=0;p.vy=0;p.vx=0;p.vz=0;p.grounded=true}else this.damage();return}
    this.area=areaAt(p.x,p.z);
    if(this.area>=0){const a=areas[this.area],q=local(a,p.x,p.z);if(q.r>=5.5&&q.r<7.1&&Math.abs(q.l)<1.95&&p.grounded){const cp=at(a,6.2);this.checkpoint=[cp[0],cp[2]]}}
    // Hazard resolution takes precedence over collection in the same simulation step.
    if(trapHit(p.x,p.y,p.z,this.time)&&this.protection<=0){this.damage();return}
    for(const a of areas){const c=at(a,a.crystal);if(!this.collected.has(a.id)&&Math.hypot(p.x-c[0],p.z-c[2])<.85&&p.y>-.15&&p.y<2){this.collected.add(a.id);this.shortcutTimes.set(a.id,this.time);this.emit('pickup',a.id)}}
    const portalX=Math.cos(portalYaw)*p.x-Math.sin(portalYaw)*p.z,portalZ=Math.sin(portalYaw)*p.x+Math.cos(portalYaw)*p.z;
    if(this.collected.size===5&&Math.abs(portalX)<.65&&Math.abs(portalZ)<.35&&p.y>=0&&p.y<.8){
      const side=Math.sign(portalZ)||-Math.sign(Math.sin(portalYaw)*p.vx+Math.cos(portalYaw)*p.vz)||1;
      this.escapeStart={x:p.x,y:p.y,z:p.z,side};this.state='escaping';this.stateTime=0;p.yaw=portalYaw+(side>0?Math.PI:0);p.vx=0;p.vz=0;p.vy=0;this.emit('pickup',undefined,'escape');
    }
  }
}
