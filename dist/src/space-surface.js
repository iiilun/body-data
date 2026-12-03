import {clamp,pointToScreen} from './math.js?v=5.18.1';
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function spacePressure(progress){const p=smooth(((Number.isFinite(progress)?progress:0)-.04)/.92);return {pressure:p,widthScale:1-p,heightScale:1-p,done:p>=1};}
export function squeezeVoid(point,centre,bottom,progress){const p=spacePressure(progress);return {x:centre+(point.x-centre)*p.widthScale,y:bottom+(point.y-bottom)*p.heightScale};}
// A continuous lens enlarges type and its surrounding spacing together. The
// minimum local derivative keeps adjacent rows/words from crossing or jittering.
export function spaceLens(point,focus,progress,width,power=2.8*spacePressure(progress).pressure){
 const dx=point.x-focus.x,dy=point.y-focus.y,r=Math.hypot(dx,dy)/(width*.22),strength=power,exp=Math.exp(-r),stretch=1+strength*exp;
 return {x:focus.x+dx*stretch,y:focus.y+dy*stretch,scale:Math.max(.6,1+strength*exp*(1-r))};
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
const family=lang=>lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR",sans-serif';
const words=(text,lang)=>lang==='ar'?(String(text).match(/\S+\s*/gu)||[]).reverse():/^(zh|ja)$/.test(lang)?Array.from(text):String(text).match(/\S+\s*/gu)||[];
// Only text is painted. The person mask supplies geometric obstacles, never a composited layer.
export class SpaceSurface{
 constructor(){this.reset();}
 reset(){this.key='';this.maskStamp=null;this.runs=null;this.base=[];this.rows=[];this.seeded=false;}
 prepare(ctx,c){
  const font=Math.max(7,Math.min(11,c.height*.0115)),key=[c.width,c.height,c.lang,...c.cards.map(x=>x.id+':'+x.value)].join('|');if(this.key===key)return;this.key=key;this.font=font;this.row=font*.99;this.seeded=false;
  const tokens=[];for(const card of c.cards){tokens.push(String(card.value)+' ',...words(card.label+' · '+card.scope+' '+(card.yearText||card.year)+' / ',c.lang));}if(!tokens.length)return;
  const unique=[...new Set(tokens)],canvas=document.createElement('canvas'),paint=canvas.getContext('2d'),size=64,stride=96;paint.font=`300 ${size}px ${family(c.lang)}`;
  let x=4,y=2;const sprites=new Map();for(const text of unique){const width=Math.min(2000,Math.ceil(paint.measureText(text).width)+5);if(x+width>2048){x=4;y+=stride;}sprites.set(text,{text,x,y,width,height:stride,advance:Math.max(font*.24,(width-5)/size*font+font*.03)});x+=width+3;}
  canvas.width=2048;canvas.height=y+stride+2;paint.font=`300 ${size}px ${family(c.lang)}`;paint.fillStyle='#ededeb';paint.textBaseline='middle';
  for(const s of sprites.values()){paint.direction=c.lang==='ar'?'rtl':'ltr';paint.textAlign=c.lang==='ar'?'right':'left';paint.fillText(s.text,s.x+(c.lang==='ar'?s.width-3:0),s.y+stride*.5,s.width-5);}
  this.atlas=canvas;this.sprites=sprites;this.rows=[];
  for(let y=-c.height*.18+font*.6,index=0;y<c.height*1.18+font;y+=this.row,index++){const lane={y,index,items:[]};let x=-c.width*.18,n=index*7;while(x<c.width*1.18){const sprite=sprites.get(tokens[n++%tokens.length]);lane.items.push({baseX:x,basePoint:{x,y},x,y,scale:1,sprite});x+=sprite.advance;}this.rows.push(lane);}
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
  const focus={x:centre,y:mask?(top+bottom)*.5:c.height*.5},dt=Number.isFinite(c.dt)?Math.max(0,c.dt):0,follow=this.seeded?(dt?1-Math.exp(-dt/.055):0):1;
  const bands=Array.from({length:Math.ceil(c.height)},()=>[]);
  if(mask&&!pressure.done)for(const run of this.runs){
   const y0=squeezeVoid({x:centre,y:c.g.y+(run.y+dy)*c.g.height},centre,c.height,c.progress).y,y1=y0+run.h*c.g.height*pressure.heightScale;
   for(const [a,b]of run.spans){const left=squeezeVoid(pointToScreen({x:b+dx,y:run.y+dy},c.g),centre,c.height,c.progress).x,right=squeezeVoid(pointToScreen({x:a+dx,y:run.y+dy},c.g),centre,c.height,c.progress).x;
    for(let y=Math.max(0,Math.floor(y0));y<Math.min(c.height,Math.ceil(y1));y++)bands[y].push([clamp(left,0,c.width),clamp(right,0,c.width)]);}}
  const cache=new Map();
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=1;
  for(const lane of this.rows)for(const glyph of lane.items){
   const target=spaceLens(glyph.basePoint,focus,c.progress,c.width,2.8*pressure.pressure),s=glyph.sprite,rawFactor=this.font/64*target.scale,rawWidth=s.width*rawFactor,rawHeight=s.height*rawFactor;
   const band=Math.round(target.y/4)*4,extent=Math.ceil(rawHeight*.34),key=band+':'+extent;let obstacles=cache.get(key);
   if(!obstacles){const spans=[];for(let y=Math.max(0,band-extent);y<Math.min(c.height,band+extent+1);y++)spans.push(...bands[y]);const intervals=mergeSpaceIntervals(spans,1.5);obstacles={intervals,line:spaceLine(intervals,c.width)};cache.set(key,obstacles);}
   const flow=spaceTextPosition(target.x,rawWidth,obstacles.intervals,c.width,obstacles.line),scale=target.scale*flow.scale;
   glyph.x+=(flow.x-glyph.x)*follow;glyph.y+=(target.y-glyph.y)*follow;glyph.scale+=(scale-glyph.scale)*follow;
   const factor=this.font/64*glyph.scale,w=s.width*factor,h=s.height*factor;if(glyph.x+w<0||glyph.x>c.width||glyph.y+h*.5<0||glyph.y-h*.5>c.height)continue;
   ctx.drawImage(this.atlas,s.x,s.y,s.width,s.height,glyph.x,glyph.y-h*.5,w,h);
  }
  ctx.restore();this.seeded=true;this.done=pressure.done;
 }
}
