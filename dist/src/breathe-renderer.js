import {BreatheFlow} from './breathe-flow.js?v=5.11.1';
import {locales} from './i18n.js?v=5.11.1';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
const family=lang=>lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':font;
const number=(value,lang)=>new Intl.NumberFormat(locales[lang]||locales.en,{maximumFractionDigits:2}).format(value);
const valueOf=card=>String(card?.value??'');
export const concentrationCards=cards=>cards.filter(card=>Number.isFinite(card.concentrationUgM3)&&card.concentrationUgM3>0);

function wrap(ctx,text,width){
 const cjk=/[\u2e80-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(text),units=cjk?[...text]:String(text).split(/\s+/),join=cjk?'':' ',lines=[];let line='';
 for(const word of units){const next=line?line+join+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);return lines;
}

// Typography is rasterised once per language/viewport. Each visible atom then
// needs only one atlas draw; the field never creates thousands of live text nodes.
export class BreatheSurface{
 constructor(){this.flow=new BreatheFlow();this.key='';this.density=.65;this.layouts=new Map();}
 reset(){this.flow.reset();this.key='';this.density=.65;this.started=false;this.layouts.clear();}
 prepare(ctx,c){
  const cards=c.cards||[],key=[c.width,c.height,c.lang,...cards.map(card=>[card.id,card.value,card.label,card.scope,card.yearText].join('|'))].join(':');
  if(key===this.key)return;this.key=key;this.layouts.clear();this.flow.resize(c.width,c.height,Math.round(clamp(c.width*c.height/1080,680,1250)));
  const base=clamp(c.height*.015,10,13),ratio=Math.min(2,ctx.getTransform?.().a||1),atoms=[];
  for(const card of concentrationCards(cards)){
   // Keep the measured value and its location together, rather than scattering
   // long repeated indicator phrases over neighbouring figures.
   const pieces=[valueOf(card)+' · '+String(card.scope||''),'PM2.5 · '+String(card.yearText||card.year||'')];
   for(const text of pieces)if(text.trim())atoms.push({text,cardId:card.id});
  }
  if(!atoms.length)atoms.push({text:'PM2.5',cardId:'none'});
  const canvas=document.createElement('canvas');canvas.width=2048*ratio;canvas.height=Math.max(64,Math.ceil(atoms.length/12)*Math.ceil(base*2.2))*ratio;
  const paint=canvas.getContext('2d');paint.scale(ratio,ratio);paint.font=`400 ${base}px ${family(c.lang)}`;paint.textBaseline='middle';paint.fillStyle='#edf0f0';
  let x=4,y=4;const stride=Math.ceil(base*2.0),sprites=[];
  for(const atom of atoms){
   const width=Math.min(510,Math.ceil(paint.measureText(atom.text).width)+8);if(x+width>2048){x=4;y+=stride;}
   paint.direction=/[\u0600-\u06ff]/.test(atom.text)?'rtl':'ltr';paint.textAlign=paint.direction==='rtl'?'right':'left';paint.fillText(atom.text,x+(paint.direction==='rtl'?width-4:4),y+stride*.5);
   sprites.push({...atom,x:x*ratio,y:y*ratio,width:width*ratio,height:stride*ratio,drawWidth:width,drawHeight:stride});x+=width+3;
  }
  this.atlas={canvas,sprites,ratio};
  const margin=c.width*.24,row=base*2.9,lines=Math.max(1,Math.floor(c.height/row));let serial=0;
  // Seed typographic material using actual measured run widths. It starts as
  // intentional readable ribbons and can subsequently separate in the wind.
  for(let line=0;line<lines&&serial<this.flow.particles.length;line++){
   let x=-margin+(line%3)*29;const y=(line+.5)*c.height/lines;
   while(x<c.width+margin&&serial<this.flow.particles.length){
    const p=this.flow.particles[serial],spriteIndex=serial%sprites.length,sprite=sprites[spriteIndex];p.spriteIndex=spriteIndex;p.dot=false;p.x=x;p.y=y+Math.sin(x/c.width*4.2+line*.21)*5;p.homeX=p.x;p.homeY=p.y;x+=sprite.drawWidth+27+line%3*5;serial++;
   }
  }
  for(let i=serial;i<this.flow.particles.length;i++)this.flow.particles[i].dot=true;
  const countries=concentrationCards(cards).sort((a,b)=>a.concentrationUgM3-b.concentrationUgM3);
  const order=countries.length?[0,countries.length-1,Math.floor(countries.length*.48),Math.floor(countries.length*.76),Math.floor(countries.length*.24)]:[];
  this.references=[...new Set(order)].map(i=>countries[i]);if(!this.references.length)this.references=cards.slice(0,1);
  this.guideline=cards.find(card=>card.pollutant==='PM2.5'&&!Number.isFinite(card.concentrationUgM3)&&card.id!==cards[0]?.id)||cards[1]||null;
  this.baseFont=base;
 }
 reference(time){
  const list=this.references||[];if(!list.length)return {current:null,previous:null,blend:1};
  const position=Math.max(0,time)/11,index=Math.floor(position),phase=(position-index)*11,blend=index===0?1:ease(phase/1.6);
  const opacity=Math.min(index===0?1:ease(phase/.65),ease((11-phase)/.50));
  return {current:list[index%list.length],previous:index?list[(index-1)%list.length]:null,blend,opacity};
 }
 densityFor(card,guideline){const value=card?.concentrationUgM3;return Number.isFinite(value)?clamp(.27+Math.log2(1+value/guideline)/4.1,.44,1):.65;}
 anchorLayout(ctx,c,card){
  const key=[card.id,c.width,c.height,c.lang].join(':');if(this.layouts.has(key))return this.layouts.get(key);
  const value=Number.isFinite(card.concentrationUgM3)?(card.estimated||valueOf(card).startsWith('≈')?'≈ ':'')+number(card.concentrationUgM3,c.lang):valueOf(card),preferred=clamp(Math.min(c.height*.25,c.width*.22),95,225);
  ctx.font=`300 ${preferred}px ${family(c.lang)}`;const size=Math.min(preferred,preferred*c.width*.78/Math.max(1,ctx.measureText(value).width));
  const labelSize=clamp(c.height*.020,13,18);ctx.font=`400 ${labelSize}px ${family(c.lang)}`;
  const labels=wrap(ctx,card.fieldLabel||card.label||'PM2.5',Math.min(c.width*.74,880)).slice(0,3),meta=(Number.isFinite(card.concentrationUgM3)?'µg/m³ · ':'')+String(card.scope||'')+' · '+String(card.yearText||card.year||'');
  const layout={value,size,labelSize,labels,meta};this.layouts.set(key,layout);return layout;
 }
 paintAnchor(ctx,c,card,opacity){
  if(!card||opacity<=.001)return;const layout=this.anchorLayout(ctx,c,card),cx=c.width*.5,top=c.height*.43-layout.size*.46;
  ctx.save();ctx.translate(0,(1-opacity)*6);ctx.globalAlpha=opacity;ctx.textAlign='center';ctx.textBaseline='top';ctx.direction=c.lang==='ar'?'rtl':'ltr';ctx.fillStyle='#f5f6f3';ctx.font=`300 ${layout.size}px ${family(c.lang)}`;ctx.fillText(layout.value,cx,top);
  const metaY=top+layout.size+14;ctx.font=`400 ${clamp(c.height*.021,14,18)}px ${family(c.lang)}`;ctx.fillStyle='#d3d7d6';ctx.fillText(layout.meta,cx,metaY);
  ctx.font=`400 ${layout.labelSize}px ${family(c.lang)}`;ctx.fillStyle='#9aa3a2';for(let i=0;i<layout.labels.length;i++)ctx.fillText(layout.labels[i],cx,metaY+31+i*(layout.labelSize+5));
  if(this.guideline&&Number.isFinite(card.concentrationUgM3)){
   const guidelineText=valueOf(this.guideline)+' · '+String(this.guideline.fieldLabel||this.guideline.label||'WHO')+' · '+String(this.guideline.yearText||this.guideline.year||'');
   ctx.font=`400 ${clamp(c.height*.016,11,13)}px ${family(c.lang)}`;ctx.fillStyle='#626e6c';const lines=wrap(ctx,guidelineText,Math.min(c.width*.74,880)).slice(0,2),y=metaY+36+layout.labels.length*(layout.labelSize+5);
   for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],cx,y+i*17);
  }
  ctx.restore();
 }
 draw(ctx,c,hands=[]){
  this.prepare(ctx,c);const dt=Number.isFinite(c.dt)?Math.max(0,c.dt):0;this.flow.update(dt,hands);
  const reference=this.reference(c.elapsed||0),guideline=c.rules?.breathe?.guidelineAnnualUgM3||5,target=this.densityFor(reference.previous,guideline)*(1-reference.blend)+this.densityFor(reference.current,guideline)*reference.blend;
  this.density+=(target-this.density)*(1-Math.exp(-dt/.65));if(!this.started){this.density=target;this.started=true;}
  const {canvas,sprites}=this.atlas,w=c.width,h=c.height;
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=true;
  for(const p of this.flow.particles){
   const sprite=sprites[p.spriteIndex??p.id%sprites.length],scale=1,dw=sprite.drawWidth*scale,dh=sprite.drawHeight*scale;
   if(p.x+dw<0||p.x>w||p.y+dh<0||p.y>h)continue;
   const q=((p.x-w*.5)/(w*.40))**2+((p.y-h*.49)/(h*.34))**2,quiet=ease((q-.22)/.70),visible=.18+.82*ease((this.density-p.seed+.12)/.24),alpha=(.10+p.depth*.38)*quiet*visible;
   ctx.globalAlpha=alpha;
   if(p.dot){ctx.globalAlpha*=.42;ctx.fillStyle='#d2dcda';ctx.fillRect(p.x,p.y,.55+p.depth*.35,.55+p.depth*.35);continue;}
   if(Math.abs(p.angle)<.035)ctx.drawImage(canvas,sprite.x,sprite.y,sprite.width,sprite.height,p.x,p.y,dw,dh);
   else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.drawImage(canvas,sprite.x,sprite.y,sprite.width,sprite.height,0,0,dw,dh);ctx.restore();}
  }
  // Only one statistic is ever drawn. The old figure fades out before the
  // next figure fades in, so changing context cannot create a double exposure.
  this.paintAnchor(ctx,c,reference.current,(reference.opacity??1)*.94);
  ctx.restore();
 }
}
