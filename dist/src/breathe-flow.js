const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=Number.isFinite;
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const mix=(a,b,t)=>a+(b-a)*t;

// A small incompressible velocity field carries a fixed population of material.
// Hands add momentum, never remove pollution or create a cleaning score.
export class BreatheFlow{
 constructor(){this.width=0;this.height=0;this.particles=[];this.tracks=new Map();this.reset();}
 reset(){this.time=0;this.motion=0;this.wakes=[];this.tracks.clear();if(this.width)this.resize(this.width,this.height,this.count,true);}
 resize(width,height,count=Math.round(clamp(width*height/770,850,1750)),force=false){
  width=Math.max(1,width);height=Math.max(1,height);count=Math.max(1,Math.round(count));
  if(!force&&width===this.width&&height===this.height&&count===this.count)return;
  this.width=width;this.height=height;this.count=count;this.columns=64;this.rows=Math.round(clamp(64*height/width,24,58));this.cellX=width/this.columns;this.cellY=height/this.rows;
  const size=this.columns*this.rows;for(const key of ['u','v','nextU','nextV','pressure','nextPressure','divergence'])this[key]=new Float32Array(size);
  for(let y=0;y<this.rows;y++)for(let x=0;x<this.columns;x++){const i=y*this.columns+x;this.u[i]=this.ambient(x,y).u;this.v[i]=this.ambient(x,y).v;}
  const lines=Math.round(Math.sqrt(count*height/width)),across=Math.ceil(count/lines),margin=width*.24;
  this.particles=Array.from({length:count},(_,i)=>{
   const row=Math.floor(i/across),column=i%across,x=-margin+(column+.5+hash(row+7)*.8)*(width+margin*2)/across;
   const y=(row+.5)*height/lines+Math.sin(x/width*4.3+row*.17)*height*.015;
   return {id:i,x,y,homeX:x,homeY:y,vx:0,vy:0,angle:0,depth:.22+hash(i+19)*.78,seed:hash(i+41),wrapped:false};
  });
  this.tracks.clear();this.wakes=[];this.motion=0;
 }
 ambient(x,y){return {u:1.05+.38*Math.sin(y*.17)+.13*Math.cos(x*.11+y*.09),v:.16*Math.sin(x*.10+y*.11)};}
 index(x,y){return clamp(y,0,this.rows-1)*this.columns+(x%this.columns+this.columns)%this.columns;}
 sample(array,x,y){
  x=(x%this.columns+this.columns)%this.columns;y=clamp(y,0,this.rows-1);
  const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;
  return mix(mix(array[this.index(x0,y0)],array[this.index(x0+1,y0)],fx),mix(array[this.index(x0,y0+1)],array[this.index(x0+1,y0+1)],fx),fy);
 }
 hands(dt,hands){
  const active=[],seen=new Set(),smoothing=1-Math.exp(-dt/.065);this.motion=0;
  for(const hand of hands||[]){
   if(hand?.id==null||hand.observed===false||hand.present===false||!finite(hand.x)||!finite(hand.y))continue;
   seen.add(hand.id);const previous=this.tracks.get(hand.id),gap=previous?this.time-previous.time:Infinity;
   let vx=0,vy=0;const continuous=previous&&previous.observed!==false&&gap<.18&&Math.hypot(hand.x-previous.x,hand.y-previous.y)<Math.min(this.width,this.height)*.42;
   if(continuous){
    const dx=hand.x-previous.x,dy=hand.y-previous.y,distance=Math.hypot(dx,dy),rawX=distance>.65?dx/dt:0,rawY=distance>.65?dy/dt:0;
    vx=mix(previous.vx,clamp(rawX,-1500,1500),smoothing);vy=mix(previous.vy,clamp(rawY,-1500,1500),smoothing);
   }
   const track={x:hand.x,y:hand.y,vx,vy,time:this.time,id:hand.id,observed:true,emitX:continuous?previous.emitX:hand.x,emitY:continuous?previous.emitY:hand.y};this.tracks.set(hand.id,track);
   const speed=Math.hypot(vx,vy);this.motion+=speed;
   if(speed>4)active.push({...track,radius:clamp(Math.min(this.width,this.height)*.17,76,160),speed});
   if(continuous&&speed>22&&Math.hypot(hand.x-track.emitX,hand.y-track.emitY)>8){
    this.wakes.push({ax:track.emitX,ay:track.emitY,bx:hand.x,by:hand.y,radius:clamp(Math.min(this.width,this.height)*.13,65,125),age:0,strength:clamp(speed/270,.15,1),speed});track.emitX=hand.x;track.emitY=hand.y;
   }
  }
  for(const [id,track]of this.tracks)if(!seen.has(id)){track.observed=false;if(this.time-track.time>.16)this.tracks.delete(id);}
  return active;
 }
 step(dt,hands,blow=0){
  const nx=this.columns,ny=this.rows,relax=1-Math.exp(-dt*.10),damping=Math.exp(-dt*.72),injection=1-Math.exp(-dt*11);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   const i=y*nx+x,a=this.ambient(x,y);let u=mix(this.u[i]*damping,a.u,relax),v=mix(this.v[i]*damping,a.v,relax);
   const px=(x+.5)*this.cellX,py=(y+.5)*this.cellY;
   for(const hand of hands){const dx=px-hand.x,dy=py-hand.y,q=(dx*dx+dy*dy)/(hand.radius*hand.radius),weight=Math.exp(-q*1.6)*injection;
    u+=(hand.vx/this.cellX*.84-u)*weight;v+=(hand.vy/this.cellY*.84-v)*weight;
   }
   if(blow>0){const dx=(px-this.width*.12)/(this.width*.38),dy=(py-this.height*.5)/(this.height*.35),weight=Math.exp(-(dx*dx+dy*dy)*1.6)*injection*blow;u+=(this.width*.9/this.cellX-u)*weight;v+=(Math.sin(this.time*1.7+y*.22)*this.height*.15/this.cellY-v)*weight*.45;}
   this.nextU[i]=u;this.nextV[i]=v;
  }
  [this.u,this.nextU]=[this.nextU,this.u];[this.v,this.nextV]=[this.nextV,this.v];
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   const i=y*nx+x,bx=x-this.u[i]*dt,by=y-this.v[i]*dt;
   this.nextU[i]=this.sample(this.u,bx,by);this.nextV[i]=this.sample(this.v,bx,by);
  }
  [this.u,this.nextU]=[this.nextU,this.u];[this.v,this.nextV]=[this.nextV,this.v];
  this.pressure.fill(0);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;this.divergence[i]=-.5*(this.u[this.index(x+1,y)]-this.u[this.index(x-1,y)]+this.v[this.index(x,y+1)]-this.v[this.index(x,y-1)]);}
  for(let iteration=0;iteration<7;iteration++){
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;this.nextPressure[i]=(this.divergence[i]+this.pressure[this.index(x-1,y)]+this.pressure[this.index(x+1,y)]+this.pressure[this.index(x,y-1)]+this.pressure[this.index(x,y+1)])*.25;}
   [this.pressure,this.nextPressure]=[this.nextPressure,this.pressure];
  }
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;this.u[i]-=.5*(this.pressure[this.index(x+1,y)]-this.pressure[this.index(x-1,y)]);this.v[i]-=.5*(this.pressure[this.index(x,y+1)]-this.pressure[this.index(x,y-1)]);if(y===0||y===ny-1)this.v[i]=0;}
  const follow=1-Math.exp(-dt/.115),marginX=this.width*.24,marginY=this.height*.15;
  for(const particle of this.particles){
   const gx=particle.x/this.cellX-.5,gy=particle.y/this.cellY-.5;
   const u=this.sample(this.u,gx,gy)*this.cellX,v=this.sample(this.v,gx,gy)*this.cellY;
   let pushX=0,pushY=0,strongest=0;
   // A moving palm sweeps material to the sides of its recent path. This is
   // positional transport, not an opacity mask or a pollution-removal score.
   for(const wake of this.wakes){
    const sx=wake.bx-wake.ax,sy=wake.by-wake.ay,length=Math.hypot(sx,sy)||1,t=clamp(((particle.x-wake.ax)*sx+(particle.y-wake.ay)*sy)/(length*length),0,1);
    const dx=particle.x-(wake.ax+sx*t),dy=particle.y-(wake.ay+sy*t),distance=Math.hypot(dx,dy),weight=Math.max(0,1-distance/wake.radius)**2*wake.strength*Math.exp(-wake.age/.7);
    if(weight>strongest){strongest=weight;const side=particle.seed>.5?1:-1,nx=distance>.1?dx/distance:-sy/length*side,ny=distance>.1?dy/distance:sx/length*side,force=weight*(155+Math.min(wake.speed,700)*.15);pushX=nx*force+sx/length*weight*30;pushY=ny*force+sy/length*weight*30;}
   }
   const materialDrift=12+particle.depth*6;particle.homeX+=materialDrift*dt;
   const restoreX=(particle.homeX-particle.x)*.18,restoreY=(particle.homeY-particle.y)*.18;
   particle.vx=mix(particle.vx,clamp(u+materialDrift+restoreX+pushX,-1200,1200),follow);particle.vy=mix(particle.vy,clamp(v+Math.sin(this.time*.3+particle.seed*8)*2.0+restoreY+pushY,-1200,1200),follow);
   particle.x+=particle.vx*dt;particle.y+=particle.vy*dt;
   if(particle.x>this.width+marginX){particle.x-=this.width+marginX*2;particle.homeX-=this.width+marginX*2;particle.wrapped=true;particle.entrySide='left';}else if(particle.x<-marginX){particle.x+=this.width+marginX*2;particle.homeX+=this.width+marginX*2;particle.wrapped=true;particle.entrySide='right';}
   if(particle.y>this.height+marginY){particle.y-=this.height+marginY*2;particle.homeY-=this.height+marginY*2;particle.wrapped=true;}else if(particle.y<-marginY){particle.y+=this.height+marginY*2;particle.homeY+=this.height+marginY*2;particle.wrapped=true;}
   particle.angle=mix(particle.angle,clamp(Math.atan2(particle.vy,Math.max(18,Math.abs(particle.vx)))*.4,-.24,.24),follow*.6);
  }
 }
 update(dt,hands=[],blow=0){
  dt=finite(dt)?clamp(dt,0,.08):0;if(!this.width)return this.summary();if(!dt){this.motion=0;for(const track of this.tracks.values())track.observed=false;return this.summary();}this.time+=dt;
  for(const particle of this.particles){particle.wrapped=false;particle.entrySide=null;}
  for(const wake of this.wakes)wake.age+=dt;this.wakes=this.wakes.filter(wake=>wake.age<1.8).slice(-32);
  const active=this.hands(dt,hands),steps=Math.ceil(dt/(1/60)),step=dt/steps;
  for(let i=0;i<steps;i++)this.step(step,active,finite(blow)?clamp(blow,0,1):0);
  return this.summary();
 }
 summary(){let energy=0;for(let i=0;i<(this.u?.length||0);i++)energy+=(this.u[i]*this.cellX)**2+(this.v[i]*this.cellY)**2;return {particles:this.particles.length,motion:this.motion,energy:Math.sqrt(energy/Math.max(1,this.u?.length||0)),activeHands:[...this.tracks.values()].filter(t=>this.time-t.time<.16).length};}
}
