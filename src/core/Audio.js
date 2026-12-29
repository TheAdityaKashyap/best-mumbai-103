export class AudioSystem {
  constructor(enabled=true) {
    this.enabled=enabled;this.ctx=null;this.motor=null;this.gain=null;this.rain=null;
  }

  setEnabled(enabled){this.enabled=enabled;if(!enabled&&this.ctx)this.ctx.suspend();if(enabled&&this.ctx)this.ctx.resume()}

  init() {
    if(this.ctx)return;
    this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.motor=this.ctx.createOscillator();this.motor.type='sawtooth';
    this.gain=this.ctx.createGain();this.gain.gain.value=.025;
    this.motor.connect(this.gain).connect(this.ctx.destination);this.motor.start();
  }

  update(bus,weather) {
    if(!this.enabled||!this.ctx)return;
    this.motor.frequency.setTargetAtTime(35+Math.abs(bus.speed)*9,this.ctx.currentTime,.08);
    this.gain.gain.setTargetAtTime(.008+bus.throttle*.028,this.ctx.currentTime,.12);
  }

  horn() {
    if(!this.enabled)return;this.init();
    const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
    osc.type='square';osc.frequency.value=220;gain.gain.setValueAtTime(.08,this.ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+.22);
    osc.connect(gain).connect(this.ctx.destination);osc.start();osc.stop(this.ctx.currentTime+.23);
  }

  chime() {
    if(!this.enabled)return;this.init();
    [880,660].forEach((freq,i)=>{
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
      osc.frequency.value=freq;gain.gain.setValueAtTime(.05,this.ctx.currentTime+i*.12);gain.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+.18+i*.12);
      osc.connect(gain).connect(this.ctx.destination);osc.start(this.ctx.currentTime+i*.12);osc.stop(this.ctx.currentTime+.2+i*.12);
    });
  }
}
