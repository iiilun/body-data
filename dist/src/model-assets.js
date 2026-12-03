// Explicit downloads have a deadline, validate the response and retry a failed
// transfer once. Model constructors receive bytes, not an unbounded URL fetch.
export async function loadModelAsset(url,{fetch:request=globalThis.fetch,timeout=12000,reload=false,onAttempt=()=>{},setTimeout:schedule=globalThis.setTimeout,clearTimeout:cancel=globalThis.clearTimeout}={}){
 let last;for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController();let timer;onAttempt(attempt);
  try{
   const task=(async()=>{const response=await request(url,{signal:controller.signal,cache:reload||attempt?'reload':'default'});if(!response.ok)throw Error('Model download HTTP '+response.status);if(/text\/html/i.test(response.headers?.get('content-type')||''))throw Error('Model download returned HTML');const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length<1024)throw Error('Model download is incomplete');return bytes;})();
   return await Promise.race([task,new Promise((_,reject)=>{timer=schedule(()=>{controller.abort();reject(Error('Model download timed out'));},timeout);})]);
  }catch(error){last=error;}finally{cancel(timer);controller.abort();}
 }throw last;
}
