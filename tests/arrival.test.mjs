import test from 'node:test';
import assert from 'node:assert/strict';
import {ArrivalSequence,LANGUAGE_CUBES,LANGUAGE_HINTS,languageLayout,floatingCube,mergeCube,menuCubeSize,shouldStartArrivalCamera,MENU_ENTRY_ORIENTATION} from '../dist/src/arrival.js';

test('entry reveals languages after the felt logo and never advances without a selection',()=>{
 const sequence=new ArrivalSequence();assert.equal(sequence.phase,'data');assert.equal(sequence.select('zh'),false);
 assert.equal(sequence.advance(3.65),null);assert.equal(sequence.phase,'opening');assert.equal(sequence.select('zh'),false);
 sequence.advance(1.05);assert.equal(sequence.phase,'languages');assert.equal(sequence.advance(600),null);assert.equal(sequence.phase,'languages');
});
test('menu handoff is delivered only after the selected language has finished merging, once',()=>{
 for(const {id}of LANGUAGE_CUBES){
  const sequence=new ArrivalSequence();sequence.advance(6);assert.equal(sequence.select(id),true);assert.equal(sequence.select('en'),false);
  assert.equal(sequence.advance(2.64),null);assert.equal(sequence.phase,'merging');assert.equal(sequence.advance(.011),id);
  assert.equal(sequence.phase,'ready');assert.equal(sequence.advance(10),null);assert.equal(sequence.select('zh'),false);
 }
});
test('back cancels a pending handoff and allows a different language transaction',()=>{
 const sequence=new ArrivalSequence();sequence.advance(6);sequence.select('zh');sequence.advance(1.8);sequence.reset({languagesOnly:true});
 assert.equal(sequence.advance(20),null);assert.equal(sequence.phase,'languages');sequence.select('ja');assert.equal(sequence.advance(2.66),'ja');
});
test('invalid languages and inactive frame deltas cannot advance a handoff',()=>{
 const sequence=new ArrivalSequence();sequence.advance(6);assert.equal(sequence.select('xx'),false);sequence.select('fr');
 for(const dt of [0,-1,NaN,Infinity])assert.equal(sequence.advance(dt),null);assert.equal(sequence.elapsed,0);
});
test('reduced motion shortens the effect while preserving a deliberate language choice',()=>{
 const sequence=new ArrivalSequence({reducedMotion:true});sequence.advance(.38);assert.equal(sequence.phase,'languages');
 assert.equal(sequence.advance(100),null);sequence.select('ar');assert.equal(sequence.advance(.44),null);assert.equal(sequence.advance(.02),'ar');
});
test('seven responsive cubes remain separated and inside the screen with room for labels',()=>{
 for(const [w,h]of [[1440,900],[1280,720],[1920,1080],[390,844],[768,1024],[844,390]]){
  const points=languageLayout(w,h);assert.equal(points.length,7);
  for(const [i,p]of points.entries()){
   // Include the projected 3D extent and the native language caption.
   assert.ok(p.x-p.size*.8>0&&p.x+p.size*.8<w,`${w} × ${h}, cube ${i} horizontally`);
   assert.ok(p.y-p.size*.8>0&&p.y+p.size*1.2<h,`${w} × ${h}, cube ${i} vertically`);
   for(const q of points.slice(i+1))assert.ok(Math.abs(p.x-q.x)>p.size*1.5||Math.abs(p.y-q.y)>p.size*2,`${w} × ${h}: cube overlap`);
  }
 }
});
test('every selected cube converges to the centred main menu with exactly matching size and orientation',()=>{
 for(const [w,h]of [[1440,900],[390,844]]){
  const points=languageLayout(w,h).map((p,i)=>floatingCube(p,i,5));
  for(let chosen=0;chosen<7;chosen++)for(let i=0;i<7;i++){
   const start=mergeCube(points[i],points[chosen],i,chosen,0,w,h);assert.equal(start.x,points[i].x);assert.equal(start.y,points[i].y);assert.equal(start.size,points[i].size);
   const end=mergeCube(points[i],points[chosen],i,chosen,1,w,h);assert.equal(end.x,w/2);assert.equal(end.y,h/2);
   if(i===chosen){assert.equal(end.size,menuCubeSize(w));assert.equal(end.pitch,MENU_ENTRY_ORIENTATION.pitch);assert.equal(end.yaw,MENU_ENTRY_ORIENTATION.yaw);assert.equal(end.roll,-7);assert.equal(end.opacity,1);}
   else assert.equal(end.opacity,0);
  }
 }
});
test('reduced motion keeps language cubes stable instead of floating',()=>{
 const base=languageLayout(1280,720)[0];assert.deepEqual(floatingCube(base,0,5,true),base);assert.notDeepEqual(floatingCube(base,0,5),base);
});
test('language targets are larger and stronger float remains bounded around the responsive layout',()=>{
 assert.ok(languageLayout(1280,720)[0].size>108*1.15);assert.ok(languageLayout(390,844)[0].size>62.4*1.15);
 const base=languageLayout(1280,720)[0],frames=Array.from({length:120},(_,i)=>floatingCube(base,0,i*.2));
 assert.ok(Math.max(...frames.map(p=>Math.abs(p.y-base.y)))>18);assert.ok(Math.max(...frames.map(p=>Math.abs(p.yaw-base.yaw)))>25);
 for(const p of frames){assert.ok(Math.abs(p.x-base.x)<=15);assert.ok(Math.abs(p.y-base.y)<=20);}
 for(const {id}of LANGUAGE_CUBES)assert.ok(LANGUAGE_HINTS[id]);
});

test('camera permission waits for completed entry and requests once before tracking becomes ready',()=>{
 for(const reducedMotion of [false,true]){const sequence=new ArrivalSequence({reducedMotion});let booting=false,requests=0,elapsed=0,requestedAt=0;for(let i=0;i<200;i++){elapsed+=.05;sequence.advance(.05);if(shouldStartArrivalCamera({phase:sequence.phase,booting})){requests++;requestedAt=elapsed;booting=true;}}assert.equal(requests,1);assert.ok(requestedAt+1e-8>=sequence.durations.data+sequence.durations.opening);}
 for(const phase of ['data','opening','merging','ready'])assert.equal(shouldStartArrivalCamera({phase}),false);
 for(const flag of [{demo:true},{hasStream:true},{booting:true},{state:'error'}])assert.equal(shouldStartArrivalCamera({phase:'languages',...flag}),false);assert.equal(shouldStartArrivalCamera({phase:'languages'}),true);
});

test('the initial menu orientation presents the felt introduction face',async()=>{const {facingFace,FACE_SCENES}=await import('../dist/src/controls.js');assert.equal(FACE_SCENES[facingFace(MENU_ENTRY_ORIENTATION.pitch,MENU_ENTRY_ORIENTATION.yaw)],'about');});
