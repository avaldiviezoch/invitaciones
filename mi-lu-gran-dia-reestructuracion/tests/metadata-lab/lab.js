const $=id=>document.getElementById(id);
let active=null,results=[];
$('stop').onclick=()=>active?.abort();
$('run').onclick=async()=>{
 if(active)return;
 let endpoint;
 try{endpoint=new URL($('endpoint').value);if(endpoint.hostname!=='migrandia-product-metadata-v3-test.avaldiviezoch.workers.dev'||endpoint.protocol!=='https:'||endpoint.pathname!=='/api/product')throw Error();}
 catch{$('status').textContent='Usa exclusivamente el endpoint del Worker v3-test.';return;}
 const urls=$('urls').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,50);
 active=new AbortController();const signal=active.signal;results=[];$('results').replaceChildren();$('run').disabled=true;
 try{for(const url of urls){
  if(signal.aborted)break;
  const started=performance.now();let payload={},status=0,error='';
  try{
   const requestUrl=new URL(endpoint);const method=$('method').value;
   if(method==='GET')requestUrl.searchParams.set('url',url);
   const controller=new AbortController();const abort=()=>controller.abort();signal.addEventListener('abort',abort,{once:true});
   const timer=setTimeout(()=>controller.abort(),20000);
   try{const response=await fetch(requestUrl,{method,signal:controller.signal,headers:{Accept:'application/json',...(method==='POST'?{'Content-Type':'application/json'}:{})},...(method==='POST'?{body:JSON.stringify({url})}:{})});status=response.status;payload=await response.json();}
   finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
  }catch(e){error=e.name;}
  const row={url,httpStatus:status,ms:Math.round(performance.now()-started),...payload,error:error||payload.error||''};results.push(row);
  const p=payload.product||{},tr=document.createElement('tr');
  for(const value of [url,p.name||'',p.image||'',[p.currency,p.price].filter(Boolean).join(' '),p.source||'',row.error||payload.classification||'failed',row.ms]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}
  $('results').append(tr);$('status').textContent=`${results.length}/${urls.length} evaluados`;
  // Sequential and deliberately paced: at most 20 requests per minute.
  if(!signal.aborted)await new Promise(resolve=>{const timer=setTimeout(done,3100);function done(){clearTimeout(timer);signal.removeEventListener('abort',done);resolve();}signal.addEventListener('abort',done,{once:true});});
 }}finally{active=null;$('run').disabled=false;}
};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({createdAt:new Date().toISOString(),results},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='wishlist-metadata-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
