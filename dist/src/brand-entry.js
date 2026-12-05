import {brandEntranceFrame,brandHandoffFrame,brandEntrySize} from './brand-motion.js?v=6.1.0';
import {createFeltMark,createFeltFrame} from './felt-brand.js?v=6.0.0';
const NS='http://www.w3.org/2000/svg';let instance=0;
const svgNode=(doc,name,attrs)=>{const el=doc.createElementNS(NS,name);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
export class BrandEntrance{
 constructor(root){
  const doc=root.ownerDocument;this.root=doc.createElement('div');this.root.className='brand-entry';this.root.setAttribute('aria-label','felt');this.root.setAttribute('role','img');
  this.rig=doc.createElement('div');this.rig.className='brand-entry-rig';const front=doc.createElement('div');front.className='brand-entry-face brand-entry-front';
  const svg=svgNode(doc,'svg',{viewBox:'0 0 224 224','aria-hidden':'true'});
  // One continuous capsule becomes the left bar; there is no dot/line crossfade.
  this.line=svgNode(doc,'rect',{x:0,y:104,width:16,height:16,rx:8,fill:'currentColor'});this.top=svgNode(doc,'rect',{x:24,y:0,width:176,height:16,fill:'currentColor'});this.bottom=svgNode(doc,'rect',{x:24,y:208,width:176,height:16,fill:'currentColor'});this.right=svgNode(doc,'rect',{x:208,y:24,width:16,height:176,fill:'currentColor'});svg.append(this.line,this.top,this.bottom,this.right);front.append(svg);this.rig.append(front);
  for(const side of ['right','back','left','top','bottom']){
   const face=doc.createElement('div');face.className='brand-entry-face brand-entry-'+side;const art=side==='right'?createFeltMark('display',{document:doc}):createFeltFrame({document:doc});
   if(side==='right'){
    const id='felt-entry-word-'+(++instance),defs=svgNode(doc,'defs',{}),clip=svgNode(doc,'clipPath',{id,clipPathUnits:'userSpaceOnUse'});this.wordClip=svgNode(doc,'rect',{x:-2,y:-4,width:150,height:82});clip.append(this.wordClip);defs.append(clip);art.prepend(defs);art.querySelector('g').setAttribute('clip-path',`url(#${id})`);
   }
   face.append(art);this.rig.append(face);
  }
  this.root.append(this.rig);root.append(this.root);this.update(0);
 }
 update(time,{visible=true,reducedMotion=false,width=1280,height=720,handoff=null}={}){
  this.root.hidden=!visible;if(!visible)return;const f=brandEntranceFrame(time,{reducedMotion}),baseSize=brandEntrySize(width,height),exit=handoff?brandHandoffFrame(handoff.progress,{width,height,size:baseSize,target:handoff.target,reducedMotion}):null;
  if(this.lastSize!==baseSize){this.root.style.setProperty('--brand-entry-size',baseSize+'px');this.lastSize=baseSize;}
  this.root.style.opacity=String(exit?.opacity??1);this.root.style.perspectiveOrigin=exit?`${exit.x}px ${exit.y}px`:'50% 50%';
  const heightNow=16+160*f.line;this.line.setAttribute('y',String(112-heightNow/2));this.line.setAttribute('height',String(heightNow));this.line.setAttribute('rx',String(f.radius));
  this.top.setAttribute('transform',`translate(24 0) scale(${f.top} 1) translate(-24 0)`);this.bottom.setAttribute('transform',`translate(24 208) scale(${f.bottom} 1) translate(-24 -208)`);this.right.setAttribute('transform',`translate(208 24) scale(1 ${f.right}) translate(-208 -24)`);this.wordClip.setAttribute('width',String(150*f.wordReveal));
  const offset=(1-f.recentre)*(baseSize/2-baseSize*8/224),x=exit?exit.x-width/2:offset,y=exit?exit.y-height/2:f.lift,pitch=exit?.pitch??f.pitch,yaw=exit?.yaw??-90*f.turn,roll=exit?.roll??f.roll,scale=exit?exit.size/baseSize:f.scale;
  this.rig.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) translateZ(${exit?.depth??-baseSize/2}px) rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg) scale3d(${scale},${scale},${scale})`;
 }
}
