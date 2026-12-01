import {ChapterPile} from './chapter-pile.js?v=5.12.2';
import {locales,dictionary} from './i18n.js?v=5.12.2';
import {impactDrop} from './chapter-impact.js?v=5.12.2';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const FONT='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
const fontFamily=language=>language==='ar'?'"Noto Sans Arabic",Arial,sans-serif':FONT;
export const CHAPTER_OUTRO_TIMING=Object.freeze({label:2.5,pour:5.2,hold:1.5,drain:1.8});
const outroDuration=Object.values(CHAPTER_OUTRO_TIMING).reduce((a,b)=>a+b,0);
export function chapterGraphemes(text,language='en'){
 try{return [...new Intl.Segmenter(locales[language]||language,{granularity:'grapheme'}).segment(String(text))].map(part=>part.segment);}catch{return Array.from(String(text));}
}
// Percentages and ratios retain their symbols; count magnitudes remain counts.
export function numericToken(value){return String(value??'').match(/\p{N}[\p{N}\s.,\u066b\u066c\u00a0\u202f'’]*\p{N}|\p{N}/u)?.[0]?.trim()||'0';}
export function chapterNumber(card,language='en'){
 const value=card?.rawValue??(typeof card?.value==='number'?card.value:null);
 const number=(Number.isFinite(value)?new Intl.NumberFormat(locales[language]||locales.en,{maximumFractionDigits:2}).format(value):numericToken(card?.value)).replace(/\s/gu,'');
 const unit=typeof card?.unit==='object'?card.unit[language]||card.unit.en:card?.unit;
 const percent=card?.format==='percent'||unit==='%'||/[%٪]/u.test(String(card?.value||'')),ratio=card?.format==='ratio'||unit==='×'||String(card?.value||'').includes('×');
 return number+(percent?'%':ratio?'×':'');
}
export function chapterBidi(text,language){
 return language==='ar'?String(text).replace(/[A-Za-zµμ][A-Za-z0-9µμ.,\/³²+−-]*/gu,token=>'\u2066'+token+'\u2069'):String(text);
}

// Timelines use elapsed time rather than frame counts, and never turn a paused
// or invalid clock into skipped reading. The view owns only drawing and physics.
export class ChapterSequence{
 constructor({reducedMotion=false}={}){this.reducedMotion=reducedMotion;this.reset();}
 reset(){this.mode='idle';this.elapsed=0;this.duration=0;this.facts=[];this.text='';this.graphemes=[];return this.snapshot();}
 startIntro({text='',facts=[],language='en',scene=''}={}){
  this.mode='intro';this.scene=scene;this.language=language;this.elapsed=0;this.facts=facts.slice(0,1);this.text=String(text);this.graphemes=chapterGraphemes(this.text,language);
  const cjk=/^(zh|ja|ko)$/.test(language);this.typingDuration=this.reducedMotion?0:clamp(this.graphemes.length/(cjk?14:29),2.4,7.5);
  this.storyDuration=this.reducedMotion?clamp(this.graphemes.length/(cjk?14:29)+1.8,4.3,8.5):this.typingDuration+1.35;
  this.impactDuration=this.facts.length?4:0;this.duration=this.storyDuration+this.impactDuration;return this.snapshot();
 }
 startOutro({facts=[],language='en',scene=''}={}){this.mode='outro';this.scene=scene;this.language=language;this.elapsed=0;this.facts=facts.slice(0,2);this.duration=this.facts.length*outroDuration;return this.snapshot();}
 update(dt){const step=Number.isFinite(dt)?clamp(dt,0,.1):0;if(this.mode!=='idle')this.elapsed=Math.min(this.duration,this.elapsed+step);return this.snapshot();}
 snapshot(){
  const done=this.mode!=='idle'&&this.elapsed>=this.duration,base={mode:this.mode,scene:this.scene,language:this.language,elapsed:this.elapsed,duration:this.duration,progress:this.duration?clamp(this.elapsed/this.duration,0,1):0,done,index:0,count:this.facts.length,phase:'idle',localElapsed:0,phaseProgress:0,fact:this.facts[0]||null,reducedMotion:this.reducedMotion};
  if(this.mode==='intro'){
   if(this.elapsed<this.storyDuration){const progress=this.typingDuration?clamp(this.elapsed/this.typingDuration,0,1):1,count=this.reducedMotion?this.graphemes.length:Math.max(1,Math.ceil(this.graphemes.length*progress));return {...base,phase:'story',localElapsed:this.elapsed,phaseProgress:this.elapsed/this.storyDuration,visibleText:this.graphemes.slice(0,count).join(''),typedCount:count,typeDone:progress>=1,opacity:this.reducedMotion?1:1-smooth((this.elapsed-this.storyDuration+.25)/.25)};}
   const local=this.elapsed-this.storyDuration;
   return {...base,phase:done?'done':'impact',localElapsed:local,phaseProgress:this.impactDuration?clamp(local/this.impactDuration,0,1):1,...impactDrop(local,{reducedMotion:this.reducedMotion})};
  }
  if(this.mode==='outro'){
   const index=Math.min(Math.max(0,this.facts.length-1),Math.floor(this.elapsed/outroDuration)),local=this.elapsed-index*outroDuration,t=CHAPTER_OUTRO_TIMING;
   let phase='label',phaseStart=0,phaseDuration=t.label;
   if(local>=t.label+t.pour+t.hold){phase='drain';phaseStart=t.label+t.pour+t.hold;phaseDuration=t.drain;}
   else if(local>=t.label+t.pour){phase='hold';phaseStart=t.label+t.pour;phaseDuration=t.hold;}
   else if(local>=t.label){phase='pour';phaseStart=t.label;phaseDuration=t.pour;}
   return {...base,index,fact:this.facts[index]||null,phase:done?'done':phase,localElapsed:local,phaseElapsed:Math.max(0,local-phaseStart),phaseProgress:clamp((local-phaseStart)/phaseDuration,0,1)};
  }
  return base;
 }
}

function wrap(ctx,text,width,language){
 const cjk=/^(zh|ja|ko)$/.test(language),units=cjk?chapterGraphemes(text,language):String(text).split(/\s+/),join=cjk?'':' ',lines=[];let current='';
 for(const unit of units){const next=current?current+join+unit:unit;if(current&&ctx.measureText(next).width>width){lines.push(current);current=unit;}else current=next;}if(current)lines.push(current);return lines;
}
export function balancedCaption(ctx,text,width,language='en'){
 const value=String(text).trim(),greedy=wrap(ctx,value,width,language);if(value.length<=24&&greedy.length<=1)return greedy;
 const cjk=/^(zh|ja|ko)$/.test(language),units=cjk?chapterGraphemes(value,language):value.split(/\s+/),join=cjk?'':' ',count=Math.min(4,Math.max(2,greedy.length)),cache=new Map(),target=ctx.measureText(value).width/count;
 const segment=(a,b)=>{const key=a+':'+b;if(!cache.has(key)){const line=units.slice(a,b).join(join).trim();cache.set(key,{line,width:ctx.measureText(line).width});}return cache.get(key);};
 const memo=new Map();
 const solve=(start,left)=>{
  if(!left)return start===units.length?{cost:0,lines:[]}:null;
  const key=start+':'+left;if(memo.has(key))return memo.get(key);let best=null;
  for(let end=start+1;end<=units.length-left+1;end++){
   const part=segment(start,end);if(part.width>width)break;if(!part.line||/^[·•]|[·•]$/.test(part.line))continue;
   const next=solve(end,left-1);if(!next)continue;const cost=(part.width-target)**2+next.cost;
   if(!best||cost<best.cost)best={cost,lines:[part.line,...next.lines]};
  }
  memo.set(key,best);return best;
 };
 return solve(0,count)?.lines||greedy;
}
function unitOf(card,language){
 const value=String(typeof card?.unit==='object'?card.unit[language]||card.unit.en:card?.unit||(card?.format==='percent'?'%':card?.format==='ratio'?'×':''));
 return language==='en'&&/^[A-Za-z\s/]+$/.test(value)&&/[A-Za-z]{2}/.test(value)?value.toUpperCase():value;
}

// A repeated figure is shaped once, not once per body per animation frame.
// Ink bounds include overhangs and punctuation, while the origin stays at the
// exact text baseline used by the physical body.
export class ChapterSprites{
 constructor(doc){this.doc=doc;this.clear();}
 clear(){for(const sprite of [this.number,this.caption])if(sprite){sprite.canvas.width=1;sprite.canvas.height=1;}this.number=this.caption=null;this.key='';}
 raster(lines,{size,lineHeight=size,language='en',weight=300,tracking=-.055,color='#fff',ratio=1}={}){
  const canvas=this.doc.createElement('canvas'),ctx=canvas.getContext('2d'),drawn=lines.map(line=>chapterBidi(line,language));
  const configure=()=>{ctx.font=`${weight} ${size}px ${fontFamily(language)}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=language==='ar'?'rtl':'ltr';if('letterSpacing'in ctx)ctx.letterSpacing=language==='ar'?'0px':`${size*tracking}px`;ctx.fillStyle=color;};
  configure();let left=0,right=0,top=Infinity,bottom=-Infinity;
  drawn.forEach((line,index)=>{const m=ctx.measureText(line),y=(index-(drawn.length-1)/2)*lineHeight;left=Math.min(left,-(Number.isFinite(m.actualBoundingBoxLeft)?m.actualBoundingBoxLeft:m.width/2));right=Math.max(right,Number.isFinite(m.actualBoundingBoxRight)?m.actualBoundingBoxRight:m.width/2);top=Math.min(top,y-(Number.isFinite(m.actualBoundingBoxAscent)?m.actualBoundingBoxAscent:size*.8));bottom=Math.max(bottom,y+(Number.isFinite(m.actualBoundingBoxDescent)?m.actualBoundingBoxDescent:size*.3));});
  const padding=Math.max(3,Math.ceil(size*.05));left=Math.floor(left-padding);top=Math.floor((Number.isFinite(top)?top:-size*.8)-padding);right=Math.ceil(right+padding);bottom=Math.ceil((Number.isFinite(bottom)?bottom:size*.3)+padding);
  const width=Math.max(1,right-left),height=Math.max(1,bottom-top),resolution=Math.min(Math.max(1,ratio),2,4096/width,4096/height,Math.sqrt(2097152/(width*height)));
  canvas.width=Math.max(1,Math.ceil(width*resolution));canvas.height=Math.max(1,Math.ceil(height*resolution));ctx.setTransform(resolution,0,0,resolution,-left*resolution,-top*resolution);configure();
  drawn.forEach((line,index)=>ctx.fillText(line,0,(index-(drawn.length-1)/2)*lineHeight));
  return {canvas,x:left,y:top,width,height,ratio:resolution};
 }
 prepare({value,numberSize,labelLines,labelSize,lineHeight,language='en',color='#fff',ratio=1,width,height,fontEpoch=0,numberTracking=-.055,labelTracking=-.025}){
  const key=JSON.stringify([value,numberSize,labelLines,labelSize,lineHeight,language,color,ratio,width,height,fontEpoch,numberTracking,labelTracking]);if(key===this.key)return this;
  this.clear();this.key=key;
  this.number=this.raster([value],{size:numberSize,language:'en',tracking:numberTracking,color,ratio});
  this.caption=this.raster(labelLines,{size:labelSize,lineHeight,language,weight:400,tracking:labelTracking,color,ratio});return this;
 }
}

export class ChapterView{
 constructor(root,{reducedMotion=false,Matter=globalThis.Matter}={}){
  this.root=root;this.doc=root.ownerDocument;this.sequence=new ChapterSequence({reducedMotion});this.pile=new ChapterPile(Matter);this.reducedMotion=reducedMotion;this.preparedIndex=-1;this.fontEpoch=0;this.sprites=new ChapterSprites(this.doc);
  root.classList.add('chapter');this.canvas=this.doc.createElement('canvas');this.canvas.className='chapter-canvas';this.canvas.setAttribute('aria-hidden','true');this.readable=this.doc.createElement('p');this.readable.className='chapter-readable';this.readable.setAttribute('aria-live','polite');this.readable.setAttribute('aria-atomic','true');root.replaceChildren(this.canvas,this.readable);this.ctx=this.canvas.getContext('2d',{alpha:false});this.resize();this.doc.fonts?.addEventListener?.('loadingdone',()=>this.fontsChanged());
 }
 reset(){this.sequence.reset();this.pile.dispose?.();this.sprites.clear();this.pileLayout=null;this.preparedIndex=-1;this.announcementKey='';this.draw(this.sequence.snapshot());}
 startIntro(spec){this.spec={...spec,mode:'intro'};this.pile.dispose?.();this.sprites.clear();this.pileLayout=null;this.preparedIndex=-1;this.sequence.startIntro(spec);this.theme(spec);this.draw(this.sequence.snapshot());return this.sequence.snapshot();}
 startOutro(spec){this.spec={...spec,mode:'outro'};this.sprites.clear();this.preparedIndex=-1;this.sequence.startOutro(spec);this.theme(spec);this.preparePile(this.sequence.snapshot());this.draw(this.sequence.snapshot());return this.sequence.snapshot();}
 theme(spec){this.language=spec.language||'en';this.light=['hold','thirst'].includes(spec.scene);this.root.dataset.light=String(this.light);this.root.dir=this.language==='ar'?'rtl':'ltr';this.foreground=this.light?'#111':'#f8f8f5';this.background=this.light?'#fafaf8':'#000';}
 resize(){
  const view=this.doc.defaultView;this.width=Math.max(1,view?.innerWidth||this.root.clientWidth||1280);this.height=Math.max(1,view?.innerHeight||this.root.clientHeight||720);this.ratio=Math.min(view?.devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*this.ratio);this.canvas.height=Math.round(this.height*this.ratio);this.ctx.setTransform(this.ratio,0,0,this.ratio,0,0);this.preparedIndex=-1;this.sprites.clear();
  const snapshot=this.sequence.snapshot();if(snapshot.mode==='outro'&&snapshot.fact){this.preparePile(snapshot);this.rebuildPile(snapshot);}this.draw(snapshot);
 }
 type(size,weight=400,align='center',language=this.language,tracking=-.025){this.ctx.font=`${weight} ${size}px ${fontFamily(language)}`;this.ctx.textAlign=align;this.ctx.textBaseline='middle';this.ctx.direction=language==='ar'?'rtl':'ltr';if('letterSpacing'in this.ctx)this.ctx.letterSpacing=language==='ar'?'0px':`${size*tracking}px`;}
 storyLayout(){
  const ctx=this.ctx,w=this.width,h=this.height,width=w*.78;let size=clamp(Math.min(w*.045,h*.077),25,64),lines;
  for(let n=0;n<7;n++){this.type(size,400);lines=wrap(ctx,this.sequence.text,width,this.language);if(lines.length*size*(this.language==='ar'?1.5:1.28)<=h*.56)break;size*=.90;}
  return {size,lines,lineHeight:size*(this.language==='ar'?1.5:1.28),width};
 }
 preparePile(snapshot){
  if(!snapshot.fact||this.preparedIndex===snapshot.index)return;this.preparedIndex=snapshot.index;
  const ctx=this.ctx,w=this.width,h=this.height,card=snapshot.fact,value=chapterNumber(card,this.language),unit=unitOf(card,this.language),label=String(card.label||'')+(unit?' · '+unit:'');
  let actualLabelSize=clamp(Math.min(w*.027,h*.047),21,42),labelLines,lineHeight;
  for(let attempt=0;attempt<8;attempt++){this.type(actualLabelSize,400);labelLines=balancedCaption(ctx,label,w*.61,this.language);lineHeight=actualLabelSize*(this.language==='ar'?1.4:1.18);if(labelLines.length<=4&&labelLines.length*lineHeight<=h*.42)break;actualLabelSize*=.88;}
  const labelWidth=Math.min(w*.72,Math.max(80,...labelLines.map(line=>ctx.measureText(line).width)));
  let size=clamp(h*.105,52,100);this.type(size,300,'center','en',-.055);size=Math.min(size,size*w*.45/Math.max(1,ctx.measureText(value).width));size=Math.max(26,size);this.type(size,300,'center','en',-.055);
  this.pileLayout={value,label,labelLines,labelSize:actualLabelSize,lineHeight,labelWidth,fontSize:size};
  this.pile.reset({width:w,height:h,value,label,labelLines,fontSize:size,labelFontSize:actualLabelSize,lineHeight,labelWidth,measure:text=>{this.type(size,300,'center','en',-.055);return ctx.measureText(text).width;}});
  this.prepareSprites();
 }
 prepareSprites(){const layout=this.pileLayout;if(!layout)return;this.sprites.prepare({value:layout.value,numberSize:this.pile.fontSize||layout.fontSize,labelLines:layout.labelLines,labelSize:layout.labelSize,lineHeight:layout.lineHeight,language:this.language,color:this.foreground,ratio:this.ratio,width:this.width,height:this.height,fontEpoch:this.fontEpoch});}
 fontsChanged(){this.fontEpoch++;this.sprites.clear();this.prepareSprites();this.draw(this.sequence.snapshot());}
 rebuildPile(snapshot){if(this.reducedMotion)return;const t=CHAPTER_OUTRO_TIMING;for(let elapsed=t.label;elapsed<snapshot.localElapsed;elapsed+=1/60)this.pile.update(Math.min(1/60,snapshot.localElapsed-elapsed),{pour:elapsed<t.label+t.pour,release:elapsed>=t.label+t.pour+t.hold});}
 update(dt,{draw=true}={}){
  const snapshot=this.sequence.update(dt);this.root.dataset.mode=snapshot.mode;this.root.dataset.phase=snapshot.phase;this.root.dataset.fact=String(snapshot.index);
  if(snapshot.mode==='outro'&&snapshot.fact){this.preparePile(snapshot);if(!this.reducedMotion&&snapshot.phase!=='label'&&snapshot.phase!=='done')this.pile.update(Number.isFinite(dt)?clamp(dt,0,.1):0,{pour:snapshot.phase==='pour',release:snapshot.phase==='drain'});}
  if(draw)this.draw(snapshot);return snapshot;
 }
 seek(seconds){const spec=this.spec;if(!spec)return this.sequence.snapshot();if(spec.mode==='intro')this.startIntro(spec);else this.startOutro(spec);let remaining=Math.max(0,Math.min(Number(seconds)||0,this.sequence.duration));while(remaining>0){const step=Math.min(remaining,1/60);this.update(step,{draw:false});remaining-=step;}this.draw(this.sequence.snapshot());return this.sequence.snapshot();}
 capture(){this.draw(this.sequence.snapshot());const copy=this.doc.createElement('canvas');copy.width=this.canvas.width;copy.height=this.canvas.height;copy.getContext('2d').drawImage(this.canvas,0,0);return copy;}
 paintContext(card,{opacity=1}={}){
  if(!card||opacity<=.001)return;const ctx=this.ctx,w=this.width,h=this.height;ctx.save();ctx.globalAlpha=opacity;ctx.fillStyle=this.foreground;this.type(clamp(h*.019,12,15),400);ctx.globalAlpha*=.65;
  const context=[card.estimated?dictionary(this.language).estimated:null,card.scope,card.yearText||card.year].filter(Boolean).join(' · ');ctx.fillText(context,w*.5,h-83);
  this.type(clamp(h*.016,11,13),400);ctx.globalAlpha*=.76;const lines=wrap(ctx,String(card.source||''),w*.78,this.language).slice(0,2);lines.forEach((line,i)=>ctx.fillText(line,w*.5,h-57+i*15));ctx.restore();
 }
 paintStory(snapshot){
  const ctx=this.ctx,w=this.width,h=this.height,layout=this.storyLayout(),full=snapshot.typeDone,shown=chapterGraphemes(snapshot.visibleText||'',this.language);let remaining=shown.length;
  ctx.save();ctx.globalAlpha=snapshot.opacity??1;ctx.fillStyle=this.foreground;this.type(layout.size,400,this.language==='ar'?'right':'left');const x=this.language==='ar'?w*.89:w*.11,top=h*.47-layout.lines.length*layout.lineHeight*.5;
  const joinLength=/^(zh|ja|ko)$/.test(this.language)?0:1;
  layout.lines.forEach((line,i)=>{const units=chapterGraphemes(line,this.language),count=full?units.length:clamp(remaining,0,units.length);ctx.fillText(units.slice(0,count).join(''),x,top+i*layout.lineHeight+layout.lineHeight*.5);remaining-=units.length+joinLength;});ctx.restore();
  this.paintContext(snapshot.fact,{opacity:.7});
 }
 paintImpact(snapshot){
  const card=snapshot.fact;if(!card)return;const ctx=this.ctx,w=this.width,h=this.height,value=String(card.value??''),preferred=h*.66;
  this.type(preferred,300);const size=Math.min(preferred,preferred*w*.88/Math.max(1,ctx.measureText(value).width));ctx.save();ctx.globalAlpha=snapshot.opacity??1;ctx.translate(w*.5,h*.415+(snapshot.offsetY||0)*h);ctx.rotate(snapshot.rotation||0);ctx.scale(snapshot.scaleX??1,snapshot.scaleY??1);this.type(size,300);ctx.fillStyle=this.foreground;ctx.fillText(value,0,0);ctx.restore();
  ctx.save();ctx.globalAlpha=snapshot.captionOpacity??1;ctx.fillStyle=this.foreground;const labelSize=clamp(h*.034,20,32);this.type(labelSize,400);const lines=wrap(ctx,String(card.label||''),w*.78,this.language).slice(0,3);lines.forEach((line,i)=>ctx.fillText(chapterBidi(line,this.language),w*.5,h*.66+i*labelSize*1.2));ctx.restore();this.paintContext(card,{opacity:snapshot.captionOpacity??1});
 }
 paintOutro(snapshot){
  const ctx=this.ctx,w=this.width,h=this.height,layout=this.pileLayout;if(!layout)return;const entering=smooth((snapshot.localElapsed||0)/.28);
  const contextOpacity=this.reducedMotion?(snapshot.phase==='drain'?1-snapshot.phaseProgress:1):snapshot.phase==='label'?entering:snapshot.phase==='pour'?1-smooth(snapshot.phaseElapsed/.85):0;
  this.paintContext(snapshot.fact,{opacity:contextOpacity});
  if(this.reducedMotion){
   const card=snapshot.fact;ctx.save();ctx.globalAlpha=entering*(snapshot.phase==='drain'?1-snapshot.phaseProgress:1);ctx.fillStyle=this.foreground;
   if(snapshot.phase!=='label'){const preferred=h*.27;this.type(preferred,300,'center','en');const size=Math.min(preferred,preferred*w*.82/Math.max(1,ctx.measureText(layout.value).width));this.type(size,300,'center','en');ctx.fillText(layout.value,w*.5,h*.38);}
   this.type(layout.labelSize,400);const top=snapshot.phase==='label'?h*.47-layout.labelLines.length*layout.lineHeight*.5:h*.60;layout.labelLines.forEach((line,i)=>ctx.fillText(chapterBidi(line,this.language),w*.5,top+i*layout.lineHeight));ctx.restore();
  }else{
   ctx.save();ctx.globalAlpha=entering;ctx.fillStyle=this.foreground;
   for(const item of this.pile.renderItems??this.pile.items){const radius=Math.hypot(item.width,item.height)*.5;if(item.y-radius>h+80||item.y+radius<-120)continue;ctx.save();ctx.translate(item.x,item.y);ctx.rotate(item.angle||0);
    const sprite=item.kind==='label'?this.sprites.caption:this.sprites.number;if(sprite)ctx.drawImage(sprite.canvas,sprite.x,sprite.y,sprite.width,sprite.height);ctx.restore();
   }ctx.restore();
  }
 }
 draw(snapshot){
  const ctx=this.ctx,w=this.width,h=this.height;ctx.save();ctx.setTransform(this.ratio,0,0,this.ratio,0,0);ctx.fillStyle=this.background||'#000';ctx.fillRect(0,0,w,h);ctx.fillStyle=this.foreground||'#fff';
  const shaking=snapshot.mode==='intro'&&snapshot.phase==='impact',shakeX=shaking?(snapshot.shakeX||0)*h:0,shakeY=shaking?(snapshot.shakeY||0)*h:0,shakeRotation=shaking?snapshot.shakeRotation||0:0;
  this.screenShake(shakeX,shakeY,shakeRotation);ctx.translate(w*.5+shakeX,h*.5+shakeY);ctx.rotate(shakeRotation);ctx.translate(-w*.5,-h*.5);
  if(snapshot.mode==='intro'){if(snapshot.phase==='story')this.paintStory(snapshot);else this.paintImpact(snapshot);}
  else if(snapshot.mode==='outro'&&snapshot.fact)this.paintOutro(snapshot);
  if(snapshot.mode!=='idle'){ctx.globalAlpha=this.light ? .17 : .25;ctx.fillStyle=this.foreground;ctx.fillRect(w*.05,h-25,w*.90-48,2);ctx.globalAlpha=.95;ctx.fillRect(w*.05,h-25,(w*.90-48)*snapshot.progress,2);}
  ctx.restore();
  const key=[snapshot.mode,snapshot.phase,snapshot.index].join(':');if(key!==this.announcementKey){this.announcementKey=key;this.readable.textContent=snapshot.mode==='intro'&&snapshot.phase==='story'?this.sequence.text:[snapshot.fact?.value,snapshot.fact?.label,snapshot.fact?.scope,snapshot.fact?.yearText||snapshot.fact?.year].filter(Boolean).join(' · ');}
 }
 screenShake(x=0,y=0,rotation=0){
  const key=[x,y,rotation].join(':');if(key===this.shakeKey)return;this.shakeKey=key;
  const style=this.doc.documentElement.style;style.setProperty('--chapter-shake-x',x.toFixed(3)+'px');style.setProperty('--chapter-shake-y',y.toFixed(3)+'px');style.setProperty('--chapter-shake-angle',rotation.toFixed(6)+'rad');
 }
}
