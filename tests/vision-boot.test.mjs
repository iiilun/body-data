import test from 'node:test';
import assert from 'node:assert/strict';
import {VisionBoot} from '../dist/src/vision-boot.js';

function fixture(){
 let now=0,id=0;const timers=new Map(),workers=[],messages=[],errors=[],ready=[],progress=[];
 const setTimeout=(fn,ms)=>{timers.set(++id,{fn,time:now+ms});return id;},clearTimeout=id=>timers.delete(id);
 function advance(ms){const end=now+ms;for(;;){const next=[...timers].filter(([,t])=>t.time<=end).sort((a,b)=>a[1].time-b[1].time)[0];if(!next)break;now=next[1].time;timers.delete(next[0]);next[1].fn();}now=end;}
 const boot=new VisionBoot({createWorker(){const worker={sent:[],terminated:false,postMessage(m){this.sent.push(m);},terminate(){this.terminated=true;},emit(m){this.onmessage({data:m});}};workers.push(worker);return worker;},onProgress:(...p)=>progress.push(p),onReady:m=>ready.push(m),onMessage:m=>messages.push(m),onError:e=>errors.push(e),setTimeout,clearTimeout});
 return {boot,workers,messages,errors,ready,progress,timers,advance};
}
test('CPU startup terminates a stalled model and retries cleanly with refreshed assets once',()=>{
 const f=fixture();f.boot.start();assert.equal(f.workers[0].sent[0].delegate,'CPU');f.advance(30000);
 assert.equal(f.workers.length,2);assert.ok(f.workers[0].terminated);assert.equal(f.workers[1].sent[0].delegate,'CPU');
 f.advance(30000);assert.equal(f.errors.length,1);assert.equal(f.boot.worker,null);assert.equal(f.timers.size,0);f.advance(100000);assert.equal(f.errors.length,1);
});
test('duplicate progress cannot postpone a stalled stage and genuine stage progress cannot exceed the global deadline',()=>{
 const f=fixture();f.boot.start();f.boot.worker.emit({type:'progress',value:.5,stage:'body'});f.advance(10000);f.boot.worker.emit({type:'progress',value:.5,stage:'body'});f.advance(20000);assert.equal(f.workers.length,2);assert.equal(f.workers[1].sent[0].reloadAssets,true);
 const g=fixture();g.boot.start();for(let i=0;i<29;i++){g.advance(10000);g.boot.worker.emit({type:'progress',value:i*.1,stage:'stage'+i});}g.advance(10000);assert.equal(g.errors.length,1);assert.match(g.errors[0].message,/timed out/);
});
test('worker errors retry during boot and CPU failures are reported only once',()=>{
 const f=fixture();f.boot.start();f.workers[0].onerror({message:'GPU unavailable'});assert.equal(f.workers.length,2);
 f.workers[1].emit({type:'error',message:'CPU unavailable'});assert.equal(f.errors.length,1);assert.match(f.errors[0].message,/CPU/);assert.equal(f.timers.size,0);
 f.workers[1].onerror({message:'late'});assert.equal(f.errors.length,1);
});
test('ready clears every startup timer, relays inference frames and reports later worker failure',()=>{
 const f=fixture();f.boot.start();const worker=f.boot.worker;worker.emit({type:'ready',segmentLabels:['background','person']});assert.equal(f.ready.length,1);assert.equal(f.timers.size,0);
 worker.emit({type:'hands',hands:[[]]});worker.emit({type:'result',landmarks:[]});f.advance(100000);assert.equal(f.messages.length,2);assert.equal(f.errors.length,0);
 worker.onerror({message:'runtime failure'});assert.equal(f.workers.length,2);assert.equal(f.errors.length,0);f.workers[1].emit({type:'ready'});f.workers[1].onerror({message:'repeated runtime failure'});assert.equal(f.errors.length,1);
});
test('old workers and stopped sessions cannot signal ready, add progress or restart detection',()=>{
 const f=fixture();f.boot.start();const stale=f.boot.worker;f.advance(30000);const current=f.boot.worker,progress=f.progress.length;
 stale.emit({type:'ready'});stale.emit({type:'progress',value:1});stale.onerror({message:'late'});assert.equal(f.ready.length,0);assert.equal(f.progress.length,progress);assert.equal(f.boot.worker,current);
 f.boot.stop();current.emit({type:'ready'});current.emit({type:'hands'});f.advance(100000);assert.equal(f.ready.length,0);assert.equal(f.messages.length,0);assert.equal(f.errors.length,0);assert.equal(f.timers.size,0);
});

test('a stalled first inference recovers even if the worker has already sent an early hand result',()=>{const f=fixture();f.boot.start();const old=f.boot.worker;old.emit({type:'ready'});assert.equal(f.boot.beginFrame(),true);assert.equal(f.boot.beginFrame(),false);old.emit({type:'hands',hands:[]});f.advance(6000);assert.equal(old.terminated,true);assert.equal(f.workers.length,2);assert.equal(f.boot.ready,false);f.workers[1].emit({type:'ready'});assert.equal(f.boot.beginFrame(),true);f.advance(6000);assert.equal(f.errors.length,1);assert.equal(f.timers.size,0);});
test('terminal frame messages clear the watchdog and allow the next frame; cancellation clears every timer',()=>{for(const type of ['result','skipped','frame-error']){const f=fixture();f.boot.start();f.boot.worker.emit({type:'ready'});assert.equal(f.boot.beginFrame(),true);f.boot.worker.emit({type});f.advance(6100);assert.equal(f.workers.length,1);assert.equal(f.boot.beginFrame(),true);f.boot.stop();f.advance(100000);assert.equal(f.errors.length,0);assert.equal(f.timers.size,0);}});
test('late old-worker responses cannot unlock an in-flight request on the recovered worker',()=>{const f=fixture();f.boot.start();const old=f.boot.worker;old.emit({type:'ready'});f.boot.beginFrame();f.advance(6000);const current=f.boot.worker;current.emit({type:'ready'});f.boot.beginFrame();old.emit({type:'result'});assert.equal(f.boot.beginFrame(),false);assert.equal(f.messages.length,0);current.emit({type:'result'});assert.equal(f.boot.beginFrame(),true);});

test('repeated inference exceptions trigger one clean restart instead of leaving a nonworking ready worker',()=>{const f=fixture();f.boot.start();const old=f.boot.worker;old.emit({type:'ready'});for(let i=0;i<3;i++){f.boot.beginFrame();old.emit({type:'frame-error',message:'broken graph'});}assert.equal(f.workers.length,2);assert.equal(old.terminated,true);assert.equal(f.boot.ready,false);assert.equal(f.errors.length,0);});

test('actual incoming bytes keep a compressed transfer alive even after its visual percentage is unchanged',()=>{const f=fixture();f.boot.start();for(let i=1;i<=4;i++){f.advance(20000);f.boot.worker.emit({type:'progress',stage:'runtime',value:.77,downloaded:i*1000000});}assert.equal(f.workers.length,1);assert.equal(f.errors.length,0);f.advance(30000);assert.equal(f.workers.length,2);});
