// Low-latency body, hands and a 250 KB person/background segmenter.
let poseModel,handModel,segmenter,ready=false,lastHands=[],lastLabels=[],lastHandTime=0,lastGestures=[],frame=0,gestureMode=true,personIndex=1,segmentLabels=[],initializing=false;
const asset=p=>new URL(p,self.location.href).href;
async function initialize({delegate='CPU',reloadAssets=false}={}){
 self.postMessage({type:'progress',value:.05,stage:'runtime'});
 const {loadModelAsset}=await import('./src/model-assets.js?v=5.18.1');
 const {FilesetResolver,PoseLandmarker,HandLandmarker,GestureRecognizer,ImageSegmenter}=await import('./vendor/vision_bundle.mjs');
 const files=await FilesetResolver.forVisionTasks(asset('./vendor/wasm'));
 // Fetch every large binary explicitly, including WASM; constructor-internal
 // downloads used to leave the progress bar still for minutes on a cold visit.
 const local=/^(localhost|127\.0\.0\.1)$/.test(new URL(self.location.href).hostname);
 const sources={gesture_recognizer:'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',hand_landmarker:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',pose_landmarker_lite:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',selfie_landscape:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter_landscape/float16/latest/selfie_segmenter_landscape.tflite'};
 let downloaded=0;const received=new Map(),sizes={runtime:11000000,hands:8373440,body:5777746,segmentation:249537};
 const report=(stage,n,total)=>{received.set(stage,Math.min(1,n/(total||sizes[stage]||8000000)));const fraction=[...received.values()].reduce((a,b)=>a+b,0)/4;self.postMessage({type:'progress',stage,value:.05+.72*fraction,downloaded});};
 const download=(path,stage,official)=>{let previous=0;return loadModelAsset(local?asset(path):official||asset(path),{fallbackUrl:asset(path),reload:reloadAssets,onAttempt:attempt=>{previous=0;self.postMessage({type:'progress',value:.05,stage:stage+'-download-'+attempt});},onProgress:(n,total)=>{downloaded+=Math.max(0,n-previous);previous=n;report(stage,n,total);}});};
 const wasmName=files.wasmBinaryPath.split('/').pop();
 const [runtimeBytes,gestureBytes,poseBytes,segmentBytes]=await Promise.all([
  download('./vendor/wasm/'+wasmName,'runtime','https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm/'+wasmName),
  download('./models/gesture_recognizer.task','hands',sources.gesture_recognizer),
  download('./models/pose_landmarker_lite.task','body',sources.pose_landmarker_lite),
  download('./models/selfie_landscape.tflite','segmentation',sources.selfie_landscape)
 ]);
 const runtimeUrl=URL.createObjectURL(new Blob([runtimeBytes],{type:'application/wasm'}));files.wasmBinaryPath=runtimeUrl;
 const create=async(Task,options)=>{
  if(delegate==='CPU')return Task.createFromOptions(files,{...options,baseOptions:{...options.baseOptions,delegate:'CPU'}});
  try{return await Task.createFromOptions(files,{...options,canvas:new OffscreenCanvas(480,360),baseOptions:{...options.baseOptions,delegate:'GPU'}})}
  catch{return Task.createFromOptions(files,{...options,baseOptions:{...options.baseOptions,delegate:'CPU'}})}
 };
 self.postMessage({type:'progress',value:.80,stage:'hands-create'});
 try{handModel=await create(GestureRecognizer,{baseOptions:{modelAssetBuffer:gestureBytes},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.4,cannedGesturesClassifierOptions:{scoreThreshold:.45,maxResults:1}});}
 catch{gestureMode=false;handModel=await create(HandLandmarker,{baseOptions:{modelAssetBuffer:await download('./models/hand_landmarker.task','hands',sources.hand_landmarker)},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.4});}
 self.postMessage({type:'progress',value:.85,stage:'body-create'});
 poseModel=await create(PoseLandmarker,{baseOptions:{modelAssetBuffer:poseBytes},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.45});
 self.postMessage({type:'progress',value:.90,stage:'segmentation-create'});
 segmenter=await create(ImageSegmenter,{baseOptions:{modelAssetBuffer:segmentBytes},runningMode:'VIDEO',outputCategoryMask:true,outputConfidenceMasks:false});
 segmentLabels=segmenter.getLabels();const named=segmentLabels.findIndex(label=>/person|selfie|human/i.test(label));if(named>=0)personIndex=named;
 self.postMessage({type:'progress',value:.95,stage:'warmup'});
 if(typeof OffscreenCanvas==='function'){
  const canvas=new OffscreenCanvas(480,360),context=canvas.getContext('2d');
  if(context&&typeof canvas.transferToImageBitmap==='function'){
   context.fillStyle='#000';context.fillRect(0,0,480,360);const warm=canvas.transferToImageBitmap();
   try{if(gestureMode)handModel.recognizeForVideo(warm,0);else handModel.detectForVideo(warm,0);poseModel.detectForVideo(warm,0);segmenter.segmentForVideo(warm,0,()=>{});}finally{warm.close();}
  }
 }
 URL.revokeObjectURL(runtimeUrl);ready=true;self.postMessage({type:'ready',segmentLabels,delegate});
}
self.onmessage=async({data})=>{
 if(data.type==='init'){if(initializing||ready)return;initializing=true;try{await initialize(data)}catch(e){self.postMessage({type:'error',message:String(e.stack||e)})}finally{initializing=false;}return;}
 if(data.type!=='frame')return;const bitmap=data.bitmap;
 if(!ready){bitmap.close();self.postMessage({type:'skipped'});return;}
 const start=performance.now();
 try{
  frame++;let mask,width=0,height=0,maskStats;
  if(data.mode==='hands'||data.mode==='menu'||data.mode==='align'||frame%2===0||frame===1){const r=gestureMode?handModel.recognizeForVideo(bitmap,data.timestamp):handModel.detectForVideo(bitmap,data.timestamp);lastHands=r.landmarks||[];lastLabels=r.handednesses||r.handedness||[];lastGestures=gestureMode?lastHands.map((_,i)=>r.gestures?.[i]?.length?r.gestures[i]:[{categoryName:'None',score:1}]):[];lastHandTime=data.timestamp;self.postMessage({type:'hands',timestamp:data.timestamp,hands:lastHands,handedness:lastLabels,gestures:lastGestures,elapsed:performance.now()-start});}
  if(data.mode==='hands'||data.mode==='menu'&&frame%3!==1){self.postMessage({type:'skipped',elapsed:performance.now()-start});return;}
  const pose=poseModel.detectForVideo(bitmap,data.timestamp),landmarks=pose.landmarks?.[0]||[];
  segmenter.segmentForVideo(bitmap,data.timestamp,r=>{const m=r.categoryMask;if(m){const raw=m.getAsUint8Array();mask=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)mask[i]=raw[i]===personIndex?1:0;width=m.width;height=m.height;if(data.debug)maskStats={labels:segmentLabels,personIndex,total:mask.reduce((n,x)=>n+(x>0),0),length:mask.length};}});
  self.postMessage({type:'result',timestamp:data.timestamp,landmarks,hands:lastHands,handedness:lastLabels,handTime:lastHandTime,gestures:lastGestures,mask,width,height,maskStats,elapsed:performance.now()-start},mask?[mask.buffer]:[]);
 }catch(e){self.postMessage({type:'frame-error',message:String(e.stack||e)})}finally{bitmap.close();}
};
