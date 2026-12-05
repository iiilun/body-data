import {HoldPlatform,platformPoint,platformProject} from './hold-platform.js?v=6.3.1';
import {createNumeralSolid} from './numeral-solid.js?v=6.3.1';
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class HoldSurface{
 constructor(){this.model=new HoldPlatform();this.cache=new Map();this.labels=new Map();}
 reset(){this.model.reset();this.labels.clear();this.seeded=false;}
 solid(b,lang){const key=b.value+'|'+lang;if(!this.cache.has(key))this.cache.set(key,createNumeralSolid(b.value,lang));return this.cache.get(key);}
 warm(cards,lang){let index=0;const schedule=fn=>typeof requestIdleCallback==='function'?requestIdleCallback(fn,{timeout:300}):setTimeout(fn,16),next=()=>{if(index>=cards.length)return;this.solid(cards[index++],lang);schedule(next);};schedule(next);}
 label(ctx,b,width,lang){const key=[b.label,width,lang].join('|');if(this.labels.has(key))return this.labels.get(key);ctx.font=`400 10px ${font}`;const cjk=/[\u2e80-\u9fff]/.test(b.label),units=cjk?[...b.label]:String(b.label).split(/\s+/),join=cjk?'':' ';let line='',lines=[];for(const word of units){const next=line?line+join+word:word;if(ctx.measureText(next).width>width&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);lines=lines.slice(0,2);this.labels.set(key,lines);return lines;}
 draw(ctx,c){
  const model=this.model,tilt=c.phoneControl?c.tilt||{x:0,z:0}:this.previewTilt(c);
  if(c.demo&&c.elapsed>0&&!this.seeded){this.seeded=true;for(let t=0;t<Math.min(25,c.elapsed);t+=1/60)model.update(1/60,tilt,c.cards);}
  model.update(c.dt,tilt,c.cards);const project=(x,y,z)=>platformProject(platformPoint(x,y,z,model.tilt),c.width,c.height);
  ctx.save();ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=true;
  const shadow=ctx.createRadialGradient(c.width*.5,c.height*.80,5,c.width*.5,c.height*.80,c.width*.34);shadow.addColorStop(0,'#00000012');shadow.addColorStop(1,'#00000000');ctx.fillStyle=shadow;ctx.fillRect(0,0,c.width,c.height);
  let layer=1;const faces=[],face=(points,color,texture=null)=>{const ps=points.map(p=>project(...p));faces.push({ps,color,texture,layer,depth:ps.reduce((sum,p)=>sum+p.depth,0)/ps.length});};
  face([[-1,-.085,-1],[1,-.085,-1],[1,-.085,1],[-1,-.085,1]],'#17191b');face([[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],'#f4f4f1');face([[-1,0,1],[1,0,1],[1,-.085,1],[-1,-.085,1]],'#282a2c');face([[1,0,-1],[1,0,1],[1,-.085,1],[1,-.085,-1]],'#494b4d');
  for(const b of model.bodies){
   layer=b.fallen&&b.y<0?0:2;const solid=this.solid(b,c.lang),x=b.x,z=b.z,y=b.y,h=b.h/2,w=b.w/2,d=b.d/2;
   // Only glyph ink is extruded. Spaces, counters and the area around the
   // numeral remain transparent; no rectangular face is ever painted.
   face([[x-w,y+h,z-d],[x+w,y+h,z-d],[x+w,y-h,z-d],[x-w,y-h,z-d]],null,solid.back);
   for(const loop of solid.contours)for(let i=0;i<loop.length;i++){
    const a=loop[i],q=loop[(i+1)%loop.length],ax=x+(a.u-.5)*b.w,ay=y+(.5-a.v)*b.h,bx=x+(q.u-.5)*b.w,by=y+(.5-q.v)*b.h,dx=q.u-a.u,dy=q.v-a.v,normal=Math.hypot(dx,dy)||1,light=clamp(.34+.26*(dx*.65-dy*.45)/normal,.15,.65),grey=Math.round(255*light);
    face([[ax,ay,z-d],[bx,by,z-d],[bx,by,z+d],[ax,ay,z+d]],`rgb(${grey},${grey+2},${grey+5})`);
   }
   face([[x-w,y+h,z+d],[x+w,y+h,z+d],[x+w,y-h,z+d],[x-w,y-h,z+d]],null,solid.front);
  }
  faces.sort((a,b)=>a.layer-b.layer||a.depth-b.depth);
  for(const f of faces){const p=f.ps;if(f.texture){this.quad(ctx,f.texture,p);continue;}ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(let i=1;i<4;i++)ctx.lineTo(p[i].x,p[i].y);ctx.closePath();ctx.fillStyle=f.color;ctx.fill();}
  const bounds=model.bodies.filter(b=>!b.fallen).map(b=>{const p=project(b.x,b.y-b.h/2-.018,b.z+b.d/2),corners=[project(b.x-b.w/2,b.y-b.h/2,b.z+b.d/2),project(b.x+b.w/2,b.y+b.h/2,b.z+b.d/2)],right=project(b.x+b.w/2,b.y,b.z),left=project(b.x-b.w/2,b.y,b.z);return {b,p,width:Math.round(clamp(Math.abs(right.x-left.x)*1.25,90,210)),left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.min(...corners.map(p=>p.y)),bottom:Math.max(...corners.map(p=>p.y))};}).sort((a,b)=>b.p.depth-a.p.depth);
  const used=new Set(),captions=[],overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#555';ctx.direction=c.lang==='ar'?'rtl':'ltr';
  for(const item of bounds){const {b,p,width}=item;ctx.font=`400 10px ${font}`;const lines=this.label(ctx,b,width,c.lang),rect={left:p.x-width/2,right:p.x+width/2,top:p.y,bottom:p.y+lines.length*12};
   const obscured=b.y>1.4||used.has(b.cardId)||captions.some(other=>overlap(rect,other))||bounds.some(other=>other!==item&&other.p.depth>p.depth+.02&&overlap(rect,other));const target=obscured?0:1;if(!obscured){used.add(b.cardId);captions.push(rect);}b.labelAlpha=b.labelAlpha===undefined?target:b.labelAlpha+(target-b.labelAlpha)*(1-Math.exp(-Math.max(0,c.dt)/.18));if(b.labelAlpha<.01)continue;ctx.globalAlpha=b.labelAlpha*.72;for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],p.x,p.y+i*12);
  }
  ctx.globalAlpha=1;ctx.fillStyle='#111';ctx.textAlign='left';ctx.font=`400 ${clamp(c.height*.016,11,15)}px ${font}`;ctx.fillText('HOLD',c.width*.045,c.height*.06);ctx.restore();
 }
 quad(ctx,img,p){
  // Subdivide the plane to keep perspective typography crisp during tilt.
  const n=4,at=(u,v)=>({x:p[0].x*(1-u)*(1-v)+p[1].x*u*(1-v)+p[2].x*u*v+p[3].x*(1-u)*v,y:p[0].y*(1-u)*(1-v)+p[1].y*u*(1-v)+p[2].y*u*v+p[3].y*(1-u)*v});
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,a=at(u,v),b=at(u+1/n,v),d=at(u,v+1/n),e=at(u+1/n,v+1/n);ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(e.x,e.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.clip();ctx.transform((b.x-a.x)*n/img.width,(b.y-a.y)*n/img.width,(d.x-a.x)*n/img.height,(d.y-a.y)*n/img.height,a.x-(b.x-a.x)*i-(d.x-a.x)*j,a.y-(b.y-a.y)*i-(d.y-a.y)*j);ctx.drawImage(img,0,0);ctx.restore();}
 }
 previewTilt(c){const hands=[...(c.hands||[])].filter(h=>h.observed!==false).sort((a,b)=>a.x-b.x);if(hands.length>=2)return {x:clamp((hands[0].y-hands[1].y)*1.4,-.55,.55),z:0};return c.demo?{x:Math.sin(c.elapsed*.6)*.08,z:Math.cos(c.elapsed*.45)*.04}:{x:0,z:0};}
}
