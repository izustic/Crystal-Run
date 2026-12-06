import './style.css';
import { Renderer } from './render/renderer';
import { Game } from './game/simulation';
import { Controls } from './game/input';
import { Sound } from './game/audio';
import { Scene } from './world/scene';
import { areas } from './world/island';

const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const game=new Game(),scene=new Scene(),sound=new Sound();
let renderer:Renderer;
try{renderer=new Renderer(el<HTMLCanvasElement>('world'))}catch(error){el('intro').hidden=true;const message=document.createElement('div');message.className='fatal';message.textContent=`Unable to start Crystal Run. ${error instanceof Error?error.message:String(error)}`;document.body.append(message);throw error}
const touch=matchMedia('(pointer: coarse)').matches;
const controls=new Controls(togglePause);
let last=0,accumulator=0,lastArea=-99,lastCount=-1,lastLife=-1,lastState='',toastUntil=0,fps=60;
const debugEnabled=import.meta.env.DEV&&new URLSearchParams(location.search).has('debug');
const formatTime=(time:number)=>`${Math.floor(time/60)}:${Math.floor(time%60).toString().padStart(2,'0')}`;
function toast(text:string){el('toast').textContent=text;el('toast').classList.add('show');toastUntil=performance.now()+4500}
function soundUI(){el('sound').textContent=sound.muted?'♪̸':'♫';el('sound').setAttribute('aria-label',sound.muted?'Enable sound':'Mute sound');el<HTMLInputElement>('volume').value=String(Math.round(sound.volume*100))}
soundUI();
function start(){game.start();scene.reset();controls.clear();sound.nextNote=0;void sound.unlock();el('intro').hidden=true;el('modal').hidden=true;el('hud').hidden=false;el('area').hidden=false;el('touch').hidden=!touch;el('area').classList.toggle('touch-area',touch);el('pause').hidden=false;lastState='';lastArea=-99;lastCount=-1;lastLife=-1;accumulator=0;(document.activeElement as HTMLElement)?.blur();toast('Find five crystals. Start with the green Arrival Gardens.');el('footer-text').textContent='Collect the light. Awaken the portal.'}
el('start').addEventListener('click',start);el('retry').addEventListener('click',start);
function togglePause(){if(!['playing','respawning'].includes(game.state))return;game.paused=!game.paused;controls.clear();accumulator=0;el('modal').hidden=!game.paused;el('touch').hidden=!touch||game.paused;if(game.paused){el('result-label').textContent='TAKE A BREATH';el('result-title').textContent='The island can wait.';el('result-copy').textContent='Your adventure is right where you left it.';el('results').innerHTML='';el('resume').hidden=false;el('retry').textContent='Start a new adventure';el('pause').setAttribute('aria-label','Resume game');el('resume').focus();void sound.suspend()}else{el('pause').setAttribute('aria-label','Pause game');(document.activeElement as HTMLElement)?.blur();void sound.unlock()}}
el('pause').addEventListener('click',togglePause);el('resume').addEventListener('click',togglePause);
el('sound').addEventListener('click',()=>{sound.muted=!sound.muted;void sound.unlock();sound.apply();soundUI();(document.activeElement as HTMLElement)?.blur()});
el('volume').addEventListener('input',()=>{sound.volume=Number(el<HTMLInputElement>('volume').value)/100;sound.apply()});
window.addEventListener('blur',()=>{if(!game.paused&&['playing','respawning'].includes(game.state))togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!game.paused&&['playing','respawning'].includes(game.state))togglePause();void sound.suspend()}last=0;accumulator=0});
el('world').addEventListener('webglcontextlost',e=>{e.preventDefault();if(!game.paused)togglePause();toast('The graphics connection was interrupted. Reload to reconnect.')});
el('world').addEventListener('webglcontextrestored',()=>location.reload());
function updateUI(){
  if(lastLife!==game.life){lastLife=game.life;el('lives').innerHTML=Array.from({length:3},(_,i)=>`<span class="${i<game.life?'':'lost-heart'}">♥</span>`).join(' ');el('lives').setAttribute('aria-label',`${game.life} lives remaining`)}
  if(lastCount!==game.collected.size){lastCount=game.collected.size;el('count').innerHTML=`${lastCount} <small>/ 5</small>`;el('sockets').innerHTML=Array.from({length:5},(_,i)=>`<span class="${i<lastCount?'lit':''}"></span>`).join('');lastArea=-99}
  if(lastArea!==game.area){lastArea=game.area;const a=areas[game.area];el('area-number').textContent=a?`AREA ${String(a.id+1).padStart(2,'0')} / 05`:'THE HEART OF THE ISLAND';el('area-name').textContent=a?a.name:lastCount===5?'Your way home':'The sleeping portal';el('area-hint').textContent=a?(game.collected.has(a.id)?'Crystal restored. The boardwalk leads safely home.':a.hint):lastCount===5?'Step into the light. Your adventure is complete.':'Five crystals will bring it back to life.'}
  if(lastState!==game.state){lastState=game.state;if(game.state==='won'||game.state==='lost'){
    const won=game.state==='won';el('modal').hidden=false;el('touch').hidden=true;el('resume').hidden=true;el('result-label').textContent=won?'THE PORTAL REMEMBERS':'EVERY EXPLORER TAKES A TUMBLE';el('result-title').textContent=won?'You found your way.':'Another adventure awaits.';el('result-copy').textContent=won?'Five scattered lights. One island brought back to life. Welcome home.':'Watch the warnings, take a breath, and try again. The island is waiting.';
    el('results').innerHTML=`<div><strong>${formatTime(game.elapsed)}</strong><span>EXPLORING</span></div><div><strong>${won?game.life:game.collected.size}</strong><span>${won?'LIVES LEFT':'CRYSTALS FOUND'}</span></div>`;el('retry').textContent=won?'Explore again ↗':'Try again ↗';el('retry').focus();el('pause').hidden=true;
  }}
}
function frame(now:number){
  const dt=last?Math.min((now-last)/1000,.1):0;last=now;fps=fps*.95+(dt?1/dt:60)*.05;
  if(!game.paused){accumulator+=dt;while(accumulator>=1/60){game.update(1/60,controls.read());accumulator-=1/60}scene.update(dt)}
  for(const e of game.events){scene.event(e);if(e.type==='pickup'){sound.pickup(game.collected.size);if(e.area!==undefined)toast(game.collected.size===5?'The portal is awake. Follow the boardwalks home.':`${areas[e.area].name} restored · ${game.collected.size} / 5 crystals. Return bridge opened.`)}if(e.type==='damage'){sound.noise(.3,240,.3);sound.tone(120,.4,'triangle');document.body.classList.add('hit');setTimeout(()=>document.body.classList.remove('hit'),220);if(game.life>0)toast('A little stumble. Your crystals are safe.')}if(e.type==='land')sound.noise(.09,450,.07);if(e.type==='jump')sound.tone(280,.12,'sine',.035);if(e.type==='warning')sound.warning(e.variant)}game.events=[];
  sound.update(game.collected.size,!game.paused&&game.state==='playing',game.time);
  renderer.render(scene.items(game),scene.visualTime);updateUI();
  if(now>toastUntil)el('toast').classList.remove('show');
  if(debugEnabled){el('debug').hidden=false;el('debug').textContent=`${fps.toFixed(0)} fps | ${renderer.drawCalls} draws\n${game.state}${game.paused?' (paused)':''}\nx ${game.player.x.toFixed(2)} y ${game.player.y.toFixed(2)} z ${game.player.z.toFixed(2)}\nv ${Math.hypot(game.player.vx,game.player.vz).toFixed(2)} ground ${game.player.grounded}\narea ${game.area} crystals ${game.collected.size} lives ${game.life}\n${formatTime(game.elapsed)}`}
  requestAnimationFrame(frame);
}
// Explicit opt-in development hook for inspection and deterministic browser tests.
if(debugEnabled)(window as unknown as {__crystal:unknown}).__crystal={game,scene,renderer,start};
requestAnimationFrame(frame);
