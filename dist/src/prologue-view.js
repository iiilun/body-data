import {prologueCopy,PROLOGUE_LOCALES,prologueLanguage} from './prologue-copy.js?v=5.13.0';
import {ChapterSprites} from './chapter-view.js?v=5.13.0';

const NS='http://www.w3.org/2000/svg',sides=['front','back','right','left','top','bottom'];
function node(doc,tag,className){const element=doc.createElement(tag);if(className)element.className=className;return element;}
function svg(doc,tag,attributes){const element=doc.createElementNS(NS,tag);for(const [key,value]of Object.entries(attributes))element.setAttribute(key,String(value));return element;}
function setText(element,value){if(element.textContent!==value)element.textContent=value;}
export function prologueGridCells({from=1,to=from,mix=1,width,height,parentSize=1,childSize=1}){
 const clamp=value=>Math.max(0,Math.min(1,value)),smooth=value=>{const t=clamp(value);return t*t*(3-2*t);},progress=clamp(mix),cells=[];
 if(from!==to&&progress>.28&&progress<.31)return cells;
 const parent=from===to||progress<=.28,columns=parent?from:to,render=parent?'parent':'child',alpha=from===to?1:parent?1-smooth((progress-.12)/.16):smooth((progress-.31)/.22),scale=from===to?1:parent?1+(Math.max(.6,childSize/parentSize)-1)*smooth(progress/.28):.88+.12*smooth((progress-.31)/.69);
 for(let row=0;row<columns;row++)for(let column=0;column<columns;column++){
  cells.push({left:column*width/columns,top:row*height/columns,width:width/columns,height:height/columns,x:(column+.5)*width/columns,y:parent&&columns===1?height*.36:(row+.5)*height/columns,scale,alpha,render});
 }
 return cells;
}

export class PrologueView{
 constructor(root){
  this.root=root;this.doc=root.ownerDocument;root.classList.add('prologue');root.dataset.phase='idle';this.key=null;
  this.brand=node(this.doc,'p','prologue-brand');this.brand.textContent='BODY / DATA';
  this.content=node(this.doc,'div','prologue-content');this.fact=node(this.doc,'div','prologue-fact');
  this.grid=node(this.doc,'canvas','prologue-grid');this.grid.setAttribute('aria-hidden','true');this.gridContext=this.grid.getContext('2d',{alpha:false});this.gridCache=new Map();this.rasterizer=new ChapterSprites(this.doc);
  this.value=node(this.doc,'div','prologue-value');this.value.dir='auto';this.label=node(this.doc,'p','prologue-label');
  this.citation=node(this.doc,'p','prologue-citation');this.source=node(this.doc,'a');this.source.target='_blank';this.source.rel='noopener noreferrer';this.year=node(this.doc,'span');this.citation.append(this.source,this.year);this.fact.append(this.grid,this.value,this.label,this.citation);
  this.story=node(this.doc,'div','prologue-story');this.sizer=node(this.doc,'p','prologue-story-sizer');this.sizer.setAttribute('aria-hidden','true');
  this.typed=node(this.doc,'p','prologue-story-text');this.typed.setAttribute('aria-hidden','true');this.readable=node(this.doc,'p','prologue-readable');this.readable.setAttribute('aria-live','polite');this.readable.setAttribute('aria-atomic','true');this.story.append(this.sizer,this.typed,this.readable);this.content.append(this.fact,this.story);
  this.continueButton=this.makeContinue();this.progress=node(this.doc,'div','prologue-progress');this.progress.setAttribute('aria-hidden','true');this.meter=node(this.doc,'i');this.progress.append(this.meter);
  root.replaceChildren(this.brand,this.content,this.continueButton,this.progress);
  this.measure=this.doc.createElement('canvas').getContext('2d');
  this.onResize=()=>{this.clearGrid();this.fitValue();};this.doc.defaultView?.addEventListener('resize',this.onResize);this.doc.fonts?.addEventListener?.('loadingdone',this.onResize);
 }
 makeContinue(){
  const button=node(this.doc,'button','gesture-cube-button prologue-continue');button.id='prologue-continue';button.type='button';button.hidden=true;button.dataset.gestureTarget='prologue-continue';
  const stage=node(this.doc,'span','gesture-control-stage');stage.setAttribute('aria-hidden','true');const cube=node(this.doc,'span','gesture-action-cube');
  for(const side of sides){const face=node(this.doc,'span','gesture-action-face gesture-action-face--'+side),icon=svg(this.doc,'svg',{viewBox:'0 0 32 32','aria-hidden':'true'});icon.classList.add('prologue-continue-icon');icon.append(svg(this.doc,'path',{d:'M5 16h22M18 7l9 9-9 9'}));face.append(icon);cube.append(face);}stage.append(cube);
  const ring=svg(this.doc,'svg',{viewBox:'0 0 88 88','aria-hidden':'true'});ring.classList.add('gesture-control-progress');
  for(const name of ['gesture-control-track','gesture-control-meter']){const circle=svg(this.doc,'circle',{cx:44,cy:44,r:39,pathLength:1});circle.classList.add(name);ring.append(circle);}button.append(stage,ring);return button;
 }
 start(snapshot){this.key=null;this.setProgress(0,false);return this.update(snapshot);}
 update(snapshot){
  if(!snapshot)return;
  const language=prologueLanguage(snapshot.language),copy=prologueCopy[language],phase=snapshot.phase;this.language=language;this.lastSnapshot=snapshot;
  this.root.lang=PROLOGUE_LOCALES[language];this.root.dir=snapshot.rtl?'rtl':'ltr';this.root.dataset.phase=phase;this.root.dataset.reducedMotion=String(!!snapshot.reducedMotion);this.root.setAttribute('aria-label',copy.title);
  this.continueButton.setAttribute('aria-label',copy.continue);this.continueButton.hidden=!snapshot.ready;
  this.fact.hidden=phase!=='fact';this.story.hidden=!['story','ready'].includes(phase);this.brand.hidden=phase==='fact';this.content.style.opacity=String(snapshot.opacity??1);this.meter.style.width=Math.max(0,Math.min(1,snapshot.progress||0))*100+'%';this.progress.style.opacity=String(phase==='fact'?snapshot.gridOpacity??1:1);
  this.label.style.opacity=this.citation.style.opacity=String(snapshot.captionOpacity??1);this.root.dataset.gridCount=String(snapshot.gridCount||1);
  if(this.key!==snapshot.phaseKey){
   this.key=snapshot.phaseKey;
   if(snapshot.fact){this.clearGrid();setText(this.value,snapshot.fact.value);setText(this.label,snapshot.fact.label);setText(this.source,snapshot.fact.source);this.source.href=snapshot.fact.url;setText(this.year,' · '+snapshot.fact.year);this.fitValue();}
   setText(this.sizer,snapshot.fullText||'');setText(this.readable,snapshot.fullText||'');
  }
  setText(this.typed,snapshot.visibleText||'');if(phase==='fact')this.drawGrid(snapshot);return snapshot;
 }
 fitValue(){
  if(!this.measure||!this.value.textContent)return;
  const view=this.doc.defaultView,width=this.root.clientWidth||view?.innerWidth||1280,height=this.root.clientHeight||view?.innerHeight||720;
  const preferred=Math.min(height*.43,width*.255,400),padding=Math.max(24,Math.min(64,width*.05)),family=this.language==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,sans-serif';
  this.measure.font=`300 ${preferred}px ${family}`;const measured=this.measure.measureText(this.value.textContent).width;
  this.root.style.setProperty('--prologue-value-size',Math.min(preferred,preferred*(width-padding*2)/Math.max(1,measured))+'px');if(this.lastSnapshot?.phase==='fact')this.drawGrid(this.lastSnapshot);
 }
 clearGrid(){for(const sprite of this.gridCache.values()){sprite.canvas.width=1;sprite.canvas.height=1;}this.gridCache.clear();}
 drawGrid(snapshot){
  const view=this.doc.defaultView,width=this.root.clientWidth||view?.innerWidth||1280,height=this.root.clientHeight||view?.innerHeight||720,ratio=Math.min(view?.devicePixelRatio||1,2),ctx=this.gridContext;
  if(this.grid.width!==Math.round(width*ratio)||this.grid.height!==Math.round(height*ratio)){this.grid.width=Math.round(width*ratio);this.grid.height=Math.round(height*ratio);this.clearGrid();}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);const value=String(snapshot.fact?.value||'');
  const sprite=columns=>{
   if(this.gridCache.has(columns))return this.gridCache.get(columns);
   const preferred=columns===1?Math.min(height*.43,width*.255,400):height/columns*.84,family=this.language==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,sans-serif';this.measure.font=`300 ${preferred}px ${family}`;
   const size=Math.min(preferred,preferred*(width/columns*.93)/Math.max(1,this.measure.measureText(value).width)),render=this.rasterizer.raster([value],{size,language:this.language,ratio,color:'#fff',tracking:-.045});render.size=size;this.gridCache.set(columns,render);return render;
  };
  const paint=(render,x,y,alpha=1,scale=1)=>{if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(scale,scale);ctx.drawImage(render.canvas,render.x,render.y,render.width,render.height);ctx.restore();};
  const from=snapshot.gridFrom||1,to=snapshot.gridTo||from,mix=snapshot.gridMix??1,parent=sprite(from);
  if(from===to){paint(parent,width*.5,height*.36);return;}
  const child=sprite(to);
  // The complete parent grid leaves before the complete child grid appears.
  // Whole glyphs stay at regular cell centres throughout: no moving fragments,
  // overlapping generations or quadrant cuts can manufacture malformed values.
  for(const cell of prologueGridCells({from,to,mix,width,height,parentSize:parent.size,childSize:child.size})){
   paint(cell.render==='parent'?parent:child,cell.x,cell.y,cell.alpha,cell.scale);
  }
 }
 setProgress(progress=0,active=false){this.continueButton.dataset.dwelling=String(!!active||progress>0);this.continueButton.style.setProperty('--gesture-progress',String(Math.max(0,Math.min(1,progress||0))));}
 destroy(){this.doc.defaultView?.removeEventListener('resize',this.onResize);this.doc.fonts?.removeEventListener?.('loadingdone',this.onResize);this.clearGrid();}
}
