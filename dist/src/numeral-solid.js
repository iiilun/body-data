import {maskContours} from './person-contour.js?v=5.18.1';
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
const distance=(p,a,b)=>{const x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);};
function simplify(points,tolerance=.55){if(points.length<=3)return points;let far=0,index=0;for(let i=1;i<points.length-1;i++){const d=distance(points[i],points[0],points.at(-1));if(d>far){far=d;index=i;}}return far>tolerance?[...simplify(points.slice(0,index+1),tolerance).slice(0,-1),...simplify(points.slice(index),tolerance)]:[points[0],points.at(-1)];}
export function createNumeralSolid(value,lang='en'){
 const family=lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':font,source=document.createElement('canvas'),ctx=source.getContext('2d',{willReadFrequently:true});ctx.font=`600 144px ${family}`;source.width=Math.ceil(ctx.measureText(value).width)+48;source.height=240;ctx.font=`600 144px ${family}`;ctx.fillStyle='#141619';ctx.textBaseline='alphabetic';ctx.fillText(value,24,178);
 const data=ctx.getImageData(0,0,source.width,source.height).data;let x0=source.width,y0=source.height,x1=0,y1=0;for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++)if(data[(y*source.width+x)*4+3]>30){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0>x1){x0=y0=0;x1=y1=1;}
 const front=document.createElement('canvas');front.width=x1-x0+5;front.height=y1-y0+5;front.getContext('2d').drawImage(source,x0,y0,x1-x0+1,y1-y0+1,2,2,x1-x0+1,y1-y0+1);
 const back=document.createElement('canvas');back.width=front.width;back.height=front.height;const bc=back.getContext('2d');bc.drawImage(front,0,0);bc.globalCompositeOperation='source-in';bc.fillStyle='#73777d';bc.fillRect(0,0,back.width,back.height);
 const trace=document.createElement('canvas'),ratio=Math.min(1,300/front.width,96/front.height);trace.width=Math.max(8,Math.round(front.width*ratio));trace.height=Math.max(8,Math.round(front.height*ratio));const tc=trace.getContext('2d',{willReadFrequently:true});tc.drawImage(front,0,0,trace.width,trace.height);const rgba=tc.getImageData(0,0,trace.width,trace.height).data,mask=new Float32Array(trace.width*trace.height);for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3]/255;
 const contours=maskContours(mask,trace.width,trace.height).map(loop=>{const points=loop.map(p=>({x:p.x*trace.width,y:p.y*trace.height})),mid=Math.floor(points.length/2);return [...simplify(points.slice(0,mid+1)).slice(0,-1),...simplify([...points.slice(mid),points[0]]).slice(0,-1)].map(p=>({u:p.x/trace.width,v:p.y/trace.height}));});
 return {front,back,contours};
}
