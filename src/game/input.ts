import type { Input } from './simulation';
export class Controls {
  keys=new Set<string>();jumpPending=false;stickX=0;stickY=0;activePointer:number|null=null;
  constructor(onPause:()=>void){
    window.addEventListener('keydown',e=>{
      if((e.target as HTMLElement)?.tagName==='INPUT')return;
      if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!(e.target instanceof HTMLButtonElement))e.preventDefault();
      if(e.code==='Space'&&!e.repeat&&!(e.target instanceof HTMLButtonElement))this.jumpPending=true;
      if(e.code==='Escape'&&!e.repeat)onPause();this.keys.add(e.code);
    });window.addEventListener('keyup',e=>this.keys.delete(e.code));window.addEventListener('blur',()=>this.clear());
    const stick=document.querySelector<HTMLElement>('#stick')!,knob=document.querySelector<HTMLElement>('#stick-knob')!;
    const move=(e:PointerEvent)=>{const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(35,Math.hypot(x,y));this.stickX=x/l;this.stickY=y/l;knob.style.transform=`translate(${this.stickX*30}px,${this.stickY*30}px)`};
    stick.addEventListener('pointerdown',e=>{if(this.activePointer!==null)return;this.activePointer=e.pointerId;stick.setPointerCapture(e.pointerId);move(e)});
    stick.addEventListener('pointermove',e=>{if(e.pointerId===this.activePointer)move(e)});
    const release=(e:PointerEvent)=>{if(e.pointerId===this.activePointer){this.activePointer=null;this.stickX=0;this.stickY=0;knob.style.transform=''}};
    stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);stick.addEventListener('lostpointercapture',release);
    document.querySelector('#jump')!.addEventListener('pointerdown',e=>{e.preventDefault();this.jumpPending=true});
  }
  clear(){this.keys.clear();this.jumpPending=false;this.stickX=0;this.stickY=0;this.activePointer=null;const knob=document.querySelector<HTMLElement>('#stick-knob');if(knob)knob.style.transform=''}
  read():Input{const has=(...codes:string[])=>codes.some(c=>this.keys.has(c));const input={x:Number(has('KeyD','ArrowRight'))-Number(has('KeyA','ArrowLeft'))+this.stickX,y:Number(has('KeyS','ArrowDown'))-Number(has('KeyW','ArrowUp'))+this.stickY,jump:this.jumpPending};this.jumpPending=false;return input}
}
