import {HoldPlatform,platformPoint,platformProject} from './hold-platform.js?v=6.3.0';
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class HoldSurface{
 constructor(){this.model=new HoldPlatform();this.cache=new Map();}
 reset(){this.model.reset();this.cache.clear();this.seeded=false;}
 texture(b,lang){const key=[b.value,b.label,lang].join('|');if(this.cache.has(key))return this.cache.get(key);const canvas=document.createElement('canvas');canvas.width=640;canvas.height=260;const p=canvas.getContext('2d');p.fillStyle='#0d0e10';p.fillRect(0,0,640,260);p.fillStyle='#fff';p.font=`400 100px ${font}`;const size=Math.min(100,570/Math.max(1,p.measureText(b.value).width)*100);p.font=`400 ${size}px ${font}`;p.textAlign='center';p.textBaseline='middle';p.fillText(b.value,320,94);p.font=`400 40px ${font}`;const units=/[\u2e80-\u9fff]/.test(b.label)?[...b.label]:String(b.label).split(' '),sep=units[0]?.length===1?'':' ';let line='',lines=[];for(const unit of units){const trial=line?line+sep+unit:unit;if(p.measureText(trial).width>580&&line){lines.push(line);line=unit;}else line=trial;}lines.push(line);for(let i=0;i<Math.min(2,lines.length);i++)p.fillText(lines[i],320,168+i*46);this.cache.set(key,canvas);return canvas;}
 draw(ctx,c){
  const model=this.model,tilt=c.phoneControl?c.tilt||{x:0,z:0}:this.previewTilt(c);
  if(c.demo&&c.elapsed>0&&!this.seeded){this.seeded=true;for(let t=0;t<Math.min(25,c.elapsed);t+=1/60)model.update(1/60,tilt,c.cards);}
  model.update(c.dt,tilt,c.cards);const project=(x,y,z)=>platformProject(platformPoint(x,y,z,model.tilt),c.width,c.height);
  ctx.save();ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=true;
  const shadow=ctx.createRadialGradient(c.width*.5,c.height*.80,5,c.width*.5,c.height*.80,c.width*.34);shadow.addColorStop(0,'#00000015');shadow.addColorStop(1,'#00000000');ctx.fillStyle=shadow;ctx.fillRect(0,0,c.width,c.height);
  let layer=1;const faces=[],face=(points,color,texture=null)=>{const ps=points.map(p=>project(...p));faces.push({ps,color,texture,layer,depth:ps.reduce((sum,p)=>sum+p.depth,0)/ps.length});};
  face([[-1,-.085,-1],[1,-.085,-1],[1,-.085,1],[-1,-.085,1]],'#17191b');face([[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],'#f4f4f1');face([[-1,0,1],[1,0,1],[1,-.085,1],[-1,-.085,1]],'#282a2c');face([[1,0,-1],[1,0,1],[1,-.085,1],[1,-.085,-1]],'#494b4d');
  for(const b of model.bodies){layer=b.fallen&&b.y<0?0:2;const x=b.x,z=b.z,y=b.y,h=b.h/2,w=b.w/2,d=b.d/2;
   face([[x-w,y-h,z-d],[x+w,y-h,z-d],[x+w,y-h,z+d],[x-w,y-h,z+d]],'#101113');
   face([[x-w,y+h,z+d],[x+w,y+h,z+d],[x+w,y-h,z+d],[x-w,y-h,z+d]],'#33363a');
   face([[x+w,y+h,z-d],[x+w,y+h,z+d],[x+w,y-h,z+d],[x+w,y-h,z-d]],'#55595d');
   face([[x-w,y+h,z-d],[x+w,y+h,z-d],[x+w,y+h,z+d],[x-w,y+h,z+d]],'#101113',this.texture(b,c.lang));
  }
  faces.sort((a,b)=>a.layer-b.layer||a.depth-b.depth);
  for(const f of faces){const p=f.ps;ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(let i=1;i<4;i++)ctx.lineTo(p[i].x,p[i].y);ctx.closePath();ctx.fillStyle=f.color;ctx.fill();if(f.texture)this.quad(ctx,f.texture,p);else{ctx.strokeStyle='#11111125';ctx.lineWidth=.6;ctx.stroke();}}
  ctx.fillStyle='#111';ctx.textAlign='left';ctx.font=`400 ${clamp(c.height*.016,11,15)}px ${font}`;ctx.fillText('HOLD',c.width*.045,c.height*.06);ctx.restore();
 }
 quad(ctx,img,p){
  // Subdivide the plane to keep perspective typography crisp during tilt.
  const n=4,at=(u,v)=>({x:p[0].x*(1-u)*(1-v)+p[1].x*u*(1-v)+p[2].x*u*v+p[3].x*(1-u)*v,y:p[0].y*(1-u)*(1-v)+p[1].y*u*(1-v)+p[2].y*u*v+p[3].y*(1-u)*v});
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,a=at(u,v),b=at(u+1/n,v),d=at(u,v+1/n),e=at(u+1/n,v+1/n);ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(e.x,e.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.clip();ctx.transform((b.x-a.x)*n/img.width,(b.y-a.y)*n/img.width,(d.x-a.x)*n/img.height,(d.y-a.y)*n/img.height,a.x-(b.x-a.x)*i-(d.x-a.x)*j,a.y-(b.y-a.y)*i-(d.y-a.y)*j);ctx.drawImage(img,0,0);ctx.restore();}
 }
 previewTilt(c){const hands=[...(c.hands||[])].filter(h=>h.observed!==false).sort((a,b)=>a.x-b.x);if(hands.length>=2)return {x:clamp((hands[0].y-hands[1].y)*1.4,-.55,.55),z:0};return c.demo?{x:Math.sin(c.elapsed*.6)*.08,z:Math.cos(c.elapsed*.45)*.04}:{x:0,z:0};}
}
