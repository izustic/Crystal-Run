import type { Color, Item, Vec3 } from '../render/renderer';
export interface Area { id:number; name:string; hint:string; angle:number; color:Color; ground:Color; spans:[number,number][]; crystal:number; }
export interface Trap { area:number; r:number; type:'spikes'|'steam'; offset:number; }
export const areas:Area[]=[
  {id:0,name:'Arrival Gardens',hint:'Two little leaps. A good place to begin.',angle:Math.PI*.45,color:[.69,.94,.55],ground:[.49,.66,.39],spans:[[5,8],[9.25,12],[13.25,19]],crystal:17.5},
  {id:1,name:'Spike Courtyard',hint:'Watch the stones. Cross after the spikes settle.',angle:Math.PI*.85,color:[1,.73,.32],ground:[.73,.64,.43],spans:[[5,19]],crystal:17.5},
  {id:2,name:'Tidal Steps',hint:'Three jumps across the shallows. Take your time.',angle:Math.PI*1.25,color:[.35,.9,.93],ground:[.53,.73,.67],spans:[[5,7.5],[9,11],[12.5,14.5],[16,19]],crystal:17.5},
  {id:3,name:'Ember Shrine',hint:'The vents take turns. Wait for the steam to clear.',angle:Math.PI*1.65,color:[1,.48,.24],ground:[.42,.47,.43],spans:[[5,19]],crystal:17.5},
  {id:4,name:'Portal Terrace',hint:'One last leap. One familiar rhythm.',angle:Math.PI*.05,color:[.8,.58,1],ground:[.58,.57,.69],spans:[[5,8.3],[9.7,19]],crystal:17.5},
];
export const traps:Trap[]=[{area:1,r:11,type:'spikes',offset:0},{area:3,r:10,type:'steam',offset:0},{area:3,r:13.6,type:'steam',offset:3},{area:4,r:13,type:'spikes',offset:1.5}];
export function at(area:Area,r:number,l=0,y=0):Vec3{return [Math.sin(area.angle)*r+Math.cos(area.angle)*l,y,Math.cos(area.angle)*r-Math.sin(area.angle)*l]}
export function local(area:Area,x:number,z:number){return {r:x*Math.sin(area.angle)+z*Math.cos(area.angle),l:x*Math.cos(area.angle)-z*Math.sin(area.angle)}}
export function areaAt(x:number,z:number){if(Math.hypot(x,z)<6)return -1;let best=-1,dist=Infinity;for(const a of areas){const p=local(a,x,z);if(p.r>4&&Math.abs(p.l)<dist){dist=Math.abs(p.l);best=a.id}}return dist<5?best:-1}
export function onGround(x:number,z:number,collected:Set<number>){
  if(Math.hypot(x,z)<6.15)return true;
  for(const a of areas){const p=local(a,x,z);if((p.l/3.35)**2+((p.r-18)/2.1)**2<1)return true;if(Math.abs(p.l)<2.05&&a.spans.some(([s,e])=>p.r>=s-.12&&p.r<=e+.12))return true;
    if(collected.has(a.id)&&p.r>=4.8&&p.r<=18.6&&p.l>=2&&p.l<=3.65)return true;
    if(collected.has(a.id)&&p.r>=16.2&&p.r<=19&&p.l>=0&&p.l<=3.65)return true;
  }return false;
}
export function trapState(trap:Trap,t:number):'safe'|'warning'|'active'{const phase=((t+trap.offset)%6+6)%6;return phase<2.6?'safe':phase<3.6?'warning':'active'}
export function trapHit(x:number,y:number,z:number,t:number){return traps.some(trap=>{const p=local(areas[trap.area],x,z);return Math.abs(p.r-trap.r)<.64&&Math.abs(p.l)<2.05&&y<(trap.type==='steam'?2.8:1.15)&&trapState(trap,t)==='active'})}
export const stone:Color=[.79,.79,.65],darkStone:Color=[.36,.43,.4],mint:Color=[.64,.98,.78];
export const portalYaw=Math.PI/4;
export const portalPoint=(x:number,y:number,z=0):Vec3=>[Math.cos(portalYaw)*x+Math.sin(portalYaw)*z,y,-Math.sin(portalYaw)*x+Math.cos(portalYaw)*z];
export function portalFrame():Item[]{
  const items:Item[]=[];
  const block=(x:number,y:number,scale:Vec3,color:Color)=>items.push({shape:'box',pos:portalPoint(x,y),scale,color,yaw:portalYaw,solid:true});
  for(const side of [-1,1]){block(side*1.4,.25,[.95,.5,1.1],darkStone);block(side*1.35,1.15,[.65,1.8,.7],stone)}
  for(let i=0;i<=12;i++){const angle=i*Math.PI/12;block(Math.cos(angle)*1.35,2+Math.sin(angle)*1.35,[.57,.57,.68],stone)}
  return items;
}
export function bridgePosts(a:Area):Item[]{return [6,10,14,18].map(r=>({shape:'box',pos:at(a,r,3.6,.2),scale:[.1,.5,.1],color:stone,yaw:a.angle,solid:true}))}
export function buildIsland():Item[]{
  const items:Item[]=[];const add=(shape:Item['shape'],pos:Vec3,scale:Vec3,color:Color,yaw=0,glow=0)=>items.push({shape,pos,scale,color,yaw,glow});
  const solid=(...args:Parameters<typeof add>)=>{add(...args);items[items.length-1].solid=true};
  add('box',[0,-1.65,0],[180,.2,180],[.10,.40,.45],0,-1);
  add('cylinder',[0,-1.15,0],[13,2.3,13],[.39,.49,.42]);
  add('cylinder',[0,-.17,0],[12.2,.34,12.2],[.58,.68,.48]);
  add('cylinder',[0,.025,0],[7,.05,7],[.72,.73,.6]);
  add('cylinder',[0,.06,0],[5.8,.04,5.8],[.62,.66,.56]);
  // The broken paving around the portal also makes its approach legible.
  for(let i=0;i<16;i++){const a=i*Math.PI/8;add('box',[Math.sin(a)*3.9,.045,Math.cos(a)*3.9],[.62,.09,.83],stone,a)}
  let seed=47;const rand=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  for(const a of areas){
    // Faceted garden terraces give each destination its own pocket of coastline.
    add('cylinder',at(a,18,0,-1.2),[7,2.3,4.5],[a.ground[0]*.63,a.ground[1]*.68,a.ground[2]*.65],a.angle);
    add('cylinder',at(a,18,0,-.12),[6.7,.24,4.2],a.ground,a.angle);
    for(const [start,end] of a.spans){
      add('box',at(a,(start+end)/2,0,-1.12),[4,2.2,end-start],[a.ground[0]*.65,a.ground[1]*.68,a.ground[2]*.65],a.angle);
      add('box',at(a,(start+end)/2,0,-.12),[4,.24,end-start],a.ground,a.angle);
      for(let r=start+.6;r<end-.3;r+=1.15){add('box',at(a,r,0,.025),[1.65,.055,.9],a.id===3?[.57,.56,.47]:stone,a.angle+(rand()-.5)*.09)}
      // Small edging stones keep the walkable silhouette clear.
      for(let r=start+.2;r<end;r+=1.3)for(const side of [-1,1])add('box',at(a,r,side*1.9,.07),[.22,.14,.85],[a.ground[0]*1.1,a.ground[1]*1.1,a.ground[2]*1.1],a.angle);
    }
    add('cylinder',at(a,a.crystal,0,.1),[1.55,.2,1.55],darkStone);
    add('cylinder',at(a,a.crystal,0,.23),[1.22,.13,1.22],stone);
    // Paired low pillars mark the entrance and crystal plinth.
    for(const r of [6.3,18.1])for(const side of [-1,1]){
      solid('box',at(a,r,side*1.55,.13),[.65,.26,.65],stone,a.angle);
      solid('box',at(a,r,side*1.55,.64),[.4,.85,.4],stone,a.angle);
      solid('box',at(a,r,side*1.55,1.1),[.57,.14,.57],stone,a.angle);
      add('crystal',at(a,r,side*1.55,1.33),[.18,.25,.18],a.color,0,.5);
    }
    for(let i=0;i<22;i++){
      const r=6+rand()*12.5,l=(rand()>.5?1:-1)*(1.2+rand()*.45);
      if(!a.spans.some(([s,e])=>r>s+.4&&r<e-.4)||traps.some(t=>t.area===a.id&&Math.abs(t.r-r)<1))continue;
      const p=at(a,r,l),size=.18+rand()*.3;
      if(i%5===0){solid('sphere',[p[0],.17,p[2]],[size*1.8,.38,size*1.5],darkStone)}
      else if(a.id===4){solid('crystal',[p[0],size*.6,p[2]],[size,size*1.5,size],a.color,rand()*6,.1)}
      else {solid('cone',[p[0],size*.45,p[2]],[size,.7*size,size],a.id===3?[.65,.39,.24]:[.27,.48,.3]);if(i%3===0)add('sphere',[p[0],size*.9,p[2]],[.17,.14,.17],a.color)}
    }
    // A little ruin at each outer corner, low enough to preserve sightlines.
    solid('box',at(a,18.5,-1.15,.32),[1.1,.64,.65],stone,a.angle);
    solid('box',at(a,18.45,-1.15,.73),[.9,.18,.6],stone,a.angle+.13);
    for(const side of [-1,1]){
      const p=at(a,18,side*2.5),col:Color=a.id===4?[.53,.43,.65]:a.id===3?[.5,.46,.28]:[.34,.55,.33];
      solid('sphere',[p[0],.12,p[2]],[1.1,.26,.8],darkStone);
      if(a.id===4){solid('crystal',[p[0],.85,p[2]],[.5,1.45,.5],a.color,.2,.1);solid('crystal',[p[0]+.35,.4,p[2]],[.3,.7,.3],a.color,-.4)}
      else if(a.id===3){for(let i=0;i<3;i++)solid('box',[p[0]+i*.16,.3+i*.2,p[2]],[.5,.6+i*.4,.55],darkStone,a.angle+i*.15);add('sphere',[p[0],1.1,p[2]],[.27,.4,.27],a.color,0,.8)}
      else{solid('box',[p[0],.4,p[2]],[.18,.8,.18],[.37,.35,.23]);solid('cone',[p[0],1.05,p[2]],[1.25,1.45,1.25],col);solid('cone',[p[0],1.65,p[2]],[.9,1.1,.9],[col[0]+.07,col[1]+.07,col[2]+.04])}
    }
  }
  // Vegetation grows only at the edge of the clearing.
  for(let i=0;i<28;i++){
    const angle=rand()*Math.PI*2,r=4.5+rand()*.8,x=Math.sin(angle)*r,z=Math.cos(angle)*r;
    if(areas.some(a=>{const p=local(a,x,z);return p.r>3&&Math.abs(p.l)<2}))continue;
    solid('box',[x,.3,z],[.16,.6,.16],[.36,.36,.23]);
    solid('cone',[x,.8,z],[1,1.15,1],[.31,.53,.35]);solid('cone',[x,1.25,z],[.7,.95,.7],[.43,.64,.4]);
  }
  // Decorative offshore rocks never masquerade as landing platforms.
  for(let i=0;i<24;i++){const angle=rand()*Math.PI*2,r=22+rand()*8;add('sphere',[Math.sin(angle)*r,-1.25,Math.cos(angle)*r],[1+rand()*1.2,1,1+rand()*1.6],[.29,.45,.42])}
  items.push(...portalFrame());
  return items;
}
