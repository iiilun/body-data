// Open Relay publishes this shared static-auth service for interoperable clients.
// A private relay can replace these defaults through assets/phone-ice.json.
export async function phoneIceConfig(overrides={}){
 const iceServers=[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
 if(overrides.iceServers?.length)iceServers.push(...overrides.iceServers);
 else{const username=String(Math.floor(Date.now()/1000)+3600)+':felt',encoder=new TextEncoder(),key=await crypto.subtle.importKey('raw',encoder.encode('openrelayprojectsecret'),{name:'HMAC',hash:'SHA-1'},false,['sign']),signature=new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(username))),credential=btoa(String.fromCharCode(...signature));iceServers.push({urls:['turn:staticauth.openrelay.metered.ca:443?transport=tcp','turns:staticauth.openrelay.metered.ca:443?transport=tcp'],username,credential});}
 return {iceServers,iceTransportPolicy:overrides.iceTransportPolicy==='relay'?'relay':'all'};
}
export async function phonePeerOptions(){let config={};try{const response=await fetch(new URL('../assets/phone-ice.json',import.meta.url),{cache:'no-store',signal:AbortSignal.timeout(4000)});if(response.ok)config=await response.json();}catch{}return {config:await phoneIceConfig(config)};}
