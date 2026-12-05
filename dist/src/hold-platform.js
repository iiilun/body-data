const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
// One authoritative simulation on the exhibition computer. The phone receives
// snapshots; it never runs an independent physics world.
export class HoldPlatform{
 constructor(){this.reset();}
 reset(){this.bodies=[];this.time=0;this.spawnClock=0;this.nextId=0;this.tilt={x:0,z:0};this.spilled=0;this.accumulator=0;}
 update(dt,tilt={x:0,z:0},cards=[]){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.08,dt);const k=1-Math.exp(-dt/.11);for(const a of ['x','z'])this.tilt[a]+=((Number.isFinite(tilt[a])?clamp(tilt[a],-.65,.65):0)-this.tilt[a])*k;
  this.accumulator+=dt;while(this.accumulator>=1/120){this.step(1/120,cards);this.accumulator-=1/120;}
 }
 spawn(cards){if(!cards.length||this.bodies.length>=90)return;const id=this.nextId++,card=cards[id%cards.length],w=clamp(.24+String(card.value).length*.017,.32,.53),d=.30;this.bodies.push({id,cardId:card.id,value:card.value,label:card.fieldLabel||card.label,x:(hash(id+4)-.5)*1.35,z:(hash(id+17)-.5)*1.3,y:1.35+hash(id+8)*.45,vx:0,vy:-.10,vz:0,w,d,h:.11,spin:0,fallen:false});}
 step(dt,cards){
  this.time+=dt;this.spawnClock+=dt;const interval=Math.max(.28,.72-this.time*.008);if(this.spawnClock>=interval){this.spawnClock-=interval;this.spawn(cards);}
  const gx=5.8*Math.sin(this.tilt.x),gz=5.8*Math.sin(this.tilt.z),gy=5.8*Math.cos(this.tilt.x)*Math.cos(this.tilt.z);
  // Lowest bodies settle first, giving upper bodies stable support.
  this.bodies.sort((a,b)=>a.y-b.y);
  for(let i=0;i<this.bodies.length;i++){
   const b=this.bodies[i],oldBottom=b.y-b.h/2;b.vx+=gx*dt;b.vz+=gz*dt;b.vy-=gy*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
   let floor=-Infinity;if(!b.fallen&&Math.abs(b.x)<1+b.w*.20&&Math.abs(b.z)<1+b.d*.20)floor=0;
   for(let j=0;j<i&&!b.fallen;j++){const a=this.bodies[j];if(a.fallen)continue;const top=a.y+a.h/2;if(Math.abs(a.x-b.x)<(a.w+b.w)*.48&&Math.abs(a.z-b.z)<(a.d+b.d)*.48&&oldBottom>=top-.025&&b.y-b.h/2<=top)floor=Math.max(floor,top);}
   if(b.y-b.h/2<floor&&oldBottom>=floor-.08&&b.vy<0){b.y=floor+b.h/2;b.vy=Math.abs(b.vy)>.28?-b.vy*.09:0;const drag=Math.exp(-dt*1.55);b.vx*=drag;b.vz*=drag;}
   if(!b.fallen&&(Math.abs(b.x)>1+b.w*.26||Math.abs(b.z)>1+b.d*.26)){b.fallen=true;this.spilled++;}
  }
  // Soft contact between blocks at the same height. No unbounded solver loops.
  for(let i=0;i<this.bodies.length;i++)for(let j=i+1;j<this.bodies.length;j++){
   const a=this.bodies[i],b=this.bodies[j];if(a.fallen||b.fallen||Math.abs(a.y-b.y)>(a.h+b.h)*.46)continue;const dx=b.x-a.x,dz=b.z-a.z,ox=(a.w+b.w)*.5-Math.abs(dx),oz=(a.d+b.d)*.5-Math.abs(dz);if(ox<=0||oz<=0)continue;
   const axis=ox<oz?'x':'z',overlap=Math.min(ox,oz),sign=(axis==='x'?dx:dz)>=0?1:-1,v=axis==='x'?'vx':'vz',push=Math.min(.035,overlap*.24);a[axis]-=push*sign;b[axis]+=push*sign;const rel=(b[v]-a[v])*sign;if(rel<0){a[v]+=rel*.42*sign;b[v]-=rel*.42*sign;}
  }
  this.bodies=this.bodies.filter(b=>b.y>-3.5);
 }
 snapshot(){return {type:'platform',time:this.time,tilt:{...this.tilt},spilled:this.spilled,bodies:this.bodies.map(({id,x,z,y,w,d,h,value,label,fallen})=>({id,x,z,y,w,d,h,value,label,fallen}))};}
}
export function platformPoint(x,y,z,tilt={x:0,z:0}){
 const a=tilt.x,b=tilt.z,xx=x*Math.cos(a)+y*Math.sin(a),yy=-x*Math.sin(a)+y*Math.cos(a);
 return {x:xx,y:yy*Math.cos(b)-z*Math.sin(b),z:yy*Math.sin(b)+z*Math.cos(b)};
}
export function platformProject(p,width,height){const pitch=.66,yy=p.y*Math.cos(pitch)-p.z*Math.sin(pitch),zz=p.y*Math.sin(pitch)+p.z*Math.cos(pitch),perspective=4.8/(4.8-zz),scale=Math.min(width*.31,height*.34);return {x:width*.5+p.x*scale*perspective,y:height*.61-yy*scale*perspective,depth:zz};}
