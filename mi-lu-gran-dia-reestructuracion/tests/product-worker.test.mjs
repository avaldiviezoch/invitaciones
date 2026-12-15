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
   const result=await worker.fetch(request,{});const body=await result.json();assert.equal(body.classification,'partial');assert.equal(body.url,url);
  }
  privateDns=true;const count=storeCalls;
  const result=await worker.fetch(new Request('https://worker.test/api/product?url='+encodeURIComponent(url),{headers}),{});
  assert.equal(result.status,502);assert.equal(storeCalls,count);
 }finally{globalThis.fetch=before;}
});
