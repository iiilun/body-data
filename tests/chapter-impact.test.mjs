import test from 'node:test';
import assert from 'node:assert/strict';
import {impactDrop,IMPACT_DROP_TIMING} from '../dist/src/chapter-impact.js';

const motionFields=['offsetY','scaleX','scaleY','rotation','shakeX','shakeY','shakeRotation','captionOpacity','opacity'];

test('a giant statistic accelerates into view from above without growing from a tiny scale',()=>{
 const start=impactDrop(0),early=impactDrop(.15),middle=impactDrop(.30),late=impactDrop(.45),contact=impactDrop(IMPACT_DROP_TIMING.fall);
 assert.ok(start.offsetY<-1.5);assert.equal(start.scaleX,1);assert.equal(start.scaleY,1);assert.equal(start.opacity,1);assert.equal(start.landed,false);
 assert.ok(middle.offsetY-early.offsetY>early.offsetY-start.offsetY);assert.ok(late.offsetY-middle.offsetY>middle.offsetY-early.offsetY);
 assert.ok(late.scaleX>.95&&late.scaleY<1.12);assert.ok(late.rotation<0);assert.equal(contact.offsetY,0);assert.equal(contact.landed,true);
});

test('landing compresses and rebounds the number while shaking the entire image only around impact',()=>{
 const before=impactDrop(IMPACT_DROP_TIMING.fall-.001),contact=impactDrop(IMPACT_DROP_TIMING.fall),down=impactDrop(.65),up=impactDrop(.76);
 assert.equal(before.shakeX,0);assert.equal(before.shakeY,0);assert.equal(before.shakeRotation,0);
 assert.ok(contact.scaleX>=1.079);assert.ok(contact.scaleY<=.871);assert.ok(Math.hypot(contact.shakeX,contact.shakeY)>.05);
 assert.ok(down.offsetY>.05);assert.ok(up.offsetY<-.02);assert.notEqual(contact.shakeRotation,0);
 const strength=time=>{const s=impactDrop(time);return Math.hypot(s.shakeX,s.shakeY);};
 assert.ok(strength(1.1)<strength(.60)*.08);assert.equal(contact.captionOpacity,0);assert.equal(impactDrop(1.10).captionOpacity,1);
});

test('all movement settles exactly so the value and caption remain readable for the rest of the scene',()=>{
 for(const time of [IMPACT_DROP_TIMING.settle,1.8,3,4,50]){
  const snapshot=impactDrop(time);assert.equal(snapshot.offsetY,0);assert.equal(snapshot.scaleX,1);assert.equal(snapshot.scaleY,1);assert.equal(snapshot.rotation,0);assert.equal(snapshot.shakeX,0);assert.equal(snapshot.shakeY,0);assert.equal(snapshot.shakeRotation,0);assert.equal(snapshot.landed,true);
 }
 assert.equal(impactDrop(3.6).opacity,1);assert.ok(impactDrop(3.84).opacity>.49&&impactDrop(3.84).opacity<.51);assert.equal(impactDrop(4).opacity,0);
});

test('reduced motion keeps the same full statistic readable without dropping, squashing or shaking',()=>{
 for(const time of [0,.3,.6,1,2]){
  const snapshot=impactDrop(time,{reducedMotion:true});assert.deepEqual(snapshot,{offsetY:0,scaleX:1,scaleY:1,rotation:0,shakeX:0,shakeY:0,shakeRotation:0,landed:true,captionOpacity:1,opacity:1});
 }
});

test('bad or replaced clocks stay finite and cannot create an unbounded screen kick',()=>{
 for(const time of [undefined,null,NaN,Infinity,-Infinity,-1,0,.59,.6,.61,.7,1.39,10]){
  const snapshot=impactDrop(time);for(const key of motionFields)assert.ok(Number.isFinite(snapshot[key]),key);
  assert.ok(Math.abs(snapshot.shakeX)<=.028);assert.ok(Math.abs(snapshot.shakeY)<=.05);assert.ok(Math.abs(snapshot.shakeRotation)<=.0085);assert.ok(snapshot.scaleX>.9&&snapshot.scaleX<1.1);assert.ok(snapshot.scaleY>.85&&snapshot.scaleY<1.12);
 }
 assert.deepEqual(impactDrop(NaN),impactDrop(0));assert.deepEqual(impactDrop(-1),impactDrop(0));
});
