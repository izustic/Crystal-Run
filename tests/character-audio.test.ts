import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Sound} from '../src/game/audio';
import {Game} from '../src/game/simulation';
class Cues extends Sound{
  calls:string[]=[];
  vocal(kind:'jump'|'happy'|'scream'){this.calls.push(kind)}
  noise(){this.calls.push('step')}
  tone(){}
}
test('character footsteps stop when idle, airborne, paused, or after the run',()=>{
  const sound=new Cues(),g=new Game();g.start();sound.character(g);assert.deepEqual(sound.calls,[]);
  g.player.vx=3;g.time=.3;sound.character(g);sound.character(g);assert.deepEqual(sound.calls,['step']);
  g.player.grounded=false;g.time=.6;sound.character(g);g.paused=true;g.time=.9;sound.character(g);
  g.paused=false;g.state='won';g.time=1.2;sound.character(g);assert.deepEqual(sound.calls,['step']);
});
test('jump and crystal vocals are distinct; chasm scream is not repeated at impact',()=>{
  const sound=new Cues(),g=new Game();g.start();
  sound.characterEvent({type:'jump',x:0,y:0,z:0});sound.characterEvent({type:'pickup',area:0,x:0,y:0,z:0});
  sound.characterEvent({type:'pickup',variant:'escape',x:0,y:0,z:0});
  g.player.grounded=false;g.player.y=-.8;g.player.vy=-4;sound.character(g);sound.character(g);
  sound.characterEvent({type:'damage',x:0,y:-2.3,z:0});assert.deepEqual(sound.calls,['jump','happy','scream']);
  g.player.grounded=true;g.player.y=0;sound.character(g);sound.characterEvent({type:'damage',x:0,y:0,z:0});
  assert.equal(sound.calls.filter(c=>c==='scream').length,2);
});
