import test from 'node:test';
import assert from 'node:assert/strict';
import {startCameraStream} from '../dist/src/camera-stream.js';

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
function fixture(play=()=>Promise.resolve()){
 const track={stops:0,stop(){this.stops++;}},stream={getTracks:()=>[track]},attributes=new Map();
 const video={readyState:4,videoWidth:1280,videoHeight:720,paused:false,srcObject:null,setAttribute:(name,value)=>attributes.set(name,value),play};
 return {track,stream,video,attributes,devices:{getUserMedia:async()=>stream}};
}
test('camera is explicitly muted and inline before its stream is exposed to the app',async()=>{
 const f=fixture();let exposed=false;
 const stream=await startCameraStream(f.video,f.devices,{onStream(value){exposed=true;assert.equal(value,f.stream);assert.equal(f.video.srcObject,value);for(const name of ['muted','defaultMuted','autoplay','playsInline'])assert.equal(f.video[name],true);}});
 assert.equal(stream,f.stream);assert.ok(exposed);assert.ok(f.attributes.has('playsinline'));assert.equal(f.track.stops,0);
});
test('a pending playback promise times out and releases an unusable camera',async()=>{
 const f=fixture(()=>new Promise(()=>{}));f.video.readyState=0;f.video.videoWidth=0;f.video.paused=true;
 await assert.rejects(startCameraStream(f.video,f.devices,{playTimeout:2}),{name:'CameraPlaybackError'});
 assert.equal(f.track.stops,1);assert.equal(f.video.srcObject,null);
});
test('already playing frames remain usable even when the browser leaves play pending',async()=>{
 const f=fixture(()=>new Promise(()=>{}));assert.equal(await startCameraStream(f.video,f.devices,{playTimeout:2}),f.stream);assert.equal(f.track.stops,0);
});
test('a permission request arriving after its deadline cannot leave a live camera behind',async()=>{
 const f=fixture(),request=deferred();
 await assert.rejects(startCameraStream(f.video,{getUserMedia:()=>request.promise},{acquireTimeout:2}),{name:'TimeoutError'});
 request.resolve(f.stream);await new Promise(resolve=>setImmediate(resolve));assert.equal(f.track.stops,1);assert.equal(f.video.srcObject,null);
});
test('replaced startup attempts release their stream and cannot replace a newer stream',async()=>{
 const f=fixture(),play=deferred(),newer={};let current=true;
 f.video.play=()=>play.promise;
 const pending=startCameraStream(f.video,f.devices,{isCurrent:()=>current,onStream(){current=false;f.video.srcObject=newer;play.resolve();}});
 await assert.rejects(pending,{name:'AbortError'});assert.equal(f.track.stops,1);assert.equal(f.video.srcObject,newer);
});

test('a video with pending metadata waits for its first usable frame instead of failing immediately',async()=>{const f=fixture();f.video.readyState=0;f.video.videoWidth=0;setTimeout(()=>{f.video.readyState=4;f.video.videoWidth=640;},5);assert.equal(await startCameraStream(f.video,f.devices,{playTimeout:100}),f.stream);});
test('a resolved permission and visible frames never wait for a hanging play promise',async()=>{const f=fixture(()=>new Promise(()=>{}));let deadline=false;const stream=await startCameraStream(f.video,f.devices,{setTimeout(fn,ms){return setTimeout(()=>{deadline=true;fn();},ms);},playTimeout:100});assert.equal(stream,f.stream);assert.equal(deadline,false);});
test('an unsupported camera constraint retries with the default camera without requesting audio',async()=>{const f=fixture(),requests=[];const devices={async getUserMedia(c){requests.push(c);if(requests.length===1)throw Object.assign(Error('fixed frame rate'),{name:'OverconstrainedError'});return f.stream;}};await startCameraStream(f.video,devices);assert.equal(requests.length,2);assert.deepEqual(requests[1],{audio:false,video:true});});
