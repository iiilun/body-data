import {PhoneHost} from './phone-link.js?v=6.3.1';
import {PhonePairView} from './phone-view.js?v=6.3.1';
import {openingStories,aboutStories} from './felt-copy.js?v=6.1.3';
import {createFeltMark} from './felt-brand.js?v=6.0.0';
import {dictionary,languages,locales} from './i18n.js?v=5.18.1';
import {clamp,pointToScreen} from './math.js?v=5.18.1';
import {DataService} from './data.js?v=6.0.0';
import {Renderer,demoPose} from './renderer.js?v=6.3.1';
import {BodyTracker} from './interaction.js?v=5.18.1';
import {copy,icon,icons,experienceMetric,facts,displayYear} from './experience.js?v=5.18.1';
import {Catalogue,words} from './catalogue.js?v=6.3.1';
import {sceneWords} from './scene-copy.js?v=6.3.1';
import {previewHand} from './glass-model.js?v=5.18.1';
import {faceAtPoint,menuPointer,menuCopy} from './menu-view.js?v=6.0.0';
import {createTopicFace,faceLabel} from './cube-art.js?v=6.0.0';
import {GestureCube,cubeControlHands,PoseGate,poseMatch,FACE_SCENES,INTERACTIVE_SCENES,preferredControlHand} from './controls.js?v=6.0.0';
import {ArrivalView} from './arrival-view.js?v=6.1.2';
import {UnfoldTransition,faceOrientation} from './unfold-transition.js?v=5.18.1';
import {WorldClockView,worldClockCopy,WORLD_CLOCK_REFERENCE} from './world-clock.js?v=6.0.0';
import {UnfoldView} from './unfold-view.js?v=5.18.1';
import {menuCubeSize,shouldStartArrivalCamera,MENU_ENTRY_ORIENTATION} from './arrival.js?v=6.1.2';
import {poseInstructions,alignmentTitles,alignmentHints,handAlignmentTitles,handAlignmentHints} from './onboarding-copy.js?v=5.22.0';
import {breatheHandMatch} from './hand-alignment.js?v=5.18.1';
import {freshPersonMask} from './camera-alignment.js?v=5.18.1';
import {DwellTargets} from './gesture-targets.js?v=5.18.1';
import {GestureToolbar} from './gesture-toolbar.js?v=6.0.0';
import {PAGE_DURATIONS,pageProgress,pageCountdown} from './page-timing.js?v=5.18.1';
import {DataDrag} from './data-drag.js?v=5.18.1';
import {FullscreenControl,fullscreenElement} from './fullscreen-control.js?v=5.18.1';
import {PrologueSequence} from './prologue.js?v=6.0.1';
import {PrologueView} from './prologue-view.js?v=6.1.3';
import {startCameraStream} from './camera-stream.js?v=5.18.1';
import {VisionBoot} from './vision-boot.js?v=5.18.1';
import {transmissionMatch,transmissionPreview} from './offline-model.js?v=5.22.0';
import {ChapterView} from './chapter-view.js?v=5.18.1';
import {chapterCopy,resolveChapterFacts} from './chapter-copy.js?v=6.3.1';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),topics=INTERACTIVE_SCENES,requestedScene=params.get('scene')==='vacant'?'breathe':params.get('scene')==='offline'?'about':params.get('scene');
$('felt-brand').append(createFeltMark('compact'));
const data=new DataService(),catalogue=new Catalogue(),renderer=new Renderer($('stage'));
const ui={state:'arrival',entranceComplete:false,previewRequested:params.get('demo')==='1',scene:'',language:languages[params.get('lang')]?params.get('lang'):'en',demo:false,tracker:new BodyTracker(),cube:new GestureCube(),gate:new PoseGate(),pose:[],hands:[],mask:null,worker:null,stream:null,busy:false,visionReady:false,session:0,time:0,elapsed:0,guideElapsed:0,lastFrame:performance.now(),lastInference:0,lastVideoTime:-1,inferenceMs:0,frameErrors:0,modelProgress:0,booting:false,errorType:null,metric:null,cards:[],mouse:null,pointerFist:false,dragging:false,gestureSeen:false,observer:{shelter:0,hold:0,space:0,thirst:0,offline:0,breathe:0},alignment:null,exitHold:0,loaded:false,statsKey:'',resultReason:'time'};
const sceneTransition=new UnfoldTransition({reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
const unfoldView=new UnfoldView($('unfold-scene'));
const chapterView=new ChapterView($('chapter'),{reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
const worldClockView=new WorldClockView($('world-data'));
const prologueSequence=new PrologueSequence({reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}),prologueView=new PrologueView($('prologue'));
const dwellTargets=new DwellTargets(),toolbar=new GestureToolbar(document);
const dataDrag=new DataDrag({gain:2});
const phoneHost=new PhoneHost(),phonePair=new PhonePairView($('phone-pair'),()=>phoneHost.start(ui.language,ui.scene),()=>{phoneHost.stop();ui.phoneMode=false;ui.guideElapsed=0;setState('guide');});
const fullscreenControl=new FullscreenControl(document,navigator,status=>fullscreenHint(status));
const arrival=new ArrivalView($('arrival'),{onSelect:language=>{dwellTargets.cancel();ui.language=language;translate();},menuFace:scene=>createTopicFace(scene,{label:title(scene),language:ui.language})});
icons.fist='<path d="M18 56V47L9 35c-3-5 3-10 7-6l4 4V23c0-6 8-6 8 0v6-9c0-6 8-6 8 0v9-8c0-6 8-6 8 0v10-5c0-6 8-6 8 0v13c0 7-4 11-8 15v2Z M20 34h17c8 0 8 9 0 9h-9M28 29v6m8-6v6m8-4v5"/>';
icons.thirst='<path d="M6 21V6h15M43 6h15v15M58 43v15H43M21 58H6V43M20 46V31c0-4 5-4 5 0v5-18c0-4 5-4 5 0v15-20c0-4 5-4 5 0v20-17c0-4 5-4 5 0v18-11c0-4 5-4 5 0v18c0 9-5 15-12 15s-13-5-13-10z"/>';
icons.offline='<path d="M7 9h50v35H7zM21 57h22M32 44v13M9 61 55 3M16 22c10-9 22-9 32 0M25 30c4-4 10-4 14 0"/>';
icons.vacant='<path d="M7 58V24L32 5l25 19v34H7zM25 58V36h15v22M14 25h10v10H14zM44 25h7v10h-7z"/>';
const text=(id,value)=>{const el=$(id),next=String(value??'');if(el.textContent!==next)el.textContent=next;};
function title(scene){if(scene==='about')return 'felt';return dictionary(ui.language)[scene]?.title||words[ui.language][scene];}
function datum(scene){const m=catalogue.primary(scene,ui.language);if(scene==='shelter'&&m)m.rate=data.metric('en','shelter')?.rate||0;return m;}
function setState(state,{keepTransition=false}={}){
 dwellTargets.cancel();arrival.setHover(null);
 if(!['scene-transition','scene-return'].includes(state)&&!keepTransition)clearSceneTransition();
 ui.state=state;if(['idle','scanning'].includes(state))text('announcement','');if(state!=='scanning')document.querySelectorAll('.cube-face').forEach(el=>el.dataset.selected='false');document.body.dataset.state=state;document.body.dataset.scene=ui.scene;
 const menu=['idle','loading','scanning','error'].includes(state);
 $('arrival').hidden=state!=='arrival';$('entrance').hidden=state!=='error';$('cube-scene').hidden=!['idle','loading','scanning'].includes(state);$('cube-guidance').hidden=!['idle','scanning'].includes(state);
 $('scan-copy').hidden=state!=='loading';$('error').hidden=state!=='error';$('chapter').hidden=!['briefing','result'].includes(state);$('alignment').hidden=state!=='align';$('motion-guide').hidden=state!=='guide';$('prologue').hidden=!['prologue','about-exit'].includes(state);$('phone-pair').hidden=state!=='phone-pair';
 if(!['briefing','result','scene-transition','scene-return'].includes(state))chapterView.reset();
 $('scene-context').hidden=true;$('coach').hidden=true;$('hand-cursor').hidden=true;
 document.querySelector('.masthead').hidden=!(menu||ui.demo&&state==='align');document.querySelector('.footer').hidden=true;
 $('back').hidden=['arrival','idle','active','scene-transition','scene-return','about-exit'].includes(state);$('fullscreen').hidden=['active','scene-transition','scene-return','about-exit'].includes(state);if(['active','scene-transition','scene-return','about-exit'].includes(state))$('fullscreen-hint').hidden=true;$('preview').hidden=state!=='error'||!ui.loaded;
 $('felt-brand').hidden=['briefing','guide','align','active','result','scene-transition','scene-return','about-exit','phone-pair'].includes(state);
 document.body.dataset.theme=['briefing','guide','align','active','result','scene-transition','phone-pair'].includes(state)?ui.scene:'menu';translate();
}
function translate(){
 const d=dictionary(ui.language),w=words[ui.language],c=copy[ui.language];document.documentElement.lang=ui.language==='zh'?'zh-Hant':ui.language;document.body.dir=ui.language==='ar'?'rtl':'ltr';
 text('preview',d.preview);text('demo-badge',d.simulation);$('demo-badge').hidden=!ui.demo;
 $('preview').hidden=ui.state!=='error'||!ui.loaded;if(!$('fullscreen-hint').hidden)fullscreenHint();
 $('sources-toggle').setAttribute('aria-label',d.data);$('sources-toggle').hidden=!ui.loaded||['active','scene-transition','scene-return','about-exit'].includes(ui.state);text('sources-title',d.data);text('retry',d.retry);text('scope',sceneWords[ui.language].globalData);text('entrance-title',d.home.join(' '));$('sources-close').setAttribute('aria-label',d.back);$('back').setAttribute('aria-label',d.back);$('fullscreen').setAttribute('aria-label',d.fullscreen);toolbar.refresh();
 $('stage').setAttribute('aria-label',ui.metric?ui.metric.title+' · '+ui.metric.short:'felt');document.title='felt'+(ui.demo?' · '+d.preview:'');
 const hint=menuCopy[ui.language];$('menu-hint').innerHTML=icon('fist');$('menu-hint').append(document.createTextNode(ui.demo?hint.preview:hint.drag+' · '));if(!ui.demo){$('menu-hint').insertAdjacentHTML('beforeend',icon('palm'));$('menu-hint').append(document.createTextNode(hint.dwell));}
 updateCubeCaption();if(!['scene-transition','scene-return'].includes(ui.state))fitCube();
 if(['briefing','result'].includes(ui.state))chapterView.update(0);if(ui.state==='guide'){text('guide-title',ui.metric.title);text('guide-pose',poseInstructions[ui.language][ui.scene]);text('guide-action',ui.metric.action);}
 if(ui.state==='align'){text('align-title',(ui.scene==='breathe'?handAlignmentTitles:alignmentTitles)[ui.language]);text('align-action',poseInstructions[ui.language][ui.scene]);}
 if(ui.state==='active')renderContext();
 if(ui.state==='error'&&ui.errorType==='data'){text('error-title','DATA UNAVAILABLE.');text('error-message','Please check your connection and try again.');}
 else if(ui.state==='error'){text('error-title',ui.errorType==='camera'?d.cameraError:d.modelError);text('error-message',ui.errorType==='unsupported'?d.notSupported:ui.errorType==='camera'?d.cameraHelp:d.modelHelp);}
 if($('sources-dialog').open)renderSources();
}
function fitCube(){
 document.querySelectorAll('.cube-face > span').forEach((el,i)=>{
  const scene=FACE_SCENES[i],name=faceLabel(scene,ui.language,title(scene));el.replaceChildren(createTopicFace(scene,{label:name,language:ui.language}));el.setAttribute('aria-hidden','true');el.parentElement.setAttribute('aria-label',name);
 });
}
function updateCubeCaption(){const scene=FACE_SCENES[ui.cube.face],name=faceLabel(scene,ui.language,title(scene));text('cube-caption',name);$('cube-scene').setAttribute('aria-label',name+' · '+menuCopy[ui.language].dwell);}
function cleanup(){phoneHost.stop();ui.session++;if(ui.visionBoot)ui.visionBoot.stop();else ui.worker?.terminate();ui.visionBoot=null;ui.worker=null;ui.visionReady=false;ui.busy=false;ui.booting=false;ui.stream?.getTracks().forEach(t=>t.stop());ui.stream=null;$('camera').srcObject=null;ui.tracker=new BodyTracker();ui.pose=[];ui.hands=[];ui.mask=null;}
function stop(){phoneHost.stop();ui.phoneMode=false;ui.entranceComplete=false;prologueSequence.reset();ui.cube=new GestureCube();ui.scene='';ui.metric=null;ui.cards=[];ui.dragging=false;ui.pointerFist=false;renderer.reset('');renderer.cells=[];arrival.reset();setState('arrival');if(!ui.loaded)loadData();}
function startPrologue({about=false,transition=false}={}){
 const fromCube=about&&transition&&ui.state==='scanning',size=fromCube?$('cube-scene').offsetWidth:0;ui.prologueMode=about?'about':'opening';ui.scene=about?'about':'';ui.metric=null;ui.cards=[];const snapshot=prologueSequence.start({storyOnly:true,stories:about?aboutStories(ui.language):openingStories(ui.language),language:ui.language});setState('prologue');prologueView.start(snapshot,{kind:ui.prologueMode});
 if(fromCube){ui.briefBitmap=prologueView.capture();sceneTransition.start('about',{width:innerWidth,height:innerHeight,size,pitch:ui.cube.pitch,yaw:ui.cube.yaw,roll:-7});setState('scene-transition');unfoldView.start({faces:[...document.querySelectorAll('#cube .cube-face svg')],bitmap:ui.briefBitmap,size,light:true,width:innerWidth,height:innerHeight});renderer.clearTransition();renderSceneTransition(0);}
}

function leavePrologue(){if(ui.state==='about-exit')return;if(ui.prologueMode!=='about'){menu(true);return;}ui.aboutExitElapsed=0;prologueView.beginExit();setState('about-exit');}

function resetEntryCube(){ui.cube.reset();const {pitch,yaw,roll}=MENU_ENTRY_ORIENTATION;Object.assign(ui.cube,{pitch,yaw,targetPitch:pitch,targetYaw:yaw,face:FACE_SCENES.indexOf('about')});$('cube').style.transform=`rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg)`;}

function menu(preserveOrientation=false){phoneHost.stop();ui.phoneMode=false;if(!ui.stream&&!ui.demo){stop();return;}ui.scene='';ui.metric=null;ui.cards=[];ui.elapsed=0;if(!preserveOrientation)ui.cube.reset();ui.exitHold=0;renderer.reset('');setState('scanning');}
function error(type,message){console.error('[felt]',type,message);cleanup();ui.errorType=type;setState('error');}
async function startCamera(){
 if(ui.booting)return;cleanup();ui.demo=false;ui.booting=true;ui.modelProgress=0;arrival.setInputReady(false);setState(ui.entranceComplete?'loading':'arrival');const session=ui.session;
 if(!navigator.mediaDevices?.getUserMedia||typeof Worker==='undefined'||typeof createImageBitmap==='undefined'){error('unsupported','Browser APIs unavailable');return;}
 try{
  const stream=await startCameraStream($('camera'),navigator.mediaDevices,{aspect:innerWidth/innerHeight,isCurrent:()=>session===ui.session,onStream:stream=>{ui.stream=stream;}});
  if(session!==ui.session){stream.getTracks().forEach(t=>t.stop());return;}ui.stream=stream;
  stream.getVideoTracks()[0].addEventListener('ended',()=>{if(session===ui.session)error('camera','Camera disconnected')});
 }catch(e){if(session===ui.session)error('camera',e);return;}
 if(session!==ui.session)return;
 try{
  ui.visionBoot=new VisionBoot({
   createWorker:()=>new Worker(new URL('../vision-worker.js?v=5.18.1',import.meta.url)),
   onWorker:worker=>{if(session===ui.session){ui.worker=worker;ui.busy=false;ui.frameErrors=0;ui.lastVideoTime=-1;if(!worker)ui.visionReady=false;}},
   onProgress:(value,delegate,stage,details)=>{if(session===ui.session){ui.modelProgress=value;const status=$('camera-startup');status.dataset.stage=stage||'runtime';status.setAttribute('aria-label','Camera tracking · '+Math.round(value*100)+'% · '+(stage||'runtime'));status.title=(stage||'runtime')+(details?.downloaded?' · '+(details.downloaded/1e6).toFixed(1)+' MB':'');}},
   onReady:()=>{if(session!==ui.session)return;ui.visionReady=true;ui.booting=false;ui.modelProgress=1;if(ui.entranceComplete&&ui.loaded&&['arrival','idle','loading'].includes(ui.state))menu(true);},
   onMessage:r=>{
   if(session!==ui.session)return;
   if(r.type==='hands'){ui.tracker.updateHands(r.hands,r.handedness,r.timestamp,r.gestures);return;}
   if(r.type==='result'){ui.busy=false;ui.frameErrors=0;ui.inferenceMs=r.elapsed;ui.tracker.update(r.landmarks,r.hands,r.handedness,r.timestamp,r.handTime,r.gestures);if(r.mask)ui.mask={data:r.mask,hasPerson:r.mask.some(v=>v>0),width:r.width,height:r.height,origin:r.landmarks?.[11]&&r.landmarks?.[12]?{x:(r.landmarks[11].x+r.landmarks[12].x)/2,y:(r.landmarks[11].y+r.landmarks[12].y)/2}:null,timestamp:r.timestamp};}
   else if(r.type==='skipped'){ui.busy=false;if(r.elapsed)ui.inferenceMs=r.elapsed;}else if(r.type==='frame-error'){ui.busy=false;if(++ui.frameErrors>=5)ui.visionBoot?.workerFailed(Error(r.message))}
   },onError:e=>{if(session===ui.session)error('model',e.message)}
  });ui.visionBoot.start();
 }catch(e){if(session===ui.session)error('model',e)}
}
function preview(){if(!ui.loaded)return;cleanup();ui.previewRequested=true;ui.demo=true;resetEntryCube();ui.scene='';ui.metric=null;ui.cards=[];if(ui.entranceComplete)setState('scanning');else{arrival.reset();setState('arrival');}}
function clearSceneTransition(){
 sceneTransition.cancel();unfoldView.clear();ui.briefBitmap=null;delete document.body.dataset.transitionPhase;
}
function captureSceneBriefing(){
 return ui.scene==='about'?prologueView.capture():chapterView.capture();
}
function renderSceneTransition(dt){
 const frame=sceneTransition.update(dt);if(!frame)return;document.body.dataset.transitionPhase=frame.phase;unfoldView.draw(frame);
 if(frame.done){if(ui.state==='scene-return'){menu(true);}else if(ui.scene==='about'){setState('prologue');text('announcement','felt');}else{setState('briefing');text('announcement',ui.metric.title);}}
}
function returnToCube(){
 if(ui.state!=='result'&&!(ui.state==='about-exit'&&ui.scene==='about'))return;const face=FACE_SCENES.indexOf(ui.scene),orientation=faceOrientation(face),size=menuCubeSize(innerWidth),bitmap=captureSceneBriefing();
 ui.cube.reset();Object.assign(ui.cube,orientation,{targetPitch:orientation.pitch,targetYaw:orientation.yaw,face});
 $('cube').style.transform=`rotateZ(-7deg) rotateX(${orientation.pitch}deg) rotateY(${orientation.yaw}deg)`;
 sceneTransition.startReturn(ui.scene,{width:innerWidth,height:innerHeight,size,...orientation,roll:-7});setState('scene-return');
 ui.briefBitmap=bitmap;unfoldView.start({faces:[...document.querySelectorAll('#cube .cube-face svg')],bitmap,size,light:['hold','thirst','about'].includes(ui.scene),width:innerWidth,height:innerHeight});renderer.clearTransition();renderSceneTransition(0);
}
function openBriefing(scene,{transition=true}={}){
 if(scene==='about'){if(ui.loaded&&ui.entranceComplete&&!['scene-transition','scene-return'].includes(ui.state))startPrologue({about:true,transition});return;}
 if(!topics.includes(scene))return;
 if(!ui.loaded||!ui.entranceComplete||['scene-transition','scene-return'].includes(ui.state))return;
 const fromCube=transition&&ui.state==='scanning';ui.scene=scene;ui.metric=datum(scene);if(!ui.metric){error('model','No source data for '+scene);return;}
 ui.cards=catalogue.cards(scene,ui.language);ui.elapsed=0;ui.gate.reset();ui.gestureSeen=false;ui.resultReason='time';ui.exitHold=0;renderer.reset(scene);
 chapterView.startIntro({scene,language:ui.language,text:chapterCopy[ui.language][scene],facts:resolveChapterFacts(ui.cards,scene,'intro')});inspectChapter('intro');
 if(fromCube){const size=$('cube-scene').offsetWidth;sceneTransition.start(scene,{width:innerWidth,height:innerHeight,size,pitch:ui.cube.pitch,yaw:ui.cube.yaw,roll:-7});setState('scene-transition');ui.briefBitmap=captureSceneBriefing();unfoldView.start({faces:[...document.querySelectorAll('#cube .cube-face svg')],bitmap:ui.briefBitmap,size,light:['hold','thirst'].includes(scene),width:innerWidth,height:innerHeight});renderer.clearTransition();renderSceneTransition(0);}
 else{setState('briefing');text('announcement',ui.metric.title);}
}
function refreshReading(){chapterView.update(0);}
function inspectChapter(phase){
 if(!ui.demo||!params.has('chapterTime')||(params.get('step')==='result'?'outro':'intro')!==phase)return;
 const time=clamp(Number(params.get('chapterTime'))||0,0,60);if(chapterView.seek)chapterView.seek(time);else for(let t=0;t<time;t+=1/60)chapterView.update(Math.min(1/60,time-t));
}
function pairPhone(){if(ui.scene==='hold')renderer.holdSurface.warm(ui.cards,ui.language);ui.phoneMode=true;ui.phoneCountdown=0;phoneHost.start(ui.language,ui.scene);setState('phone-pair');}
function guide(){if(['hold','breathe'].includes(ui.scene)){pairPhone();return;}ui.guideElapsed=0;setState('guide');}
function align(){ui.gate.reset();renderer.cameraAlignment.reset();renderer.handAlignment.reset();ui.alignment={ready:false,count:3,progress:0};setState('align');}
function activate(){if(!['align','phone-pair'].includes(ui.state))return;if(ui.phoneMode)phoneHost.phase('running');ui.elapsed=ui.demo?clamp(Number(params.get('time')||0),0,44):0;renderer.reset(ui.scene);setState('active');text('announcement',ui.phoneMode?phonePair.heading.textContent:ui.metric.action);}
function finish(reason='time'){if(ui.phoneMode)phoneHost.phase('result');ui.resultReason=reason;ui.observer[ui.scene]++;chapterView.startOutro({scene:ui.scene,language:ui.language,facts:resolveChapterFacts(ui.cards,ui.scene,'outro')});inspectChapter('outro');setState('result');}
function renderContext(){ui.statsKey='';text('context-unit',ui.metric.title);text('context-scope',sceneWords[ui.language].globalData+' · '+words[ui.language].variousYears);renderStats();}
function renderStats(){
 const values=renderer.stats(ui.scene,ui.language,ui.metric,ui.elapsed),key=JSON.stringify(values);if(key===ui.statsKey)return;ui.statsKey=key;
 const list=$('live-stats');list.replaceChildren();for(const stat of values){const item=document.createElement('div');item.className='live-stat';item.dataset.tone=stat.tone||'';const value=document.createElement('strong'),label=document.createElement('span');value.textContent=stat.value;label.textContent=stat.label;item.append(value,label);list.append(item);}
}
function renderSources(){
 const list=$('source-list'),d=dictionary(ui.language);list.replaceChildren();text('sources-scope',sceneWords[ui.language].globalData);
 const clock=worldClockCopy[ui.language],clockSection=document.createElement('section'),clockTitle=document.createElement('h3'),clockMethod=document.createElement('p');clockSection.className='source-entry';clockTitle.textContent=clock.live+' · '+clock.source;clockMethod.textContent=clock.method;clockSection.append(clockTitle,clockMethod);
 for(const [key,url]of [['population',WORLD_CLOCK_REFERENCE.populationURL],['births',WORLD_CLOCK_REFERENCE.birthsURL],['deaths',WORLD_CLOCK_REFERENCE.deathsURL]]){const a=document.createElement('a');a.href=url;a.textContent=clock[key]+' · '+(key==='population'?'2025–2026':WORLD_CLOCK_REFERENCE.rateYear);a.target='_blank';a.rel='noopener noreferrer';clockSection.append(a,document.createElement('br'));}list.append(clockSection);

 for(const scene of topics){const m=datum(scene);if(!m)continue;const section=document.createElement('section');section.className='source-entry';const h=document.createElement('h3');h.textContent=m.title;section.append(h);
  const cards=catalogue.cards(scene,ui.language);
  for(const card of cards){for(const s of [card.value+' · '+card.label,card.scope+' · '+(card.yearText||card.year)+(card.coverage?' · '+d.coverage+' '+card.coverage:'')]){const p=document.createElement('p');p.textContent=s;section.append(p)}const a=document.createElement('a');a.href=card.url;a.textContent=card.source;a.target='_blank';a.rel='noopener noreferrer';section.append(a);}
  if(scene==='vacant'){const p=document.createElement('p');p.textContent=sceneWords[ui.language].vacantDefinition;section.prepend(p);section.prepend(h);}
  if(scene==='thirst'){const p=document.createElement('p');p.textContent=sceneWords[ui.language].waterDefinition;section.prepend(p);section.prepend(h);}
  if(scene==='breathe'){const p=document.createElement('p');p.textContent=sceneWords[ui.language].breatheDefinition;section.prepend(p);section.prepend(h);}
  list.append(section);
 }
}
async function sendFrame(now){
 const v=$('camera');if(!ui.visionReady||ui.busy||!ui.worker||v.readyState<2||document.hidden)return;if(now-ui.lastInference<Math.max(28,ui.inferenceMs*.85)||v.currentTime===ui.lastVideoTime)return;
 if(!ui.visionBoot?.beginFrame())return;ui.busy=true;ui.lastInference=now;ui.lastVideoTime=v.currentTime;const session=ui.session,worker=ui.worker;
 try{const bitmap=await createImageBitmap(v,{resizeWidth:480,resizeHeight:Math.round(480*v.videoHeight/v.videoWidth),resizeQuality:'low'});if(session!==ui.session||worker!==ui.worker||!ui.visionReady){bitmap.close();return;}worker.postMessage({type:'frame',bitmap,timestamp:now,mode:ui.scene==='breathe'?'hands':ui.scene==='offline'&&ui.state==='active'?'menu':['arrival','scanning','prologue'].includes(ui.state)||$('sources-dialog').open?'menu':ui.state==='align'?'align':'active'},[bitmap]);}catch(e){if(session!==ui.session||worker!==ui.worker)return;ui.busy=false;ui.visionBoot?.clearFrame();if(++ui.frameErrors>=5)ui.visionBoot?.workerFailed(e)}
}
function coach(){ $('coach').hidden=true; }
function screenHands(){
 if(ui.demo)return ui.mouse?[{id:'pointer',x:ui.mouse.x,y:ui.mouse.y,open:ui.dragging||ui.pointerFist&&$('sources-dialog').open?0:1,fist:ui.dragging,pinch:ui.pointerFist&&$('sources-dialog').open}]:[];
 const hands=ui.hands.map(hand=>{const tip=$('sources-dialog').open&&hand.pinch&&hand.landmarks?.[8]?{...hand,x:(hand.landmarks[4].x+hand.landmarks[8].x)/2,y:(hand.landmarks[4].y+hand.landmarks[8].y)/2}:hand,p=menuPointer(tip,renderer.geometry($('camera').videoWidth/$('camera').videoHeight||16/9),innerWidth,innerHeight);return {...p,x:p.x*innerWidth,y:p.y*innerHeight};});
 const preferred=preferredControlHand(hands);return preferred?[preferred,...hands.filter(h=>h.id!==preferred.id)]:hands;
}
function drawCursor(hand,progress=0,highlight=false,dragging=false){
 const cursor=$('hand-cursor');cursor.hidden=!hand;if(!hand)return;cursor.style.transform=`translate(${hand.x-56}px,${hand.y-56}px)`;cursor.dataset.dwelling=String(highlight);cursor.dataset.dragging=String(dragging);cursor.querySelector('.cursor-ring').style.strokeDashoffset=276.46*(1-progress);
}
function handControls(dt,hands){
 if(['scene-transition','scene-return','about-exit'].includes(ui.state)||ui.state==='active'&&!(ui.phoneMode&&!ui.phoneSample?.ready)){dwellTargets.cancel();toolbar.update(null);drawCursor(null);return {consumed:false,changed:false};}
 const tools=toolbar.getTargets();if(ui.state==='phone-pair'||ui.state==='active'&&ui.phoneMode&&!ui.phoneSample?.ready)for(const button of [phonePair.retry,phonePair.hands])if(!button.hidden){const r=button.getBoundingClientRect();tools.push({id:button.id,priority:100,left:r.left-24,right:r.right+24,top:r.top-24,bottom:r.bottom+24});}if(!$('story-skip').hidden){const r=$('story-skip').getBoundingClientRect();tools.push({id:'story-skip',priority:100,left:r.left-24,right:r.right+24,top:r.top-24,bottom:r.bottom+24});}const targets=[...tools,...(ui.state==='arrival'&&!$('sources-dialog').open?arrival.getTargets():[])],dwell=dwellTargets.update(dt,hands,targets);
 toolbar.update(dwell);arrival.setHover(dwell.highlight?dwell.targetId:null);const toolActive=tools.some(target=>target.id===dwell.targetId),ownRing=toolActive&&toolbar.nodes.has(dwell.targetId);drawCursor(dwell.hand||hands[0],ownRing?0:dwell.progress,dwell.highlight&&!ownRing);$('hand-cursor').dataset.tool=String(ownRing);
 const consumed=tools.some(t=>hands.some(h=>h.x>=t.left&&h.x<=t.right&&h.y>=t.top&&h.y<=t.bottom)),before=ui.state,dialog=$('sources-dialog').open;
 if(dwell.selected){if(dwell.selected.startsWith('language:'))arrival.chooseLanguage(dwell.selected.slice(9));else $(dwell.selected)?.click();}
 return {consumed,changed:before!==ui.state||dialog!==$('sources-dialog').open};
}
function scrollSources(dt,hands){
 if(!$('sources-dialog').open)return;const panel=$('sources-panel'),drag=dataDrag.update(dt,hands,{left:0,top:112,right:innerWidth,bottom:innerHeight,scrollTop:panel.scrollTop,maxScroll:panel.scrollHeight-panel.clientHeight});
 panel.scrollTop=drag.scrollTop;panel.dataset.dragging=String(drag.dragging);if(drag.dragging){dwellTargets.cancel();drawCursor(drag.cursor,0,false,true);$('hand-cursor').dataset.tool='false';}
}
function tick(now){
 const dt=document.hidden?0:Math.min(.055,(now-ui.lastFrame)/1000);ui.lastFrame=now;ui.time+=dt;
 worldClockView.draw({language:ui.language,time:ui.time,visible:['scanning','scene-return'].includes(ui.state)});
 if(ui.demo){
  ui.pose=(ui.scene==='thirst'?demoPose(ui.time,'thirst'):renderer.preview?.pose||demoPose(ui.time,ui.scene||'hold')).map(p=>({...p}));
  if(ui.mouse&&['offline','space'].includes(ui.scene)&&ui.state==='active'){
   const centre=(ui.pose[11].x+ui.pose[12].x)/2,shift=clamp(1-ui.mouse.x/innerWidth,.18,.82)-centre;for(const p of ui.pose)p.x+=shift;
  }
  ui.hands=[ui.pose[15],ui.pose[16]].map((p,i)=>({...p,id:'demo-'+i,open:1,fist:false}));
  if(ui.mouse&&ui.state==='active'){
   const g=renderer.geometry(4/3),px=1-(ui.mouse.x-g.x)/g.width,py=(ui.mouse.y-g.y)/g.height;
   ui.hands=[{x:px,y:py,id:'preview0',open:ui.pointerFist?0:1,fist:ui.pointerFist}];
  }
  if(ui.scene==='thirst'){
   const g=renderer.geometry(4/3),targets=ui.mouse&&ui.state==='active'?[{x:1-(ui.mouse.x-g.x)/g.width,y:(ui.mouse.y-g.y)/g.height},ui.pose[16]]:[ui.pose[15],ui.pose[16]];
   ui.hands=targets.map((p,i)=>({...previewHand(p.x,p.y,.05,i?-1:1),id:'glass-preview'+i,open:1,fist:false}));
   for(let i=0;i<2;i++)ui.pose[15+i]={...ui.pose[15+i],...ui.hands[i].landmarks[0],visibility:1};
  }
  if(ui.scene==='offline'){
   const g=renderer.geometry(4/3),screenCentre=ui.mouse?clamp(ui.mouse.x/innerWidth,.15,.85):.5+Math.sin(ui.time*.42)*.29,cx=1-screenCentre,cy=ui.mouse?clamp((ui.mouse.y-g.y)/g.height,.28,.70):.40+Math.sin(ui.time*.7)*.035,centre=(ui.pose[11].x+ui.pose[12].x)/2;
   for(const p of ui.pose)p.x+=cx-centre;
   ui.hands=[cx-.11,cx+.11].map((x,i)=>{const h=previewHand(x,cy,.055,i?-1:1),dx=x-h.x,dy=cy-h.y;return {...h,x,y:cy,landmarks:transmissionPreview(h.landmarks.map(p=>({...p,x:p.x+dx,y:p.y+dy})),{x,y:cy},i?-1:1,ui.pointerFist),id:'offline-preview'+i,observed:true,open:ui.pointerFist?0:1,fist:ui.pointerFist};});
   for(let i=0;i<2;i++){ui.pose[15+i]={...ui.hands[i].landmarks[0],visibility:1};const shoulder=ui.pose[11+i],wrist=ui.pose[15+i];ui.pose[13+i]={x:(shoulder.x+wrist.x)/2,y:Math.max(shoulder.y,wrist.y)+.10,visibility:1};}
  }
  if(ui.scene==='breathe'){
   const g=renderer.geometry(4/3),p=ui.mouse?{x:1-(ui.mouse.x-g.x)/g.width,y:(ui.mouse.y-g.y)/g.height}:{x:.5,y:.55},sample=previewHand(p.x,p.y,.075),dx=p.x-sample.x,dy=p.y-sample.y;
   ui.hands=[{...sample,x:p.x,y:p.y,landmarks:sample.landmarks.map(q=>({...q,x:q.x+dx,y:q.y+dy})),id:'breathe-preview',open:1,fist:false,pinch:false,observed:true}];
  }
 }
 else{ui.pose=ui.tracker.pose(now);ui.hands=ui.tracker.hands(now);}
 const present=ui.demo||ui.phoneMode||(['breathe','offline'].includes(ui.scene)?ui.state==='active'||ui.hands.some(h=>h.observed!==false):now-ui.tracker.lastBody<650);if(ui.stream&&!ui.demo&&!(ui.phoneMode&&ui.state==='active'&&ui.phoneSample?.ready))sendFrame(now);
 const storyVisible=!$('sources-dialog').open&&(ui.state==='prologue'&&ui.prologueMode!=='about'&&prologueSequence.snapshot().phase==='story'||ui.state==='briefing'&&chapterView.sequence.snapshot().phase==='story');$('story-skip').hidden=!storyVisible;document.body.dataset.story=String(storyVisible);
 const phoneSample=phoneHost.sample(dt,now),phonePaused=ui.phoneMode&&!phoneSample.ready;ui.phoneSample=phoneSample;const pointers=screenHands();arrival.setInputReady(ui.demo||ui.visionReady);
 if(ui.state==='active'&&ui.phoneMode){$('phone-pair').hidden=!phonePaused;if(phonePaused)phonePair.draw(phoneHost,phoneSample,ui.language,0,true);if(ui.phoneWasPaused!==phonePaused){phoneHost.phase(phonePaused?'pairing':'running');ui.phoneWasPaused=phonePaused;}}
 if(ui.state==='arrival'){
  $('camera-startup').hidden=ui.demo||ui.visionReady||arrival.sequence.phase!=='languages';$('camera-startup').querySelector('i').style.width=Math.max(5,ui.modelProgress*100)+'%';
  const languageWasVisible=arrival.sequence.phase==='languages',chosen=arrival.tick(dt);if(languageWasVisible&&shouldStartArrivalCamera({phase:arrival.sequence.phase,state:ui.state,demo:ui.demo,hasStream:!!ui.stream,booting:ui.booting}))startCamera();handControls(dt,pointers);scrollSources(dt,pointers);
  if(chosen){ui.entranceComplete=true;resetEntryCube();startPrologue();}
  requestAnimationFrame(tick);return;
 }
 const controls=handControls(dt,ui.state==='scanning'?[ui.cube.controlHand(pointers)].filter(Boolean):pointers);scrollSources(dt,pointers);if(controls.changed){requestAnimationFrame(tick);return;}const pageDt=$('sources-dialog').open||controls.consumed?0:dt;
 if(ui.state==='phone-pair'){phonePair.draw(phoneHost,phoneSample,ui.language,3-ui.phoneCountdown);if(phoneSample.ready)ui.phoneCountdown+=pageDt;else ui.phoneCountdown=0;if(ui.phoneCountdown>=3)activate();requestAnimationFrame(tick);return;}
 if(ui.state==='prologue'){if(ui.prologueMode!=='about')prologueView.update(prologueSequence.update(pageDt));requestAnimationFrame(tick);return;}
 if(ui.state==='about-exit'){ui.aboutExitElapsed+=dt;if(ui.aboutExitElapsed>=(sceneTransition.reducedMotion ? .12 : .48))returnToCube();requestAnimationFrame(tick);return;}
 if(['scene-transition','scene-return'].includes(ui.state)){renderSceneTransition(ui.demo&&params.get('transitionStill')==='1'?0:dt);requestAnimationFrame(tick);return;}
 if(ui.state==='loading')$('scan-progress-fill').style.width=ui.modelProgress*100+'%';
 if(ui.state==='scanning'&&!$('sources-dialog').open){
  const hands=controls.consumed?[]:cubeControlHands(pointers,dwellTargets.latchedHands).map(p=>({...p,x:p.x/innerWidth,y:p.y/innerHeight}));
  const p=ui.cube.controlHand(hands),hit=p?faceAtPoint(p.x*innerWidth,p.y*innerHeight):-1;
  const selection=ui.cube.update(dt,hands,hit);$('cube').style.transform=`rotateZ(-7deg) rotateX(${selection.pitch}deg) rotateY(${selection.yaw}deg)`;
  $('cube-scene').dataset.dragging=String(selection.dragging);
  updateCubeCaption();document.querySelectorAll('.cube-face').forEach((el,i)=>el.dataset.selected=String(selection.highlight&&i===selection.face));
  if(!controls.consumed)drawCursor(p?{...p,x:p.x*innerWidth,y:p.y*innerHeight}:null,selection.progress,selection.highlight,selection.dragging);
  if(selection.selected){openBriefing(selection.selected);requestAnimationFrame(tick);return;}
 }else if(ui.state==='briefing'){
  const chapter=chapterView.update(ui.demo&&params.get('chapterStill')==='1'?0:pageDt);if(chapter.done)guide();
 }else if(ui.state==='guide'){
  ui.guideElapsed+=pageDt;text('guide-count',new Intl.NumberFormat(locales[ui.language]).format(Math.max(1,pageCountdown('guide',ui.guideElapsed))));document.querySelector('.guide-progress i').style.width=pageProgress('guide',ui.guideElapsed)*100+'%';if(ui.guideElapsed>=PAGE_DURATIONS.guide&&!(ui.demo&&params.get('guide')==='1'))align();
 }else if(ui.state==='align'){
  const aspect=ui.demo?4/3:$('camera').videoWidth/$('camera').videoHeight||16/9,g=renderer.geometry(aspect),pose=ui.pose.map(p=>{const q=pointToScreen(p,g);return {...p,x:q.x/innerWidth,y:q.y/innerHeight}});
  const handsOnly=ui.scene==='breathe',visibleMask=handsOnly?true:ui.demo?!!renderer.cameraAlignment.previewMask:freshPersonMask(ui.mask,now),match=ui.demo?{ready:params.get('ready')==='1'||params.get('frame')!=='1'}:handsOnly?breatheHandMatch(renderer.handPoints({g,hands:ui.hands}),innerWidth,innerHeight):ui.scene==='offline'?transmissionMatch(renderer.handPoints({g,hands:ui.hands}),innerWidth,innerHeight):poseMatch(ui.scene,pose);
  ui.alignment=ui.gate.update(ui.demo&&params.get('frame')==='1'?0:pageDt,{...match,ready:match.ready&&visibleMask},present);if(document.body.dataset.poseReady!==String(ui.alignment.ready))document.body.dataset.poseReady=String(ui.alignment.ready);
  text('countdown',ui.alignment.ready?new Intl.NumberFormat(locales[ui.language]).format(ui.alignment.count):'');text('align-status',ui.alignment.ready?words[ui.language].holdPose:ui.scene==='offline'?poseInstructions[ui.language].offline:(handsOnly?handAlignmentHints:alignmentHints)[ui.language]);
  document.querySelector('.alignment-progress i').style.width=ui.alignment.progress*100+'%';
  if(ui.alignment.done)activate();
 }else if(ui.state==='active'){
  if(present&&!phonePaused&&!(ui.demo&&params.get('still')==='1'))ui.elapsed+=pageDt;coach(present);
  if(!present&&now-ui.tracker.lastBody>10000)menu();else if(ui.elapsed>=45)finish();
 }else if(ui.state==='result'){const chapter=chapterView.update(ui.demo&&params.get('chapterStill')==='1'?0:pageDt);if(chapter.done&&!(ui.demo&&params.get('result')==='1')){returnToCube();requestAnimationFrame(tick);return;}}
 if(['idle','loading'].includes(ui.state)){const spin=ui.cube.update(dt,[]);$('cube').style.transform=`rotateZ(-7deg) rotateX(${spin.pitch}deg) rotateY(${spin.yaw}deg)`;}
 const paused=$('sources-dialog').open||controls.consumed||!present||phonePaused||ui.state==='result'||ui.demo&&params.get('still')==='1';
 renderer.render({now,time:ui.time,dt:paused?0:dt,state:ui.state,scene:ui.scene,elapsed:ui.elapsed,progress:clamp(ui.elapsed/45),pose:ui.pose,hands:ui.hands,mask:ui.mask,video:$('camera'),demo:ui.demo,dict:dictionary(ui.language),lang:ui.language,metric:ui.metric,cards:ui.cards,rules:catalogue.rules,present,alignment:ui.alignment,guideElapsed:ui.guideElapsed,phoneControl:!!ui.phoneMode,blow:ui.demo&&!ui.phoneMode?clamp(Number(params.get('blow'))||0):phoneSample.power,tilt:phoneSample.tilt});
 if(ui.state==='active'&&ui.phoneMode&&ui.scene==='hold'&&!phonePaused)phoneHost.snapshot(renderer.holdSurface.model.snapshot(),now);
 requestAnimationFrame(tick);
}
$('retry').addEventListener('click',()=>ui.loaded?startCamera():loadData());$('preview').addEventListener('click',preview);$('back').addEventListener('click',()=>ui.state==='prologue'?leavePrologue():['scanning','loading','error'].includes(ui.state)?stop():menu());
$('story-skip').addEventListener('click',()=>{if(ui.state==='prologue'&&ui.prologueMode!=='about'&&prologueSequence.snapshot().phase==='story'){prologueSequence.skipStory();menu(true);}else if(ui.state==='briefing'){chapterView.sequence.skipStory();chapterView.draw(chapterView.sequence.snapshot());}dwellTargets.cancel();$('story-skip').hidden=true;});
prologueView.continueButton.addEventListener('click',()=>{if(ui.state==='prologue'&&(ui.prologueMode==='about'||prologueSequence.snapshot().ready))leavePrologue();});
$('sources-toggle').addEventListener('click',()=>{if(ui.loaded&&!$('sources-dialog').open){dwellTargets.cancel();dataDrag.reset();ui.pointerFist=false;ui.dataPointerStart=null;ui.dataPointerMoved=false;renderSources();$('sources-dialog').showModal();$('sources-panel').scrollTop=0;$('sources-dialog').append($('hand-cursor'));}});$('sources-close').addEventListener('click',()=>$('sources-dialog').close());
$('sources-dialog').addEventListener('close',()=>{dwellTargets.cancel();dataDrag.reset();ui.pointerFist=false;ui.dataPointerStart=null;ui.dataPointerMoved=false;$('sources-panel').dataset.dragging='false';document.body.append($('hand-cursor'));});
$('sources-panel').addEventListener('click',event=>{if(ui.demo&&ui.dataPointerMoved){event.preventDefault();ui.dataPointerMoved=false;}});
window.addEventListener('pointermove',e=>{if(ui.demo){ui.mouse={x:e.clientX,y:e.clientY};if(ui.dataPointerStart&&Math.hypot(e.clientX-ui.dataPointerStart.x,e.clientY-ui.dataPointerStart.y)>3)ui.dataPointerMoved=true;}});
window.addEventListener('pointerdown',e=>{
 if(!ui.demo)return;if($('sources-dialog').open){if(e.clientY>=112&&!e.target.closest('button')){ui.pointerFist=true;ui.mouse={x:e.clientX,y:e.clientY};ui.dataPointerStart={...ui.mouse};ui.dataPointerMoved=false;e.preventDefault();}return;}
 if(e.target.closest('button,select,dialog'))return;ui.mouse={x:e.clientX,y:e.clientY};if(ui.state==='scanning')ui.dragging=true;if(ui.state==='active'){ui.pointerFist=true;renderer.previewGrip(e.clientX,e.clientY,true,ui.pose);}
});window.addEventListener('pointerup',e=>{if(ui.demo&&ui.state==='active'&&ui.pointerFist&&!$('sources-dialog').open){renderer.previewGrip(e.clientX,e.clientY,true,ui.pose);renderer.previewGrip(e.clientX,e.clientY,false,ui.pose);}ui.dragging=false;ui.pointerFist=false;ui.dataPointerStart=null;});window.addEventListener('pointercancel',()=>{ui.dragging=false;ui.pointerFist=false;ui.dataPointerStart=null;dataDrag.reset();});
window.addEventListener('resize',()=>{renderer.resize();arrival.resize();worldClockView.resize();chapterView.resize();if(['scene-transition','scene-return'].includes(ui.state)){const size=menuCubeSize(innerWidth);sceneTransition.resize(innerWidth,innerHeight,size);ui.briefBitmap=captureSceneBriefing();unfoldView.setBitmap(ui.briefBitmap);unfoldView.resize(innerWidth,innerHeight,size);renderSceneTransition(0);}else{refreshReading();fitCube();}});window.addEventListener('pagehide',cleanup);document.addEventListener('visibilitychange',()=>ui.lastFrame=performance.now());
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||$('sources-dialog').open||ui.state==='about-exit')return;
 if(e.key==='Escape'&&fullscreenElement(document))return;
 if(e.key==='Escape'&&!['arrival','idle'].includes(ui.state))ui.state==='prologue'?leavePrologue():['scanning','loading','error'].includes(ui.state)?stop():menu();
 if(e.key.toLowerCase()==='f')toggleFullscreen();
 if(ui.demo&&e.code==='Space'){e.preventDefault();if(ui.state==='briefing')guide();else if(ui.state==='guide')align();else if(ui.state==='align'&&params.get('frame')==='1')activate();}
 if(ui.demo&&!['arrival','scene-transition','scene-return','prologue'].includes(ui.state)&&/^[1-6]$/.test(e.key)){openBriefing(FACE_SCENES[Number(e.key)-1]);}
});
window.__artwork={get state(){return ui.state},get scene(){return ui.scene},get diagnostics(){return {preview:ui.demo,inferenceMs:ui.inferenceMs,hands:ui.hands.length,modelReady:ui.visionReady,catches:renderer.physics.catches,face:ui.cube.face,cards:ui.cards.length}}};
document.querySelectorAll('.cube-face').forEach((el,i)=>el.dataset.face=String(i));
function fullscreenHint(status=fullscreenControl.status){
 const hint=$('fullscreen-hint');hint.hidden=status==='idle'||['active','scene-transition','scene-return','about-exit'].includes(ui.state);if(hint.hidden)return;
 const hints={en:['CLICK ONCE FOR FULLSCREEN','FULLSCREEN BLOCKED · OPEN IN CHROME'],es:['HAZ CLIC PARA PANTALLA COMPLETA','PANTALLA COMPLETA BLOQUEADA · ABRE CHROME'],fr:['CLIQUER POUR LE PLEIN ÉCRAN','PLEIN ÉCRAN BLOQUÉ · OUVRIR DANS CHROME'],zh:['點擊一次進入全螢幕','全螢幕受限 · 請用 Chrome 開啟'],ja:['クリックして全画面表示','全画面表示が制限中 · Chromeで開く'],ko:['클릭하여 전체 화면','전체 화면 제한 · Chrome에서 열기'],ar:['انقر لملء الشاشة','ملء الشاشة محظور · افتح في Chrome']};
 text('fullscreen-hint',hints[ui.language][status==='needs-activation'?0:1]);text('announcement',hint.textContent);
}
function toggleFullscreen(gesture=false){return fullscreenControl.toggle({gesture});}
$('fullscreen').addEventListener('click',event=>toggleFullscreen(!event.isTrusted));$('fullscreen-hint').addEventListener('click',event=>toggleFullscreen(!event.isTrusted));
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{$('fullscreen').setAttribute('aria-pressed',String(!!fullscreenElement(document)));fullscreenControl.changed();});
async function loadData(){
 setState('arrival');
 try{
  await Promise.all([data.load(),catalogue.load()]);ui.loaded=true;translate();
  const groups=topics.map(scene=>catalogue.cards(scene,'en')),entranceCards=[];
  for(let i=0;i<Math.max(...groups.map(group=>group.length));i++)for(const group of groups)if(group[i])entranceCards.push(group[i]);
  arrival.load(entranceCards);
  // Explicit scene links are camera-free inspection shortcuts.
  if(params.get('demo')==='1'&&params.get('view')==='opening'){ui.entranceComplete=true;preview();startPrologue();}
  else if(params.get('demo')==='1'&&(requestedScene==='about'||params.get('view')==='menu')){ui.entranceComplete=true;preview();if(requestedScene==='about')startPrologue({about:true});else menu(true);}
  else if(params.get('demo')==='1'&&topics.includes(requestedScene)){ui.entranceComplete=true;preview();openBriefing(requestedScene,{transition:false});if(params.get('step')==='active'){align();activate();}if(params.get('step')==='guide')guide();if(params.get('step')==='phone'&&['hold','breathe'].includes(requestedScene))pairPhone();if(params.get('step')==='align')align();if(params.get('step')==='result')finish();if(params.get('step')==='return'){finish();chapterView.seek(chapterView.sequence.duration);returnToCube();renderSceneTransition(clamp(Number(params.get('transitionTime'))||0,0,sceneTransition.duration));}}
 }catch(e){error('data',e);}
}
if(ui.previewRequested)ui.demo=true;resetEntryCube();setState('arrival');requestAnimationFrame(tick);loadData();

document.fonts.ready.then(()=>{if(!['scene-transition','scene-return'].includes(ui.state))fitCube();worldClockView.lastBucket=-1;chapterView.fontsChanged();renderer.fontsChanged();arrival.resize()});
