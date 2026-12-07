import type { CameraPose, Vec3 } from '../render/renderer';
import { areas, at } from './island';
import { ending } from '../game/ending';
export const introDuration=24;
export function endingShot(time:number,reducedMotion=false){
  const close:CameraPose={target:[0,1,0],offset:[30,27,30],height:8.5,width:11};
  const restored:CameraPose={target:[0,0,0],offset:[30,40,30],height:38,width:50};
  const pose=reducedMotion?home:time<ending.approach?mix(home,close,time/ending.approach):time<ending.pullback?close:mix(close,restored,(time-ending.pullback)/(ending.duration-ending.pullback));
  return {pose,caption:time<ending.walkEnd?'The portal remembers.':time<ending.pullback?'Your way home.':'Five lights. An island restored.'};
}
const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const mix=(a:CameraPose,b:CameraPose,t:number):CameraPose=>{
  t=smooth(t);const vector=(x:Vec3,y:Vec3)=>x.map((v,i)=>v+(y[i]-v)*t) as Vec3;
  return {target:vector(a.target,b.target),offset:vector(a.offset,b.offset),height:a.height+(b.height-a.height)*t,width:a.width+(b.width-a.width)*t};
};
const wide:CameraPose={target:[0,0,0],offset:[34,38,28],height:42,width:54};
const portal:CameraPose={target:[1.7,.65,.2],offset:[28,30,30],height:11,width:14};
const home:CameraPose={target:[0,0,0],offset:[30,40,30],height:34,width:46};
function shrine(index:number):CameraPose{return {target:at(areas[index],17.4,0,.65),offset:[30,34,30],height:9,width:12}}
export function cinematicShot(time:number){
  const t=Math.max(0,time);
  let pose:CameraPose,caption:string,fade=0;
  if(t<3){pose=mix(wide,{...wide,height:38,width:50},t/3);caption='Somewhere beyond the tide…';fade=Math.max(0,1-t/1.2)}
  else if(t<10){pose=mix({...wide,height:38,width:50},portal,(t-3)/6);caption='An explorer. A sleeping portal.'}
  else if(t<20){
    const index=Math.min(4,Math.floor((t-10)/2)),local=(t-10)%2,p=shrine(index);
    pose=mix(p,{...p,height:8.1,width:10.8},local/2);
    caption=`${index+1} / 5 · ${areas[index].name}`;
    fade=Math.max(0,1-local/.22,(local-1.78)/.22);
  }else{pose=mix({...shrine(4),height:8.1,width:10.8},home,(t-20)/3);caption='Five scattered lights. One way home.';fade=Math.max(0,(t-23)/1)}
  if(t>9.7&&t<10)fade=(t-9.7)/.3;
  return {pose,caption,fade:Math.min(1,fade)};
}
