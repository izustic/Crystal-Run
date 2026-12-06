import type { Color, Item } from '../render/renderer';

/** Leaf layers share the old tree envelopes so established clearances survive. */
export function leafyTree(x:number,z:number,outer=false,broad=false):Item[]{
  const items:Item[]=[];
  const add=(shape:Item['shape'],y:number,scale:Item['scale'],color:Color,solid=false,yaw=0,dx=0,dz=0)=>items.push({shape,pos:[x+dx,y,z+dz],scale,color,solid,yaw});
  const height=outer?1.32:1,green:Color=[.19,.48,.12],light:Color=[.4,.68,.18];
  add('box',outer?.4:.3,outer?[.18,.8,.18]:[.16,.6,.16],[.32,.2,.1],true);
  // Flared roots and alternating bark facets remain inside the existing crown.
  add('rock',.22,[.3,.44,.28],[.36,.24,.12]);
  add('rock',.48,[.14,.65,.15],[.46,.31,.16],false,.8);
  const layers=outer?[[1.05,1.25,1.45],[1.65,.9,1.1]]:[[.8,1,1.15],[1.25,.7,.95]];
  layers.forEach(([y,w,h],i)=>{
    add('foliage',y,[w,h,w],i?light:green,true,i*.8);
    add('foliage',y+h*.12,[w*.86,h*.72,w*.86],i?[.31,.6,.13]:[.25,.56,.12],false,i*.8+.26);
  });
  if(broad){
    // Small side crowns and hanging leaf strands evoke the reference's broadleaf.
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5,dx=Math.cos(a)*.22,dz=Math.sin(a)*.22;
      add('foliage',1.18*height,[.55,.48,.55],[.2+i*.025,.54+i*.02,.2],false,a,dx,dz);
      for(let j=0;j<3;j++)add('foliage',(.98-j*.13)*height,[.12,.2,.12],[.22,.55,.19],false,a,dx*1.5,dz*1.5);
    }
  }
  return items;
}

export function leafyShrub(x:number,z:number,size:number,warm=false):Item[]{
  const base:Color=warm?[.63,.33,.12]:[.24,.57,.16];
  return [
    {shape:'foliage',pos:[x,size*.45,z],scale:[size,size*.7,size],color:base,solid:true},
    {shape:'foliage',pos:[x,size*.62,z],scale:[size*.78,size*.48,size*.78],color:warm?[.79,.46,.18]:[.45,.71,.2],yaw:.7},
    {shape:'foliage',pos:[x,size*.79,z],scale:[size*.46,size*.28,size*.46],color:warm?[.87,.56,.23]:[.55,.76,.25],yaw:1.4},
  ];
}
