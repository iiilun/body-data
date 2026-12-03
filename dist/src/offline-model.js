import {clamp} from './math.js?v=5.18.1';
export const OFFLINE_VISUAL={fastSpeed:1450,slowSpeed:38,slowFPS:5,handOpacity:.42,bodyOpacity:.065};
export function transmissionPair(hands=[],width=1280){
 const visible=hands.filter(h=>h&&h.observed!==false&&h.present!==false&&(h.visibility??1)>.35&&Number.isFinite(h.x)&&Number.isFinite(h.y));
 const ordered=visible.slice().sort((a,b)=>a.x-b.x);if(ordered.length<2)return null;
 const a=ordered[0],b=ordered.at(-1),span=Math.hypot(b.x-a.x,b.y-a.y);
 return {a,b,span,open:span>Math.max(45,width*.055)&&[a,b].every(h=>!h.fist&&(h.open??0)>.65)};
}
export class TransmissionClock{
 constructor(){this.reset();}
 reset(){this.fast=0;this.slow=0;this.time=0;this.slowFrame=-1;this.openFor=0;this.running=false;this.pair=null;this.missing=0;this.frames=0;}
 update(dt,hands,width){
  dt=Number.isFinite(dt)?clamp(dt,0,.1):0;this.time+=dt;const pair=transmissionPair(hands,width);
  if(pair){this.pair=pair;this.missing=0;}else{this.missing+=dt;if(this.missing>.16)this.pair=null;}
  this.openFor=pair?.open?this.openFor+dt:0;this.running=!!pair?.open&&this.openFor>=.08;
  if(this.running){this.fast+=dt*OFFLINE_VISUAL.fastSpeed;this.slow+=dt*OFFLINE_VISUAL.slowSpeed;}
  const slowFrame=Math.floor((this.time+1e-6)*OFFLINE_VISUAL.slowFPS),refreshSlow=this.frames===0||slowFrame!==this.slowFrame;
  this.slowFrame=slowFrame;this.frames++;return {pair:this.pair,running:this.running,fast:this.fast,slow:this.slow,time:this.time,refreshSlow};
 }
}

export function transmissionMatch(hands,width,height){const pair=transmissionPair(hands,width),inside=pair&&[pair.a,pair.b].every(h=>h.landmarks?.length===21&&h.landmarks.every(p=>p.x>width*.01&&p.x<width*.99&&p.y>height*.01&&p.y<height*.99));return {ready:!!pair?.open&&!!inside,score:pair?.open&&inside?1:pair?.open ? .5 : 0,joints:[]};}
