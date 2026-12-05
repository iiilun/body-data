const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,p)=>a+(b-a)*p;
const smooth=x=>{const t=clamp(x);return t*t*t*(10+t*(-15+6*t));};
// Invert time as well as value: a Bezier's parameter is not elapsed progress.
function bezier(x1,y1,x2,y2){
 const sample=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
 return x=>{if(x<=0)return 0;if(x>=1)return 1;let low=0,high=1,t=x;for(let i=0;i<18;i++){const value=sample(t,x1,x2);if(value<x)low=t;else high=t;t=(low+high)/2;}return sample(t,y1,y2);};
}
const extend=bezier(.65,0,.20,1),sweep=bezier(.72,0,.18,1),reveal=bezier(.22,1,.36,1);
export const brandEntrySize=(width,height)=>Math.min(width*.58,height*.50,380);
export const BRAND_ENTRY_DURATION=3.65;
export const BRAND_HANDOFF_DURATION=1.05;
export function brandEntranceFrame(time,{reducedMotion=false}={}){
 const t=Math.max(0,Number.isFinite(time)?time:0);
 const line=reducedMotion?1:extend((t-.12)/.62),top=reducedMotion?1:extend((t-.55)/.72),bottom=reducedMotion?1:extend((t-.61)/.72),right=reducedMotion?1:extend((t-.82)/.60),turn=reducedMotion?1:sweep((t-1.17)/1.60),arc=Math.sin(Math.PI*turn);
 return {dot:1-line,line,square:Math.min(top,bottom,right),top,bottom,right,turn,recentre:smooth((t-.55)/.87),radius:8*(1-smooth(line)),pitch:-12*arc,roll:-4.5*arc,scale:1+.085*arc,lift:-10*arc,wordReveal:reducedMotion?1:reveal((t-1.72)/1.06),opacity:1};
}
export function brandHandoffFrame(progress,{width,height,size,target,reducedMotion=false}={}){
 const p=reducedMotion?1:smooth(progress),opacity=1-smooth((progress-.48)/.48);
 return {x:mix(width/2,target.x,p),y:mix(height/2,target.y,p),size:mix(size,target.size,p),pitch:target.pitch*p,yaw:-90+target.yaw*p,roll:target.roll*p,depth:-size*.5*(1-p),opacity};
}
