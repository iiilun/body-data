import {brandEntranceFrame} from './brand-motion.js?v=6.0.0';
import {createFeltMark,createFeltFrame} from './felt-brand.js?v=6.0.0';
const NS='http://www.w3.org/2000/svg';
const svgNode=(doc,name,attrs)=>{const el=doc.createElementNS(NS,name);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
export class BrandEntrance{
 constructor(root){
  const doc=root.ownerDocument;this.root=doc.createElement('div');this.root.className='brand-entry';this.root.setAttribute('aria-label','felt');this.root.setAttribute('role','img');
  this.rig=doc.createElement('div');this.rig.className='brand-entry-rig';const front=doc.createElement('div');front.className='brand-entry-face brand-entry-front';
  const svg=svgNode(doc,'svg',{viewBox:'0 0 224 224','aria-hidden':'true'});this.dot=svgNode(doc,'circle',{cx:8,cy:112,r:8,fill:'currentColor'});this.line=svgNode(doc,'rect',{x:0,y:104,width:16,height:16,fill:'currentColor'});this.top=svgNode(doc,'rect',{x:24,y:0,width:0,height:16,fill:'currentColor'});this.bottom=svgNode(doc,'rect',{x:24,y:208,width:0,height:16,fill:'currentColor'});this.right=svgNode(doc,'rect',{x:208,y:24,width:16,height:176,fill:'currentColor',opacity:0});svg.append(this.dot,this.line,this.top,this.bottom,this.right);front.append(svg);this.rig.append(front);this.faces=[];
  for(const side of ['right','back','left','top','bottom']){const face=doc.createElement('div');face.className='brand-entry-face brand-entry-'+side;face.append(side==='right'?createFeltMark('display',{document:doc}):createFeltFrame({document:doc}));this.rig.append(face);this.faces.push(face);}this.root.append(this.rig);root.append(this.root);
 }
 update(time,{visible=true,opacity=1,reducedMotion=false,width=1280,height=720}={}){
  this.root.hidden=!visible;if(!visible)return;const f=brandEntranceFrame(time,{reducedMotion}),size=Math.min(width*.42,height*.43,300);this.root.style.setProperty('--brand-entry-size',size+'px');this.root.style.opacity=String(opacity);
  this.dot.setAttribute('opacity',String(f.dot));this.line.setAttribute('y',String(112-88*f.line));this.line.setAttribute('height',String(176*f.line));this.top.setAttribute('width',String(176*f.square));this.bottom.setAttribute('width',String(176*f.square));this.right.setAttribute('opacity',String(f.square));
  this.rig.style.transform=`translate(calc(-50% + ${(1-f.recentre)*(size/2-size*8/224)}px),-50%) translateZ(${-size/2}px) rotateY(${-90*f.turn}deg)`;for(const face of this.faces)face.style.opacity=f.turn>0?'1':'0';
 }
}
