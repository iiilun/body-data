import {DataEarth} from './earth-model.js?v=6.3.1';
import {locales} from './i18n.js?v=5.18.1';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
const family=lang=>lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':font;
const number=(value,lang)=>new Intl.NumberFormat(locales[lang]||locales.en,{maximumFractionDigits:2}).format(value);
const valueOf=card=>String(card?.value??'');
export const airNumber=card=>valueOf(card).match(/\p{N}[\p{N}.,٫٬ \u00a0\u202f]*/u)?.[0]?.replace(/\s/gu,'')||'0';
export function admitAirNumbers(particles,card,width){if(!card)return;for(const p of particles){if(p.wrapped&&p.entrySide==='left')p.admitted=false;if(!p.admitted&&p.x>=-40&&p.x<width*.12){p.factId=card.id;p.admitted=true;}}}

export const concentrationCards=cards=>cards.filter(card=>Number.isFinite(card.concentrationUgM3)&&card.concentrationUgM3>0);
export const impactCards=cards=>cards.filter(card=>card.dataRole==='global-impact'&&!card.archived&&card.id&&card.label);

function wrap(ctx,text,width){
 const cjk=/[\u2e80-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(text),units=cjk?[...text]:String(text).split(/\s+/),join=cjk?'':' ',lines=[];let line='';
 for(const word of units){const next=line?line+join+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);return lines;
}

// Typography is rasterised once per language/viewport. Each visible atom then
// needs only one atlas draw; the field never creates thousands of live text nodes.
export class BreatheSurface{
 constructor(){this.globe=new DataEarth();this.key='';this.density=.65;this.layouts=new Map();}
 reset(){this.globe.reset();this.key='';this.density=.65;this.started=false;this.seeded=false;this.lastHand=null;this.layouts.clear();}
 prepare(ctx,c){
  const cards=c.cards||[],key=[c.width,c.height,c.lang,...cards.map(card=>[card.id,card.value,card.label,card.scope,card.yearText].join('|'))].join(':');
  if(key===this.key)return;this.key=key;this.layouts.clear();
  const base=clamp(c.height*.011,7,10),ratio=Math.min(2,ctx.getTransform?.().a||1),atoms=[];
  for(const card of impactCards(cards))atoms.push({text:airNumber(card),cardId:card.id});
  if(!atoms.length)atoms.push({text:'',cardId:'none'});
  const canvas=document.createElement('canvas');canvas.width=2048*ratio;canvas.height=Math.max(64,atoms.length*Math.ceil(base*2.2))*ratio;
  const paint=canvas.getContext('2d');paint.scale(ratio,ratio);paint.font=`400 ${base}px ${family(c.lang)}`;paint.textBaseline='middle';paint.fillStyle='#edf0f0';
  let x=4,y=4;const stride=Math.ceil(base*2.0),sprites=[];
  for(const atom of atoms){
   const width=Math.min(2000,Math.ceil(paint.measureText(atom.text).width)+8);if(x+width>2048){x=4;y+=stride;}
   paint.direction=/[\u0600-\u06ff]/.test(atom.text)?'rtl':'ltr';paint.textAlign=paint.direction==='rtl'?'right':'left';paint.fillText(atom.text,x+(paint.direction==='rtl'?width-4:4),y+stride*.5);
   sprites.push({...atom,x:x*ratio,y:y*ratio,width:width*ratio,height:stride*ratio,drawWidth:width,drawHeight:stride});x+=width+3;
  }
  const haze=document.createElement('canvas');haze.width=canvas.width;haze.height=canvas.height;const hc=haze.getContext('2d');hc.filter=`blur(${2.5*ratio}px)`;hc.drawImage(canvas,0,0);
  this.atlas={canvas,haze,sprites,ratio};
  this.references=impactCards(cards).sort((a,b)=>(a.activityPriority??2)-(b.activityPriority??2));
  this.spriteById=new Map(sprites.map(sprite=>[sprite.cardId,sprite]));
  this.baseFont=base;
 }
 reference(time){
  const list=this.references||[];if(!list.length)return {current:null,previous:null,blend:1};
  const position=Math.max(0,time)/11,index=Math.floor(position),phase=(position-index)*11,blend=index===0?1:ease(phase/1.6);
  const opacity=Math.min(index===0?1:ease(phase/.65),ease((11-phase)/.50));
  return {current:list[index%list.length],previous:index?list[(index-1)%list.length]:null,blend,opacity};
 }
 densityFor(){return .82;}
 anchorLayout(ctx,c,card){
  const key=[card.id,c.width,c.height,c.lang].join(':');if(this.layouts.has(key))return this.layouts.get(key);
  const value=valueOf(card),preferred=clamp(c.height*.09,44,90);
  ctx.font=`300 ${preferred}px ${family(c.lang)}`;const size=Math.min(preferred,preferred*c.width*.78/Math.max(1,ctx.measureText(value).width));
  const labelSize=clamp(c.height*.020,13,18);ctx.font=`400 ${labelSize}px ${family(c.lang)}`;
  const labels=wrap(ctx,card.fieldLabel||card.label||'',Math.min(c.width*.74,880)).slice(0,3),meta=String(card.scope||'')+' · '+String(card.yearText||card.year||'');
  const total=size+14+labels.length*(labelSize+5)+18,top=Math.min(c.height*.83,c.height-24-total);
  const layout={value,size,labelSize,labels,meta,top};this.layouts.set(key,layout);return layout;
 }
 paintAnchor(ctx,c,card,opacity){
  if(!card||opacity<=.001)return;const layout=this.anchorLayout(ctx,c,card),cx=c.width*.5,top=layout.top;
  ctx.save();ctx.translate(0,(1-opacity)*6);ctx.globalAlpha=opacity;ctx.textAlign='center';ctx.textBaseline='top';ctx.direction=c.lang==='ar'?'rtl':'ltr';ctx.fillStyle='#f5f6f3';ctx.font=`300 ${layout.size}px ${family(c.lang)}`;ctx.fillText(layout.value,cx,top);
  const metaY=top+layout.size+14;ctx.font=`400 ${clamp(c.height*.016,10,13)}px ${family(c.lang)}`;ctx.fillStyle='#777';ctx.fillText(layout.meta,cx,metaY+layout.labels.length*(layout.labelSize+5)+4);
  ctx.font=`400 ${layout.labelSize}px ${family(c.lang)}`;ctx.fillStyle='#9aa3a2';for(let i=0;i<layout.labels.length;i++)ctx.fillText(layout.labels[i],cx,metaY+i*(layout.labelSize+5));
  ctx.restore();
 }
 draw(ctx,c,hands=[]){
  this.prepare(ctx,c);const dt=Number.isFinite(c.dt)?Math.max(0,c.dt):0,reference=this.reference(c.elapsed||0);
  let power=c.phoneControl||c.demo?c.blow||0:0;
  // Gesture backup remains available without restoring a person layer.
  if(!c.phoneControl&&!c.demo){const hand=hands.find(h=>h.observed!==false&&!h.fist);if(hand&&this.lastHand&&dt>0)power=clamp(Math.hypot(hand.x-this.lastHand.x,hand.y-this.lastHand.y)/dt/1800,0,.7);this.lastHand=hand?{x:hand.x,y:hand.y}:null;}
  if(c.demo&&!this.seeded&&c.elapsed>0){this.seeded=true;for(let t=0;t<Math.min(45,c.elapsed);t+=1/60)this.globe.update(1/60,0,reference.current?.id);}
  this.globe.update(dt,power,reference.current?.id);
  const {canvas,haze,sprites}=this.atlas,w=c.width,h=c.height,cx=w*.5,cy=h*(h<600?.38:.41),r=Math.max(20,Math.min(w*.37,h*(h<600?.30:.34)));
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=true;
  const shade=ctx.createRadialGradient(cx-r*.35,cy-r*.42,r*.07,cx,cy,r);shade.addColorStop(0,'#181a1c');shade.addColorStop(.68,'#090a0c');shade.addColorStop(1,'#010102');
  ctx.fillStyle=shade;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffffff15';ctx.lineWidth=.8;ctx.stroke();
  const particles=this.globe.positions();particles.sort((a,b)=>a.z-b.z);
  for(const p of particles){
   const q=p.x*p.x+p.y*p.y;if(p.z<0&&q<1)continue;if(q<1&&p.z<Math.sqrt(Math.max(0,1-q))-.018)continue;
   const sprite=this.spriteById.get(p.factId)||sprites[0];if(!sprite)continue;
   const perspective=1+p.z*.045,scale=(.56+.44*clamp(p.z,0,1))*Math.min(1.1,h/800)*(1+Math.min(p.lift,.9)*.24),dw=sprite.drawWidth*scale,dh=sprite.drawHeight*scale,x=cx+p.x*r*perspective,y=cy-p.y*r*perspective;
   if(p.lift>.08){ctx.globalAlpha=Math.min(.24,p.lift*.18);ctx.drawImage(haze,sprite.x,sprite.y,sprite.width,sprite.height,x-dw*.9,y-dh*.9,dw*1.8,dh*1.8);}
   ctx.globalAlpha=p.lift>.08?clamp(.42+p.z*.08,.24,.70):clamp(.18+.64*Math.max(0,p.z),.12,.95);
   ctx.drawImage(canvas,sprite.x,sprite.y,sprite.width,sprite.height,x-dw*.5,y-dh*.5,dw,dh);
  }
  this.paintAnchor(ctx,c,reference.current,(reference.opacity??1)*.94);ctx.restore();
 }
}
