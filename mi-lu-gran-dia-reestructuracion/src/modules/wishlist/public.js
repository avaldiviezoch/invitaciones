import { decodeWishlistShare, parseWishlistLiveShare } from './share-link.js?v=3';

const LIVE_API='https://migrandia-wishlist-live-dev.avaldiviezoch.workers.dev';
const LEGACY_API='https://migrandia-wishlist-gifts-dev.avaldiviezoch.workers.dev';
const $=id=>document.getElementById(id);
function node(tag,cls='',value=''){
  const el=document.createElement(tag);if(cls)el.className=cls;
  if(value)el.textContent=value;return el;
}
async function legacyHash(snapshot) {
  const bytes=new TextEncoder().encode(snapshot);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
const activeMode=!location.hash.slice(1)&&!new URLSearchParams(location.search).get('boda');
let state={live:false,listId:'',event:'',gifts:[],purchased:new Set(),online:false,privatePreview:false,publishedIds:new Set()};
let purchasePending=false,viewEpoch=0,restoring=new Set();
function showFirebaseGifts(gifts, options={}) {
  if (!Array.isArray(gifts)) return;
  state.gifts=gifts;
  restoring=new Set(options.restoring||[]);
  if(Array.isArray(options.purchased))state.purchased=new Set(options.purchased);
  if(options.event)state.event=options.event;
  state.live=true;
  state.privatePreview=true;
  if(options.listId)state.listId=options.listId;
  state.publishedIds=new Set(options.publishedIds||[]);
  state.online=Boolean(options.purchaseOnline&&state.listId);
  render();
  $('purchaseNotice').textContent=state.online?'':options.activeMode
    ? (options.published?'Lista sincronizada para invitados.':'Regalos de tu boda activa en Mi Gran Día.')
    : options.published
    ? 'Regalos guardados. Verificando la actualización pública…'
    : 'Regalos guardados en Mi Gran Día. Vista de administración; la sincronización pública está pendiente.';
}
function render() {
  const host=$('cards');host.replaceChildren();
  $('eventName').textContent=state.event||'Nuestra celebración';
  $('count').textContent=state.gifts.length+(state.gifts.length===1?' regalo':' regalos');
  document.title='Regalos de '+(state.event||'Nuestra celebración')+' · Mi Gran Día';
  if(!state.gifts.length){host.append(node('p','empty','Todavía no hay regalos publicados.'));return;}
  state.gifts.forEach((gift,index)=>{
    const card=node('article','gift-card');
    const id=state.live?gift.id:String(index);
    const isBought=state.purchased.has(id);
    if(isBought)card.classList.add('is-purchased');
    const media=node('div','media');
    if(gift.image){
      const image=node('img');image.src=gift.image;image.alt=gift.name;image.loading='lazy';image.referrerPolicy='no-referrer';
      image.addEventListener('error',()=>image.replaceWith(node('span','placeholder','♡')),{once:true});
      media.append(image);
    }else media.append(node('span','placeholder','♡'));
    const body=node('div','body');
    body.append(node('span','shop',gift.shop||'Tienda'),node('h3','',gift.name));
    if(gift.description)body.append(node('div','description',gift.description));
    if(gift.price)body.append(node('strong','price',gift.price));
    const actions=node('div','gift-actions');
    const link=node('a','link','Ir al regalo ↗');link.href=gift.url;link.target='_blank';link.rel='noopener noreferrer';
    const button=node('button','purchase-button',isBought?'✓ Regalo comprado':'Marcar como comprado');
    button.type='button';button.disabled=isBought||!state.online||purchasePending||(state.privatePreview&&!state.publishedIds.has(id));
    if(!isBought&&state.privatePreview&&!state.publishedIds.has(id))button.title='Sincroniza la lista para habilitar las compras de este regalo.';
    button.onclick=()=>void purchase(id);
    actions.append(link,button);
    if(isBought&&state.privatePreview){
      const restore=node('button','purchase-button restore-button',restoring.has(id)?'Restaurando…':'Volver a disponible');
      restore.type='button';restore.disabled=restoring.has(id);restore.onclick=()=>void authReady.then(editor=>editor?.restoreAvailability(id));actions.append(restore);
    }
    body.append(actions);card.append(media,body);host.append(card);
  });
}
async function refreshList() {
  const endpoint=new URL('/api/list',LIVE_API);endpoint.searchParams.set('list',state.listId);
  const response=await fetch(endpoint,{cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok||!Array.isArray(result.gifts))throw new Error(result.error||'La lista no está publicada.');
  state.event=String(result.event||'Nuestra celebración');
  state.gifts=result.gifts;state.purchased=new Set(result.purchased||[]);state.online=true;state.privatePreview=false;
  render();$('purchaseNotice').textContent='';
}
async function refreshLegacy() {
  const endpoint=new URL('/api/status',LEGACY_API);endpoint.searchParams.set('list',state.listId);
  const response=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(10000)});
  const result=await response.json();
  if(!response.ok||!result.ok)throw new Error('Sin conexión con compras');
  state.purchased=new Set((result.purchased||[]).map(String));state.online=true;render();
  if($('purchaseNotice').textContent.includes('registro de compras'))$('purchaseNotice').textContent='';
}
async function purchase(giftId) {
  if(!state.online||purchasePending||state.purchased.has(giftId)||(state.privatePreview&&!state.publishedIds.has(giftId)))return;
  if(!confirm('¿Confirmas que ya compraste este regalo? Los demás invitados lo verán como comprado.'))return;
  const generation=viewEpoch;
  purchasePending=true;render();
  const endpoint=new URL('/api/purchase',state.live?LIVE_API:LEGACY_API);
  const body=state.live?{list:state.listId,id:giftId}:{list:state.listId,index:Number(giftId)};
  try {
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
    const result=await response.json().catch(()=>({}));
    if(!response.ok||!result.ok)throw new Error(result.error||'Error al registrar');
    if(generation!==viewEpoch)return;
    state.purchased.add(giftId);
    if(state.privatePreview)void authReady.then(editor=>editor?.refreshWishlistPurchaseStatus());
    $('purchaseNotice').textContent='¡Gracias! El regalo quedó marcado como comprado.';
  }catch{ if(generation===viewEpoch)$('purchaseNotice').textContent='No se pudo registrar la compra. Inténtalo de nuevo.'; }
  finally{purchasePending=false;if(generation===viewEpoch)render();}
}
// Authentication is initialized once, independently of link resolution.
const authReady=import('./public-editor.js?v=15').then(editor=>{
  editor.initWishlistPublicEditor((gifts,options)=>{
    if(options?.reset){
      viewEpoch++;state.publishedIds.clear();
      if(activeMode){state.gifts=[];state.event='';state.listId='';state.online=false;state.privatePreview=false;state.purchased.clear();render();$('purchaseNotice').textContent='Inicia sesión para ver los regalos de tu boda activa.';}
      else if(state.privatePreview){state.gifts=[];state.privatePreview=false;state.online=false;render();if(state.listId)void (state.live?refreshList():refreshLegacy()).catch(()=>{});}
      return;
    }
    showFirebaseGifts(gifts,options);
    // El editor conserva Firebase como fuente de regalos y consulta por separado el estado publicado.
  });
  $('authAction').disabled=false;
  $('authGoogle').disabled=false;
  $('authEmailForm').querySelector('button[type=submit]').disabled=false;
  return editor;
}).catch(error=>{
  $('authAction').disabled=false;
  $('authAction').onclick=()=>{
    if(!$('authDialog').open)$('authDialog').showModal();
    $('authFeedback').textContent='No se pudo cargar el ingreso: '+(error?.message||'error desconocido')+'. Actualiza la página.';
  };
  $('authClose').onclick=()=>$('authDialog').close();
  console.warn('Wishlist Firebase initialization failed',error);
  return null;
});
async function main() {
  const fragment=location.hash.slice(1);
  const friendlySlug=new URLSearchParams(location.search).get('boda')||'';
  let id=parseWishlistLiveShare(fragment);
  if(!friendlySlug && !fragment){
    render();
    $('purchaseNotice').textContent='Inicia sesión para ver los regalos de tu boda activa.';
    void authReady.then(editor=>editor?.setWishlistPublicContext('',{activeMode:true}));
    return;
  }
  if(friendlySlug && !fragment){
    if(!/^[a-z0-9-]{2,90}$/.test(friendlySlug)) throw new Error('El enlace de boda no es válido.');
    const response=await fetch(new URL('/api/resolve?slug='+encodeURIComponent(friendlySlug),LIVE_API),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
    const data=await response.json().catch(()=>({}));
    if(!response.ok||!data.ok||!/^[a-f0-9]{64}$/.test(data.list||'')) throw new Error('No se encontró la lista de regalos. Comprueba que esté publicada.');
    id=data.list;
  }
  state.live=Boolean(id);
  state.listId=id||(await legacyHash(fragment));
  if(id){
    // Login and the public list load independently: a broken Worker must NOT
    // prevent the Firebase button from receiving its click handler.
    const load=refreshList().catch(()=>{
      state.online=false;render();
      $('purchaseNotice').textContent='No se pudo cargar la lista actual. Verifica que el servicio de Wishlist esté activo.';
    });
    void authReady.then(editor=>editor?.setWishlistPublicContext(id));
    await load;
  }else{
    let legacyGifts=[];
    try {
      const data=await decodeWishlistShare(fragment);
      state.event=data.event;state.gifts=data.gifts;legacyGifts=data.gifts;
      state.online=false;render();
    }catch(error){
      $('error').hidden=false;
      $('error').textContent=error.message||'Enlace no válido';
      return;
    }
    if(legacyGifts.length){
      void authReady.then(editor=>editor?.setWishlistPublicContext('',{legacyListId:state.listId,legacyGifts}));
    }
    // A previous URL may now have a live published alias. Try it without
    // blocking authentication and preserve its original card data on failure.
    void (async()=>{
      try{
        state.live=true;
        await refreshList();
      }catch{
        if(state.privatePreview) return;
        state.live=false;
        state.gifts=legacyGifts;
        render();
        try{await refreshLegacy();}
        catch{
          state.online=false;render();
          $('purchaseNotice').textContent='El registro de compras no está conectado. Podrás marcar regalos cuando se active el servicio.';
        }
      }
    })();
  }
  window.addEventListener('focus',()=>{
    if(state.privatePreview){void authReady.then(editor=>editor?.refreshWishlistPurchaseStatus());return;}
    void (state.live?refreshList():refreshLegacy()).catch(()=>{state.online=false;render();});
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)return;
    if(state.privatePreview){void authReady.then(editor=>editor?.refreshWishlistPurchaseStatus());return;}
    void(state.live?refreshList():refreshLegacy()).catch(()=>{state.online=false;render();});
  });
}
void main().catch(error=>{ $('error').hidden=false;$('error').textContent=error.message||'No se pudo abrir la lista.'; });
