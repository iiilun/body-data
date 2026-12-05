const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function screenTilt(beta,gamma,angle=0){
 const r=angle*Math.PI/180,x=gamma*Math.PI/180,z=beta*Math.PI/180;
 return {x:clamp(x*Math.cos(r)+z*Math.sin(r),-.65,.65),z:clamp(z*Math.cos(r)-x*Math.sin(r),-.65,.65)};
}
export class TiltSignal{
 constructor(){this.reset();}
 reset(){this.seq=-1;this.at=-Infinity;this.ready=false;this.target={x:0,z:0};this.value={x:0,z:0};}
 receive(m,now){if(m?.type!=='tilt'||!Number.isSafeInteger(m.seq)||m.seq<=this.seq||!Number.isFinite(m.x)||!Number.isFinite(m.z))return false;this.seq=m.seq;this.at=now;this.ready=m.ready===true;this.target={x:clamp(m.x,-.65,.65),z:clamp(m.z,-.65,.65)};return true;}
 sample(dt,now){const ready=this.ready&&now-this.at<900,k=1-Math.exp(-clamp(dt||0,0,.1)/.085);for(const a of ['x','z'])this.value[a]+=((ready?this.target[a]:0)-this.value[a])*k;return {ready,tilt:{...this.value},power:0};}
}
export class PhoneTilt{
 constructor(){this.generation=0;}
 async start(){
  this.stop();const run=this.generation,Event=globalThis.DeviceOrientationEvent;if(!Event)throw Error('orientation-unavailable');
  // Safari requires this call in the original click, before any awaited work.
  if(typeof Event.requestPermission==='function'&&await Event.requestPermission()!=='granted')throw Object.assign(Error('motion-denied'),{name:'NotAllowedError'});
  if(run!==this.generation)throw Error('session ended');this.at=-Infinity;this.screenAngle=undefined;this.last=null;this.baseline=null;this.still=0;this.began=performance.now();
  this.listener=e=>{if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;const now=performance.now(),angle=globalThis.screen?.orientation?.angle??globalThis.orientation??0,dt=this.last?Math.min(.1,(now-this.at)/1000):0;if(this.screenAngle!==undefined&&angle!==this.screenAngle){this.baseline=null;this.still=0;this.last=null;this.began=now;}this.screenAngle=angle;this.faceUp=Math.abs(e.beta)<65&&Math.abs(e.gamma)<65;const p=screenTilt(e.beta,e.gamma,angle);
   if(!this.baseline){const stable=this.last&&Math.hypot(p.x-this.last.x,p.z-this.last.z)<.022&&Math.abs(e.beta)<35&&Math.abs(e.gamma)<35;this.still=stable?this.still+dt:0;if(this.still>1.1)this.baseline={...p};}this.last=p;this.at=now;};window.addEventListener('deviceorientation',this.listener);
 }
 sample(){const now=performance.now(),fresh=now-this.at<900;if(!fresh&&now-this.began>8000)throw Error('orientation-unavailable');return {ready:!!this.baseline&&fresh&&this.faceUp,x:this.baseline&&this.last?clamp(this.last.x-this.baseline.x,-.65,.65):0,z:this.baseline&&this.last?clamp(this.last.z-this.baseline.z,-.65,.65):0};}
 recalibrate(){this.baseline=null;this.still=0;this.began=performance.now();}
 stop(){this.generation++;if(this.listener)window.removeEventListener('deviceorientation',this.listener);this.listener=null;this.baseline=null;}
}
