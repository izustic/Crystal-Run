import type { Item } from '../render/renderer';
import { areas, bridgePosts, buildIsland } from './island';

export const explorerBody={radius:.27,height:1.5};
export interface Solid {x:number;z:number;bottom:number;top:number;halfX:number;halfZ:number;yaw:number;round:boolean;area?:number}
export interface Body {x:number;y:number;z:number;vx:number;vz:number}
export function solidFromItem(item:Item,area?:number):Solid {
  return {x:item.pos[0],z:item.pos[2],bottom:item.pos[1]-item.scale[1]*(item.shape==='crystal'?.65:.5),top:item.pos[1]+item.scale[1]*(item.shape==='crystal'?.85:.5),halfX:item.scale[0]/2,halfZ:item.scale[2]/2,yaw:item.yaw??0,round:item.shape!=='box',area};
}
// Rendering and collision use the same seeded scenery and portal frame definitions.
export const environmentSolids:Solid[]=[
  ...buildIsland().filter(item=>item.solid).map(item=>solidFromItem(item)),
  ...areas.flatMap(area=>bridgePosts(area).map(item=>solidFromItem(item,area.id))),
];
export function activeSolids(collected:Set<number>){return environmentSolids.filter(s=>s.area===undefined||collected.has(s.area))}

/** Circle versus an oriented footprint, returning the outward separation normal. */
export function contact(x:number,z:number,s:Solid,radius=explorerBody.radius){
  const c=Math.cos(s.yaw),sn=Math.sin(s.yaw),dx=x-s.x,dz=z-s.z;
  const lx=c*dx-sn*dz,lz=sn*dx+c*dz;
  if(s.round){
    const length=Math.hypot(dx,dz),penetration=radius+Math.max(s.halfX,s.halfZ)-length;
    return penetration>0?{x:length>1e-8?dx/length:1,z:length>1e-8?dz/length:0,depth:penetration}:null;
  }
  const closestX=Math.max(-s.halfX,Math.min(s.halfX,lx)),closestZ=Math.max(-s.halfZ,Math.min(s.halfZ,lz));
  const offsetX=lx-closestX,offsetZ=lz-closestZ,length=Math.hypot(offsetX,offsetZ);
  if(length>=radius)return null;
  let nx:number,nz:number,depth:number;
  if(length>1e-8){nx=offsetX/length;nz=offsetZ/length;depth=radius-length}
  else if(s.halfX-Math.abs(lx)<s.halfZ-Math.abs(lz)){nx=lx<0?-1:1;nz=0;depth=radius+s.halfX-Math.abs(lx)}
  else{nx=0;nz=lz<0?-1:1;depth=radius+s.halfZ-Math.abs(lz)}
  return {x:c*nx+sn*nz,z:-sn*nx+c*nz,depth};
}

/** Short movement steps prevent tunnelling; remove only inward velocity to slide. */
export function moveAgainstSolids(body:Body,dt:number,solids:Solid[]){
  const steps=Math.max(1,Math.ceil(Math.hypot(body.vx,body.vz)*dt/.08));
  for(let step=0;step<steps;step++){
    body.x+=body.vx*dt/steps;body.z+=body.vz*dt/steps;
    for(let pass=0;pass<6;pass++){
      let touched=false;
      for(const s of solids){
        if(body.y>=s.top-.001||body.y+explorerBody.height<=s.bottom+.001)continue;
        const hit=contact(body.x,body.z,s);if(!hit)continue;touched=true;
        body.x+=hit.x*(hit.depth+1e-5);body.z+=hit.z*(hit.depth+1e-5);
        const inward=body.vx*hit.x+body.vz*hit.z;
        if(inward<0){body.vx-=hit.x*inward;body.vz-=hit.z*inward}
      }
      if(!touched)break;
    }
  }
}

export function supportHeight(x:number,y:number,z:number,base:number,solids:Solid[]){
  let top=base;
  for(const s of solids)if(s.top<=y+.015&&s.top>top&&contact(x,z,s))top=s.top;
  return top;
}
export function ceilingHeight(x:number,y:number,z:number,nextY:number,solids:Solid[]){
  let result=nextY;
  for(const s of solids)if(y+explorerBody.height<=s.bottom+.001&&result+explorerBody.height>s.bottom&&contact(x,z,s))result=Math.min(result,s.bottom-explorerBody.height);
  return result;
}
