import {maskContours} from './person-contour.js?v=5.17.0';

// CSS-pixel hand coordinates; a body pose or segmentation mask is never needed.
export function breatheHandMatch(hands=[],width=1280,height=720){
 const visible=hands.filter(h=>h&&h.observed!==false&&h.present!==false&&(h.visibility??1)>.4&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&h.x>width*.06&&h.x<width*.94&&h.y>height*.08&&h.y<height*.92);
 const open=visible.filter(h=>!h.fist&&!h.pinch&&(h.open??0)>.7&&h.landmarks?.length===21&&h.landmarks.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>width*.015&&p.x<width*.985&&p.y>height*.015&&p.y<height*.985)&&Math.hypot(h.landmarks[0].x-h.landmarks[9].x,h.landmarks[0].y-h.landmarks[9].y)>Math.min(width,height)*.035);
 return {ready:open.length>0,score:open.length?1:visible.length?.5:0,joints:[]};
}
function palmMask(ctx,hand){
 const p=hand.landmarks,span=Math.max(25,Math.hypot(p[0].x-p[9].x,p[0].y-p[9].y));
 ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 const indices=[0,1,2,5,9,13,17],first=p[indices[0]],last=p[indices.at(-1)];ctx.moveTo((first.x+last.x)/2,(first.y+last.y)/2);
 for(let i=0;i<indices.length;i++){const a=p[indices[i]],b=p[indices[(i+1)%indices.length]];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}ctx.closePath();ctx.fill();
 for(const chain of [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]])for(let j=0;j<3;j++){
  ctx.lineWidth=span*(chain[0]===1?.24:.20)*(1-j*.12);ctx.beginPath();ctx.moveTo(p[chain[j]].x,p[chain[j]].y);ctx.lineTo(p[chain[j+1]].x,p[chain[j+1]].y);ctx.stroke();
 }
}
export class HandAlignment{
 constructor(){this.reset();}
 reset(){this.mix=0;this.opacity=0;this.lastTrace=-Infinity;this.loops=[];this.maskCanvas=null;}
 draw(ctx,c,hands=[]){
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
  this.mix+=((c.alignment?.ready?1:0)-this.mix)*(1-Math.exp(-Math.max(0,c.dt||0)/.12));
  const now=c.now??c.time*1000,seen=hands.filter(h=>h.landmarks?.length===21&&(h.visibility??1)>.3);
  this.opacity+=((seen.length?1:0)-this.opacity)*(1-Math.exp(-Math.max(0,c.dt||0)/.12));if(!seen.length&&this.opacity<.01)this.loops=[];
  if(seen.length&&now-this.lastTrace>=1000/30){
   this.maskCanvas??=document.createElement('canvas');const layer=this.maskCanvas,w=512,h=Math.round(w*c.height/c.width),scale=w/c.width;
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}const paint=layer.getContext('2d',{willReadFrequently:true});paint.setTransform(scale,0,0,scale,0,0);paint.clearRect(0,0,c.width,c.height);
   for(const hand of seen)palmMask(paint,hand);const rgba=paint.getImageData(0,0,w,h).data,field=new Float32Array(w*h);for(let i=0;i<field.length;i++)field[i]=rgba[i*4+3]/255;
   this.loops=maskContours(field,w,h);this.lastTrace=now;
  }
  ctx.globalAlpha=this.opacity;ctx.strokeStyle=`rgb(${Math.round(255-202*this.mix)},${Math.round(255-16*this.mix)},${Math.round(255-121*this.mix)})`;ctx.lineWidth=4.5+3*this.mix;ctx.lineCap='round';ctx.lineJoin='round';
  for(const loop of this.loops){const points=loop.map(p=>({x:p.x*c.width,y:p.y*c.height})),first=points[0],last=points.at(-1);ctx.beginPath();ctx.moveTo((first.x+last.x)/2,(first.y+last.y)/2);for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}ctx.closePath();ctx.stroke();}
  ctx.restore();
 }
}
