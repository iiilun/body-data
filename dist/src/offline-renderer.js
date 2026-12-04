import {clamp,pointToScreen} from './math.js?v=5.18.1';
import {backgroundType,DataFlow} from './spatial-type.js?v=5.18.1';
import {TransmissionClock,OFFLINE_VISUAL} from './offline-model.js?v=5.22.0';
const family=lang=>lang==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR",sans-serif';
const layer=()=>{const canvas=document.createElement('canvas');return {canvas,ctx:canvas.getContext('2d')};};
function roundedFill(ctx,p){ctx.beginPath();const last=p.at(-1);ctx.moveTo((last.x+p[0].x)/2,(last.y+p[0].y)/2);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}ctx.closePath();ctx.fill();}
function shadowHand(ctx,h){
 const p=h.landmarks;if(p?.length!==21)return;const span=Math.max(16,Math.hypot(p[0].x-p[9].x,p[0].y-p[9].y),Math.hypot(p[5].x-p[17].x,p[5].y-p[17].y));ctx.fillStyle='#fff';roundedFill(ctx,[0,1,2,5,9,13,17].map(i=>p[i]));
 for(const chain of [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]){
  const left=[],right=[];for(let i=0;i<4;i++){const q=p[chain[i]],a=p[chain[Math.max(0,i-1)]],b=p[chain[Math.min(3,i+1)]],length=Math.hypot(b.x-a.x,b.y-a.y)||1,r=span*(chain[0]===1?.15:.12)*(1-i*.15),nx=-(b.y-a.y)/length,ny=(b.x-a.x)/length;left.push({x:q.x+nx*r,y:q.y+ny*r});right.unshift({x:q.x-nx*r,y:q.y-ny*r});}roundedFill(ctx,[...left,...right]);
 }
}
export class OfflineSurface{
 constructor(){this.clock=new TransmissionClock();this.flow=new DataFlow();this.reset();}
 reset(){this.clock.reset();this.key='';this.maskStamp=null;this.cacheKey='';this.packetAtlas=null;this.lastPair=null;}
 resize(c){const d=Math.min(2,Math.abs(c.contextScale||1)),key=[c.width,c.height,d].join(':');if(key===this.key)return;this.key=key;this.d=d;this.handLayer??=layer();this.handLayer.canvas.width=Math.ceil(c.width*d);this.handLayer.canvas.height=Math.ceil(c.height*d);}

 prepare(c){
  const key=[c.lang,c.height,...c.cards.map(v=>v.id+v.value)].join('|');if(key===this.cacheKey)return;this.cacheKey=key;
  const font=clamp(c.height*.032,21,32),ratio=2,canvas=document.createElement('canvas'),paint=canvas.getContext('2d'),entries=[],stride=Math.ceil(font*2.2),sprites=new Map();paint.font=`400 ${font}px ${family(c.lang)}`;let ax=2,ay=0;
  for(const card of c.cards){const parts=[card.value,...(/^(zh|ja)$/.test(c.lang)?[...new Intl.Segmenter(c.lang,{granularity:'word'}).segment(card.label)].map(v=>v.segment).filter(v=>v.trim()):card.label.split(/\s+/)), ],tokens=[];let period=0;
   for(const text of parts){let sprite=sprites.get(text);if(!sprite){const width=Math.min(1800,Math.ceil(paint.measureText(text).width)+6);if(ax+width>1920){ax=2;ay+=stride;}sprite={text,x:ax,y:ay,width,height:stride};sprites.set(text,sprite);ax+=width+2;}tokens.push({...sprite,offset:period});period+=sprite.width+font*.45;}entries.push({tokens,period:period+font*3});
  }
  canvas.width=3840;canvas.height=Math.max(2,(ay+stride)*ratio);paint.scale(ratio,ratio);paint.font=`400 ${font}px ${family(c.lang)}`;paint.fillStyle='#fff';paint.textBaseline='middle';
  for(const s of sprites.values()){paint.direction=c.lang==='ar'?'rtl':'ltr';paint.textAlign=c.lang==='ar'?'right':'left';paint.fillText(s.text,s.x+(c.lang==='ar'?s.width-3:3),s.y+stride/2,s.width-6);}
  const streams=entries.length?Array.from({length:OFFLINE_VISUAL.lanes},(_,lane)=>{let period=0;const tokens=[];for(let i=0;i<entries.length;i++){const card=entries[(i+lane*3)%entries.length];for(const token of card.tokens)tokens.push({...token,offset:token.offset+period});period+=card.period;}return {tokens,period};}):[];
  this.packetAtlas={canvas,entries:streams,ratio,font};this.flow.key='';
 }
 bodyMask(c){
  const m=c.mask;if(!c.demo&&Number.isFinite(c.now)&&c.now-m?.timestamp>650)return null;if(!m?.data||!m.width||!m.height)return null;if(m.timestamp===this.maskStamp&&this.maskLayer)return this.maskLayer;
  this.maskLayer??=layer();const {canvas,ctx}=this.maskLayer;canvas.width=m.width;canvas.height=m.height;const image=ctx.createImageData(m.width,m.height);for(let i=0;i<m.data.length;i++){image.data[i*4]=image.data[i*4+1]=image.data[i*4+2]=255;image.data[i*4+3]=m.data[i]?255:0;}ctx.putImageData(image,0,0);this.maskStamp=m.timestamp;return this.maskLayer;
 }
 paintShadows(ctx,c,hands){
  ctx.save();ctx.globalAlpha=OFFLINE_VISUAL.bodyOpacity;ctx.filter=`blur(${c.height*.012*this.d}px)`;ctx.fillStyle=ctx.strokeStyle='#fff';ctx.lineCap='round';
  const m=this.bodyMask(c);if(m){const origin=c.mask.origin,p=c.pose?.[11]&&c.pose?.[12]?{x:(c.pose[11].x+c.pose[12].x)/2,y:(c.pose[11].y+c.pose[12].y)/2}:origin,dx=origin&&p?clamp(p.x-origin.x,-.06,.06):0,dy=origin&&p?clamp(p.y-origin.y,-.05,.05):0;ctx.save();ctx.translate(c.g.x+c.g.width,c.g.y);ctx.scale(-1,1);ctx.drawImage(m.canvas,dx*c.g.width,dy*c.g.height,c.g.width,c.g.height);ctx.restore();}
  else if(c.demo&&c.pose?.[12]){const p=c.pose.map(q=>({...q,...pointToScreen(q,c.g)})),a=p[11],b=p[12],head=p[0];ctx.beginPath();ctx.ellipse(head.x,head.y,c.height*.06,c.height*.09,0,0,Math.PI*2);ctx.fill();roundedFill(ctx,[a,{x:a.x-c.width*.02,y:c.height},{x:b.x+c.width*.02,y:c.height},b]);ctx.lineWidth=c.height*.065;for(const chain of [[11,13,15],[12,14,16]]){ctx.beginPath();chain.forEach((j,i)=>i?ctx.lineTo(p[j].x,p[j].y):ctx.moveTo(p[j].x,p[j].y));ctx.stroke();}}
  ctx.restore();const paint=this.handLayer.ctx;paint.setTransform(this.d,0,0,this.d,0,0);paint.clearRect(0,0,c.width,c.height);paint.globalAlpha=1;for(const hand of hands)shadowHand(paint,hand);ctx.save();ctx.globalAlpha=OFFLINE_VISUAL.handOpacity;ctx.filter=`blur(${2*this.d}px)`;ctx.drawImage(this.handLayer.canvas,0,0,c.width,c.height);ctx.restore();
 }
 paintTransmission(ctx,c,state){
  const pair=state.pair,atlas=this.packetAtlas;if(!pair||!atlas?.entries.length)return;const {a,b,span}=pair,angle=Math.atan2(b.y-a.y,b.x-a.x),clock=state.distance,rows=Math.min(OFFLINE_VISUAL.lanes,Math.max(1,Math.floor(span/(atlas.font*4)))),thickness=rows*atlas.font*1.6;
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(angle);ctx.beginPath();ctx.rect(0,-thickness*.8,span,thickness*1.6);ctx.clip();ctx.imageSmoothingEnabled=true;
  const motion=clock/OFFLINE_VISUAL.speed;
  for(let lane=0;lane<rows;lane++){const entry=atlas.entries[lane%atlas.entries.length],offset=((clock*(.83+lane%5*.065)+lane*137)%entry.period+entry.period)%entry.period,laneY=(lane-(rows-1)/2)*atlas.font*1.55,edge=1-Math.abs((lane-(rows-1)/2)/Math.max(1,rows/2));
   for(let start=-offset;start<span;start+=entry.period)for(const s of entry.tokens){const x=start+s.offset,u=(x+s.width/2)/span;if(x+s.width<0||x>span||u<=0||u>=1)continue;const y=laneY+Math.sin(Math.PI*u)*Math.sin(motion*.55+lane*.13)*3,envelope=Math.min(1,u/.13,(1-u)/.13);
    ctx.globalAlpha=.88*(.65+.35*edge)*envelope;ctx.drawImage(atlas.canvas,s.x*2,s.y*2,s.width*2,s.height*2,x,y-s.height/2,s.width,s.height);

   }
  }ctx.restore();
 }
 paintAnchor(ctx,c){
  if(!c.cards.length)return;const elapsed=Math.max(0,Number.isFinite(c.elapsed)?c.elapsed:0),card=c.cards[Math.floor(elapsed/9)%c.cards.length],x=c.width*.5,y=c.height*.79,max=c.width*.55,font=clamp(c.height*.086,42,78),caption=clamp(c.height*.018,12,16),local=elapsed%9,alpha=Math.min(1,local/.6,(9-local)/.6);
  ctx.save();const quiet=ctx.createRadialGradient(x,y,15,x,y,max*.7);quiet.addColorStop(0,'#000d');quiet.addColorStop(1,'#0000');ctx.fillStyle=quiet;ctx.fillRect(x-max,y-c.height*.12,max*2,c.height*.32);ctx.globalAlpha=alpha*.86;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`300 ${font}px ${family(c.lang)}`;ctx.fillText(card.value,x,y,max);ctx.font=`400 ${caption}px ${family(c.lang)}`;ctx.direction=c.lang==='ar'?'rtl':'ltr';
  const tokens=/^(zh|ja)$/.test(c.lang)?[...new Intl.Segmenter(c.lang,{granularity:'word'}).segment(card.label)].map(v=>v.segment).filter(v=>v.trim()):card.label.split(/\s+/),join=/^(zh|ja)$/.test(c.lang)?'':' ';let line='',rows=[];for(const token of tokens){const next=line?line+join+token:token;if(line&&ctx.measureText(next).width>max){rows.push(line);line=token;}else line=next;}if(line)rows.push(line);rows.slice(0,3).forEach((v,i)=>ctx.fillText(v,x,y+font*.65+i*caption*1.2,max));ctx.globalAlpha*=.55;ctx.font=`400 10px ${family(c.lang)}`;ctx.fillText(card.source+' · '+card.scope+' '+(card.yearText||card.year),x,y+font*.65+Math.min(rows.length,3)*caption*1.2+8,max);ctx.restore();
 }
 draw(ctx,c,hands=[]){
  c={...c,contextScale:Math.abs(ctx.getTransform().a)||1};this.resize(c);this.prepare(c);const state=this.clock.update(c.dt,hands,c.width);
  ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);this.paintShadows(ctx,c,hands);
  const {font}=backgroundType(c.height);ctx.font=`300 ${font}px ${family(c.lang)}`;ctx.textBaseline='top';this.flow.draw(ctx,{width:c.width,height:c.height,font,cards:c.cards,time:state.time,color:'#fff',alpha:.13,speed:13});
  this.paintTransmission(ctx,c,state);this.paintAnchor(ctx,c);ctx.restore();this.state=state;
 }
}
