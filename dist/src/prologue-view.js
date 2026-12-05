import {createFeltMark,FELT_INK,FELT_WORDMARK_PATH} from './felt-brand.js?v=6.0.0';
import {prologueCopy,PROLOGUE_LOCALES,prologueLanguage} from './prologue-copy.js?v=6.0.0';
import {aboutStories} from './felt-copy.js?v=6.1.3';
import {ChapterSprites} from './chapter-view.js?v=5.18.1';

const NS='http://www.w3.org/2000/svg',sides=['front','back','right','left','top','bottom'];
function node(doc,tag,className){const element=doc.createElement(tag);if(className)element.className=className;return element;}
function svg(doc,tag,attributes){const element=doc.createElementNS(NS,tag);for(const [key,value]of Object.entries(attributes))element.setAttribute(key,String(value));return element;}
function setText(element,value){if(element.textContent!==value)element.textContent=value;}
export function prologueGridCells({from=1,to=from,mix=1,width,height,count=64}){
 const p=Math.max(0,Math.min(1,mix)),cells=[],parents=from*from;
 const slot=(index,columns)=>{let x=0,y=0;for(let level=0;level<Math.log2(columns);level++){const q=(index>>(level*2))&3;x=x*2+(q&1);y=y*2+(q>>1);}return {x,y};};
 if(from===to||p===0){
  for(let i=0;i<Math.min(count,parents);i++){const old=slot(i,from);cells.push({index:i,columns:from,x:(old.x+.5)*width/from,y:(old.y+.5)*height/from,width:width/from,height:height/from,alpha:1,scale:1,layoutMix:1});}return cells;
 }
 const q=1-(1-p)**3,fade=Math.max(0,Math.min(1,(p-.32)/.50)),opacity=fade*fade*(3-2*fade);
 for(let i=0;i<Math.min(count,to*to);i++){
  const parent=slot(i%parents,from),next=slot(i,to),ox=(parent.x+.5)*width/from,oy=(parent.y+.5)*height/from,tx=(next.x+.5)*width/to,ty=(next.y+.5)*height/to,retained=i<parents,scale=retained?2-q:.96+.04*q;
  cells.push({index:i,columns:to,parentColumns:from,retained,layoutMix:q,x:ox+(tx-ox)*q,y:oy+(ty-oy)*q,width:width/to*scale,height:height/to*scale,alpha:retained?1:opacity,scale});
 }
 return cells;
}

export function prologueCellPlacement(sprites,{numberHeight,gap,labelHeight}){
 return {number:{x:-sprites.number.width/2,y:-sprites.number.height/2},label:{x:-sprites.label.width/2,y:numberHeight/2+gap},meta:{x:-sprites.meta.width/2,y:numberHeight/2+gap+labelHeight+gap}};
}

export class PrologueView{
 constructor(root){
  this.root=root;this.doc=root.ownerDocument;root.classList.add('prologue');root.dataset.phase='idle';this.key=null;
  this.brand=node(this.doc,'p','prologue-brand');this.brand.textContent='felt';
  this.content=node(this.doc,'div','prologue-content');this.fact=node(this.doc,'div','prologue-fact');
  this.grid=node(this.doc,'canvas','prologue-grid');this.grid.setAttribute('aria-hidden','true');this.gridContext=this.grid.getContext('2d',{alpha:false});this.gridCache=new Map();this.rasterizer=new ChapterSprites(this.doc);
  this.value=node(this.doc,'div','prologue-value');this.value.dir='auto';this.label=node(this.doc,'p','prologue-label');
  this.citation=node(this.doc,'p','prologue-citation');this.source=node(this.doc,'a');this.source.target='_blank';this.source.rel='noopener noreferrer';this.year=node(this.doc,'span');this.citation.append(this.source,this.year);this.fact.append(this.grid,this.value,this.label,this.citation);
  this.story=node(this.doc,'div','prologue-story');this.sizer=node(this.doc,'p','prologue-story-sizer');this.sizer.setAttribute('aria-hidden','true');
  this.typed=node(this.doc,'p','prologue-story-text');this.typed.setAttribute('aria-hidden','true');this.readable=node(this.doc,'p','prologue-readable');this.readable.setAttribute('aria-live','polite');this.readable.setAttribute('aria-atomic','true');this.story.append(this.sizer,this.typed,this.readable);this.content.append(this.fact,this.story);
  this.aboutCopy=node(this.doc,'div','felt-about-copy');this.aboutParagraphs=[node(this.doc,'p'),node(this.doc,'p')];this.aboutCredits=node(this.doc,'p','felt-about-credits');this.aboutCopy.append(...this.aboutParagraphs,this.aboutCredits);this.content.append(this.aboutCopy);
  this.continueButton=this.makeContinue();this.progress=node(this.doc,'div','prologue-progress');this.progress.setAttribute('aria-hidden','true');this.meter=node(this.doc,'i');this.progress.append(this.meter);
  this.aboutMark=createFeltMark('display',{document:this.doc});this.aboutMark.classList.add('about-mark');root.replaceChildren(this.brand,this.aboutMark,this.content,this.continueButton,this.progress);
  this.measure=this.doc.createElement('canvas').getContext('2d');
  this.onResize=()=>{this.clearGrid();this.fitValue();this.fitStory();this.fitAbout();};this.doc.defaultView?.addEventListener('resize',this.onResize);this.doc.fonts?.addEventListener?.('loadingdone',this.onResize);
 }
 makeContinue(){
  const button=node(this.doc,'button','gesture-cube-button prologue-continue');button.id='prologue-continue';button.type='button';button.hidden=true;button.dataset.gestureTarget='prologue-continue';
  const stage=node(this.doc,'span','gesture-control-stage');stage.setAttribute('aria-hidden','true');const cube=node(this.doc,'span','gesture-action-cube');
  for(const side of sides){const face=node(this.doc,'span','gesture-action-face gesture-action-face--'+side),icon=svg(this.doc,'svg',{viewBox:'0 0 32 32','aria-hidden':'true'});icon.classList.add('prologue-continue-icon');icon.append(svg(this.doc,'path',{d:'M5 16h22M18 7l9 9-9 9'}));face.append(icon);cube.append(face);}stage.append(cube);
  const ring=svg(this.doc,'svg',{viewBox:'0 0 88 88','aria-hidden':'true'});ring.classList.add('gesture-control-progress');
  for(const name of ['gesture-control-track','gesture-control-meter']){const circle=svg(this.doc,'circle',{cx:44,cy:44,r:39,pathLength:1});circle.classList.add(name);ring.append(circle);}button.append(stage,ring);return button;
 }
 start(snapshot,{kind='about'}={}){this.root.dataset.kind=kind;delete this.root.dataset.exiting;this.key=null;this.setProgress(0,false);return this.update(snapshot);}
 beginExit(){this.root.dataset.exiting='true';}
 capture(){
  const view=this.doc.defaultView,w=view.innerWidth,h=view.innerHeight,ratio=Math.min(view.devicePixelRatio||1,2),canvas=this.doc.createElement('canvas');canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  const mobile=w<=700,size=mobile?110:Math.min(310,Math.max(170,w*.23)),x=mobile?(w-size)/2:w*.1,y=mobile?h*.19-size/2:(h-size)/2;ctx.fillStyle=FELT_INK;ctx.save();ctx.translate(x,y);ctx.scale(size/224,size/224);for(const [bx,by,bw,bh]of [[24,0,176,16],[0,24,16,176],[208,24,16,176],[24,208,176,16]])ctx.fillRect(bx,by,bw,bh);ctx.translate(26,196);ctx.scale(.66,-.66);ctx.fill(new Path2D(FELT_WORDMARK_PATH));ctx.restore();return canvas;
 }

 update(snapshot){
  if(!snapshot)return;
  const language=prologueLanguage(snapshot.language),copy=prologueCopy[language],phase=snapshot.phase;this.language=language;this.lastSnapshot=snapshot;
  this.root.lang=PROLOGUE_LOCALES[language];this.root.dir=snapshot.rtl?'rtl':'ltr';this.root.dataset.phase=phase;this.root.dataset.reducedMotion=String(!!snapshot.reducedMotion);this.root.setAttribute('aria-label',copy.title);
  if(this.root.dataset.kind==='about'){
   const paragraphs=aboutStories(language);this.aboutParagraphs.forEach((p,i)=>setText(p,paragraphs[i]));setText(this.aboutCredits,paragraphs[2]);this.aboutCopy.hidden=false;this.fact.hidden=true;this.story.hidden=true;this.brand.hidden=true;this.aboutMark.hidden=false;this.content.style.opacity='1';this.progress.hidden=true;this.continueButton.hidden=false;this.continueButton.setAttribute('aria-label',({en:'BACK TO MENU',zh:'返回選單',es:'VOLVER AL MENÚ',fr:'RETOUR AU MENU',ja:'メニューに戻る',ko:'메뉴로 돌아가기',ar:'العودة إلى القائمة'})[language]);this.root.setAttribute('aria-label','felt');this.fitAbout();return snapshot;
  }
  this.aboutCopy.hidden=true;this.progress.hidden=false;
  this.continueButton.setAttribute('aria-label',copy.continue);this.continueButton.hidden=!snapshot.ready;
  this.aboutMark.hidden=phase==='fact';this.fact.hidden=phase!=='fact';this.story.hidden=!['story','ready'].includes(phase);this.brand.hidden=phase==='fact';this.content.style.opacity=String(snapshot.opacity??1);this.meter.style.width=Math.max(0,Math.min(1,snapshot.progress||0))*100+'%';this.progress.style.opacity=String(phase==='fact'?snapshot.gridOpacity??1:1);
  this.label.style.opacity=this.citation.style.opacity=String(snapshot.captionOpacity??1);this.root.dataset.gridCount=String(snapshot.gridCount||1);this.root.dataset.credits=String(this.root.dataset.kind==='about'&&snapshot.storyIndex===2);
  if(this.key!==snapshot.phaseKey){
   this.key=snapshot.phaseKey;
   if(snapshot.fact){this.clearGrid();setText(this.value,snapshot.fact.value);setText(this.label,snapshot.fact.label);setText(this.source,snapshot.fact.source);this.source.href=snapshot.fact.url;setText(this.year,' · '+snapshot.fact.year);this.fitValue();}
   setText(this.sizer,snapshot.fullText||'');setText(this.readable,snapshot.fullText||'');this.fitStory();
  }
  setText(this.typed,snapshot.visibleText||'');if(phase==='fact')this.drawGrid(snapshot);return snapshot;
 }
 fitAbout(){
  const view=this.doc.defaultView,w=view?.innerWidth||1280,h=view?.innerHeight||720;if(this.aboutCopy.hidden||w<=700)return;const available=Math.max(200,h-184);let size=Math.min(30,Math.max(21,w*.0205));this.aboutCopy.style.fontSize=size+'px';for(let i=0;i<12&&this.aboutCopy.getBoundingClientRect().height>available&&size>18;i++){size=Math.max(18,size*.94);this.aboutCopy.style.fontSize=size+'px';}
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
 clearGrid(){this.gridLayouts?.clear();for(const sprites of this.gridCache.values())for(const sprite of [sprites.number,sprites.label,sprites.meta]){sprite.canvas.width=1;sprite.canvas.height=1;}this.gridCache.clear();}
 drawGrid(snapshot){
  const view=this.doc.defaultView,width=this.root.clientWidth||view?.innerWidth||1280,height=this.root.clientHeight||view?.innerHeight||720,ratio=Math.min(view?.devicePixelRatio||1,2),ctx=this.gridContext;
  if(this.grid.width!==Math.round(width*ratio)||this.grid.height!==Math.round(height*ratio)){this.grid.width=Math.round(width*ratio);this.grid.height=Math.round(height*ratio);this.clearGrid();}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);const value=String(snapshot.fact?.value||'');
  const facts=snapshot.gridFacts||[snapshot.fact],from=snapshot.gridFrom||1,to=snapshot.gridTo||from,mix=snapshot.gridMix??1;
  this.label.hidden=this.citation.hidden=true;
  const wrap=(text,size,maxWidth)=>{ctx.font=`400 ${size}px "Helvetica Neue",Helvetica,Arial,"Noto Sans Arabic",sans-serif`;const units=/^(zh|ja|ko)$/.test(this.language)?Array.from(text):text.split(/\s+/),join=/^(zh|ja|ko)$/.test(this.language)?'':' ',lines=[];let line='';for(const unit of units){const next=line?line+join+unit:unit;if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=unit;}else line=next;}if(line)lines.push(line);return lines;};
  const metrics=this.gridLayouts??=new Map();
  for(const cell of prologueGridCells({from,to,mix,width,height,count:facts.length})){
   if(cell.alpha<=0)continue;const fact=facts[cell.index],target=cell.columns,cw=width/target,ch=height/target,key=fact.id+':'+cell.index+':'+target;
   let layout=metrics.get(target);if(!layout){
    const gutter=Math.max(4,cw*.025),padding=ch*.055,gap=Math.max(3,ch*.022),labelSize=Math.max(7,Math.min(target===1?20:14,ch*.047)),metaSize=Math.max(6,Math.min(10,ch*.028));
    const active=facts.slice(0,target*target),labels=active.map(f=>wrap(String(f.label),labelSize,cw-gutter*2)),labelHeight=Math.max(...labels.map(lines=>lines.length))*labelSize*1.15;
    let size=Math.min(ch*.56,cw*.46);const baseSize=size;ctx.font=`300 ${baseSize}px ${this.language==='ar'?'"Noto Sans Arabic",Arial':'"Helvetica Neue",Helvetica,Arial'}`;for(const f of active)size=Math.min(size,baseSize*((cw-gutter*2)/Math.max(1,ctx.measureText(f.value).width)));
    size=Math.max(8,size);ctx.font=`300 ${size}px ${this.language==='ar'?'"Noto Sans Arabic",Arial':'"Helvetica Neue",Helvetica,Arial'}`;ctx.textBaseline='middle';const numberHeight=Math.max(...active.map(f=>{const m=ctx.measureText(f.value);return (m.actualBoundingBoxAscent||size*.7)+(m.actualBoundingBoxDescent||size*.3)+Math.ceil(size*.05)*2+2;}));
    layout={gutter,padding,gap,labelSize,metaSize,labelHeight,numberHeight,size};metrics.set(target,layout);
   }
   const {gutter,padding,gap,labelSize,metaSize,labelHeight,size}=layout;let sprites=this.gridCache.get(key);
   if(!sprites){
    const lines=wrap(String(fact.label),labelSize,cw-gutter*2),align=this.language==='ar'?'right':'left';
    const label=this.rasterizer.raster(lines,{size:labelSize,lineHeight:labelSize*1.15,language:this.language,weight:400,ratio,color:'#ccc',tracking:0,align});
    const number=this.rasterizer.raster([String(fact.value)],{size,language:this.language,ratio,color:'#fff',tracking:-.035});
    const meta=this.rasterizer.raster([String(fact.year)+' · '+String(fact.source).split(' · ')[0].split('/')[0].trim()],{size:metaSize,language:this.language,ratio,color:'#777',tracking:0,align});
    sprites={number,label,meta,canvas:number.canvas};this.gridCache.set(key,sprites);
   }
   const scale=cell.width/cw;ctx.save();ctx.globalAlpha=cell.alpha;ctx.translate(cell.x,cell.y);ctx.scale(scale,scale);
   const placement=prologueCellPlacement(sprites,layout);for(const name of ['number','label','meta']){const sprite=sprites[name],at=placement[name];ctx.drawImage(sprite.canvas,at.x,at.y,sprite.width,sprite.height);}ctx.restore();
  }

 }
 setProgress(progress=0,active=false){this.continueButton.dataset.dwelling=String(!!active||progress>0);this.continueButton.style.setProperty('--gesture-progress',String(Math.max(0,Math.min(1,progress||0))));}
 destroy(){this.doc.defaultView?.removeEventListener('resize',this.onResize);this.doc.fonts?.removeEventListener?.('loadingdone',this.onResize);this.clearGrid();}
}
