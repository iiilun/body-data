import {clamp,pointToScreen} from './math.js?v=5.14.1';
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function spacePressure(progress){const p=smooth(((Number.isFinite(progress)?progress:0)-.04)/.92);return {pressure:p,widthScale:1-p,heightScale:1-p,done:p>=1};}
export function squeezeVoid(point,centre,bottom,progress){const p=spacePressure(progress);return {x:centre+(point.x-centre)*p.widthScale,y:bottom+(point.y-bottom)*p.heightScale};}
// A continuous lens enlarges type and its surrounding spacing together. The
// minimum local derivative keeps adjacent rows/words from crossing or jittering.
export function spaceLens(point,focus,progress,width){
 const dx=point.x-focus.x,dy=point.y-focus.y,r=Math.hypot(dx,dy)/(width*.22),strength=2.8*spacePressure(progress).pressure,exp=Math.exp(-r),stretch=1+strength*exp;
 return {x:focus.x+dx*stretch,y:focus.y+dy*stretch,scale:Math.max(.6,1+strength*exp*(1-r))};
}
const family=lang=>lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR",sans-serif';
const words=(text,lang)=>lang==='ar'?[String(text)]:/^(zh|ja)$/.test(lang)?Array.from(text):String(text).match(/\S+\s*/gu)||[];
// The person exists only as removed ink. No RGB image or coloured body is drawn.
export class SpaceSurface{
 constructor(){this.reset();}
 reset(){this.key='';this.maskStamp=null;this.source=null;this.base=[];this.rows=[];this.seeded=false;}
 prepare(ctx,c){
  const font=Math.max(7,Math.min(11,c.height*.0115)),key=[c.width,c.height,c.lang,...c.cards.map(x=>x.id+':'+x.value)].join('|');if(this.key===key)return;this.key=key;this.font=font;this.row=font*.99;this.seeded=false;
  const tokens=[];for(const card of c.cards){tokens.push(String(card.value)+' ',...words(card.label+' · '+card.scope+' '+(card.yearText||card.year)+' / ',c.lang));}if(!tokens.length)return;
  const unique=[...new Set(tokens)],canvas=document.createElement('canvas'),paint=canvas.getContext('2d'),size=64,stride=96;paint.font=`300 ${size}px ${family(c.lang)}`;
  let x=4,y=2;const sprites=new Map();for(const text of unique){const width=Math.min(2000,Math.ceil(paint.measureText(text).width)+5);if(x+width>2048){x=4;y+=stride;}sprites.set(text,{text,x,y,width,height:stride,advance:Math.max(font*.24,(width-5)/size*font+font*.03)});x+=width+3;}
  canvas.width=2048;canvas.height=y+stride+2;paint.font=`300 ${size}px ${family(c.lang)}`;paint.fillStyle='#ededeb';paint.textBaseline='middle';
  for(const s of sprites.values()){paint.direction=c.lang==='ar'?'rtl':'ltr';paint.textAlign=c.lang==='ar'?'right':'left';paint.fillText(s.text,s.x+(c.lang==='ar'?s.width-3:0),s.y+stride*.5,s.width-5);}
  this.atlas=canvas;this.sprites=sprites;this.rows=[];
  for(let y=-c.height*.18+font*.6,index=0;y<c.height*1.18+font;y+=this.row,index++){const lane={y,index,items:[]};let x=-c.width*.18,n=index*7;while(x<c.width*1.18){const sprite=sprites.get(tokens[n++%tokens.length]);lane.items.push({baseX:x,x,y,scale:1,sprite});x+=sprite.advance;}this.rows.push(lane);}
 }
 setMask(c){
  const mask=c.demo?c.previewMask:c.mask;if(!mask?.data||!mask.width||!mask.height)return null;
  const stamp=c.demo?'preview':mask.timestamp;if(this.maskStamp===stamp&&this.source)return mask;
  this.maskStamp=stamp;this.source??=document.createElement('canvas');this.source.width=mask.width;this.source.height=mask.height;const paint=this.source.getContext('2d'),pixels=paint.createImageData(mask.width,mask.height);
  for(let i=0;i<mask.data.length;i++){pixels.data[i*4]=pixels.data[i*4+1]=pixels.data[i*4+2]=255;pixels.data[i*4+3]=mask.data[i]?255:0;}paint.putImageData(pixels,0,0);
  const cols=64,rows=Math.max(24,Math.round(cols*mask.height/mask.width));this.base=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const sx=Math.min(mask.width-1,Math.floor((x+.5)/cols*mask.width)),sy=Math.min(mask.height-1,Math.floor((y+.5)/rows*mask.height));if(mask.data[sy*mask.width+sx])this.base.push({x:(x+.5)/cols,y:(y+.5)/rows});}return mask;
 }
 draw(ctx,c){
  this.prepare(ctx,c);if(!this.atlas)return;const mask=this.setMask(c),pose=c.pose||[],a=pose[11],b=pose[12],origin=c.demo?mask?.pose?.[11]&&{x:(mask.pose[11].x+mask.pose[12].x)/2,y:(mask.pose[11].y+mask.pose[12].y)/2}:mask?.origin;
  const current=a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:origin||{x:.5,y:.5},dx=origin?clamp(current.x-origin.x,-.25,.25):0,dy=origin?clamp(current.y-origin.y,-.2,.2):0,centre=pointToScreen(current,c.g).x;
  const pressure=spacePressure(c.progress);let top=c.height,bottom=0;
  if(mask)for(const point of this.base){const p=squeezeVoid(pointToScreen({x:point.x+dx,y:point.y+dy},c.g),centre,c.height,c.progress);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);}
  const focus={x:centre,y:mask?(top+bottom)*.5:c.height*.5},dt=Number.isFinite(c.dt)?Math.max(0,c.dt):0,follow=dt?1-Math.exp(-dt/.055):this.seeded?0:1;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=1;
  for(const lane of this.rows)for(const glyph of lane.items){
   const target=spaceLens({x:glyph.baseX,y:lane.y},focus,c.progress,c.width);
   glyph.x+=(target.x-glyph.x)*follow;glyph.y+=(target.y-glyph.y)*follow;glyph.scale+=(target.scale-glyph.scale)*follow;
   const s=glyph.sprite,factor=this.font/64*glyph.scale,w=s.width*factor,h=s.height*factor;if(glyph.x+w<0||glyph.x>c.width||glyph.y+h*.5<0||glyph.y-h*.5>c.height)continue;
   ctx.drawImage(this.atlas,s.x,s.y,s.width,s.height,glyph.x,glyph.y-h*.5,w,h);
  }
  if(mask&&this.source&&pressure.widthScale>.001&&pressure.heightScale>.001){ctx.save();ctx.globalCompositeOperation='destination-out';ctx.filter='blur(3px)';ctx.translate(centre,c.height);ctx.scale(pressure.widthScale,pressure.heightScale);ctx.translate(-centre,-c.height);ctx.translate(c.g.x+c.g.width,c.g.y);ctx.scale(-1,1);ctx.drawImage(this.source,dx*c.g.width,dy*c.g.height,c.g.width,c.g.height);ctx.restore();}
  ctx.restore();this.seeded=true;this.done=pressure.done;
 }
}
