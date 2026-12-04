import {clamp} from './math.js?v=5.18.1';
export const OFFLINE_VISUAL={speed:340,lanes:3,handOpacity:.34,bodyOpacity:.055};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0));
const angle=(a,b,c)=>{const ab=distance(a,b),bc=distance(b,c);if(ab<1e-5||bc<1e-5)return null;const dot=(a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y)+((a.z||0)-(b.z||0))*((c.z||0)-(b.z||0));return Math.acos(clamp(dot/(ab*bc),-1,1))*180/Math.PI;};
// Finger extension is measured in 3D. A side-facing open hand need not receive
// the camera-facing Open_Palm label used by the menu's gesture recognizer.
export function transmissionHandState(hand){
 const p=hand.landmarks?.map(q=>({...q,z:(q.z||0)*(hand.depthScale||1)}));let extended=0,curled=0,usable=0;
 if(p?.length===21)for(const [a,b,c,d]of [[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]){
  const pip=angle(p[a],p[b],p[c]),dip=angle(p[b],p[c],p[d]),length=distance(p[a],p[b])+distance(p[b],p[c])+distance(p[c],p[d]);if(pip===null||dip===null||length<1e-5)continue;usable++;
  const reach=distance(p[a],p[d])/length;if(pip>140&&dip>135&&reach>.80)extended++;else if(pip<125||reach<.70)curled++;
 }
 if(usable>=3&&extended>=3)return 'open';if(usable>=3&&curled>=3)return 'fist';
 return hand.fist?'fist':(hand.open??0)>.65?'open':'neutral';
}
export function transmissionPair(hands=[],width=1280){
 const visible=hands.filter(h=>h&&h.observed!==false&&h.present!==false&&(h.visibility??1)>.35&&Number.isFinite(h.x)&&Number.isFinite(h.y));
 const ordered=visible.slice().sort((a,b)=>a.x-b.x);if(ordered.length<2)return null;
 const a=ordered[0],b=ordered.at(-1),span=Math.hypot(b.x-a.x,b.y-a.y);return {a,b,span,open:span>Math.max(45,width*.055)&&[a,b].every(h=>transmissionHandState(h)==='open')};
}
export class TransmissionClock{
 constructor(){this.reset();}
 reset(){this.distance=0;this.time=0;this.openFor=0;this.running=false;this.pair=null;this.missing=0;}
 update(dt,hands,width){
  dt=Number.isFinite(dt)?clamp(dt,0,.1):0;this.time+=dt;const pair=transmissionPair(hands,width);
  if(pair){this.pair=pair;this.missing=0;}else{this.missing+=dt;if(this.missing>.16)this.pair=null;}
  this.openFor=pair?.open?this.openFor+dt:0;this.running=!!pair?.open&&this.openFor>=.08;if(this.running)this.distance+=dt*OFFLINE_VISUAL.speed;
  return {pair:this.pair,running:this.running,distance:this.distance,time:this.time};
 }
}
export function transmissionMatch(hands,width,height){const pair=transmissionPair(hands,width),inside=pair&&[pair.a,pair.b].every(h=>h.landmarks?.length===21&&h.landmarks.every(p=>p.x>width*.01&&p.x<width*.99&&p.y>height*.01&&p.y<height*.99));return {ready:!!pair?.open&&!!inside,score:pair?.open&&inside?1:pair?.open ? .5 : 0,joints:[]};}
// Demo/QA only: make the preview palms face each other, with a real curled
// landmark pose when the simulated fist is pressed.
export function transmissionPreview(points,centre,side=1,closed=false){
 const p=points.map(q=>({...q})),size=Math.hypot(p[0].x-p[9].x,p[0].y-p[9].y)||.04;
 if(closed)for(const [a,b,c,d]of [[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]){p[b]={...p[a],y:p[a].y-size*.28,z:0};p[c]={...p[a],y:p[a].y-size*.08,z:size*.26};p[d]={...p[a],y:p[a].y+size*.10,z:size*.07};}
 const tilt=side*1.15;return p.map(q=>{const x=q.x-centre.x,z=q.z||0;return {...q,x:centre.x+x*Math.cos(tilt)+z*Math.sin(tilt),z:-x*Math.sin(tilt)+z*Math.cos(tilt)};});
}
