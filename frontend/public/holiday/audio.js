const recordings = [
  ['jingle-bells','Jingle Bells'],['deck-the-halls','Deck the Halls'],
  ['auld-lang-syne','Auld Lang Syne'],['carol-of-the-bells','Carol of the Bells'],
  ['we-wish-you','We Wish You a Merry Christmas'],['wooden-soldiers','Parade of the Wooden Soldiers'],
  ['joy-to-the-world','Joy to the World'],['silent-night','Silent Night']
];
const notes = {tree:[392,494,587,784],snow:[1175,880],lights:[659,784,988],frost:[1047,1568,1319],fireworks:[200,580,1047,1319]};

export class HolidayAudio {
  constructor(owner){
    this.owner=owner;this.index=0;this.failed=new Set();this.unlocked=false;
    this.audio=new Audio(); this.audio.preload='none';
    this.audio.onended=()=>this.skip(1,false);
    this.audio.onerror=()=>{this.failed.add(this.index);if(this.failed.size<recordings.length)this.skip(1,false);else this.owner.updateUI();};
    try {
      this.channel=new BroadcastChannel(owner.key+':playback');
      this.channel.onmessage=()=>{this.unlocked=false;this.audio.pause();};
    } catch {}
  }
  get title(){return recordings[this.index][1];}
  async sync(gesture=false){
    const {music,musicVolume,mode}=this.owner.prefs;
    if(!music || !musicVolume || mode==='off'){this.audio.pause();return;}
    if(gesture){this.unlocked=true;this.failed.clear();this.channel?.postMessage('claim');}
    if(!this.unlocked || this.failed.size===recordings.length) return;
    this.audio.volume=musicVolume/100;
    const url=new URL('./audio/'+recordings[this.index][0]+'.mp3',import.meta.url).href;
    if(this.audio.src!==url)this.audio.src=url;
    try {
      if(this.audio.paused){await this.audio.play();this.owner.dispatchEvent(new CustomEvent('winter-music-play',{bubbles:true,composed:true}));}
    } catch {}
    this.owner.updateUI();
  }
  skip(step,manual=true){
    for(let i=0;i<recordings.length;i++){
      this.index=(this.index+step+recordings.length)%recordings.length;
      if(manual || !this.failed.has(this.index))break;
    }
    this.sync(manual);this.owner.updateUI();
  }
  chime(){
    const p=this.owner.prefs, effect=this.owner.effect;
    if(!p.sound||!p.volume||!effect||document.hidden)return;
    try {
      this.context ||= new AudioContext();
      const ctx=this.context;
      void ctx.resume().catch(()=>{});
      notes[effect].forEach((hz,i)=>{
        const tone=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+i*.13;
        tone.type=effect==='tree'||effect==='fireworks'?'triangle':'sine';
        tone.frequency.value=hz;gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(Math.max(.0002,p.volume*.0009),t+.018);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.36);
        tone.connect(gain).connect(ctx.destination);tone.start(t);tone.stop(t+.39);
        tone.onended=()=>{tone.disconnect();gain.disconnect();};
      });
    }catch{}
  }
  destroy(){
    this.audio.onended=this.audio.onerror=null;
    this.audio.pause();this.audio.removeAttribute('src');this.audio.load();
    this.channel?.close();this.context?.close().catch(()=>{});
  }
}
