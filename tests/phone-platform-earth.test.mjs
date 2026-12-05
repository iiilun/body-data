import test from 'node:test';
import assert from 'node:assert/strict';
import {TiltSignal,screenTilt,PhoneTilt} from '../dist/src/tilt-controller.js';
import {HoldPlatform,platformPoint} from '../dist/src/hold-platform.js';
import {validPlatform,PlatformPhoneView} from '../dist/src/platform-phone-view.js';
import {DataEarth} from '../dist/src/earth-model.js';
import {holdPhoneCopy} from '../dist/src/hold-phone-copy.js';
const cards=[{id:'care',value:'708M',label:'Women outside the workforce because of care responsibilities'},{id:'time',value:'2.5×',label:'Women’s unpaid care work compared with men'}];

test('flat phone is level in portrait and landscape; sensor axes rotate with the screen',()=>{
 assert.deepEqual(screenTilt(0,0),{x:0,z:0});const a=screenTilt(12,8),b=screenTilt(8,-12,90);assert.ok(Math.abs(a.x-b.x)<1e-8&&Math.abs(a.z-b.z)<1e-8);for(const v of Object.values(screenTilt(180,90)))assert.ok(Math.abs(v)<=.65);
});
test('tilt channel rejects invalid, duplicate and wrong-type packets; stale sensors pause the scene',()=>{
 const signal=new TiltSignal();for(const m of [null,{type:'breath',seq:1,x:0,z:0},{type:'tilt',seq:0,x:NaN,z:0}])assert.equal(signal.receive(m,0),false);
 assert.equal(signal.receive({type:'tilt',seq:0,x:20,z:-20,ready:true},0),true);const a=signal.sample(.05,100);assert.ok(a.ready&&a.tilt.x>0&&a.tilt.x<.65&&a.tilt.z<0);assert.equal(signal.receive({type:'tilt',seq:0,x:0,z:0},100),false);assert.equal(signal.sample(.05,901).ready,false);for(let i=0;i<100;i++)signal.sample(.05,1000);assert.ok(Math.abs(signal.value.x)<.0001);
});
test('device calibration waits for stable, screen-up samples and is cancelled cleanly',async()=>{
 const oldEvent=globalThis.DeviceOrientationEvent,oldWindow=globalThis.window,oldPerf=globalThis.performance;let listener,removed=0,clock=0,asked=0;
 globalThis.DeviceOrientationEvent={requestPermission:async()=>{asked++;return 'granted';}};globalThis.window={addEventListener:(name,fn)=>listener=fn,removeEventListener:()=>removed++};globalThis.performance={now:()=>clock};const sensor=new PhoneTilt();
 try{await sensor.start();assert.equal(asked,1);for(let i=0;i<35;i++){clock=i*50;listener({beta:5,gamma:2});}assert.equal(sensor.sample().ready,true);clock+=50;listener({beta:12,gamma:15});const sample=sensor.sample();assert.ok(sample.x>.2&&sample.z>.1);sensor.recalibrate();assert.equal(sensor.sample().ready,false);sensor.stop();assert.equal(removed,1);}finally{globalThis.DeviceOrientationEvent=oldEvent;globalThis.window=oldWindow;globalThis.performance=oldPerf;}
});
test('denied motion access and unavailable hardware do not pretend to be ready',async()=>{
 const oldEvent=globalThis.DeviceOrientationEvent;try{globalThis.DeviceOrientationEvent={requestPermission:async()=>'denied'};await assert.rejects(new PhoneTilt().start(),{name:'NotAllowedError'});delete globalThis.DeviceOrientationEvent;await assert.rejects(new PhoneTilt().start(),/unavailable/);}finally{if(oldEvent)globalThis.DeviceOrientationEvent=oldEvent;else delete globalThis.DeviceOrientationEvent;}
});
test('level platform catches falling data, accumulates layers, and preserves meaningful labels',()=>{
 const p=new HoldPlatform();for(let i=0;i<1200;i++)p.update(1/60,{x:0,z:0},cards);assert.ok(p.bodies.length>18);assert.ok(p.bodies.some(b=>b.y<.2&&!b.fallen));assert.ok(p.bodies.some(b=>b.y>.2&&b.y<1&&!b.fallen));assert.ok(p.bodies.every(b=>cards.some(c=>c.id===b.cardId)&&b.label));assert.ok(p.spilled<12);assert.equal(validPlatform(p.snapshot()),true);
});
test('tilting lowers the same edge towards which gravity carries the data; blocks spill over open edges',()=>{
 const p=new HoldPlatform();for(let i=0;i<900;i++)p.update(1/60,{x:.35,z:0},cards);assert.ok(p.spilled>10);assert.ok(platformPoint(1,0,0,{x:.3,z:0}).y<0);assert.ok(platformPoint(0,0,1,{x:0,z:.3}).y<0);assert.ok(p.bodies.every(b=>Number.isFinite(b.y)&&Number.isFinite(b.x)));
});
test('fixed-step platform has comparable outcomes across 30/60/120Hz and bounded populations',()=>{
 const run=fps=>{const p=new HoldPlatform();for(let i=0;i<fps*10;i++)p.update(1/fps,{x:.06,z:.02},cards);return p;},a=run(60);for(const fps of [30,120]){const b=run(fps);assert.equal(a.nextId,b.nextId);assert.ok(Math.abs(a.spilled-b.spilled)<=1);for(const p of b.bodies){const same=a.bodies.find(x=>x.id===p.id);if(same)assert.ok(Math.hypot(same.x-p.x,same.z-p.z)<.04);}}for(let i=0;i<60*120;i++)a.update(1/60,{x:0,z:0},cards);assert.ok(a.bodies.length<=90);
});
test('phone is a validated mirror of authoritative positions, not a second simulation',()=>{
 const p=new HoldPlatform();for(let i=0;i<180;i++)p.update(1/60,{},cards);const snapshot=p.snapshot(),view=new PlatformPhoneView({getContext:()=>({})});assert.equal(view.receive(snapshot,100),true);assert.deepEqual([...view.current.values()],snapshot.bodies);assert.equal(view.receive({...snapshot,time:-1},110),false);assert.equal(view.receive({...snapshot,bodies:[{...snapshot.bodies[0],x:Infinity}]},110),false);assert.equal(view.receive({...snapshot,bodies:Array(91).fill(snapshot.bodies[0])},110),false);
});
test('globe landmarks cover the inhabited continents and remain attached to a rotating sphere at rest',()=>{
 const globe=new DataEarth();assert.ok(globe.particles.length>4000);for(const [lon,lat] of [[-100,40],[-60,-10],[20,0],[100,40],[135,-25]])assert.ok(globe.points.some(([a,b])=>Math.abs(a-lon)<5&&Math.abs(b-lat)<5));const angle=globe.rotation;for(let i=0;i<60;i++)globe.update(1/60,0,'fact');assert.ok(globe.rotation>angle);for(const p of globe.positions()){assert.ok(Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-8);assert.equal(p.factId,'fact');}
});
test('blowing lifts only a limited fraction, accelerates rotation, conserves material and settles back',()=>{
 const globe=new DataEarth(),total=globe.particles.length;for(let i=0;i<180;i++)globe.update(1/60,1,'a');let lifted=globe.particles.filter(p=>p.lift>.008).length;assert.ok(lifted>50&&lifted<total*.16);assert.ok(globe.speed>.2);assert.equal(globe.particles.length,total);assert.ok(globe.particles.every(p=>p.lift<=.48));for(let i=0;i<900;i++)globe.update(1/60,0,'b');assert.ok(globe.particles.filter(p=>p.lift>.008).length<5);assert.ok(globe.speed<.057);assert.equal(globe.particles.length,total);
});
test('globe pause does not move or launch pollution and invalid clocks are ignored',()=>{
 const g=new DataEarth([[0,0],[45,20]]),before=JSON.stringify(g.particles);for(const dt of [0,-1,NaN,Infinity])g.update(dt,1,'changed');assert.equal(JSON.stringify(g.particles),before);assert.equal(g.rotation,-.35);
});
test('all seven controller languages explain screen-up calibration and motion permission',()=>{for(const language of ['en','zh','es','fr','ja','ko','ar'])for(const key of ['hint','connect','calibrate','ready','micDenied','recenter','unavailable'])assert.ok(holdPhoneCopy[language][key]?.length>1);});
