import type { Color, Item, Vec3 } from '../render/renderer';
import type { Area } from './island';

// Cosmetic strata stay below the walking surface. The established ground and
// obstacle definitions remain authoritative, including every jump landing.
export function terrainDetail(areas:Area[],ground:(x:number,z:number)=>boolean):Item[]{
  const items:Item[]=[];
  let seed=2187;const random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646};
  const add=(shape:Item['shape'],pos:Vec3,scale:Vec3,color:Color,yaw=0)=>items.push({shape,pos,scale,color,yaw});
  const coast=(x:number,z:number,nx:number,nz:number,tint:Color)=>{
    // Skip seams buried inside a neighbouring terrace or the central clearing.
    if(ground(x+nx*.5,z+nz*.5))return;
    const h=1.65+random()*.65,w=.8+random()*.55;
    const rock:Color=[.43+random()*.1,.45+random()*.08,.39+random()*.07];
    const yaw=Math.atan2(nx,nz)+(random()-.5)*.65;
    add('rock',[x,-h*.5-.045,z],[w,h,.8+random()*.45],rock,yaw);
    // Smaller ledges interrupt the main vertical faces at different depths.
    if(random()>.4)add('rock',[x+nx*.25,-1.1,z+nz*.25],[w*1.15,.5,.85],rock,yaw+.3);
    if(random()>.35){
      const p:Vec3=[x-nx*.24,-.055,z-nz*.24];
      add('rock',p,[w*.7,.1,.65],tint,yaw);
    }
    if(random()>.45)add('sphere',[x+nx*.36,-1.535,z+nz*.36],[w*1.35,.018,.65],[.31,.65,.62],yaw);
    // Moss and tiny plants hug the inside lip; they never obscure a landing.
    const inset=.25+random()*.35,px=x-nx*inset,pz=z-nz*inset;
    if(ground(px,pz)&&random()>.5){
      const width=.25+random()*.65;
      add('rock',[px,.009,pz],[width,.018,.3+random()*.4],tint,random()*6);
      for(let j=0;j<3;j++){
        const gx=px+(random()-.5)*.3,gz=pz+(random()-.5)*.3,height=.1+random()*.13;
        add('cone',[gx,height*.5,gz],[.1,height,.1],tint);
        if(random()>.75)add('sphere',[gx,height,gz],[.1,.06,.1],[.86,.85,.62]);
      }
    }
  };
  for(let i=0;i<56;i++){
    const a=i*Math.PI*2/56,nx=Math.sin(a),nz=Math.cos(a);
    coast(nx*6.1,nz*6.1,nx,nz,[.48,.62,.3]);
  }
  for(const area of areas){
    const s=Math.sin(area.angle),c=Math.cos(area.angle);
    const world=(r:number,l:number):[number,number]=>[s*r+c*l,c*r-s*l];
    const moss:Color=area.id===3?[.48,.43,.29]:area.id===4?[.51,.43,.58]:area.id===1?[.65,.59,.32]:[.45,.62,.3];
    for(let i=0;i<32;i++){
      const a=i*Math.PI*2/32,l=Math.sin(a)*3.35,r=18+Math.cos(a)*2.1;
      const [x,z]=world(r,l),nx=c*Math.sin(a)+s*Math.cos(a),nz=-s*Math.sin(a)+c*Math.cos(a);
      coast(x,z,nx,nz,moss);
    }
    for(const [start,end] of area.spans){
      for(let r=start+.35;r<end-.2;r+=.65)for(const side of [-1,1]){
        const [x,z]=world(r,side*2);coast(x,z,c*side,-s*side,moss);
      }
      // Recessed rock faces on the ends leave the original gap width legible.
      for(const r of [start,end])for(let l=-1.5;l<=1.5;l+=.75){
        const side=r===start?-1:1,[x,z]=world(r-side*.35,l);
        coast(x,z,s*side,c*side,moss);
      }
    }
  }
  return items;
}
