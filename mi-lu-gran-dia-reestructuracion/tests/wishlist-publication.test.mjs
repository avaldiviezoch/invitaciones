import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const code=await readFile(new URL('../workers/wishlist-live-dev.js',import.meta.url),'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('public worker preserves long variant URLs through publication and read',async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async url=>Response.json(String(url).includes('accounts:lookup')?{users:[{localId:'fixture-user'}]}:{fields:{role:{stringValue:'editor'},status:{stringValue:'active'}}});
  try{
    const storage=new Map();
    const env={WISHLIST_LIVE:{get:async(key,type)=>type==='json'?JSON.parse(storage.get(key)||'null'):storage.get(key),put:async(key,value)=>storage.set(key,value),list:async()=>({keys:[],list_complete:true})}};
    const weddingId='fixture';
    const list=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('migrandia:wishlist:live:v1:'+weddingId))).toString('hex');
    const url='https://shop.example/product?variant='+ 'a'.repeat(9000)+'&seller=7';
    const gift={id:'fixed-id',name:'Fixture',url,image:''};
    const headers={Origin:'https://avaldiviezoch.github.io',Authorization:'Bearer fixture.token', 'Content-Type':'application/json'};
    const result=await worker.fetch(new Request('https://worker.example/api/list',{method:'PUT',headers,body:JSON.stringify({weddingId,list,gifts:[gift]})}),env);
    assert.equal(result.status,200);
    const read=await worker.fetch(new Request('https://worker.example/api/list?list='+list,{headers}),env);
    const body=await read.json();
    assert.equal(body.gifts[0].url,url);assert.equal(body.gifts[0].id,'fixed-id');
    const tooLarge=await worker.fetch(new Request('https://worker.example/api/list',{method:'PUT',headers,body:JSON.stringify({weddingId,list,gifts:[{...gift,url:url+'x'.repeat(62000)}]})}),env);
    assert.equal(tooLarge.status,413);
    assert.equal(JSON.parse(storage.get('list:'+list)).gifts[0].url,url);
  }finally{globalThis.fetch=originalFetch;}
});
