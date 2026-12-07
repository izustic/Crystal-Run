import type {Game} from '../game/simulation';
import type {Item,Color,Vec3} from '../render/renderer';
import {ending,ease} from '../game/ending';
export function explorerItems(game:Game,time:number,celebrate:number,reducedMotion=false):Item[]{
  const p=game.player,escaping=game.state==='escaping';
  if(game.state==='won'||game.state==='lost'||(escaping&&game.stateTime>=ending.vanish)||(game.protection>0&&Math.sin(time*30)<=-.3))return [];
  const items:Item[]=[],speed=Math.hypot(p.vx,p.vz),moving=Math.min(1,speed/(escaping?.65:3.65));
  const airborne=!p.grounded&&game.state==='playing',falling=airborne&&p.vy<0;
  const stride=Math.sin(game.time*12)*moving,cheer=Math.sin(Math.min(1,celebrate)*Math.PI);
  const bob=reducedMotion?0:p.grounded?Math.abs(stride)*.022+Math.sin(time*2.3)*.008:0;
  const skin:Color=[.95,.72,.45],coat:Color=[.92,.57,.18],cream:Color=[.87,.77,.56],brown:Color=[.29,.2,.13],pants:Color=[.3,.36,.24],teal:Color=[.16,.62,.57],gold:Color=[.94,.72,.32];
  const alpha=escaping?1-ease((game.stateTime-4)/.9):1;
  const part=(shape:Item['shape'],pos:Vec3,scale:Vec3,color:Color,pitch=0,turn=0)=>{
    const [x,y,z]=pos,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    items.push({shape,pos:[p.x+c*x+s*z,p.y+y+bob,p.z-s*x+c*z],scale,color,yaw:p.yaw+turn,pitch,alpha});
  };
  const bone=(a:Vec3,b:Vec3,width:number,depth:number,color:Color)=>{
    const dy=b[1]-a[1],dz=b[2]-a[2];part('masonry',[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[width,Math.hypot(dy,dz),depth],color,Math.atan2(dz,dy));
  };
  // Planted feet alternate with a lifted, bent knee; jumps tuck both knees.
  for(const side of [-1,1]){
    const swing=stride*side,lift=p.grounded?Math.max(0,swing)*.09:falling?.035:.12;
    const foot:Vec3=[side*.14,.09+lift,p.grounded?swing*.16:side*.045-.1];
    const knee:Vec3=[side*.14,.3+lift*.4,p.grounded?swing*.07:.12];
    bone(knee,[side*.14,.48,0],.2,.22,pants);bone(foot,knee,.16,.17,brown);
    part('masonry',[foot[0],foot[1],foot[2]+.05],[.23,.18,.32],brown,p.grounded?-swing*.1:.15);
    part('box',[foot[0],foot[1]-.065,foot[2]+.05],[.235,.045,.33],[.19,.17,.14]);
    part('box',[foot[0],foot[1]+.045,foot[2]+.16],[.13,.035,.02],cream);
    const armLift=airborne?.43:cheer*.25;
    const hand:Vec3=[side*.34,.48+armLift,-swing*.15+(airborne?.12:cheer*.17)];
    bone(hand,[side*.29,.82,0],.18,.21,coat);
    part('masonry',[hand[0],hand[1]+.07,hand[2]],[.2,.12,.22],cream,-swing*.4);
    part('masonry',hand,[.17,.17,.18],brown);
    // Backpack straps stay on the chest, above the jacket panels.
    part('box',[side*.18,.69,.185],[.065,.39,.035],[.39,.3,.16]);
  }
  part('masonry',[0,.65,0],[.48,.44,.35],coat);
  part('box',[0,.64,.179],[.19,.31,.018],cream);
  part('box',[0,.46,.01],[.48,.065,.36],brown);
  part('masonry',[0,.46,.206],[.13,.1,.04],gold);part('box',[0,.46,.231],[.065,.05,.012],brown);
  // Satchel with a rolled flap, side pockets, buckles and crystal badge.
  part('masonry',[0,.68,-.27],[.43,.47,.23],[.43,.42,.25]);
  part('masonry',[0,.87,-.28],[.46,.14,.25],cream);
  part('masonry',[0,.59,-.405],[.28,.24,.07],teal);
  part('crystal',[0,.61,-.45],[.11,.14,.025],[.58,.98,.87]);
  for(const side of [-1,1]){part('masonry',[side*.25,.64,-.26],[.12,.22,.19],cream);part('box',[side*.12,.86,-.415],[.07,.07,.025],brown)}
  part('box',[0,.95,-.27],[.18,.045,.1],brown);
  // Scarf knot, folded triangular bib and a gently trailing tail.
  part('masonry',[0,.9,.015],[.43,.13,.4],teal);
  part('scarf',[0,.8,.22],[.38,.22,.06],[.24,.73,.66]);
  part('masonry',[-.2,.79,-.19],[.12,.27,.055],teal,.2+(reducedMotion?0:stride*.15));
  part('masonry',[0,1.1,0],[.46,.4,.4],skin);
  part('masonry',[0,1.28,-.04],[.47,.12,.37],brown);
  for(const side of [-1,1]){part('masonry',[side*.225,1.12,0],[.085,.14,.13],skin);part('box',[side*.2,1.22,.13],[.08,.15,.1],brown)}
  part('masonry',[-.07,1.26,.19],[.22,.1,.08],brown,.15);
  const blink=!airborne&&time%4.6>4.45;
  for(const side of [-1,1]){
    part('box',[side*.1,1.12,.204],[.04,blink?.012:.075,.018],[.12,.15,.12]);
    part('box',[side*.1,1.19+(airborne?.015:0),.207],[.06,.018,.014],brown);
  }
  part('masonry',[0,1.075,.215],[.07,.055,.045],skin);
  part('box',[0,1.015,.207],[airborne?.065:.09,airborne||cheer>.2?.055:.015,.016],brown);
  // Broad sunlit brim, dark band and a faceted crown.
  part('cylinder',[0,1.31,0],[.85,.075,.74],gold,-.055);
  part('masonry',[0,1.355,-.01],[.53,.08,.46],brown,-.055);
  part('masonry',[0,1.45,-.015],[.51,.2,.44],gold,-.055);
  return items;
}
