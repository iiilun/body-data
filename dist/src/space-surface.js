import {clamp,pointToScreen} from './math.js?v=5.18.1';
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function spacePressure(progress){const p=smooth(((Number.isFinite(progress)?progress:0)-1/3)/(.96-1/3))**.92;return {pressure:p,widthScale:1-p,heightScale:1-p,done:p>=1};}
export function squeezeVoid(point,centre,bottom,progress){const p=spacePressure(progress);return {x:centre+(point.x-centre)*p.widthScale,y:bottom+(point.y-bottom)*p.heightScale};}
// Only type near the actual outline grows. Viewport edges are immovable anchors.
export function spaceGrowth(distance,point,progress,width,height=width*9/16){
 const growth=smooth(((Number.isFinite(progress)?progress:0)-.04)/.70)**.75,radius=Math.min(width,height)*.14,q=clamp(1-Math.max(0,distance)/radius,0,1),near=q*q*(3-2*q),rim=Math.min(width,height)*.045,edge=Math.min(point.x,width-point.x,point.y,height-point.y),anchor=smooth((edge-rim)/(rim*2.5));
 return 1+5.8*growth*near*anchor;
}
export function spaceLens(point,focus,progress,width,height=width*9/16,distance=Math.hypot(point.x-focus.x,point.y-focus.y)){
 return {x:point.x,y:point.y,scale:spaceGrowth(distance,point,progress,width,height)};
}
// A coarse, bilinearly sampled distance field follows hands, head and torso.
// It is geometry only: no silhouette image is ever composited into the work.
export function spaceContourField(bands,width,height,cell=8){
 const columns=Math.ceil(width/cell)+1,rows=Math.ceil(height/cell)+1,count=columns*rows,inside=new Uint8Array(count),distance=new Float32Array(count);distance.fill(1e6);
 for(let y=0;y<rows;y++){const spans=bands[Math.min(height-1,Math.round(y*cell))]||[];for(let x=0;x<columns;x++)if(spans.some(([a,b])=>x*cell>=a&&x*cell<=b))inside[y*columns+x]=1;}
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const i=y*columns+x,v=inside[i];if(x>0&&inside[i-1]!==v||x+1<columns&&inside[i+1]!==v||y>0&&inside[i-columns]!==v||y+1<rows&&inside[i+columns]!==v)distance[i]=0;}
 const diag=Math.SQRT2;
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const i=y*columns+x;let d=distance[i];if(x)d=Math.min(d,distance[i-1]+1);if(y)d=Math.min(d,distance[i-columns]+1);if(x&&y)d=Math.min(d,distance[i-columns-1]+diag);if(y&&x+1<columns)d=Math.min(d,distance[i-columns+1]+diag);distance[i]=d;}
 for(let y=rows-1;y>=0;y--)for(let x=columns-1;x>=0;x--){const i=y*columns+x;let d=distance[i];if(x+1<columns)d=Math.min(d,distance[i+1]+1);if(y+1<rows)d=Math.min(d,distance[i+columns]+1);if(x+1<columns&&y+1<rows)d=Math.min(d,distance[i+columns+1]+diag);if(x&&y+1<rows)d=Math.min(d,distance[i+columns-1]+diag);distance[i]=d;}
 return {sample(x,y){const gx=clamp(x/cell,0,columns-1),gy=clamp(y/cell,0,rows-1),x0=Math.floor(gx),y0=Math.floor(gy),x1=Math.min(x0+1,columns-1),y1=Math.min(y0+1,rows-1),u=gx-x0,v=gy-y0;return ((distance[y0*columns+x0]*(1-u)+distance[y0*columns+x1]*u)*(1-v)+(distance[y1*columns+x0]*(1-u)+distance[y1*columns+x1]*u)*v)*cell;}};
}
export function spaceLine(intervals,viewport){
 const free=[];let start=0;for(const [a,b] of intervals||[]){if(a>start)free.push([start,a]);start=Math.max(start,b);}if(start<viewport)free.push([start,viewport]);
 return {free,length:free.reduce((n,[a,b])=>n+b-a,0)};
}
export function spaceTextPosition(x,width,intervals,viewport,line=spaceLine(intervals,viewport)){
 const {free,length}=line;if(!free.length)return {x:x<viewport*.5?-width-2:viewport+2,scale:1};let remaining=(x+width*.5)/viewport*length;
 if(remaining<0)return {x:remaining-width*.5,scale:1};if(remaining>length)return {x:viewport+remaining-length-width*.5,scale:1};
 for(let i=0;i<free.length;i++){const [a,b]=free[i],span=b-a;if(remaining<=span||i===free.length-1){const scale=Math.min(1,span/Math.max(1,width)),w=width*scale;return {x:clamp(a+remaining-w*.5,a,b-w),scale};}remaining-=span;}
 return {x,scale:1};
}
export function mergeSpaceIntervals(intervals,padding=0){const sorted=intervals.map(([a,b])=>[a-padding,b+padding]).sort((a,b)=>a[0]-b[0]),out=[];for(const item of sorted){const last=out.at(-1);if(last&&item[0]<=last[1]+1)last[1]=Math.max(last[1],item[1]);else out.push(item);}return out;}
// Distance is measured against the actual ink rectangle, not its target. Type
// cannot travel visibly through the void while its position is still easing.
export function spaceEdgeOpacity(x,width,segments,feather){
 let distance2=feather*feather;for(const {a,b,dy} of segments){const dx=Math.max(a-(x+width),x-b,0);distance2=Math.min(distance2,dx*dx+dy*dy);if(distance2===0)return 0;}return smooth(Math.sqrt(distance2)/feather);
}
// Split only the already-shaped atlas image. Connected scripts keep their
// original shaping; each grapheme can fade without removing the whole word.
export function spaceGlyphSlices(text,measure,width,rtl=false,lang='en'){
 const segments=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(lang,{granularity:'grapheme'}).segment(text)].map(x=>x.index+x.segment.length):Array.from(text).reduce((a,ch)=>{a.push((a.at(-1)||0)+ch.length);return a;},[]);
 const cuts=[0,width];for(const end of segments.slice(0,-1)){const advance=measure(text.slice(0,end)),cut=rtl?width-3-advance:advance;cuts.push(clamp(Math.round(cut),0,width));}
 const ordered=[...new Set(cuts)].sort((a,b)=>a-b);return ordered.slice(0,-1).map((x,i)=>({x,width:ordered[i+1]-x}));
}
export function spaceMotion(value,velocity,target,dt,tau=.24,maxSpeed=540){
 if(!(dt>0))return {value,velocity};dt=Math.min(dt,.05);const omega=2/tau,offset=value-target,j=velocity+omega*offset,decay=Math.exp(-omega*dt),next=target+(offset+j*dt)*decay;
 const step=clamp(next-value,-maxSpeed*dt,maxSpeed*dt);return {value:value+step,velocity:Math.abs(next-value)>maxSpeed*dt?step/dt:(velocity-omega*j*dt)*decay};
}
const family=lang=>lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR",sans-serif';
const words=(text,lang)=>lang==='ar'?(String(text).match(/\S+\s*/gu)||[]).reverse():/^(zh|ja)$/.test(lang)?Array.from(text):String(text).match(/\S+\s*/gu)||[];
// Only text is painted. The person mask supplies geometric obstacles, never a composited layer.
export class SpaceSurface{
 constructor(){this.reset();}
 reset(){this.key='';this.maskStamp=null;this.runs=null;this.base=[];this.rows=[];this.seeded=false;this.focus=null;}
 prepare(ctx,c){
  const font=Math.max(7,Math.min(11,c.height*.0115)),key=[c.width,c.height,c.lang,...c.cards.map(x=>x.id+':'+x.value)].join('|');if(this.key===key)return;this.key=key;this.font=font;this.row=font*.99;this.seeded=false;
  const tokens=[];for(const card of c.cards){tokens.push(String(card.value)+' ',...words(card.label+' · '+card.scope+' '+(card.yearText||card.year)+' / ',c.lang));}if(!tokens.length)return;
  const unique=[...new Set(tokens)],canvas=document.createElement('canvas'),paint=canvas.getContext('2d'),size=64,stride=96;paint.font=`300 ${size}px ${family(c.lang)}`;
  let x=4,y=2;const sprites=new Map();for(const text of unique){const width=Math.min(2000,Math.ceil(paint.measureText(text).width)+5);if(x+width>2048){x=4;y+=stride;}sprites.set(text,{text,x,y,width,height:stride,slices:spaceGlyphSlices(text,t=>paint.measureText(t).width,width,c.lang==='ar',c.lang),full:[{x:0,width,alpha:1}],advance:Math.max(font*.24,(width-5)/size*font+font*.03)});x+=width+3;}
  canvas.width=2048;canvas.height=y+stride+2;paint.font=`300 ${size}px ${family(c.lang)}`;paint.fillStyle='#ededeb';paint.textBaseline='middle';
  for(const s of sprites.values()){paint.direction=c.lang==='ar'?'rtl':'ltr';paint.textAlign=c.lang==='ar'?'right':'left';paint.fillText(s.text,s.x+(c.lang==='ar'?s.width-3:0),s.y+stride*.5,s.width-5);}
  this.atlas=canvas;this.sprites=sprites;this.rows=[];
  for(let y=font*.6,index=0;y<c.height;y+=this.row,index++){const lane={y,index,items:[]};let x=0,n=index*7;while(x<c.width){const sprite=sprites.get(tokens[n++%tokens.length]);lane.items.push({order:index*10000+lane.items.length,baseX:x,basePoint:{x,y},x,y,scale:1,vx:0,vy:0,vs:0,alpha:1,sprite});x+=sprite.advance;}this.rows.push(lane);}
 }
 setMask(c){
  const mask=c.demo?c.previewMask:c.mask;if(!mask?.data||!mask.width||!mask.height)return null;
  const stamp=c.demo?'preview':mask.timestamp;if(this.maskStamp===stamp&&this.runs)return mask;
  this.maskStamp=stamp;this.runs=[];this.base=[];
  for(let y=0;y<mask.height;y++){const spans=[];let start=-1;for(let x=0;x<=mask.width;x++){const inside=x<mask.width&&mask.data[y*mask.width+x]>.35;if(inside&&start<0)start=x;if(!inside&&start>=0){spans.push([start/mask.width,x/mask.width]);start=-1;}}
   if(spans.length){this.runs.push({y:y/mask.height,h:1/mask.height,spans});this.base.push({x:.5,y:y/mask.height});}}
  return mask;
 }
 draw(ctx,c){
  this.prepare(ctx,c);if(!this.atlas)return;const mask=this.setMask(c),pose=c.pose||[],a=pose[11],b=pose[12],origin=c.demo?mask?.pose?.[11]&&{x:(mask.pose[11].x+mask.pose[12].x)/2,y:(mask.pose[11].y+mask.pose[12].y)/2}:mask?.origin;
  const current=a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:origin||{x:.5,y:.5},dx=origin?clamp(current.x-origin.x,-.25,.25):0,dy=origin?clamp(current.y-origin.y,-.2,.2):0,centre=pointToScreen(current,c.g).x;
  const pressure=spacePressure(c.progress);let top=c.height,bottom=0;
  if(mask)for(const point of this.base){const p=squeezeVoid(pointToScreen({x:point.x+dx,y:point.y+dy},c.g),centre,c.height,c.progress);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);}
  const dt=Number.isFinite(c.dt)?Math.max(0,c.dt):0;
  const bands=Array.from({length:Math.ceil(c.height)},()=>[]);
  if(mask&&!pressure.done)for(const run of this.runs){
   const y0=squeezeVoid({x:centre,y:c.g.y+(run.y+dy)*c.g.height},centre,c.height,c.progress).y,y1=y0+run.h*c.g.height*pressure.heightScale;
   for(const [a,b]of run.spans){const left=squeezeVoid(pointToScreen({x:b+dx,y:run.y+dy},c.g),centre,c.height,c.progress).x,right=squeezeVoid(pointToScreen({x:a+dx,y:run.y+dy},c.g),centre,c.height,c.progress).x;
    for(let y=Math.max(0,Math.floor(y0));y<Math.min(c.height,Math.ceil(y1));y++)bands[y].push([clamp(left,0,c.width),clamp(right,0,c.width)]);}}
  for(let y=0;y<bands.length;y++)bands[y]=mergeSpaceIntervals(bands[y]);
  const contour=spaceContourField(bands,c.width,c.height),cache=new Map(),edgeCache=new Map(),feather=clamp(c.height*.014,8,12);
  const edgeSegments=(y,halfHeight)=>{const band=Math.round(y/2)*2,extent=Math.ceil(halfHeight),key=band+':'+extent;let segments=edgeCache.get(key);if(!segments){segments=[];for(let row=Math.max(0,Math.floor(band-extent-feather));row<Math.min(c.height,Math.ceil(band+extent+feather));row++){const dy=Math.max(0,Math.abs(row-band)-extent);for(const [a,b] of bands[row])segments.push({a,b,dy});}edgeCache.set(key,segments);}return segments;};
  const commands=[];ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=1;
  for(const lane of this.rows)for(const glyph of lane.items){
   const s=glyph.sprite,baseWidth=s.width*this.font/64,baseBand=bands[clamp(Math.round(lane.y),0,c.height-1)]||[],preview=spaceTextPosition(glyph.baseX,baseWidth,baseBand,c.width),contact={x:preview.x+baseWidth*.5,y:lane.y},target={x:glyph.baseX,y:lane.y,scale:spaceGrowth(contour.sample(contact.x,contact.y),contact,c.progress,c.width,c.height)};const rawFactor=this.font/64*target.scale,rawWidth=s.width*rawFactor,rawHeight=s.height*rawFactor;
   const band=Math.round(target.y/4)*4,extent=Math.ceil(rawHeight*.34),key=band+':'+extent;let obstacles=cache.get(key);
   if(!obstacles){const spans=[];for(let y=Math.max(0,band-extent);y<Math.min(c.height,band+extent+1);y++)spans.push(...bands[y]);const intervals=mergeSpaceIntervals(spans,1.5);obstacles={intervals,line:spaceLine(intervals,c.width)};cache.set(key,obstacles);}
   const flow=spaceTextPosition(glyph.baseX,rawWidth,obstacles.intervals,c.width,obstacles.line),scale=target.scale*flow.scale;
   if(!this.seeded){glyph.x=flow.x;glyph.y=target.y;glyph.scale=scale;}else{
    const mx=spaceMotion(glyph.x,glyph.vx,flow.x,dt),my=spaceMotion(glyph.y,glyph.vy,target.y,dt,.26,360),ms=spaceMotion(glyph.scale,glyph.vs,scale,dt,.24,8);glyph.x=mx.value;glyph.vx=mx.velocity;glyph.y=my.value;glyph.vy=my.velocity;glyph.scale=ms.value;glyph.vs=ms.velocity;
   }
   const factor=this.font/64*glyph.scale,w=s.width*factor,h=s.height*factor;glyph.x=clamp(glyph.x,0,Math.max(0,c.width-w));if(glyph.x+w<0||glyph.x>c.width||glyph.y+h*.5<0||glyph.y-h*.5>c.height)continue;
   const segments=edgeSegments(glyph.y,this.font*glyph.scale*.58),wholeOpacity=spaceEdgeOpacity(glyph.x,w,segments,feather);commands.push({glyph,s,factor,w,h,segments,wholeOpacity,rank:Math.round(glyph.scale*4)+(glyph.packed?.35:0)});
  }
  // Large ink owns real space; it does not overpaint every original tiny row.
  // Stable priority and fading keep changing typography from blinking on/off.
  commands.sort((a,b)=>b.rank-a.rank||a.glyph.order-b.glyph.order);const occupied=new Map(),cell=32;
  for(const {glyph,s,factor,w,h,segments,wholeOpacity} of commands){
   const inkHeight=this.font*glyph.scale*.91,box={left:glyph.x,right:glyph.x+w,top:glyph.y-inkHeight*.5,bottom:glyph.y+inkHeight*.5},keys=[];let collides=false;
   for(let y=Math.floor(box.top/cell);y<=Math.floor(box.bottom/cell);y++)for(let x=Math.floor(box.left/cell);x<=Math.floor(box.right/cell);x++){const key=x+':'+y;keys.push(key);if((occupied.get(key)||[]).some(b=>box.left<b.right-.5&&box.right>b.left+.5&&box.top<b.bottom-.5&&box.bottom>b.top+.5))collides=true;}
   const accepted=!collides&&wholeOpacity>0;glyph.packed=accepted;const targetAlpha=accepted?1:0;glyph.layoutAlpha=this.seeded?(glyph.layoutAlpha??1)+(targetAlpha-(glyph.layoutAlpha??1))*(1-Math.exp(-Math.min(dt,.05)/(accepted?.14:.08))):targetAlpha;
   if(accepted&&glyph.scale>1.08)for(const key of keys){const list=occupied.get(key)||[];list.push(box);occupied.set(key,list);}
   if(glyph.layoutAlpha<.008)continue;
   if(!glyph.parts&&wholeOpacity<1)glyph.parts=s.slices.map(part=>({...part,alpha:1}));
   let recovered=true;for(const part of glyph.parts||s.full){
    const px=glyph.x+part.x*factor,pw=part.width*factor,desired=wholeOpacity===1?1:spaceEdgeOpacity(px,pw,segments,feather);
    if(glyph.parts){part.alpha=this.seeded?Math.min(desired,part.alpha+(1-Math.exp(-Math.min(dt,.05)/(desired===1?.07:.14)))*(desired-part.alpha)):desired;if(desired===1&&part.alpha>.995)part.alpha=1;}
    if(part.alpha<1)recovered=false;if(part.alpha<.008)continue;ctx.globalAlpha=part.alpha*glyph.layoutAlpha;
    ctx.drawImage(this.atlas,s.x+part.x,s.y,part.width,s.height,px,glyph.y-h*.5,pw,h);
   }
   if(wholeOpacity===1&&recovered)glyph.parts=null;
  }
  ctx.restore();this.seeded=true;this.done=pressure.done;
 }
}
