const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
export function dataMagnitude(card){
 if(Number.isFinite(card.rawValue))return Math.abs(card.rawValue);
 if(Number.isFinite(card.value))return Math.abs(card.value);
 const text=String(card.value??'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/٫/g,'.').replace(/[,٬\s]/g,''),number=Number(text.match(/[0-9]+(?:\.[0-9]+)?/)?.[0]||0);
 const multiplier=/億|亿|억/.test(text)?1e8:/萬|万/.test(text)?1e4:/billion|milliard|B\b/i.test(text)?1e9:/million|millón|M\b/i.test(text)?1e6:/K\b/i.test(text)?1e3:1;
 return number*multiplier;
}
export function datumShape(card,cards=[card]){
 const raw=dataMagnitude(card),max=Math.max(1,...cards.map(dataMagnitude)),q=clamp(raw/max,0,1),size=.60*Math.sqrt(q)+.40*Math.log1p(raw)/Math.log1p(max);
 return {magnitude:raw,scale:.52+size*.85,mass:.45+size*3.4};
}
// The platform is a damped balance. Phone input supplies corrective torque;
// supported data and landing impulses can tip it independently of the phone.
export class HoldPlatform{
 constructor(){this.reset();}
 reset(){this.bodies=[];this.time=0;this.spawnClock=0;this.nextId=0;this.tilt={x:0,z:0};this.command={x:0,z:0};this.phone={x:0,z:0};this.angular={x:0,z:0};this.load={x:0,z:0,mass:0};this.spilled=0;this.accumulator=0;this.impact=0;}
 update(dt,tilt={x:0,z:0},cards=[]){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.08,dt);for(const a of ['x','z'])this.command[a]=Number.isFinite(tilt[a])?clamp(tilt[a],-.65,.65):0;
  this.accumulator+=dt;while(this.accumulator>=1/120){this.step(1/120,cards);this.accumulator-=1/120;}
 }
 spawn(cards){
  if(!cards.length||this.bodies.length>=75)return;const id=this.nextId++,card=cards[id%cards.length],shape=datumShape(card,cards),characters=[...String(card.value)].length;
  const h=.26*shape.scale,w=clamp(characters*.105,.30,.76)*shape.scale,d=.13*shape.scale;
  this.bodies.push({id,cardId:card.id,value:String(card.value),label:card.fieldLabel||card.label||'',...shape,x:(hash(id+4)-.5)*1.40,z:(hash(id+17)-.5)*1.35,y:1.85+hash(id+8)*.35,vx:0,vy:0,vz:0,w,d,h,spin:0,grounded:false,fallen:false});
 }
 step(dt,cards){
  this.time+=dt;this.spawnClock+=dt;const interval=Math.max(.45,.94-this.time*.008);if(this.spawnClock>=interval){this.spawnClock-=interval;this.spawn(cards);}
  const load={x:0,z:0,mass:0};for(const b of this.bodies)if(!b.fallen&&b.grounded){const mass=b.mass||1;load.x+=mass*b.x;load.z+=mass*b.z;load.mass+=mass;}this.load=load;
  const inertia=1.8+load.mass*.035,k=1-Math.exp(-dt/.11);
  for(const a of ['x','z']){this.phone[a]+=(this.command[a]-this.phone[a])*k;const torque=18*this.phone[a]+.75*load[a]-8*this.tilt[a]-4.6*this.angular[a];this.angular[a]+=torque/inertia*dt;this.tilt[a]+=this.angular[a]*dt;if(Math.abs(this.tilt[a])>.61){this.tilt[a]=clamp(this.tilt[a],-.61,.61);if(this.angular[a]*this.tilt[a]>0)this.angular[a]*=.25;}}
  this.impact*=Math.exp(-dt*3.5);const gx=6.8*Math.sin(this.tilt.x),gz=6.8*Math.sin(this.tilt.z),gy=6.8*Math.cos(this.tilt.x)*Math.cos(this.tilt.z);
  this.bodies.sort((a,b)=>a.y-b.y);
  for(let i=0;i<this.bodies.length;i++){
   const b=this.bodies[i],oldBottom=b.y-b.h/2;b.grounded=false;b.vx+=gx*dt;b.vz+=gz*dt;b.vy-=gy*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
   let floor=-Infinity;if(!b.fallen&&Math.abs(b.x)<1+b.w*.18&&Math.abs(b.z)<1+b.d*.18)floor=0;
   for(let j=0;j<i&&!b.fallen;j++){const a=this.bodies[j];if(a.fallen)continue;const top=a.y+a.h/2;if(Math.abs(a.x-b.x)<(a.w+b.w)*.47&&Math.abs(a.z-b.z)<(a.d+b.d)*.47&&oldBottom>=top-.025&&b.y-b.h/2<=top)floor=Math.max(floor,top);}
   if(b.y-b.h/2<floor&&oldBottom>=floor-.08&&b.vy<0){
    const speed=-b.vy,mass=b.mass||1;if(speed>.65){const impulse=mass*speed;this.angular.x+=b.x*impulse*.055/inertia;this.angular.z+=b.z*impulse*.055/inertia;this.impact=Math.min(1,this.impact+impulse*.035);}
    b.y=floor+b.h/2;b.vy=speed>.35?speed*.045:0;b.grounded=true;const tangent=Math.hypot(b.vx,b.vz),friction=gy*.14*dt,drag=tangent>friction?Math.max(0,1-friction/tangent)*Math.exp(-dt*.6):0;b.vx*=drag;b.vz*=drag;
   }
   if(!b.fallen&&(Math.abs(b.x)>1+b.w*.25||Math.abs(b.z)>1+b.d*.25)){b.fallen=true;b.grounded=false;this.spilled++;}
  }
  for(let i=0;i<this.bodies.length;i++)for(let j=i+1;j<this.bodies.length;j++){
   const a=this.bodies[i],b=this.bodies[j];if(a.fallen||b.fallen||Math.abs(a.y-b.y)>(a.h+b.h)*.46)continue;const dx=b.x-a.x,dz=b.z-a.z,ox=(a.w+b.w)*.5-Math.abs(dx),oz=(a.d+b.d)*.5-Math.abs(dz);if(ox<=0||oz<=0)continue;
   const axis=ox<oz?'x':'z',overlap=Math.min(ox,oz),sign=(axis==='x'?dx:dz)>=0?1:-1,v=axis==='x'?'vx':'vz',ia=1/(a.mass||1),ib=1/(b.mass||1),inverse=ia+ib,push=Math.min(.045,overlap*.36)/inverse;a[axis]-=push*ia*sign;b[axis]+=push*ib*sign;
   const rel=(b[v]-a[v])*sign;if(rel<0){const impulse=-1.08*rel/inverse;a[v]-=impulse*ia*sign;b[v]+=impulse*ib*sign;}
  }
  this.bodies=this.bodies.filter(b=>b.y>-3.5);
 }
 snapshot(){return {type:'platform',time:this.time,tilt:{...this.tilt},load:{...this.load},spilled:this.spilled,bodies:this.bodies.map(({id,x,z,y,w,d,h,mass,value,label,fallen})=>({id,x,z,y,w,d,h,mass,value,label,fallen}))};}
}
export function platformPoint(x,y,z,tilt={x:0,z:0}){
 const a=tilt.x,b=tilt.z,xx=x*Math.cos(a)+y*Math.sin(a),yy=-x*Math.sin(a)+y*Math.cos(a);
 return {x:xx,y:yy*Math.cos(b)-z*Math.sin(b),z:yy*Math.sin(b)+z*Math.cos(b)};
}
export function platformProject(p,width,height){const pitch=.66,yy=p.y*Math.cos(pitch)-p.z*Math.sin(pitch),zz=p.y*Math.sin(pitch)+p.z*Math.cos(pitch),perspective=4.8/(4.8-zz),scale=Math.min(width*.31,height*.34);return {x:width*.5+p.x*scale*perspective,y:height*.61-yy*scale*perspective,depth:zz};}
