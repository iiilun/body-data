// The deadline measures silence, not total transfer time: a slow but advancing
// model download must not be aborted and restarted from byte zero.
export async function loadModelAsset(url,{fetch:request=globalThis.fetch,timeout=20000,maxDuration=240000,reload=false,fallbackUrl,onAttempt=()=>{},onProgress=()=>{},setTimeout:schedule=globalThis.setTimeout,clearTimeout:cancel=globalThis.clearTimeout}={}){
 let last;for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController();let idle,total,reader,active=true;onAttempt(attempt);
  try{
   let rejectDeadline;const deadline=new Promise((_,reject)=>{rejectDeadline=reject;});
   const expire=()=>{controller.abort();rejectDeadline(Error('Model download timed out'));};
   const advance=()=>{if(!active)throw Error('Model download cancelled');cancel(idle);idle=schedule(expire,timeout);};advance();total=schedule(expire,maxDuration);
   const task=(async()=>{
    const response=await request(attempt&&fallbackUrl?fallbackUrl:url,{signal:controller.signal,cache:reload||attempt?'reload':'default'});
    if(!response.ok)throw Error('Model download HTTP '+response.status);if(/text\/html/i.test(response.headers?.get('content-type')||''))throw Error('Model download returned HTML');advance();
    const expected=Number(response.headers?.get('content-length'))||0;let bytes;
    if(response.body?.getReader){reader=response.body.getReader();const chunks=[];let received=0;for(;;){const {done,value}=await reader.read();if(done)break;if(value?.length){chunks.push(value);received+=value.length;advance();onProgress(received,expected);}}bytes=new Uint8Array(received);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}}
    else bytes=new Uint8Array(await response.arrayBuffer());
    if(bytes.length<1024||expected&&bytes.length<expected)throw Error('Model download is incomplete');onProgress(bytes.length,expected||bytes.length);return bytes;
   })();return await Promise.race([task,deadline]);
  }catch(error){last=error;}finally{active=false;cancel(idle);cancel(total);reader?.cancel().catch(()=>{});controller.abort();}
 }throw last;
}
