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

