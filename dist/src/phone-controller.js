import {phonePeerOptions} from './phone-ice.js?v=6.3.1';
import {createFeltMark} from './felt-brand.js?v=6.0.0';
import {loadLibrary} from './phone-link.js?v=6.3.1';
import {MicrophoneBlow} from './blow-meter.js?v=6.3.1';
import {PhoneTilt} from './tilt-controller.js?v=6.3.1';
import {PlatformPhoneView} from './platform-phone-view.js?v=6.3.1';
import {phoneCopy} from './phone-copy.js?v=6.3.1';
import {holdPhoneCopy} from './hold-phone-copy.js?v=6.3.1';
const params=new URLSearchParams(location.hash.slice(1)),lang=Object.hasOwn(phoneCopy,params.get('l'))?params.get('l'):'en',isHold=params.get('s')==='hold',scene=isHold?'HOLD':'BREATHE',words={...phoneCopy[lang],...(isHold?holdPhoneCopy[lang]:{})},host=params.get('h'),token=params.get('k');
const button=document.getElementById('phone-connect'),status=document.getElementById('phone-status'),title=document.getElementById('phone-title'),hint=document.getElementById('phone-hint'),canvas=document.getElementById('phone-platform'),recenter=document.getElementById('phone-recenter');
const platform=isHold?new PlatformPhoneView(canvas):null;document.body.dataset.mode=isHold?'hold':'breathe';document.title='felt · '+scene;document.querySelector('meta[name=theme-color]').content=isHold?'#fafaf8':'#000000';document.documentElement.lang=lang==='zh'?'zh-Hant':lang;document.body.dir=lang==='ar'?'rtl':'ltr';document.getElementById('phone-brand').append(createFeltMark('compact'));title.textContent=words.blow;hint.textContent=words.hint;button.textContent=words.connect;status.textContent=host&&token?scene:words.missing;button.disabled=!host||!token;canvas.hidden=!isHold;recenter.textContent=words.recenter||'';recenter.hidden=true;
let peer,conn,sensor,timer,wakeLock,generation=0,seq=0,connectionTimeout;
function stop(){generation++;clearInterval(timer);clearTimeout(connectionTimeout);sensor?.stop();sensor=null;try{conn?.close();peer?.destroy();wakeLock?.release();}catch{}conn=null;peer=null;wakeLock=null;recenter.hidden=true;document.body.dataset.running='false';document.body.style.setProperty('--blow','0');button.disabled=!host||!token;}
function fail(error){document.body.dataset.linkError=error?.type||error?.message||'connection-timeout';stop();status.textContent=error?.name==='NotAllowedError'?words.micDenied:error?.message==='orientation-unavailable'?words.unavailable:words.error;button.hidden=false;button.textContent=words.retry;}
recenter.addEventListener('click',()=>{sensor?.recalibrate();status.textContent=words.calibrate;});
button.addEventListener('click',async()=>{
 stop();const run=generation;button.disabled=true;title.textContent=words.blow;status.textContent=words.connecting;document.body.dataset.linkStage='sensor';
 const device=isHold?new PhoneTilt():new MicrophoneBlow();sensor=device;
 try{
  // Sensor permission is requested synchronously from this tap on iOS.
  const start=device.start();const [,Peer,options]=await Promise.all([start,loadLibrary('peerjs.min.js','Peer'),phonePeerOptions()]);if(run!==generation){device.stop();return;}
  document.body.dataset.linkStage='peer';peer=new Peer(options);connectionTimeout=setTimeout(()=>{if(run===generation&&!conn?.open)fail();},18000);
  peer.on('open',()=>{if(run!==generation)return;document.body.dataset.linkStage='data';conn=peer.connect(host,{serialization:'json',metadata:{protocol:isHold?'felt-tilt-v1':'felt-blow-v1',token}});
   conn.on('open',()=>{if(run!==generation)return;clearTimeout(connectionTimeout);document.body.dataset.linkStage='connected';button.hidden=true;recenter.hidden=!isHold;status.textContent=words.calibrate;navigator.wakeLock?.request('screen').then(lock=>{if(run===generation)wakeLock=lock;else lock.release();}).catch(()=>{});
    timer=setInterval(()=>{if(run!==generation||!conn?.open)return;try{const sample=device.sample();status.textContent=sample.ready?words.ready:words.calibrate;document.body.style.setProperty('--blow',(sample.power||0).toFixed(3));if(conn.bufferSize<3)conn.send(isHold?{type:'tilt',seq:++seq,x:sample.x,z:sample.z,ready:sample.ready}:{type:'breath',seq:++seq,power:sample.power,ready:sample.ready});}catch(e){fail(e);}},isHold?33:50);
   });
   conn.on('data',data=>{if(run!==generation)return;if(isHold&&data?.type==='platform')platform.receive(data);if(data?.type==='phase'){document.body.dataset.running=String(data.value==='running');if(['ended','result'].includes(data.value)){stop();status.textContent=words.ended;button.hidden=true;title.textContent=scene;}}});
   conn.on('close',()=>{if(run===generation)fail();});conn.on('error',error=>{if(run===generation)fail(error);});
  });peer.on('error',error=>{if(run===generation)fail(error);});
 }catch(error){if(run===generation)fail(error);}
});
function paint(now){if(platform&&!document.hidden)platform.draw(now);requestAnimationFrame(paint);}if(platform)requestAnimationFrame(paint);
window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&sensor){stop();status.textContent=words.reconnect;button.hidden=false;button.textContent=words.connect;}});
