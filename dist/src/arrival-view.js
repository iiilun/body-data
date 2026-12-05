import {brandHandoffFrame,brandEntrySize} from './brand-motion.js?v=6.1.0';
import {BrandEntrance} from './brand-entry.js?v=6.1.0';
import {ArrivalSequence,LANGUAGE_CUBES,LANGUAGE_HINTS,languageLayout,floatingCube,mergeCube,ease} from './arrival.js?v=6.1.2';
import {createLanguageFace} from './language-face.js?v=6.0.0';
import {FACE_SCENES} from './controls.js?v=6.0.0';

const sides=['front','back','right','left','top','bottom'];
export class ArrivalView{
 constructor(root,{onSelect,menuFace}){
  this.root=root;this.canvas=root.querySelector('canvas');this.ctx=this.canvas.getContext('2d');
  this.sequence=new ArrivalSequence({reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
  this.brandEntrance=new BrandEntrance(root);this.onSelect=onSelect;this.menuFace=menuFace;this.time=0;this.loaded=false;this.inputReady=false;this.frames=[];this.nodes=[];
  const constellation=root.querySelector('.language-constellation');
  this.guidance=document.createElement('p');this.guidance.className='language-guidance';this.guidance.textContent=LANGUAGE_HINTS.en;this.guidance.lang='en';root.append(this.guidance);
  for(const [i,language]of LANGUAGE_CUBES.entries()){
   const button=document.createElement('button');button.className='language-island';button.type='button';button.lang=language.id==='zh'?'zh-Hant':language.id;
   button.setAttribute('aria-label',language.name);button.dataset.language=language.id;button.disabled=true;
   const scene=document.createElement('span');scene.className='language-scene';scene.setAttribute('aria-hidden','true');
   const cube=document.createElement('span');cube.className='language-cube';
   for(const side of sides){const face=document.createElement('span');face.className='language-face '+side;const type=document.createElement('span');face.append(type);cube.append(face);}
   scene.append(cube);button.append(scene);const node={button,cube,scene,language};this.nodes.push(node);constellation.append(button);
   button.addEventListener('click',()=>this.choose(i));
  }
  this.resize();
 }
 resize(){
  this.width=innerWidth;this.height=innerHeight;this.ratio=Math.min(devicePixelRatio||1,2);
  this.canvas.width=Math.round(this.width*this.ratio);this.canvas.height=Math.round(this.height*this.ratio);
  this.layout=languageLayout(this.width,this.height);
  for(const node of this.nodes){node.frozen=null;this.fit(node);}
  if(this.sequence.phase==='merging'){
   // Continue the same transaction using positions in the resized coordinate space.
   const sx=this.width/(this.previousWidth||this.width),sy=this.height/(this.previousHeight||this.height);
   this.origins=this.origins.map(p=>({...p,x:p.x*sx,y:p.y*sy}));if(this.changed)this.fitSelected();
  }
  this.previousWidth=this.width;this.previousHeight=this.height;
 }
 load(cards){this.cards=cards;this.loaded=true;}
 setInputReady(ready){this.inputReady=!!ready;this.root.dataset.inputReady=String(this.inputReady);}
 getTargets(){if(!this.loaded||!this.inputReady||this.sequence.phase!=='languages')return [];return this.nodes.map(node=>({id:'language:'+node.language.id,grab:true,...bounds(node.button)}));}
 setHover(targetId){
  const language=String(targetId||'').startsWith('language:')?targetId.slice(9):(document.documentElement.lang||'en').split('-')[0];
  if(this.guidance.lang!==language){this.guidance.textContent=LANGUAGE_HINTS[language]||LANGUAGE_HINTS.en;this.guidance.lang=language;this.guidance.dir=language==='ar'?'rtl':'ltr';}
  for(const node of this.nodes){const active=targetId==='language:'+node.language.id;node.button.dataset.gestureHover=String(active);if(!active)node.frozen=null;else node.frozen??={...this.frames[this.nodes.indexOf(node)]};}
 }
 chooseLanguage(language){return this.choose(this.nodes.findIndex(node=>node.language.id===language));}
 reset({languagesOnly=true}={}){
  this.sequence.reset({languagesOnly});this.time=0;this.origins=null;this.changed=false;this.root.dataset.phase=this.sequence.phase;
  for(const [i,node]of this.nodes.entries()){
   node.button.dataset.chosen='false';node.button.tabIndex=languagesOnly?0:-1;node.frozen=null;node.button.dataset.gestureHover='false';
   this.fit(node);node.button.lang=node.language.id==='zh'?'zh-Hant':node.language.id;
  }
 }
 fit(node){
  for(const face of node.cube.children)face.firstElementChild.replaceChildren(createLanguageFace(node.language.name));
 }
 fitSelected(){if(this.selectedIndex!=null)for(const [i,face]of [...this.nodes[this.selectedIndex].cube.children].entries())face.firstElementChild.replaceChildren(this.menuFace(FACE_SCENES[i]));}
 choose(index){
  const node=this.nodes[index];if(!this.loaded||!this.inputReady||!node||!this.sequence.select(node.language.id))return false;
  this.selectedIndex=index;this.origins=this.frames.map(p=>({...p}));this.changed=false;
  for(const n of this.nodes){n.button.disabled=true;n.button.tabIndex=-1;n.button.dataset.chosen=String(n===node);}
  node.button.blur();this.onSelect(node.language.id);return true;
 }
 paintData(){
  const phase=this.sequence.phase,p=this.sequence.progress,time=phase==='data'?this.sequence.elapsed:this.sequence.durations.data+this.sequence.elapsed;
  this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);this.brandEntrance.update(time,{visible:['data','opening'].includes(phase),handoff:phase==='opening'?{progress:p,target:floatingCube(this.layout[0],0,this.time,this.sequence.reducedMotion)}:null,reducedMotion:this.sequence.reducedMotion,width:this.width,height:this.height});
 }

 tick(dt){
  this.time+=dt;
  const completed=this.sequence.advance(dt),phase=this.sequence.phase,p=this.sequence.progress;
  this.root.dataset.phase=phase;
  const reveal=phase==='data'?0:phase==='opening'?ease((p-.25)/.75):1;
  if(phase==='merging'&&p>.58&&!this.changed){this.changed=true;this.fitSelected();this.nodes[this.selectedIndex].button.lang=document.documentElement.lang;}
  this.frames=this.layout.map((base,i)=>{
   const node=this.nodes[i],floating=node.frozen||floatingCube(base,i,this.time,this.sequence.reducedMotion);
   const frame=phase==='merging'||phase==='ready'?mergeCube(this.origins[i],this.origins[this.selectedIndex],i,this.selectedIndex,phase==='ready'?1:p,this.width,this.height):{...floating,opacity:reveal};
   if(phase==='opening'){const spread=ease((p-.18-i*.022)/(.82-i*.022));frame.opacity=i===0?ease((p-.48)/.48):spread;frame.x=this.width/2+(floating.x-this.width/2)*spread;frame.y=this.height/2+(floating.y-this.height/2)*spread;frame.size=floating.size*(.72+.28*spread);frame.pitch=floating.pitch*spread;frame.yaw=floating.yaw*spread;frame.roll=floating.roll*spread;if(i===0){const shared=brandHandoffFrame(p,{width:this.width,height:this.height,size:brandEntrySize(this.width,this.height),target:floating,reducedMotion:this.sequence.reducedMotion});Object.assign(frame,shared,{yaw:shared.yaw+90,opacity:1-shared.opacity});}}
   const scale=frame.size/base.size;
   node.button.style.left=frame.x+'px';node.button.style.top=frame.y+'px';node.button.style.width=base.size*1.65+'px';node.button.style.height=base.size*1.75+'px';node.button.style.setProperty('--caption-offset',base.size*.92+'px');
   node.scene.style.setProperty('--language-size',base.size+'px');node.scene.style.perspective=1200/scale+'px';node.scene.style.transform=`translate(-50%,-50%) scale(${scale})`;
   node.cube.style.transform=`translateZ(${(frame.depth||0)/scale}px) rotateZ(${frame.roll}deg) rotateX(${frame.pitch}deg) rotateY(${frame.yaw}deg)`;
   node.button.style.opacity=frame.opacity;node.button.style.zIndex=phase==='merging'&&i===this.selectedIndex?'3':'1';
   node.button.disabled=!this.loaded||phase!=='languages'||!this.inputReady;node.button.tabIndex=phase==='languages'&&this.inputReady?0:-1;
   return frame;
  });
  this.paintData();return completed;
 }
}
function bounds(el){const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};}
