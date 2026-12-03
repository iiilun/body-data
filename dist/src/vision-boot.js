// CPU-first avoids serial GPU-task creation deadlocks. The watchdog lives on
// the main thread, so a blocked worker cannot disable its own recovery timer.
export class VisionBoot{
 constructor({createWorker,onWorker=()=>{},onProgress=()=>{},onReady=()=>{},onMessage=()=>{},onError=()=>{},setTimeout:setTimer=(fn,ms)=>globalThis.setTimeout(fn,ms),clearTimeout:clearTimer=id=>globalThis.clearTimeout(id)}){Object.assign(this,{createWorker,onWorker,onProgress,onReady,onMessage,onError,setTimer,clearTimer});this._worker=null;this.active=false;this.ready=false;this.stallTimer=null;this.totalTimer=null;this.frameTimer=null;}
 get worker(){return this._worker;}
 start(){this.stop();this.active=true;this.ready=false;this.startupRetries=0;this.runtimeRetries=0;this.beginStartup();this.spawn(false);return this.worker;}
 beginStartup(){this.clearTimer(this.totalTimer);this.totalTimer=this.setTimer(()=>this.fail(Error('Vision initialization timed out')),300000);}
 clearStartup(){this.clearTimer(this.stallTimer);this.clearTimer(this.totalTimer);this.stallTimer=this.totalTimer=null;}
 clearFrame(){this.clearTimer(this.frameTimer);this.frameTimer=null;this.inflight=false;}
 stop(){this.active=false;this.ready=false;this.clearStartup();this.clearFrame();this._worker?.terminate();this._worker=null;this.onWorker(null);}
 armStall(){this.clearTimer(this.stallTimer);this.stallTimer=this.setTimer(()=>this.workerFailed(Error('Vision initialization stalled at '+(this.stage||'runtime'))),30000);}
 beginFrame(){if(!this.active||!this.ready||this.inflight)return false;this.inflight=true;this.frameTimer=this.setTimer(()=>this.workerFailed(Error('Vision frame processing timed out')),6000);return true;}
 spawn(reloadAssets){
  this.clearTimer(this.stallTimer);this.clearFrame();this._worker?.terminate();this._worker=null;this.ready=false;this.frameErrors=0;this.stage='';this.progress=-1;this.downloaded=0;this.onWorker(null);this.onProgress(0,'CPU');
  let worker;try{worker=this.createWorker();}catch(error){this.workerFailed(error);return;}
  this._worker=worker;this.onWorker(worker);this.armStall();
  worker.onmessage=({data:message})=>{
   if(!this.active||worker!==this.worker)return;
   if(message.type==='progress'){if(!this.ready){const stage=message.stage||'';if(stage!==this.stage||message.value>this.progress||message.downloaded>this.downloaded){this.downloaded=Math.max(this.downloaded,message.downloaded||0);this.stage=stage;this.progress=Math.max(this.progress,message.value||0);this.armStall();this.onProgress(this.progress,'CPU',stage,message);}}return;}
   if(message.type==='ready'){if(!this.ready){this.ready=true;this.clearStartup();this.onReady(message);}return;}
   if(message.type==='error'){this.workerFailed(Error(message.message||'Vision worker failed'));return;}
   if(['result','skipped','frame-error'].includes(message.type))this.clearFrame();
   if(message.type==='frame-error'){if(++this.frameErrors>=3){this.workerFailed(Error(message.message||'Repeated inference failure'));return;}}else if(message.type==='result'||message.type==='skipped')this.frameErrors=0;
   this.onMessage(message);
  };
  worker.onerror=event=>{if(this.active&&worker===this.worker)this.workerFailed(Error(event.message||'Vision worker failed'));};
  worker.onmessageerror=()=>{if(this.active&&worker===this.worker)this.workerFailed(Error('Vision worker message failed'));};
  try{worker.postMessage({type:'init',delegate:'CPU',reloadAssets});}catch(error){this.workerFailed(error);}
 }
 workerFailed(error){
  if(!this.active)return;
  if(this.ready){if(this.runtimeRetries++<1){this.startupRetries=0;this.beginStartup();this.spawn(false);return;}}
  else if(this.startupRetries++<1){this.spawn(true);return;}
  this.fail(error);
 }
 fail(error){if(!this.active)return;this.stop();this.onError(error instanceof Error?error:Error(String(error)));}
}
