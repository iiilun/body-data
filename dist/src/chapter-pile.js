const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(n,fallback)=>Number.isFinite(n)?n:fallback;
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// Planar typographic material with real rotational inertia. The caption is
// supported at the centre only until the first arriving number strikes it.
export class ChapterPile{
 constructor(Matter=globalThis.Matter){this.M=Matter;this.engine=null;this.bodies=[];this.boundaries=[];this.previous=new Map();this.released=false;this.clock=0;this.accumulator=0;}
 dispose(){
  if(this.engine){this.M.Events.off(this.engine);this.M.Composite.clear(this.engine.world,false);this.M.Engine.clear(this.engine);}
  this.engine=null;this.bodies=[];this.boundaries=[];this.previous.clear();this.caption=null;this.released=false;this.labelStruck=false;this.spawned=0;this.target=0;this.clock=0;this.pourClock=0;this.accumulator=0;this.settleMix=0;
 }
 reset({width=1280,height=720,value='',label='',labelLines,labelWidth,labelFontSize,lineHeight,fontSize,measure}={}){
  const M=this.M;if(!M)throw Error('ChapterPile requires Matter.js');
  this.dispose();
  this.width=Math.max(100,finite(width,1280));this.height=Math.max(100,finite(height,720));this.value=String(value);this.label=String(label);
  this.bodies=[];this.boundaries=[];this.released=false;this.labelStruck=false;this.spawned=0;this.clock=0;this.pourClock=0;this.accumulator=0;
  this.engine=M.Engine.create({gravity:{x:0,y:1,scale:.0024},positionIterations:9,velocityIterations:8,enableSleeping:true});
  const originalFont=clamp(finite(fontSize,this.height*.10),24,this.height*.24);
  const measured=measure?.(this.value,originalFont),rawWidth=Math.max(originalFont*.36,finite(typeof measured==='number'?measured:measured?.width,this.value.length*originalFont*.56));
  let size=originalFont;
  const geometry=()=>{
   const textWidth=rawWidth*size/originalFont,bodyWidth=textWidth*.94,bodyHeight=size*.72;
   const columns=Math.max(1,Math.floor(this.width/bodyWidth)),rows=Math.ceil(this.height*1.26/bodyHeight);
   return {textWidth,bodyWidth,bodyHeight,columns,rows,count:columns*rows};
  };
  let g=geometry();if(g.count>170){size*=Math.sqrt(g.count/165);g=geometry();}
  // This determines one dense type scale, not fixed spawn columns. Collision
  // boxes sit slightly inside the drawn glyphs so the heap has no cell padding.
  const ratio=rawWidth/originalFont,laneBodyWidth=this.width/g.columns*.965;
  const laneSize=laneBodyWidth/(ratio*.94);
  if(laneSize>size){size=laneSize;g=geometry();}
  if(g.textWidth>this.width*.47){size*=this.width*.47/g.textWidth;g=geometry();}
  this.fontSize=size;this.numberWidth=Math.min(this.width-12,g.bodyWidth);this.numberHeight=g.bodyHeight;this.columns=g.columns;
  this.aspect=this.numberWidth/this.numberHeight;this.plankMix=clamp((this.aspect-3)/7,0,1);
  this.engine.positionIterations=9+Math.ceil(this.plankMix*13);this.engine.velocityIterations=8+Math.ceil(this.plankMix*3);
  this.target=Math.min(180,Math.max(this.columns*3,Math.ceil(g.count*(1.16-this.plankMix*.27))));this.interval=3.65/this.target;
  const floor=M.Bodies.rectangle(this.width/2,this.height+60,this.width+240,120,{isStatic:true,friction:.75,restitution:0,plugin:{boundary:true}});
  const left=M.Bodies.rectangle(-65,this.height*.25,130,this.height*3,{isStatic:true,friction:.03,plugin:{boundary:true}}),right=M.Bodies.rectangle(this.width+65,this.height*.25,130,this.height*3,{isStatic:true,friction:.03,plugin:{boundary:true}});
  this.boundaries=[floor,left,right];M.Composite.add(this.engine.world,this.boundaries);
  const lines=(labelLines?.length?labelLines:[this.label]).map(String),labelSize=finite(labelFontSize,clamp(this.height*.044,18,34)),line=finite(lineHeight,labelSize*1.25),captionWidth=clamp(finite(labelWidth,this.width*.60),40,this.width*.85),captionHeight=Math.max(line*lines.length,labelSize)+10;
  const caption=M.Bodies.rectangle(this.width/2,this.height*.47,captionWidth+12,captionHeight,{friction:.8,frictionStatic:1,frictionAir:.012,restitution:0,density:.0011,plugin:{chapter:true,kind:'label',id:'label',text:this.label,lines,width:captionWidth+12,height:captionHeight,fontSize:labelSize,lineHeight:line}});
  M.Body.setStatic(caption,true);this.caption=caption;this.bodies.push(caption);this.previous.set(caption.id,{x:caption.position.x,y:caption.position.y,angle:caption.angle});M.Composite.add(this.engine.world,caption);
  M.Events.on(this.engine,'collisionStart',event=>{
   if(this.labelStruck||this.released)return;
   if(event.pairs.some(pair=>(pair.bodyA===caption&&pair.bodyB.plugin?.kind==='number')||(pair.bodyB===caption&&pair.bodyA.plugin?.kind==='number'))){
    const pair=event.pairs.find(pair=>(pair.bodyA===caption&&pair.bodyB.plugin?.kind==='number')||(pair.bodyB===caption&&pair.bodyA.plugin?.kind==='number')),other=pair.bodyA===caption?pair.bodyB:pair.bodyA;
    this.labelStruck=true;M.Body.setStatic(caption,false);M.Body.setVelocity(caption,{x:other.velocity.x*.3,y:2.8});M.Body.setAngularVelocity(caption,(other.position.x<caption.position.x?1:-1)*.018);
   }
  });return this;
 }
 spawn(){
  if(this.spawned>=this.target||this.released)return false;
  const M=this.M,id=this.spawned,angle=(id%2?1:-1)*(.25+hash(id+1)*(.46-this.plankMix*.20)),rotatedWidth=Math.abs(Math.cos(angle))*this.numberWidth+Math.abs(Math.sin(angle))*this.numberHeight,rotatedHeight=Math.abs(Math.sin(angle))*this.numberWidth+Math.abs(Math.cos(angle))*this.numberHeight;
  const margin=rotatedWidth*.48+2,travel=Math.max(1,this.width-margin*2),fraction=(.23+id*.61803398875+hash(id+4)*.12)%1,x=margin+fraction*travel,y=-rotatedHeight*.55-8-hash(id+9)*22;
  const body=M.Bodies.rectangle(x,y,this.numberWidth,this.numberHeight,{angle,friction:.58+this.plankMix*.10,frictionStatic:.96,frictionAir:.012+this.plankMix*.006,restitution:.025-this.plankMix*.015,density:.0012,slop:.10+this.plankMix*.10,plugin:{chapter:true,kind:'number',id,text:this.value,width:this.numberWidth,height:this.numberHeight,fontSize:this.fontSize,lineHeight:this.fontSize}});
  // Feed new material into empty space above the screen. Inserting two long
  // rotating rectangles at the same height used to create hundreds of pixels
  // of penetration, forcing the solver to tear them apart in a single frame.
  let placed=false;
  const levelStep=Math.max(this.numberHeight*.6,rotatedHeight*.30),depthLimit=this.height*2.8;
  for(let level=0;!placed&&level<28;level++){
   const cy=y-level*levelStep;if(cy<-depthLimit)break;
   for(let attempt=0;attempt<7;attempt++){
    const f=(fraction+attempt*.38196601125)%1;M.Body.setPosition(body,{x:margin+f*travel,y:cy});
    const intersects=this.bodies.some(other=>other.plugin.kind==='number'&&M.Bounds.overlaps(body.bounds,other.bounds)&&(M.Collision.collides(body,other)?.depth||0)>.015);
    if(!intersects){placed=true;break;}
   }
  }
  if(!placed)return false;
  this.spawned++;M.Body.setVelocity(body,{x:(hash(id+22)-.5)*(5.2-this.plankMix*2.2),y:2.8+hash(id+5)*2});M.Body.setAngularVelocity(body,(id%2?1:-1)*(.012+hash(id+14)*.023)*(1-this.plankMix*.55));
  this.bodies.push(body);this.previous.set(body.id,{x:body.position.x,y:body.position.y,angle:body.angle});M.Composite.add(this.engine.world,body);return true;
 }
 release(){
  if(this.released||!this.engine)return;this.released=true;
  for(const body of this.boundaries)this.M.Composite.remove(this.engine.world,body);this.boundaries=[];
  this.engine.gravity.y=1.4;this.engine.gravity.scale=.006;
  for(const [index,body]of this.bodies.entries()){
   const direction=body.position.x<this.width*.5?-1:1;this.M.Body.setStatic(body,false);this.M.Sleeping.set(body,false);
   this.M.Body.setVelocity(body,{x:direction*(5+hash(index+71)*7)+body.velocity.x*.15,y:Math.max(20+hash(index+81)*8,body.velocity.y)});this.M.Body.setAngularVelocity(body,direction*(.055+hash(index+91)*.065));
  }
 }
 update(dt,{pour=true,release=false}={}){
  if(!this.engine)return this.items;
  if(release)this.release();
  if(!Number.isFinite(dt)||dt<=0)return this.items;
  this.accumulator+=Math.min(dt,.1);const step=1/120;
  while(this.accumulator+1e-10>=step){
   this.clock+=step;
   if(pour&&!this.released){this.pourClock=Math.min(this.pourClock+step,this.interval*2);while(this.pourClock+1e-10>=this.interval&&this.spawned<this.target){if(!this.spawn())break;this.pourClock-=this.interval;}}
   if(!this.released){
    const resting=this.spawned>0&&(!pour||this.spawned===this.target);this.settleMix+=((resting?1:0)-this.settleMix)*(1-Math.exp(-step/.35));
    for(const body of this.bodies){const base=body.plugin.kind==='label'?.012:.012+this.plankMix*.006,target=.045+this.plankMix*.055;
     body.frictionAir=base+(target-base)*this.settleMix*(body.bounds.max.y>0?1:0);
    }
   }
   for(const body of this.bodies)this.previous.set(body.id,{x:body.position.x,y:body.position.y,angle:body.angle});
   this.M.Engine.update(this.engine,1000*step);this.accumulator-=step;
   for(const body of this.bodies){
    if(!body.isStatic&&!body.isSleeping){
     const turnLimit=this.released?.16:.07,vx=clamp(body.velocity.x,this.released?-24:-12,this.released?24:12),vy=clamp(body.velocity.y,-4,this.released?100:40);
     if(Math.abs(body.angularVelocity)>turnLimit)this.M.Body.setAngularVelocity(body,clamp(body.angularVelocity,-turnLimit,turnLimit));
     if(vx!==body.velocity.x||vy!==body.velocity.y)this.M.Body.setVelocity(body,{x:vx,y:vy});
    }
   }
  }
  if(this.released){const departed=this.bodies.filter(body=>{
   const previous=this.previous.get(body.id),padding=body.plugin.width*.04+body.plugin.fontSize*.16,limit=this.height+12+padding;
   const previousTop=previous?previous.y-(Math.abs(Math.sin(previous.angle))*body.plugin.width+Math.abs(Math.cos(previous.angle))*body.plugin.height)/2:body.bounds.min.y;
   return body.bounds.min.y>limit&&previousTop>limit;
  });for(const body of departed){this.M.Composite.remove(this.engine.world,body);this.previous.delete(body.id);}this.bodies=this.bodies.filter(body=>!departed.includes(body));}
  return this.items;
 }
 get items(){return this.bodies.map(body=>({...body.plugin,x:body.position.x,y:body.position.y,angle:body.angle}));}
 get renderItems(){const alpha=clamp(this.accumulator*120,0,1);return this.bodies.map(body=>{const previous=this.previous.get(body.id)||{x:body.position.x,y:body.position.y,angle:body.angle};return {...body.plugin,x:previous.x+(body.position.x-previous.x)*alpha,y:previous.y+(body.position.y-previous.y)*alpha,angle:previous.angle+(body.angle-previous.angle)*alpha};});}
 summary(){
  const numbers=this.bodies.filter(body=>body.plugin.kind==='number'),settled=numbers.filter(body=>Math.abs(body.velocity.y)<1.2&&body.position.y<this.height&&body.position.y>0),top=settled.length?Math.min(...settled.map(body=>body.position.y-body.plugin.height/2)):this.height;
  return {count:this.bodies.length,numbers:numbers.length,spawned:this.spawned,target:this.target,labelStruck:this.labelStruck,released:this.released,fill:clamp(1-top/this.height,0,1)};
 }
}
