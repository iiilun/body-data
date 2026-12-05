const clamp=x=>x>=1-1e-10?1:x<=1e-10?0:x;
const ease=x=>{const t=clamp(x);return t*t*t*(10+t*(-15+6*t));};
export const BRAND_ENTRY_DURATION=4.8;
export function brandEntranceFrame(time,{reducedMotion=false}={}){
 const t=Math.max(0,Number.isFinite(time)?time:0);
 if(reducedMotion)return {dot:0,line:1,square:1,turn:1,recentre:1,opacity:1};
 return {dot:1-ease((t-.3)/.55),line:ease((t-.3)/.95),square:ease((t-1.25)/1.05),turn:ease((t-2.5)/1.5),recentre:ease((t-1.65)/1.1),opacity:1};
}
