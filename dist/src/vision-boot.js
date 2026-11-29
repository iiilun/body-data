// A main-thread watchdog can recover even when a worker is stuck inside GPU/WASM.
export class VisionBoot{
 constructor({createWorker,onWorker=()=>{},onProgress=()=>{},onReady=()=>{},onMessage=()=>{},onError=()=>{},setTimeout:setTimer=(fn,ms)=>globalThis.setTimeout(fn,ms),clearTimeout:clearTimer=id=>globalThis.clearTimeout(id)}){
  Object.assign(this,{createWorker,onWorker,onProgress,onReady,onMessage,onError,setTimer,clearTimer});this._worker=null;this.active=false;this.ready=false;this.stallTimer=null;this.totalTimer=null;
 }
 get worker(){return this._worker;}
 start(){
  this.stop();this.active=true;this.ready=false;this.retried=false;
  this.totalTimer=this.setTimer(()=>this.fail(Error('Vision initialization timed out')),90000);
  this.spawn('GPU');return this.worker;
 }
 clearStartup(){this.clearTimer(this.stallTimer);this.clearTimer(this.totalTimer);this.stallTimer=this.totalTimer=null;}
 stop(){this.active=false;this.ready=false;this.clearStartup();this._worker?.terminate();this._worker=null;this.onWorker(null);}
 armStall(){this.clearTimer(this.stallTimer);this.stallTimer=this.setTimer(()=>this.workerFailed(Error('Vision initialization stalled')),this.delegate==='CPU'?45000:20000);}
 spawn(delegate){
  this.clearTimer(this.stallTimer);this._worker?.terminate();this._worker=null;this.delegate=delegate;this.onWorker(null);this.onProgress(0,delegate);
  let worker;try{worker=this.createWorker();}catch(error){this.workerFailed(error);return;}
  this._worker=worker;this.onWorker(worker);this.armStall();
  worker.onmessage=({data:message})=>{
   if(!this.active||worker!==this.worker)return;
   if(message.type==='progress'){if(!this.ready){this.armStall();this.onProgress(message.value,delegate);}return;}
   if(message.type==='ready'){if(!this.ready){this.ready=true;this.clearStartup();this.onReady(message);}return;}
   if(message.type==='error'){this.workerFailed(Error(message.message||'Vision worker failed'));return;}
   this.onMessage(message);
  };
  worker.onerror=event=>{if(this.active&&worker===this.worker)this.workerFailed(Error(event.message||'Vision worker failed'));};
  worker.onmessageerror=()=>{if(this.active&&worker===this.worker)this.workerFailed(Error('Vision worker message failed'));};
  try{worker.postMessage({type:'init',delegate});}catch(error){this.workerFailed(error);}
 }
 workerFailed(error){
  if(!this.active)return;
  if(!this.ready&&!this.retried){this.retried=true;this.spawn('CPU');return;}
  this.fail(error);
 }
 fail(error){if(!this.active)return;this.stop();this.onError(error instanceof Error?error:Error(String(error)));}
}
