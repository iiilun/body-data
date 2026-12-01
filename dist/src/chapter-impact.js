const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t);};

export const IMPACT_DROP_TIMING=Object.freeze({fall:.60,settle:1.40,caption:.82,captionFade:.28,duration:4,fade:.32});

// Offsets and shake amplitudes are fractions of viewport height; rotations are
// radians. The statistic starts at full size above the viewport, not as a zoom.
export function impactDrop(elapsed,{reducedMotion=false}={}){
 const raw=Number(elapsed),time=Number.isFinite(raw)?Math.max(0,raw):0,t=IMPACT_DROP_TIMING;
 const opacity=1-smooth((time-(t.duration-t.fade))/t.fade);
 if(reducedMotion)return {offsetY:0,scaleX:1,scaleY:1,rotation:0,shakeX:0,shakeY:0,shakeRotation:0,landed:true,captionOpacity:opacity,opacity};

 if(time<t.fall){
  const progress=clamp(time/t.fall,0,1),speed=progress*progress;
  return {offsetY:-1.65*(1-speed),scaleX:1-.035*speed,scaleY:1+.11*speed,rotation:-.045*(1-progress*.75),shakeX:0,shakeY:0,shakeRotation:0,landed:false,captionOpacity:0,opacity};
 }

 const impact=time-t.fall,settling=t.settle-t.fall,rest=impact>=settling;
 const tail=1-smooth((impact-(settling-.20))/.20),compression=rest?0:Math.exp(-impact*13)*Math.cos(impact*32)*tail;
 const bounce=rest?0:.09*Math.exp(-impact*6.5)*Math.sin(impact*Math.PI*8)*tail;
 const shake=rest?0:Math.exp(-impact*7.2)*tail;
 return {
  offsetY:bounce,
  scaleX:1+.08*compression,
  scaleY:1-.13*compression,
  rotation:rest?0:.018*Math.exp(-impact*9)*Math.sin(impact*Math.PI*10)*tail,
  shakeX:rest?0:.028*shake*Math.sin(impact*Math.PI*17.4+.9),
  shakeY:rest?0:.050*shake*Math.cos(impact*Math.PI*22),
  shakeRotation:rest?0:.0085*shake*Math.sin(impact*Math.PI*19.6+.6),
  landed:true,
  captionOpacity:smooth((time-t.caption)/t.captionFade)*opacity,
  opacity
 };
}
