import {earthLand} from './earth-land.js?v=6.3.0';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export class DataEarth{
 constructor(points=earthLand){this.points=points;this.reset();}
 reset(){this.time=0;this.factId=null;this.factChangedAt=0;this.rotation=-.35;this.speed=.055;this.energy=1;this.budget=0;this.particles=this.points.map(([lon,lat],id)=>({id,lon:lon*Math.PI/180,lat:lat*Math.PI/180,lift:0,velocity:0,drift:0,cooldown:0,factId:null}));this.projected=this.particles.map(source=>({source,id:source.id,x:0,y:0,z:0,lift:0,factId:null}));}
 update(dt,power=0,factId=null){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.06,dt);power=clamp(Number.isFinite(power)?power:0,0,1);this.time+=dt;this.speed+=(.055+power*.20-this.speed)*(1-Math.exp(-dt/.65));this.rotation+=this.speed*dt;
  this.energy=clamp(this.energy+dt*(power>.12?-.20*power:.18),.12,1);this.budget=Math.min(8,this.budget+dt*power*power*170*this.energy);
  const max=Math.ceil(this.particles.length*.14);let airborne=this.particles.filter(p=>p.lift>.008).length;
  if(factId!==this.factId){this.factId=factId;this.factChangedAt=this.time;}const n=this.particles.length,offset=Math.floor(this.time*83)*139%n;
  for(let i=0;i<n;i++){const p=this.particles[(i+offset)%n];
   p.cooldown=Math.max(0,p.cooldown-dt);
   if(p.factId===null||p.lift<.002&&hash(p.id+91)<clamp((this.time-this.factChangedAt)/4,0,1))p.factId=factId;
   const front=Math.cos(p.lat)*Math.cos(p.lon+this.rotation);
   if(power>.20&&this.budget>=1&&airborne<max&&p.lift<.002&&p.cooldown===0&&front>.22&&hash(p.id+Math.floor(this.time*8)*11)>.82){p.velocity=.16+power*.35+hash(p.id)*.12;p.cooldown=5+hash(p.id)*4;this.budget--;airborne++;}
   // Radial spring and damping return each glyph to its own geographic home.
   p.velocity+=(-p.lift*1.55-p.velocity*1.05)*dt;p.lift+=p.velocity*dt;p.drift+=(p.lift*.065-p.drift*.30)*dt;
   if(p.lift<0){p.lift=0;p.velocity=0;p.drift=0;p.factId=factId;}p.lift=Math.min(.48,p.lift);
  }
 }
 positions(){const pitch=.13,ca=Math.cos(pitch),sa=Math.sin(pitch);for(const out of this.projected){const p=out.source,lon=p.lon+this.rotation+p.drift,lat=p.lat+Math.sin(p.id*2.1+this.time*.7)*p.lift*.06,r=1+p.lift,y=Math.sin(lat)*r,z=Math.cos(lat)*Math.cos(lon)*r;out.x=Math.cos(lat)*Math.sin(lon)*r;out.y=y*ca-z*sa;out.z=y*sa+z*ca;out.lift=p.lift;out.factId=p.factId;}return this.projected;}
}
