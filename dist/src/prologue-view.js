import {prologueCopy,PROLOGUE_LOCALES,prologueLanguage} from './prologue-copy.js?v=5.14.0';
import {ChapterSprites} from './chapter-view.js?v=5.14.0';

const NS='http://www.w3.org/2000/svg',sides=['front','back','right','left','top','bottom'];
function node(doc,tag,className){const element=doc.createElement(tag);if(className)element.className=className;return element;}
function svg(doc,tag,attributes){const element=doc.createElementNS(NS,tag);for(const [key,value]of Object.entries(attributes))element.setAttribute(key,String(value));return element;}
function setText(element,value){if(element.textContent!==value)element.textContent=value;}
export function prologueGridCells({from=1,to=from,mix=1,width,height,count=64}){
 const p=Math.max(0,Math.min(1,mix)),cells=[],parents=from*from;
 const slot=(index,columns)=>{let x=0,y=0;for(let level=0;level<Math.log2(columns);level++){const q=(index>>(level*2))&3;x=x*2+(q&1);y=y*2+(q>>1);}return {x,y};};
 if(from===to||p<=.10){
  const squeeze=from===to?1:1-.08*Math.sin(p/.1*Math.PI/2);
  for(let i=0;i<Math.min(count,parents);i++){const old=slot(i,from);cells.push({index:i,columns:from,x:(old.x+.5)*width/from,y:(old.y+.5)*height/from,width:width/from*squeeze,height:height/from*squeeze,alpha:1,scale:squeeze});}return cells;
 }
 const u=(p-.10)/.90,c=1.25,q=1+(c+1)*(u-1)**3+c*(u-1)**2,scale=.62+.38*(1-(1-u)**3),alpha=Math.max(0,Math.min(1,(q-.45)/.30));
 for(let i=0;i<Math.min(count,to*to);i++){
  const parent=slot(i%parents,from),next=slot(i,to),ox=(parent.x+.5)*width/from,oy=(parent.y+.5)*height/from,tx=(next.x+.5)*width/to,ty=(next.y+.5)*height/to;
  cells.push({index:i,columns:to,x:ox+(tx-ox)*q,y:oy+(ty-oy)*q,width:width/to*scale,height:height/to*scale,alpha,scale});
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
  this.onResize=()=>{this.clearGrid();this.fitValue();this.fitStory();};this.doc.defaultView?.addEventListener('resize',this.onResize);this.doc.fonts?.addEventListener?.('loadingdone',this.onResize);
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
   setText(this.sizer,snapshot.fullText||'');setText(this.readable,snapshot.fullText||'');this.fitStory();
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
 fitStory(){
  if(!this.sizer?.textContent||!this.story?.style)return;const view=this.doc.defaultView,w=this.root.clientWidth||view?.innerWidth||1280,h=this.root.clientHeight||view?.innerHeight||720,available=Math.max(80,Math.min(h*.64,h-216));let size=Math.min(68,Math.max(28,w*.041));
  this.story.style.fontSize=size+'px';for(let attempt=0;attempt<12&&this.sizer.getBoundingClientRect().height>available&&size>16;attempt++){size=Math.max(16,size*.9);this.story.style.fontSize=size+'px';}
 }
 clearGrid(){for(const sprites of this.gridCache.values())for(const sprite of [sprites.number,sprites.label,sprites.meta]){sprite.canvas.width=1;sprite.canvas.height=1;}this.gridCache.clear();}
 drawGrid(snapshot){
  const view=this.doc.defaultView,width=this.root.clientWidth||view?.innerWidth||1280,height=this.root.clientHeight||view?.innerHeight||720,ratio=Math.min(view?.devicePixelRatio||1,2),ctx=this.gridContext;
  if(this.grid.width!==Math.round(width*ratio)||this.grid.height!==Math.round(height*ratio)){this.grid.width=Math.round(width*ratio);this.grid.height=Math.round(height*ratio);this.clearGrid();}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);const value=String(snapshot.fact?.value||'');
  const facts=snapshot.gridFacts||[snapshot.fact],from=snapshot.gridFrom||1,to=snapshot.gridTo||from,mix=snapshot.gridMix??1;
  this.label.hidden=this.citation.hidden=true;
  const wrap=(text,size,maxWidth)=>{ctx.font=`400 ${size}px "Helvetica Neue",Helvetica,Arial,"Noto Sans Arabic",sans-serif`;const units=/^(zh|ja|ko)$/.test(this.language)?Array.from(text):text.split(/\s+/),join=/^(zh|ja|ko)$/.test(this.language)?'':' ',lines=[];let line='';for(const unit of units){const next=line?line+join+unit:unit;if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=unit;}else line=next;}if(line)lines.push(line);return lines;};
  for(const cell of prologueGridCells({from,to,mix,width,height,count:facts.length})){
   if(cell.alpha<=0)continue;const fact=facts[cell.index],target=cell.columns,cw=width/target,ch=height/target,key=fact.id+':'+cell.index+':'+target;
   let sprites=this.gridCache.get(key);
   if(!sprites){
    let size=Math.min(ch*.40,cw*.30);ctx.font=`300 ${size}px Helvetica,Arial`;size=Math.min(size,size*cw*.88/Math.max(1,ctx.measureText(fact.value).width));
    let labelSize=Math.max(9,Math.min(26,ch*.12)),lines=wrap(String(fact.label),labelSize,cw*.88);while(lines.length*labelSize*1.2>ch*.34&&labelSize>7){labelSize*=.9;lines=wrap(String(fact.label),labelSize,cw*.88);}const label=this.rasterizer.raster(lines,{size:labelSize,lineHeight:labelSize*1.2,language:this.language,weight:400,ratio,color:'#ddd',tracking:0});
    const number=this.rasterizer.raster([String(fact.value)],{size,language:this.language,ratio,color:'#fff',tracking:-.035});
    const meta=this.rasterizer.raster([String(fact.year)+' · '+String(fact.source).split(' · ')[0].split('/')[0].trim()],{size:Math.max(7,Math.min(13,ch*.085)),language:this.language,ratio,color:'#888',tracking:0});
    sprites={number,label,meta,labelHeight:lines.length*labelSize*1.2,canvas:number.canvas};this.gridCache.set(key,sprites);
   }
   const scale=cell.width/cw;ctx.save();ctx.globalAlpha=cell.alpha;ctx.translate(cell.x,cell.y);ctx.scale(scale,scale);
   const draw=(sprite,y)=>ctx.drawImage(sprite.canvas,sprite.x,sprite.y+y,sprite.width,sprite.height);
   draw(sprites.number,target===1?0:-ch*.20);draw(sprites.label,target===1?ch*.25:ch*.12);draw(sprites.meta,ch*.43);ctx.restore();
  }

 }
 setProgress(progress=0,active=false){this.continueButton.dataset.dwelling=String(!!active||progress>0);this.continueButton.style.setProperty('--gesture-progress',String(Math.max(0,Math.min(1,progress||0))));}
 destroy(){this.doc.defaultView?.removeEventListener('resize',this.onResize);this.doc.fonts?.removeEventListener?.('loadingdone',this.onResize);this.clearGrid();}
}
