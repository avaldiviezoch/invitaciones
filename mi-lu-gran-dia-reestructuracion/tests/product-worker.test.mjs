import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('../workers/product-metadata.js',import.meta.url),'utf8');
const {default:worker,isPublicTarget,readProduct,publicAddress}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('normalization before functional limit and private targets',()=>{
 assert.equal(isPublicTarget('https://www.sodimac.com.pe/p?sku=1&utm_source='+'a'.repeat(9000)).search,'?sku=1');
 assert.equal(isPublicTarget('https://www.sodimac.com.pe/p?variant='+'a'.repeat(9000)).searchParams.get('variant').length,9000);
 for(const url of ['http://127.1/','http://localhost/','http://[::1]/','http://a.local/'])assert.equal(isPublicTarget(url),null);
 for(const ip of ['127.0.0.1','10.1.2.3','169.254.169.254','::1','::ffff:127.0.0.1'])assert.equal(publicAddress(ip),false);
});
test('multiple products match requested URL and aggregate lowPrice is not actual price',()=>{
 const html='<script type="application/ld+json">'+JSON.stringify([{'@type':'Product',name:'Other',url:'https://www.sodimac.com.pe/other'},{'@type':'Product',name:'Requested',url:'https://www.sodimac.com.pe/p',offers:{lowPrice:10}}])+'</script>';
 const result=readProduct(html,'https://www.sodimac.com.pe/p');assert.equal(result.name,'Requested');assert.equal(result.price,'');
});
test('GET and POST use identical extraction; DNS rejects private before store fetch',async()=>{
 const before=globalThis.fetch;let privateDns=false,storeCalls=0;
 globalThis.fetch=async url=>{
  if(String(url).startsWith('https://cloudflare-dns.com/'))return Response.json({Status:0,Answer:[{type:1,data:privateDns?'127.0.0.1':'93.184.216.34'}]});
  storeCalls++;return new Response('<meta property="og:title" content="Product">',{headers:{'Content-Type':'text/html'}});
 };
 try{
  const headers={Origin:'https://avaldiviezoch.github.io','Content-Type':'application/json'};
  const url='https://www.sodimac.com.pe/p?variant='+'x'.repeat(9000);
  for(const method of ['GET','POST']){
   const request=new Request('https://worker.test/api/product'+(method==='GET'?'?url='+encodeURIComponent(url):''),{method,headers,...(method==='POST'?{body:JSON.stringify({url})}:{})});
   const result=await worker.fetch(request,{API_RATE_LIMIT:{limit:async()=>({success:true})}});const body=await result.json();assert.equal(body.classification,'partial');assert.equal(body.url,url);
  }
  privateDns=true;const count=storeCalls;
  const result=await worker.fetch(new Request('https://worker.test/api/product?url='+encodeURIComponent(url),{headers}),{API_RATE_LIMIT:{limit:async()=>({success:true})}});
  assert.equal(result.status,502);assert.equal(storeCalls,count);
 }finally{globalThis.fetch=before;}
});

test('deployment fails closed without limiter and supports POST preflight',async()=>{
 const headers={Origin:'http://localhost:8788','Content-Type':'application/json'};
 const preflight=await worker.fetch(new Request('https://test/api/product',{method:'OPTIONS',headers}),{});
 assert.equal(preflight.status,204);assert.match(preflight.headers.get('Access-Control-Allow-Methods'),/POST/);
 const result=await worker.fetch(new Request('https://test/api/product',{method:'POST',headers,body:JSON.stringify({url:'https://www.sodimac.com.pe/p'})}),{});
 assert.equal(result.status,503);
 const denied=await worker.fetch(new Request('https://test/api/product',{method:'OPTIONS',headers:{Origin:'https://evil.test'}}),{});
 assert.equal(denied.status,403);
});

test('large storefront HTML is read up to a bounded budget, preserving useful product previews', async () => {
 const original=globalThis.fetch;
 const url='https://www.lg.com/pe/microondas/microondas-sin-dorador/ms2536gis/';
 const meta='<meta property="og:title" content="Microondas LG NeoChef"><meta property="og:image" content="https://www.lg.com/image.jpg"><meta property="product:price:amount" content="359"><meta property="product:price:currency" content="PEN">';
 const limit=8*1024*1024;
 const encoder=new TextEncoder();
 let cancelled=false;
 let format='full';
 globalThis.fetch=async target=>{
  if(String(target).startsWith('https://cloudflare-dns.com/'))return Response.json({Status:0,Answer:[{type:1,data:'93.184.216.34'}]});
  if(format==='full') return new Response('<html>'+ ' '.repeat(2*1024*1024)+meta+'</html>',{headers:{'Content-Type':'text/html','Content-Length':String(2*1024*1024+meta.length+13)}});
  if(format==='restricted') return new Response('Forbidden',{status:403});
  const prefix=format==='oversize' ? meta : '<title>Shop</title>';
  let sent=0;
  const stream=new ReadableStream({
   pull(controller){
    sent++;
    if(sent===1)controller.enqueue(encoder.encode(prefix));
    else if(sent<=10)controller.enqueue(new Uint8Array(1024*1024).fill(32));
    else controller.close();
   },
   cancel(){cancelled=true;}
  });
  return new Response(stream,{headers:{'Content-Type':'text/html','Content-Length':String(limit+2*1024*1024)}});
 };
 const call=()=>worker.fetch(new Request('https://worker.test/api/product',{method:'POST',headers:{Origin:'https://migrandiapp.com','Content-Type':'application/json'},body:JSON.stringify({url})}),{API_RATE_LIMIT:{limit:async()=>({success:true})}});
 try{
  let res=await call();let body=await res.json();
  assert.equal(res.status,200);assert.equal(body.classification,'complete');assert.equal(body.truncated,false);assert.equal(body.product.price,'359.00');
  format='oversize';
  res=await call();body=await res.json();
  assert.equal(res.status,200);assert.equal(body.classification,'partial');assert.equal(body.truncated,true);assert.equal(body.product.name,'Microondas LG NeoChef');assert.equal(body.product.price,'');assert.equal(body.product.fieldsFound.price,false);assert.equal(cancelled,true);
  format='no-metadata';cancelled=false;
  res=await call();assert.equal(res.status,502);assert.equal((await res.json()).error,'html-too-large');assert.equal(cancelled,true);
  format='restricted';
  res=await call();assert.equal(res.status,502);assert.equal((await res.json()).error,'store-http-403');
 }finally{globalThis.fetch=original;}
});
