const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(n,fallback)=>Number.isFinite(n)?n:fallback;
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// Flat, bounded typographic material. The caption is a real collider: it is
// supported at the centre only until the first arriving number strikes it.
export class ChapterPile{
 constructor(Matter=globalThis.Matter){this.M=Matter;this.engine=null;this.bodies=[];this.boundaries=[];this.released=false;this.clock=0;this.accumulator=0;}
 dispose(){
  if(this.engine){this.M.Events.off(this.engine);this.M.Composite.clear(this.engine.world,false);this.M.Engine.clear(this.engine);}
  this.engine=null;this.bodies=[];this.boundaries=[];this.caption=null;this.released=false;this.labelStruck=false;this.spawned=0;this.target=0;this.clock=0;this.pourClock=0;this.accumulator=0;
 }
 reset({width=1280,height=720,value='',label='',labelLines,labelWidth,labelFontSize,lineHeight,fontSize,measure}={}){
  const M=this.M;if(!M)throw Error('ChapterPile requires Matter.js');
  this.dispose();
  this.width=Math.max(100,finite(width,1280));this.height=Math.max(100,finite(height,720));this.value=String(value);this.label=String(label);
  this.bodies=[];this.boundaries=[];this.released=false;this.labelStruck=false;this.spawned=0;this.clock=0;this.pourClock=0;this.accumulator=0;
  this.engine=M.Engine.create({gravity:{x:0,y:1,scale:.0021},positionIterations:8,velocityIterations:6,enableSleeping:true});
  const originalFont=clamp(finite(fontSize,this.height*.10),24,this.height*.24);
  const measured=measure?.(this.value,originalFont),rawWidth=Math.max(originalFont*.36,finite(typeof measured==='number'?measured:measured?.width,this.value.length*originalFont*.56));
  let size=originalFont;
  const geometry=()=>{
   const textWidth=rawWidth*size/originalFont,bodyWidth=textWidth+Math.max(8,size*.10),bodyHeight=size*.99;
   const columns=Math.max(1,Math.floor((this.width-8)/(bodyWidth+3))),rows=Math.ceil(this.height*1.18/bodyHeight);
   return {textWidth,bodyWidth,bodyHeight,columns,rows,count:columns*rows};
  };
  let g=geometry();if(g.count>170){size*=Math.sqrt(g.count/165);g=geometry();}
  // Quantise typography to the available lanes, rather than leaving the
  // initial font's unused width as a conspicuous centre gutter. Font changes
  // apply to every number in this fact, preserving a single clean type scale.
  const ratio=rawWidth/originalFont,laneBodyWidth=(this.width-8)/g.columns-4;
  let laneSize=laneBodyWidth/(ratio+.10);if(laneSize<80)laneSize=(laneBodyWidth-8)/ratio;
  if(laneSize>size){size=laneSize;g=geometry();}
  if(g.textWidth>this.width*.47){size*=this.width*.47/g.textWidth;g=geometry();}
  this.fontSize=size;this.numberWidth=Math.min(this.width-12,g.bodyWidth);this.numberHeight=g.bodyHeight;this.columns=g.columns;
  this.target=Math.min(180,Math.max(this.columns*2,Math.ceil(g.count*1.06)));this.interval=3.75/this.target;
  const floor=M.Bodies.rectangle(this.width/2,this.height+60,this.width+240,120,{isStatic:true,friction:.75,restitution:0,plugin:{boundary:true}});
  const left=M.Bodies.rectangle(-65,this.height*.25,130,this.height*3,{isStatic:true,friction:.03,plugin:{boundary:true}}),right=M.Bodies.rectangle(this.width+65,this.height*.25,130,this.height*3,{isStatic:true,friction:.03,plugin:{boundary:true}});
  this.boundaries=[floor,left,right];M.Composite.add(this.engine.world,this.boundaries);
  const lines=(labelLines?.length?labelLines:[this.label]).map(String),labelSize=finite(labelFontSize,clamp(this.height*.044,18,34)),line=finite(lineHeight,labelSize*1.25),captionWidth=clamp(finite(labelWidth,this.width*.60),40,this.width*.85),captionHeight=Math.max(line*lines.length,labelSize)+10;
  const caption=M.Bodies.rectangle(this.width/2,this.height*.47,captionWidth+12,captionHeight,{friction:.8,frictionStatic:1,frictionAir:.012,restitution:0,density:.0011,plugin:{chapter:true,kind:'label',id:'label',text:this.label,lines,width:captionWidth+12,height:captionHeight,fontSize:labelSize,lineHeight:line}});
  M.Body.setInertia(caption,Infinity);M.Body.setStatic(caption,true);this.caption=caption;this.bodies.push(caption);M.Composite.add(this.engine.world,caption);
  M.Events.on(this.engine,'collisionStart',event=>{
   if(this.labelStruck||this.released)return;
   if(event.pairs.some(pair=>(pair.bodyA===caption&&pair.bodyB.plugin?.kind==='number')||(pair.bodyB===caption&&pair.bodyA.plugin?.kind==='number'))){
    this.labelStruck=true;M.Body.setStatic(caption,false);M.Body.setInertia(caption,Infinity);M.Body.setVelocity(caption,{x:0,y:1.5});
   }
  });return this;
 }
 spawn(){
  if(this.spawned>=this.target||this.released)return;
  const M=this.M,id=this.spawned++,column=(id*(this.columns-1)+Math.floor(id/this.columns))%this.columns,pitch=this.width/this.columns;
  const x=clamp((column+.5)*pitch+(hash(id+4)-.5)*Math.min(8,pitch*.08),this.numberWidth/2+2,this.width-this.numberWidth/2-2),y=-this.numberHeight*(.75+hash(id+9)*.35);
  const body=M.Bodies.rectangle(x,y,this.numberWidth,this.numberHeight,{angle:(hash(id+1)-.5)*.036,friction:.44,frictionStatic:.8,frictionAir:.004,restitution:.025,density:.001,slop:.025,plugin:{chapter:true,kind:'number',id,text:this.value,width:this.numberWidth,height:this.numberHeight,fontSize:this.fontSize,lineHeight:this.fontSize}});
  M.Body.setInertia(body,Infinity);M.Body.setVelocity(body,{x:(hash(id+22)-.5)*.65,y:1.5+hash(id+5)});this.bodies.push(body);M.Composite.add(this.engine.world,body);
 }
 release(){
  if(this.released||!this.engine)return;this.released=true;
  for(const body of this.boundaries)this.M.Composite.remove(this.engine.world,body);this.boundaries=[];
  this.engine.gravity.y=1.2;this.engine.gravity.scale=.004;
  for(const body of this.bodies){this.M.Body.setStatic(body,false);this.M.Sleeping.set(body,false);this.M.Body.setInertia(body,Infinity);this.M.Body.setVelocity(body,{x:body.velocity.x*.2,y:Math.max(9,body.velocity.y)});this.M.Body.setAngularVelocity(body,0);}
 }
 update(dt,{pour=true,release=false}={}){
  if(!this.engine)return this.items;
  if(release)this.release();
  if(!Number.isFinite(dt)||dt<=0)return this.items;
  this.accumulator+=Math.min(dt,.1);const step=1/120;
  while(this.accumulator+1e-10>=step){
   this.clock+=step;
   if(pour&&!this.released){this.pourClock+=step;while(this.pourClock+1e-10>=this.interval&&this.spawned<this.target){this.pourClock-=this.interval;this.spawn();}}
   this.M.Engine.update(this.engine,1000*step);this.accumulator-=step;
   for(const body of this.bodies){
    if(!body.isStatic){this.M.Body.setAngularVelocity(body,0);this.M.Body.setVelocity(body,{x:clamp(body.velocity.x,-12,12),y:clamp(body.velocity.y,-3,40)});}
   }
  }
  if(this.released){const departed=this.bodies.filter(body=>body.position.y-body.plugin.height/2>this.height+12);for(const body of departed)this.M.Composite.remove(this.engine.world,body);this.bodies=this.bodies.filter(body=>!departed.includes(body));}
  return this.items;
 }
 get items(){return this.bodies.map(body=>({...body.plugin,x:body.position.x,y:body.position.y,angle:body.angle}));}
 summary(){
  const numbers=this.bodies.filter(body=>body.plugin.kind==='number'),settled=numbers.filter(body=>Math.abs(body.velocity.y)<1.2&&body.position.y<this.height&&body.position.y>0),top=settled.length?Math.min(...settled.map(body=>body.position.y-body.plugin.height/2)):this.height;
  return {count:this.bodies.length,numbers:numbers.length,spawned:this.spawned,target:this.target,labelStruck:this.labelStruck,released:this.released,fill:clamp(1-top/this.height,0,1)};
 }
}
