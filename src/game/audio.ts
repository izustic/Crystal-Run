import type {Game,GameEvent} from './simulation';
export class Sound {
  private lastStep=-1;private fallCried=false;private lastCharacterTime=0;
  /** A small formant synthesizer gives the explorer a cartoony vowel voice. */
  vocal(kind:'jump'|'happy'|'scream'){
    if(!this.context||!this.master||this.muted)return;
    const c=this.context,t=c.currentTime,duration=kind==='scream'?.95:kind==='happy'?.48:.22;
    const source=c.createOscillator(),envelope=c.createGain(),filters:BiquadFilterNode[]=[];
    source.type='sawtooth';source.frequency.setValueAtTime(kind==='scream'?320:kind==='happy'?220:180,t);
    source.frequency.exponentialRampToValueAtTime(kind==='scream'?480:kind==='happy'?350:280,t+duration*.3);
    source.frequency.exponentialRampToValueAtTime(kind==='scream'?150:kind==='happy'?285:170,t+duration);
    envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(kind==='scream'?.12:.085,t+.025);envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);envelope.connect(this.master);
    const formants=kind==='jump'?[420,1100,2400]:kind==='happy'?[550,1800,2500]:[820,1250,2700];
    for(const f of formants){const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(f,t);filter.frequency.linearRampToValueAtTime(kind==='happy'?f*1.18:f*.9,t+duration);filter.Q.value=5;source.connect(filter);filter.connect(envelope);filters.push(filter)}
    const vibrato=c.createOscillator(),depth=c.createGain();vibrato.frequency.value=kind==='scream'?9:6;depth.gain.value=kind==='scream'?18:4;vibrato.connect(depth);depth.connect(source.frequency);vibrato.start(t);source.start(t);source.stop(t+duration+.03);vibrato.stop(t+duration+.03);
    source.onended=()=>{source.disconnect();envelope.disconnect();vibrato.disconnect();depth.disconnect();filters.forEach(f=>f.disconnect())};
  }
  characterEvent(e:GameEvent){
    if(e.type==='jump')this.vocal('jump');
    if(e.type==='pickup'&&e.area!==undefined)this.vocal('happy');
    if(e.type==='damage'&&!this.fallCried){this.vocal('scream');this.fallCried=true}
  }
  character(game:Game){
    if(game.time<this.lastCharacterTime||game.state==='ready'){this.lastStep=-1;this.fallCried=false}this.lastCharacterTime=game.time;
    if(game.paused||game.state!=='playing')return;
    const p=game.player,speed=Math.hypot(p.vx,p.vz),beat=Math.floor(game.time*12/Math.PI);
    if(p.grounded){this.fallCried=false;if(speed>.7&&beat!==this.lastStep){this.noise(.065,620,.055);this.tone(100,.075,'triangle',.045)}this.lastStep=beat}
    else{this.lastStep=beat;if(p.y<-.55&&p.vy<-2&&!this.fallCried){this.vocal('scream');this.fallCried=true}}
  }
  private introGain:GainNode|null=null;private introVoices:OscillatorNode[]=[];private introNote=0;
  beginIntro(){
    if(!this.context||!this.master||this.introGain)return;
    const c=this.context,g=c.createGain();g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.11,c.currentTime+2);g.connect(this.master);this.introGain=g;this.introNote=0;
    for(const [i,f] of [130.81,196,261.63,293.66].entries()){
      const o=c.createOscillator();o.type='sine';o.frequency.value=f;o.detune.value=i%2?3:-3;o.connect(g);o.start();this.introVoices.push(o);
    }
  }
  introMusic(time:number){
    if(!this.context||!this.introGain||this.context.state!=='running')return;
    if(time>=this.introNote){
      this.introNote=time+2;const c=this.context,o=c.createOscillator(),g=c.createGain(),now=c.currentTime;
      o.frequency.value=[523.25,587.33,659.25,783.99,1046.5][Math.floor(time/2)%5];o.type='sine';
      g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.55,now+.12);g.gain.exponentialRampToValueAtTime(.0001,now+2.8);
      o.connect(g);g.connect(this.introGain);o.start();o.stop(now+3);o.onended=()=>{o.disconnect();g.disconnect()};
    }
  }
  endIntro(){
    if(!this.context||!this.introGain)return;
    const g=this.introGain,t=this.context.currentTime;
    g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.6);
    for(const o of this.introVoices){o.stop(t+.65);o.onended=()=>o.disconnect()}
    setTimeout(()=>g.disconnect(),800);this.introVoices=[];this.introGain=null;
  }
  context:AudioContext|null=null;master:GainNode|null=null;hum:GainNode|null=null;muted=false;volume=.55;nextNote=0;
  constructor(){try{this.volume=Number(localStorage.getItem('crystal-volume')??.55);if(!Number.isFinite(this.volume))this.volume=.55;this.volume=Math.min(1,Math.max(0,this.volume));this.muted=localStorage.getItem('crystal-muted')==='true'}catch{}}
  async unlock(){try{if(!this.context){this.context=new AudioContext();this.master=this.context.createGain();this.master.connect(this.context.destination);this.hum=this.context.createGain();this.hum.gain.value=0;this.hum.connect(this.master);for(const f of [110,164.81,220.4]){const o=this.context.createOscillator();o.frequency.value=f;o.type='sine';o.connect(this.hum);o.start()}}await this.context.resume();this.apply()}catch{/* Visual feedback remains available when audio is unsupported. */}}
  apply(){if(this.master&&this.context)this.master.gain.setTargetAtTime(this.muted?0:this.volume*.55,this.context.currentTime,.05);try{localStorage.setItem('crystal-volume',String(this.volume));localStorage.setItem('crystal-muted',String(this.muted))}catch{}}
  tone(freq:number,duration:number,type:OscillatorType='sine',gain=.16,delay=0){if(!this.context||!this.master)return;const c=this.context,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+duration+.05);o.onended=()=>{o.disconnect();g.disconnect()}}
  noise(duration:number,frequency:number,gain:number){if(!this.context||!this.master)return;const c=this.context,b=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=frequency;g.gain.value=gain;s.connect(f);f.connect(g);g.connect(this.master);s.start();s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()}}
  pickup(count:number){[523.25,659.25,783.99,1046.5].forEach((f,i)=>this.tone(f*(1+count*.015),.8,'sine',.2,i*.09));if(count===5)[261.63,329.63,392,523.25].forEach(f=>this.tone(f,2.6,'triangle',.1,.3))}
  warning(type?:string){if(type==='steam')this.noise(.6,1600,.24);else for(let i=0;i<3;i++)this.tone(110+i*20,.09,'triangle',.1,i*.12)}
  update(count:number,playing:boolean,time:number){if(!this.context)return;if(this.hum)this.hum.gain.setTargetAtTime(playing&&count>=3?.013*(count-2):0,this.context.currentTime,.6);if(playing&&time>this.nextNote){this.nextNote=time+(count===5?.65:3.8);const notes=count===5?[523.25,659.25,783.99,1046.5]:[261.63,329.63,392,493.88];this.tone(notes[Math.floor(time*.6)%notes.length],2,'sine',count===5?.07:.035)}}
  async suspend(){if(this.context)await this.context.suspend()}
}
