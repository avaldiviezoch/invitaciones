import { fetchProductMetadata } from '../../services/product-metadata.js?v=3-test';
import { auth, authPersistenceReady } from '../../services/firebase-client.js';
let planner;
import { weddingCapabilities } from '../../core/app/permissions.js';
import { wishlistPublicId } from './share-link.js?v=2';
import {
  GoogleAuthProvider, onAuthStateChanged, signInWithPopup, getRedirectResult,
  signInWithEmailAndPassword, signOut
} from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js';

const STORAGE_KEY = 'planificador_bodas_wishlist_v1';
const API = 'https://migrandia-wishlist-live-dev.avaldiviezoch.workers.dev';
let analysisController=null, analysisEpoch=0;
function cancelAnalysis(){analysisEpoch++;analysisController?.abort();analysisController=null;const button=$('editorAnalyze');if(button)button.disabled=false;}
const $ = id => document.getElementById(id);
const text = (id,value) => { const el=$(id); if(el)el.textContent=value; };
let context=null, items=[], busy=false, unsubscribe=()=>{}, epoch=0, authUnsubscribe=()=>{};
let onUpdated=()=>{};
let legacyListId='';
let legacySnapshot=[];
let currentPublicId='';
let activeMode=false;
let publishedIds=new Set(),canonicalList='',purchaseOnline=false;
let purchased=new Set(),purchaseTimer=null,purchaseRead=0,resetting=new Set();
async function refreshPurchases(){
  if(!context)return;
  const selected=context, generation=epoch, read=++purchaseRead;
  try{
    const id=await wishlistPublicId(selected.id);
    const response=await fetch(new URL('/api/list?list='+id,API),{cache:'no-store',signal:AbortSignal.timeout(10000)});
    const result=await response.json();
    if(generation!==epoch||read!==purchaseRead)return;
    canonicalList=id;
    if(response.status===404){purchased.clear();publishedIds.clear();purchaseOnline=false;}
    else if(response.ok&&result.ok&&Array.isArray(result.purchased)){purchased=new Set(result.purchased);publishedIds=new Set((result.gifts||[]).map(g=>g.id));purchaseOnline=true;}
    else {purchaseOnline=false;}
    renderManage();notify(items,{published:false});
  }catch{if(generation===epoch&&read===purchaseRead){purchaseOnline=false;notify(items,{published:false});}}
}
export async function restoreAvailability(id){
  if(!context||!auth.currentUser||!weddingCapabilities(context.role).canEdit||resetting.has(id))return;
  if(!confirm('¿Volver a poner este regalo disponible para los invitados?'))return;
  const selected=context,user=auth.currentUser,generation=epoch;
  resetting.add(id);renderManage();notify(items);
  try{
    const list=await wishlistPublicId(selected.id),token=await user.getIdToken();
    if(generation!==epoch)return;
    const response=await fetch(new URL('/api/purchase/reset',API),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({weddingId:selected.id,list,id}),signal:AbortSignal.timeout(12000)});
    const result=await response.json().catch(()=>({}));
    if(generation!==epoch)return;
    if(!response.ok||!result.ok)throw Error(response.status===404?'El servicio aún no permite restaurar disponibilidad o el regalo no está publicado.':result.error||'No se pudo restaurar la disponibilidad.');
    purchaseRead++;purchased.delete(id);notify(items,{published:false});ui('Regalo disponible nuevamente.');
  }catch(error){if(generation===epoch)ui(error.message||'No se pudo restaurar la disponibilidad.');}
  finally{if(generation===epoch){resetting.delete(id);renderManage();notify(items);}}
}
function notify(gifts,options={}){
  if(!context)return;
  onUpdated(gifts,{...options,event:context.name,activeMode,purchased:[...purchased],listId:canonicalList,publishedIds:[...publishedIds],purchaseOnline,restoring:[...resetting]});
}
function validUrl(value) {
  try { const u=new URL(String(value||''));return ['http:','https:'].includes(u.protocol)?u.href:''; }
  catch{return '';}
}
function normalized(raw) {
  return (Array.isArray(raw)?raw:[]).filter(x=>x?.name&&validUrl(x.url)).map(x=>({
    id:String(x.id||crypto.randomUUID()),
    name:String(x.name).slice(0,110),image:validUrl(x.image),shop:String(x.shop||'').slice(0,65),
    price:String(x.price||'').slice(0,40),description:String(x.description||'').slice(0,350),url:validUrl(x.url)
  }));
}
function ui(message='') {
  text('editorStatus',message);
  // Authentication errors must never be hidden in the editor-only section.
  if (!context && message) {
    text('authFeedback',message);
    text('purchaseNotice',message);
  } else if (context && message) {
    text('authFeedback','');
  }
}
function syncMode() {
  const avatar=$('authAvatar');
  const user=auth.currentUser;
  const copyright=$('wishlistCopyright');
  if(copyright) copyright.hidden=Boolean(user);
  const photo=user?.photoURL;
  const safePhoto=typeof photo==='string' && /^https:\/\//i.test(photo) ? photo : '';
  if (avatar) {
    avatar.replaceChildren();
    if (safePhoto) {
      const img=document.createElement('img');
      img.src=safePhoto;
      img.alt='Foto de perfil';
      img.referrerPolicy='no-referrer';
      img.addEventListener('error',()=>{img.remove();avatar.textContent=(user?.displayName||user?.email||'U').charAt(0).toUpperCase();},{once:true});
      avatar.append(img);
    } else {
      avatar.textContent=user?(user.displayName||user.email||'U').charAt(0).toUpperCase():'👤';
    }
  }
  const editor=$('editorTools');
  editor.hidden=!context;
  $('authAction').setAttribute('aria-label',user?'Abrir opciones de Mi cuenta':'Ingresar a Mi Gran Día');
  $('authActionLabel').textContent=user?'Mi cuenta':'Ingresar';
  // El diálogo es el menú de cuenta para usuarios autenticados; para invitados, muestra el inicio de sesión.
  $('authDialogTitle').textContent=user?'Mi cuenta':'Ingresar a Mi Gran Día';
  $('authGoogle').hidden=Boolean(user);
  $('authEmailForm').hidden=Boolean(user);
  $('authGoApp').hidden=!user;
  $('authLogout').hidden=!user;
  const identity=$('authDialog').querySelector('.auth-identity');
  if(identity) identity.textContent=user
    ? (user.displayName||user.email||'Sesión iniciada')+' · Elige una opción.'
    : 'Ingresa con la misma cuenta que utilizas para organizar la boda. Solo los usuarios autorizados podrán modificar regalos.';
  const email=auth.currentUser?.email;
  text('editorIdentity',context ? (email+' · '+context.name) : (email||''));
}
async function publish(gifts) {
  if (!context || !auth.currentUser) throw new Error('Inicia sesión.');
  const token=await auth.currentUser.getIdToken();
  const list=await wishlistPublicId(context.id);
  let res;
  try {
    res=await fetch(new URL('/api/list',API),{
      method:'PUT',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
      body:JSON.stringify({weddingId:context.id,list,event:context.name,gifts,legacyList:legacyListId}),
      signal:AbortSignal.timeout(12000)
    });
  }catch(error){
    throw new Error('Servicio público de Wishlist no disponible. Verifica el Worker DEV y su configuración CORS.');
  }
  const data=await res.json().catch(()=>({}));
  if(!res.ok||!data.ok)throw new Error(data.error || 'No se pudo sincronizar la lista pública ('+res.status+').');
}
async function save(next) {
  if (!context||busy)return;
  busy=true;ui('Guardando en Mi Gran Día…');
  $('editorAdd').disabled=true;
  const previous=items;
  try {
    await planner.writePlannerStorageKey(context,STORAGE_KEY,next);
    items=next;
    ui('Guardado en Mi Gran Día. Actualizando el enlace público…');
    let published=false;
    try {
      await publish(next);
      published=true;
      ui('Guardado en Mi Gran Día y sincronizado para invitados.');
    } catch(error) {
      ui('Guardado en Mi Gran Día. '+error.message);
    }
    renderManage();
    notify(items,{published});void refreshPurchases();
    $('editorForm').reset();
    if ($('editorDialog').open) $('editorDialog').close();
    $('editorItemId').value='';
  }catch(error){
    items=previous;
    renderManage();
    ui(error?.message||'No se pudo guardar.');
  }finally{busy=false;$('editorAdd').disabled=false;}
}
function renderManage() {
  const container=$('editorItems');
  container.replaceChildren();
  items.forEach(item=>{
    const row=document.createElement('div');row.className='editor-item';
    const label=document.createElement('span');label.textContent=item.name;
    const actions=document.createElement('div');
    const edit=document.createElement('button');edit.type='button';edit.textContent='Editar';
    edit.onclick=()=>openForm(item);
    const remove=document.createElement('button');remove.type='button';remove.textContent='Eliminar';
    remove.onclick=()=>{if(confirm('¿Eliminar este regalo de la lista?'))void save(items.filter(g=>g.id!==item.id));};
    if(purchased.has(item.id)){
      label.append(document.createTextNode(' · Marcado como comprado'));
      const restore=document.createElement('button');restore.type='button';restore.textContent='Volver a disponible';restore.disabled=resetting.has(item.id);restore.onclick=()=>void restoreAvailability(item.id);actions.append(restore);
    }
    actions.append(edit,remove);row.append(label,actions);container.append(row);
  });
}
function openForm(item=null) {
  cancelAnalysis();text('editorFormFeedback','');
  const form=$('editorForm');form.reset();
  $('editorItemId').value=item?.id||'';
  for(const key of ['url','name','shop','price','description','image']){
    const input=form.elements.namedItem(key);if(input) input.value=item?.[key]||'';
  }
  text('editorDialogTitle',item?'Editar regalo':'Agregar regalo');
  $('editorDialog').showModal();
}
async function activate(user) {
  cancelAnalysis();
  const token=++epoch;unsubscribe();unsubscribe=()=>{};clearInterval(purchaseTimer);purchaseTimer=null;purchased.clear();publishedIds.clear();canonicalList='';purchaseOnline=false;resetting.clear();purchaseRead++;context=null;items=[];syncMode();
  onUpdated(null,{reset:true,activeMode});
  if(!user)return;
  if(!activeMode && !currentPublicId && !legacyListId)return;
  ui('Comprobando permisos de tu boda…');
  try{
    const [weddings,storage]=await Promise.all([
      import('../../services/wedding-context.js'),
      import('../../services/planner-cloud.js')
    ]);
    if(token!==epoch)return;
    planner=storage;
    const {readPlannerStorageKey,subscribePlannerStorageKey}=storage;
    const contexts=activeMode ? [await weddings.loadActiveWeddingContext(user)].filter(Boolean) : await weddings.listWeddingContexts(user);
    if(token!==epoch)return;
    const matches=[];
    for(const item of contexts){
      if(!weddingCapabilities(item.role).canEdit)continue;
      if(activeMode){matches.push({context:item});continue;}
      if(!legacyListId){
        if(await wishlistPublicId(item.id)===currentPublicId)matches.push({ context:item });
      }else{
        // Old snapshot links have no wedding identifier. Only match an authorized
        // wedding when every original product URL still belongs to its Wishlist.
        const current=normalized(await readPlannerStorageKey(item,STORAGE_KEY));
        const links=new Set(current.map(g=>g.url));
        if(legacySnapshot.length && legacySnapshot.every(g=>links.has(validUrl(g.url)))){
          matches.push({ context:item, gifts:current });
        }
      }
    }
    if(token!==epoch)return;
    if(matches.length!==1){
      ui(matches.length>1
        ? 'La cuenta tiene varias bodas con esos regalos. No se puede elegir una automáticamente.'
        : 'No se pudo vincular este enlace con una boda donde tengas permiso de edición.');
      syncMode();return;
    }
    const selected=matches[0].context;
    const loaded=matches[0].gifts||normalized(await readPlannerStorageKey(selected,STORAGE_KEY));
    if(token!==epoch)return;
    context=selected;items=loaded;
    void refreshPurchases();purchaseTimer=setInterval(()=>{if(!document.hidden)void refreshPurchases();},30000);
    syncMode();renderManage();notify(items,{published:false});
    text('purchaseNotice','');
    ui('Puedes agregar, editar o quitar regalos. Se guardarán en Mi Gran Día.');
    unsubscribe=subscribePlannerStorageKey(context,STORAGE_KEY,value=>{
      if(token!==epoch||busy)return;
      items=normalized(value);renderManage();notify(items,{published:false});
    },()=>ui('No se pudo sincronizar Mi Gran Día.'));
  }catch(error){if(token===epoch)ui('No se pudo comprobar el acceso: '+(error?.message||'Inténtalo otra vez.'));}
}
export function refreshWishlistPurchaseStatus(){return refreshPurchases();}
export function setWishlistPublicContext(liveId,options={}) {
  activeMode=Boolean(options.activeMode);
  currentPublicId=liveId;
  legacyListId=String(options.legacyListId||'');
  legacySnapshot=Array.isArray(options.legacyGifts)?options.legacyGifts:[];
  void activate(auth.currentUser);
}
export function initWishlistPublicEditor(updated) {
  onUpdated=updated;
  const dialog=$('authDialog');
  syncMode();
  // Captura el clic antes que cualquier controlador anterior o externo.
  // Un usuario autenticado debe poder elegir entre ir a la app o cerrar sesión.
  $('authAction').onclick=()=>{
    syncMode();
    if(!dialog.open) dialog.showModal();
  };
  $('authGoApp').onclick=()=>window.location.assign('https://migrandiapp.com/');
  $('authClose').onclick=()=>dialog.close();
  $('editorDialogClose').onclick=()=>$('editorDialog').close();
  $('editorAdd').onclick=()=>openForm();
  $('editorResync').onclick=async()=>{
    if(!context||busy)return;
    ui('Sincronizando lista pública…');
    try{await publish(items);ui('Enlace público actualizado.');notify(items,{published:true});void refreshPurchases();}
    catch(error){ui('Guardado en Mi Gran Día. '+(error.message||'No se pudo sincronizar.'));notify(items,{published:false});}
  };
  $('authGoogle').onclick=async()=>{
    const button=$('authGoogle');
    button.disabled=true;
    text('authFeedback','Elige la cuenta de Google que deseas usar…');
    try {
      const provider=new GoogleAuthProvider();
      provider.setCustomParameters({prompt:'select_account'});
      const result=await signInWithPopup(auth,provider);
      syncMode();
      if(result?.user)text('authFeedback','Sesión iniciada correctamente.');
    } catch(error) {
      if(error?.code==='auth/popup-blocked'){
        text('authFeedback','Google no pudo abrir la ventana (auth/popup-blocked). Permite ventanas emergentes para este sitio y vuelve a pulsar el botón.');
        return;
      }
      if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
        text('authFeedback','Ingreso cancelado. Puedes volver a intentarlo.');
        return;
      }
      text('authFeedback','No se pudo ingresar con Google ('+(error?.code||error?.message||'error')+').');
    } finally {button.disabled=false;}
  };
  $('authEmailForm').onsubmit=async(e)=>{
    e.preventDefault();
    text('authFeedback','Ingresando…');
    const form=e.currentTarget;
    try{
      await authPersistenceReady;
      await signInWithEmailAndPassword(auth,form.elements.namedItem('email').value,form.elements.namedItem('password').value);
      dialog.close();text('authFeedback','');form.reset();
    }catch(error){text('authFeedback','No se pudo iniciar sesión. Comprueba el correo y la contraseña.');}
  };
  $('authLogout').onclick=async()=>{
    try{await signOut(auth);dialog.close();}
    catch { text('authFeedback','No se pudo cerrar sesión.'); }
  };
  $('editorForm').elements.namedItem('url').addEventListener('input',cancelAnalysis);
  $('editorDialog').addEventListener('close',cancelAnalysis);
  $('editorAnalyze').onclick=async()=>{
    const form=$('editorForm');
    const url=validUrl(form.elements.namedItem('url').value);
    if(!url){text('editorFormFeedback','Pega un enlace válido.');return;}
    cancelAnalysis();
    const generation=analysisEpoch, selectedEpoch=epoch;
    const controller=new AbortController();analysisController=controller;
    const initial=Object.fromEntries(['name','image','shop','description','price'].map(key=>[key,form.elements.namedItem(key).value]));
    const current=()=>generation===analysisEpoch&&selectedEpoch===epoch&&validUrl(form.elements.namedItem('url').value)===url;
    const btn=$('editorAnalyze');btn.disabled=true;text('editorFormFeedback','Buscando datos del producto…');
    try{
      const result=await fetchProductMetadata(url,{signal:controller.signal});
      if(!current())return;
      const product=result.product;
      for(const key of ['name','image','shop','description']){
        const field=form.elements.namedItem(key);
        if(!field.value&&field.value===initial[key]&&product[key])field.value=String(product[key]);
      }
      const price=form.elements.namedItem('price');
      if(!price.value&&price.value===initial.price&&product.price!=null)price.value=[product.currency,product.price].filter(Boolean).join(' ');
      text('editorFormFeedback',result.classification==='empty'?'No se encontraron datos automáticos. Puedes completarlos manualmente.':result.partial?'Datos parciales. Revisa y completa los datos pendientes.':'Datos encontrados. Revisa y guarda.');
    }catch{ if(!current())return; text('editorFormFeedback','No se encontraron datos automáticos. Puedes completarlos manualmente.'); }
    finally{if(current()){btn.disabled=false;analysisController=null;}}
  };
  $('editorForm').onsubmit=e=>{
    e.preventDefault();
    if(!context||busy)return;
    cancelAnalysis();
    const fd=new FormData(e.currentTarget);
    const url=validUrl(fd.get('url'));
    const name=String(fd.get('name')||'').trim();
    if(!url||!name){text('editorFormFeedback','Nombre y enlace son obligatorios.');return;}
    const id=String($('editorItemId').value||crypto.randomUUID());
    const gift={id,name:name.slice(0,110),url,image:validUrl(fd.get('image')),shop:String(fd.get('shop')||'').slice(0,65),price:String(fd.get('price')||'').slice(0,40),description:String(fd.get('description')||'').slice(0,350)};
    const next=items.some(g=>g.id===id)?items.map(g=>g.id===id?gift:g):[gift,...items];
    void save(next);
  };
  authUnsubscribe=onAuthStateChanged(auth,user=>{
    $('authLogout').hidden=!user;
    void activate(user);
  },error=>{
    text('authFeedback','Firebase no pudo comprobar tu sesión ('+(error?.code||'error')+'). Actualiza e inténtalo nuevamente.');
  });
  void authPersistenceReady.then(()=>getRedirectResult(auth)).catch(error=>{
    text('authFeedback','No se pudo completar el ingreso con Google ('+(error?.code||'error')+'). Usa correo y contraseña.');
  });
}
