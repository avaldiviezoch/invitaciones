import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../src/services/product-metadata.js', import.meta.url), 'utf8');
const { normalizeProductUrl, fetchProductMetadata, classifyProduct } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

test('long advertising links normalize while seller and variant survive', () => {
  const raw = 'https://shop.example/p?skuId=42&seller=7&color=azul&utm_source=' + 'x'.repeat(9000) + '&gclid=123';
  assert.equal(normalizeProductUrl(raw), 'https://shop.example/p?skuId=42&seller=7&color=azul');
  assert.equal(new URL(normalizeProductUrl('https://shop.example/p?variant='+'x'.repeat(3000))).searchParams.get('variant').length,3000);
});
test('unsafe protocols and embedded credentials rejected', () => {
  for (const url of ['javascript:alert(1)', 'file:///etc/passwd', 'https://user:password@shop.example/p']) assert.throws(()=>normalizeProductUrl(url));
});
test('useful partial payload survives non-success response', async () => {
  const result = await fetchProductMetadata('https://shop.example/p', {fetchImpl:async()=>new Response(JSON.stringify({ok:false,product:{name:'Producto'}}),{status:503})});
  assert.equal(result.product.name,'Producto');assert.equal(result.partial,true);
});
test('offline and invalid JSON reject for manual fallback', async () => {
  await assert.rejects(fetchProductMetadata('https://shop.example/p',{fetchImpl:async()=>{throw Error('offline');}}));
  await assert.rejects(fetchProductMetadata('https://shop.example/p',{fetchImpl:async()=>new Response('<html>blocked</html>')}));
});
const stalled = async (_url,{signal}) => new Promise((_resolve,reject)=>{
  if(signal.aborted)reject(signal.reason);
  else signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
});
test('stalled worker has a deadline', async () => {
  await assert.rejects(fetchProductMetadata('https://shop.example/p',{fetchImpl:stalled,timeoutMs:15}),{name:'TimeoutError'});
});
test('caller cancellation propagates without waiting for deadline', async () => {
  const controller=new AbortController();
  const pending=fetchProductMetadata('https://shop.example/p',{fetchImpl:stalled,signal:controller.signal});
  controller.abort();await assert.rejects(pending,{name:'AbortError'});
});

test('quality reflects recovered fields independently of ok flag', async () => {
  assert.equal(classifyProduct({}).classification,'empty');
  assert.equal(classifyProduct({name:'Gift'}).classification,'partial');
  assert.equal(classifyProduct({name:'Gift',image:'javascript:alert(1)',price:100,currency:'PEN'}).classification,'partial');
  assert.equal(classifyProduct({name:'Gift',image:'https://shop.example/img.jpg',price:0,currency:'PEN'}).classification,'complete');
  for(const product of [{},{name:'Gift'}]){
    const result=await fetchProductMetadata('https://shop.example/p',{fetchImpl:async()=>Response.json({ok:true,product})});
    assert.equal(result.partial,true);
    assert.notEqual(result.classification,'complete');
  }
});
