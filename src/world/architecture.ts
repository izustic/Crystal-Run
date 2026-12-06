import type { Color, Item, Vec3 } from '../render/renderer';

/** Render-only dressing. Physics continues to use the original shared blocks. */
export function weatherArchitecture(source:Item[]):Item[]{
  const output:Item[]=[];
  const hash=(n:number)=>{const s=Math.sin(n*127.1+91.7)*43758.5453;return s-Math.floor(s)};
  for(let index=0;index<source.length;index++){
    const item=source[index],[w,h,d]=item.scale,[x,y,z]=item.pos;
    const pale=item.color[0]>.55&&Math.abs(item.color[0]-item.color[1])<.035&&item.color[2]<item.color[1];
    const portalBase=item.solid&&Math.hypot(x,z)<2&&w>.8&&y<.3;
    if(item.shape!=='box'||(!pale&&!portalBase)||y<0||w<.3){output.push(item);continue;}
    const yaw=item.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw);
    const position=(dx:number,dy:number,dz:number):Vec3=>[x+c*dx+s*dz,y+dy,z-s*dx+c*dz];
    const tint=(factor:number):Color=>item.color.map(v=>v*factor) as Color;
    const add=(shape:Item['shape'],dx:number,dy:number,dz:number,scale:Vec3,color:Color,turn=0)=>output.push({shape,pos:position(dx,dy,dz),scale,color,yaw:yaw+turn});
    if(h<.11){
      // Cracked flagstones retain their original height and route footprint.
      // Thin, split riser courses suggest worn steps without raising the route.
      if(w>1&&hash(index)>.65){
        for(let j=0;j<3;j++){const height=h*(j+1)/3;add('masonry',0,-h/2+height/2,-d/3+j*d/3,[w*.98,height,d/3-.015],tint(.84+j*.055));}
      }else{
        const pieces=w>1?2:1;
        for(let j=0;j<pieces;j++){
          const width=w/pieces;
          add('masonry',-w/2+width*(j+.5),0,0,[width-.025,h,d-.015],tint(.88+hash(index+j)*.14));
        }
      }
      if(hash(index)>.55)add('rock',w*.32,h*.5+.004,d*.3,[w*.18,.008,d*.18],[.4,.51,.27],.4);
    }else{
      const brokenCap=w>.8&&h<.2&&y>.6;
      if(brokenCap){
        // The existing low ruin cap becomes a fractured column remnant.
        for(let j=0;j<3;j++)add('masonry',-w/3+j*w/3,-h*.1* j,0,[w/3-.02,h*(1-j*.15),d*(1-j*.08)],tint(.86+j*.04),j*.025);
      }
      const courses=brokenCap?0:Math.max(1,Math.ceil(h/.38));
      for(let row=0;row<courses;row++){
        const ch=h/courses,columns=w>.85?2:1;
        for(let j=0;j<columns;j++){
          const cw=w/columns;
          add('masonry',-w/2+cw*(j+.5),-h/2+ch*(row+.5),0,[cw-.012,ch-.012,d],tint(.85+hash(index*5+row*3+j)*.15));
        }
      }
      if(h>.7){
        // Recessed-looking vertical grooves and weathered collar mouldings.
        for(const side of [-1,1])for(const face of [-1,1])add('box',side*w*.25,0,face*(d*.5+.002),[.025,h*.65,.008],tint(.62));
        for(const dy of [-h*.35,h*.35])add('masonry',0,dy,0,[w*1.025,.055,d*1.025],tint(.94));
      }
      // Moss grows on caps and down one weather-facing side in uneven clusters.
      if(hash(index)>.3){
        for(let j=0;j<3;j++){
          const dx=(hash(index+j*7)-.5)*w*.65;
          add('foliage',dx,h*.5+.012,d*.18,[w*.24,.035,d*.4],[.34+j*.035,.46+j*.03,.23],j);
          if(h>.35)add('foliage',dx,h*.36-j*.09,d*.5+.007,[w*.19,.13,.025],[.3,.43,.21],j);
        }
      }
    }
  }
  return output;
}
