import test from 'node:test';
import assert from 'node:assert/strict';
import {breatheHandMatch} from '../dist/src/hand-alignment.js';
import {previewHand} from '../dist/src/glass-model.js';
import {PoseGate} from '../dist/src/controls.js';
import {Renderer} from '../dist/src/renderer.js';
const raw=previewHand(.5,.55,.07),hand={...raw,x:raw.x*1280,y:raw.y*720,id:'right',observed:true,landmarks:raw.landmarks.map(p=>({...p,x:p.x*1280,y:p.y*720}))};
test('one open hand alone can complete BREATHE alignment without a body or person mask',()=>{
 const match=breatheHandMatch([hand],1280,720);assert.equal(match.ready,true);const gate=new PoseGate();let result;for(let i=0;i<181;i++)result=gate.update(1/60,match,true);assert.equal(result.done,true);
});
test('unseen, closed, pinching and cropped hands cannot start the air scene',()=>{
 for(const hands of [[],[{...hand,observed:false}],[{...hand,open:0,fist:true}],[{...hand,pinch:true}],[{...hand,landmarks:hand.landmarks.map((p,i)=>i===8?{...p,x:-1}:p)}]])assert.equal(breatheHandMatch(hands,1280,720).ready,false);
 assert.equal(breatheHandMatch([{...hand,observed:false},hand],1280,720).ready,true);
});
test('BREATHE rendering bypasses body sampling even when no person or camera image is present',()=>{
 let drew=false;const renderer={width:1280,height:720,geometry:()=>({x:0,y:0,width:1280,height:720}),ctx:{fillRect(){}},breathe(c){drew=true;assert.equal(c.scene,'breathe');},sampleBody(){throw Error('body pipeline must be bypassed');}};
 Renderer.prototype.render.call(renderer,{state:'active',scene:'breathe',hands:[],pose:[],mask:null,video:null,present:false,dt:1/60,lang:'en'});assert.equal(drew,true);
});
