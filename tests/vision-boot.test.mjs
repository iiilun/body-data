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
test('a hung GPU worker is terminated and retried once on CPU, then times out instead of hanging',()=>{
 const f=fixture();f.boot.start();assert.equal(f.workers[0].sent[0].delegate,'GPU');f.advance(20000);
 assert.equal(f.workers.length,2);assert.ok(f.workers[0].terminated);assert.equal(f.workers[1].sent[0].delegate,'CPU');
 f.advance(45000);assert.equal(f.errors.length,1);assert.equal(f.boot.worker,null);assert.equal(f.timers.size,0);f.advance(100000);assert.equal(f.errors.length,1);
});
test('continuing progress cannot postpone the absolute ninety-second initialization deadline',()=>{
 const f=fixture();f.boot.start();for(let i=0;i<8;i++){f.advance(10000);f.boot.worker.emit({type:'progress',value:.15});}f.advance(10000);
 assert.equal(f.errors.length,1);assert.match(f.errors[0].message,/timed out/);assert.equal(f.workers.length,1);
});
test('worker errors retry during boot and CPU failures are reported only once',()=>{
 const f=fixture();f.boot.start();f.workers[0].onerror({message:'GPU unavailable'});assert.equal(f.workers.length,2);
 f.workers[1].emit({type:'error',message:'CPU unavailable'});assert.equal(f.errors.length,1);assert.match(f.errors[0].message,/CPU/);assert.equal(f.timers.size,0);
 f.workers[1].onerror({message:'late'});assert.equal(f.errors.length,1);
});
test('ready clears every startup timer, relays inference frames and reports later worker failure',()=>{
 const f=fixture();f.boot.start();const worker=f.boot.worker;worker.emit({type:'ready',segmentLabels:['background','person']});assert.equal(f.ready.length,1);assert.equal(f.timers.size,0);
 worker.emit({type:'hands',hands:[[]]});worker.emit({type:'result',landmarks:[]});f.advance(100000);assert.equal(f.messages.length,2);assert.equal(f.errors.length,0);
 worker.onerror({message:'runtime failure'});assert.equal(f.workers.length,1);assert.equal(f.errors.length,1);
});
test('old workers and stopped sessions cannot signal ready, add progress or restart detection',()=>{
 const f=fixture();f.boot.start();const stale=f.boot.worker;f.advance(20000);const current=f.boot.worker,progress=f.progress.length;
 stale.emit({type:'ready'});stale.emit({type:'progress',value:1});stale.onerror({message:'late'});assert.equal(f.ready.length,0);assert.equal(f.progress.length,progress);assert.equal(f.boot.worker,current);
 f.boot.stop();current.emit({type:'ready'});current.emit({type:'hands'});f.advance(100000);assert.equal(f.ready.length,0);assert.equal(f.messages.length,0);assert.equal(f.errors.length,0);assert.equal(f.timers.size,0);
});
