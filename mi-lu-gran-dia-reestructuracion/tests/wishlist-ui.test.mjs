import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

test('manual save and editable extracted values, isolated at every required viewport', async () => {
  const browser=await chromium.launch({headless:true});
  try {
    const base=new URL('../',import.meta.url);
    const js=await readFile(new URL('src/modules/wishlist/index.js',base),'utf8');
    const css=await readFile(new URL('src/modules/wishlist/wishlist.css',base),'utf8');
    for(const width of [360,390,430,768,1024,1440]){
      const page=await browser.newPage({viewport:{width,height:900}});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      await page.route('**/*',async route=>{
        const url=new URL(route.request().url());
        if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:`<style>:root{--event-background:white;--event-body-font:Arial}${css}</style><section data-module-view="wishlist"></section><script type="module">import {mountWishlist} from '/src/modules/wishlist/index.js';await mountWishlist({id:'test-A',role:'owner'});window.ready=true;</script>`});
        if(url.pathname.endsWith('/wishlist/index.js'))return route.fulfill({contentType:'text/javascript',body:js});
        if(url.pathname.endsWith('/product-metadata.js'))return route.fulfill({contentType:'text/javascript',body:await readFile(new URL('src/services/product-metadata.js',base),'utf8')});
        const mocks={
          '/src/services/planner-cloud.js':`export async function readPlannerStorageKey(){return []} export function subscribePlannerStorageKey(){return ()=>{}} export async function writePlannerStorageKey(context,key,items){window.saved={context,key,items}}`,
          '/src/core/app/permissions.js':`export function weddingCapabilities(){return {canEdit:true}}`,
          '/src/modules/wishlist/share-link.js':`export async function wishlistPublicId(){return 'fixture'} export function wishlistFriendlySlug(){return 'fixture'}`,
          '/src/services/firebase-client.js':`export const auth={currentUser:{getIdToken:async()=> 'fixture'}}`
        };
        if(mocks[url.pathname])return route.fulfill({contentType:'text/javascript',body:mocks[url.pathname]});
        if(url.pathname==='/api/product')return route.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,product:{name:'Original',price:'100',currency:'PEN'}})});
        if(url.pathname==='/api/list')return route.fulfill({contentType:'application/json',body:'{"ok":true,"gifts":[],"purchased":[]}'});
        return route.fulfill({status:404,body:''});
      });
      await page.goto('https://fixture.test/');await page.waitForFunction(()=>window.ready);
      await page.locator('[data-wishlist-open]').click();
      const originalUrl='https://shop.example/p?variant='+ 'x'.repeat(9000)+'&seller=42';
      await page.locator('[name=url]').fill(originalUrl);
      await page.locator('[data-wishlist-manual]').click();
      await page.locator('[name=name]').fill('Manual');
      await page.locator('[type=submit]').click();
      await page.waitForFunction(()=>window.saved?.items[0]?.name==='Manual');
      assert.equal(await page.evaluate(()=>window.saved.key),'planificador_bodas_wishlist_v1');
      assert.equal(await page.evaluate(()=>window.saved.items[0].url),originalUrl);
      await page.waitForFunction(()=>!document.querySelector('dialog').open);
      await page.locator('[data-wishlist-open]').click();
      await page.locator('[name=url]').fill('https://shop.example/second');
      await page.locator('[data-wishlist-analyze]').click();
      await page.waitForFunction(()=>document.querySelector('[name=name]')?.value==='Original');
      await page.locator('[name=name]').fill('Corrected');
      await page.locator('[type=submit]').click();
      await page.waitForFunction(()=>window.saved?.items[0]?.name==='Corrected');
      assert.deepEqual(errors,[],`viewport ${width}`);
      await page.close();
    }
  }finally{await browser.close();}
});



test('product media keeps fixed proportions for portrait, landscape and missing images', async () => {
  const browser=await chromium.launch({headless:true});
  try{
    const base=new URL('../',import.meta.url);
    const cssRoot=new URL('src/modules/wishlist/',base);
    const image=(w,h)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="gray"/></svg>');
    const page=await browser.newPage();
    for(const kind of ['internal','public']){
      const css=await readFile(new URL(kind==='internal'?'wishlist.css':'public.css',cssRoot),'utf8');
      const internal=kind==='internal';
      const grid=internal?'wishlist-grid':'cards', card=internal?'wishlist-card':'gift-card', media=internal?'wishlist-card-media':'media', body=internal?'wishlist-card-body':'body';
      const fixture=[`<img src="${image(200,3000)}" alt="Vertical">`,`<img src="${image(3000,200)}" alt="Horizontal">`,`<img src="${image(640,640)}" alt="Square">`,internal?`<img class="wishlist-default-image" src="${image(72,72)}" alt="Placeholder">`:'<span class="placeholder">♡</span>'].map(markup=>`<article class="${card}"><div class="${media}">${markup}</div><div class="${body}"><h3>Gift</h3><a href="#shop">Ver tienda</a></div></article>`).join('');
      for(const width of [360,390,430,768,1024,1440]){
        await page.setViewportSize({width,height:900});
        await page.setContent(`<style>:root{--event-body-font:Arial;--event-background:white}body{margin:0}${css}</style><div class="${grid}">${fixture}</div>`);
        for(const size of internal?['large','medium','compact','mini']:['public']){
          await page.locator('.'+grid).evaluate((el,value)=>el.dataset.cardSize=value,size);
          const measurements=await page.locator('.'+media).evaluateAll(els=>els.map(el=>{
            const rect=el.getBoundingClientRect(),img=el.querySelector('img'),ir=img?.getBoundingClientRect();
            return {width:rect.width,height:rect.height,imgWidth:ir?.width,imgHeight:ir?.height,fit:img?getComputedStyle(img).objectFit:null,cardHeight:el.parentElement.getBoundingClientRect().height};
          }));
          for(const value of measurements){
            assert.ok(Math.abs(value.height-value.width)<2,JSON.stringify({kind,width,size,value}));
            assert.ok(value.cardHeight<value.height+260,JSON.stringify({kind,width,size,value}));
            if(value.fit){assert.equal(value.fit,'contain');assert.ok(value.imgWidth<=value.width+1&&value.imgHeight<=value.height+1);}
          }
        }
      }
    }
    await page.close();
  }finally{await browser.close();}
});
