const namedError=(name,message,cause)=>Object.assign(new Error(message,{cause}),{name});

// Neither a pending permission request nor a stalled autoplay promise may hold
// the artwork's startup open forever. Late streams still belong to this attempt.
export async function startCameraStream(video,mediaDevices,options={}){
 const isCurrent=options.isCurrent||(()=>true),schedule=options.setTimeout||setTimeout,cancel=options.clearTimeout||clearTimeout,stopped=new WeakSet();
 const stop=stream=>{if(!stream||stopped.has(stream))return;stopped.add(stream);for(const track of stream.getTracks())try{track.stop();}catch{}};
 const aborted=()=>namedError('AbortError','Camera startup was replaced');
 const bounded=(promise,ms,message)=>{
  let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=schedule(()=>reject(namedError('TimeoutError',message)),ms);})]).finally(()=>cancel(timer));
 };
 let accepting=true,stream;
 const constraints=options.constraints||{audio:false,video:{width:{ideal:1280},height:{ideal:720},aspectRatio:{ideal:options.aspect||16/9},frameRate:{ideal:30,max:30},facingMode:{ideal:'user'}}};
 const request=Promise.resolve().then(async()=>{try{return await mediaDevices.getUserMedia(constraints);}catch(error){if(!options.constraints&&error.name==='OverconstrainedError')return mediaDevices.getUserMedia({audio:false,video:true});throw error;}});
 request.then(value=>{if(!accepting||!isCurrent())stop(value);},()=>{});
 try{
  stream=await bounded(request,options.acquireTimeout??45000,'Camera permission or device startup timed out');
  if(!isCurrent())throw aborted();
  video.muted=true;video.defaultMuted=true;video.autoplay=true;video.playsInline=true;
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('autoplay','');
  video.srcObject=stream;options.onStream?.(stream);
  const usable=()=>video.readyState>=2&&video.videoWidth>0&&video.videoHeight>0&&!video.paused;
  let poll;try{
   const frames=new Promise((resolve,reject)=>{const check=()=>{if(!isCurrent()){reject(aborted());return;}if(usable()){resolve();return;}poll=schedule(check,25);};check();});
   const playback=Promise.resolve().then(()=>video.play()).then(()=>new Promise(()=>{}),error=>{if(!usable())throw error;});
   await bounded(Promise.race([frames,playback]),options.playTimeout??8000,'Camera video frames timed out');
  }catch(error){throw namedError('CameraPlaybackError','Camera could not deliver video frames. Retry to start the camera.',error);}finally{cancel(poll);}
  if(!isCurrent())throw aborted();
  if(!usable())throw namedError('CameraPlaybackError','Camera did not provide a playable video frame. Retry to start the camera.');
  return stream;
 }catch(error){
  accepting=false;stop(stream);if(stream&&video.srcObject===stream)video.srcObject=null;
  if(!isCurrent()&&error.name!=='AbortError')throw aborted();throw error;
 }
}
