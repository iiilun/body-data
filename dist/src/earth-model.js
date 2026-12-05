import {earthLand} from './earth-land.js?v=6.3.1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export class DataEarth{
 constructor(points=earthLand){this.points=points;this.reset();}
 reset(){this.time=0;this.factId=null;this.factChangedAt=0;this.rotation=-.35;this.speed=.055;this.energy=1;this.budget=0;this.particles=this.points.map(([lon,lat],id)=>({id,lon:lon*Math.PI/180,lat:lat*Math.PI/180,lift:0,velocity:0,drift:0,swirl:0,aloft:0,age:0,cooldown:0,factId:null}));this.projected=this.particles.map(source=>({source,id:source.id,x:0,y:0,z:0,lift:0,factId:null}));}
 update(dt,power=0,factId=null){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.06,dt);power=clamp(Number.isFinite(power)?power:0,0,1);this.time+=dt;this.speed+=(.055+power*.20-this.speed)*(1-Math.exp(-dt/.65));this.rotation+=this.speed*dt;
  this.energy=clamp(this.energy+dt*(power>.12?-.20*power:.18),.12,1);this.budget=Math.min(8,this.budget+dt*power*power*130*this.energy);
  const max=Math.ceil(this.particles.length*.18);let airborne=this.particles.filter(p=>p.lift>.008).length;
  if(factId!==this.factId){this.factId=factId;this.factChangedAt=this.time;}const n=this.particles.length,offset=Math.floor(this.time*83)*139%n;
  for(let i=0;i<n;i++){const p=this.particles[(i+offset)%n];
   p.cooldown=Math.max(0,p.cooldown-dt);
   if(p.factId===null||p.lift<.002&&hash(p.id+91)<clamp((this.time-this.factChangedAt)/4,0,1))p.factId=factId;
   const front=Math.cos(p.lat)*Math.cos(p.lon+this.rotation);
   if(power>.20&&this.budget>=1&&airborne<max&&p.lift<.002&&p.cooldown===0&&front>.22&&hash(p.id+Math.floor(this.time*8)*11)>.82){p.velocity=.40+power*.56+hash(p.id)*.20;p.aloft=6+hash(p.id+33)*3;p.age=0;p.cooldown=18+hash(p.id)*6;this.budget--;airborne++;}
   if(p.aloft>0){
    p.age+=dt;p.aloft=Math.max(0,p.aloft-dt);const target=.85+hash(p.id+15)*.65+power*.22;
    p.velocity+=((target-p.lift)*.34-p.velocity*.72)*dt;
    const direction=hash(p.id+45)>.5?1:-1;p.drift+=direction*(.09+p.lift*.06)*dt;p.swirl+=Math.sin(p.id*1.7+this.time*.23)*dt*.055;
   }else{
    // A slow, over-damped return follows the long suspended phase. Longitude
    // and latitude drift return too, so the cloud settles into its own land.
    p.velocity+=(-p.lift*.12-p.velocity*.64)*dt;
    p.drift*=Math.exp(-dt*.24);p.swirl*=Math.exp(-dt*.24);
   }
   p.lift+=p.velocity*dt;
   if(p.lift<.004&&p.aloft===0&&p.velocity<=0){p.lift=0;p.velocity=0;p.drift=0;p.swirl=0;p.factId=factId;}p.lift=Math.min(1.85,p.lift);
  }
 }
 positions(){const pitch=.13,ca=Math.cos(pitch),sa=Math.sin(pitch);for(const out of this.projected){const p=out.source,lon=p.lon+this.rotation+p.drift,lat=p.lat+p.swirl+Math.sin(p.id*2.1+this.time*.35)*p.lift*.055,r=1+p.lift,y=Math.sin(lat)*r,z=Math.cos(lat)*Math.cos(lon)*r;out.x=Math.cos(lat)*Math.sin(lon)*r;out.y=y*ca-z*sa;out.z=y*sa+z*ca;out.lift=p.lift;out.factId=p.factId;}return this.projected;}
}
