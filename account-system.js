/* Cześć Amigo · Cuentas y sincronización de progreso con Supabase */
(() => {
"use strict";
const CONFIG={url:window.CZE_AMIGO_SUPABASE_URL||"",key:window.CZE_AMIGO_SUPABASE_ANON_KEY||""};
const AUTH_RETURN_URL="https://heverhumo-cpu.github.io/";
const $=(s,r=document)=>r.querySelector(s);
const PROGRESS_STORAGE_KEY="cze-amigo-progress-v1";
const XP_EVENTS_KEY="cze-amigo-xp-events-v1";
const safe=v=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let client=null,user=null,saveTimer=null,syncing=false,originalSet=null,originalGet=null,progressChannel=null,mode="login",recoveryMode=false;
function status(m,t="info"){const n=$("#account-status");if(n){n.textContent=m;n.dataset.type=t;}}
function capture(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k!==XP_EVENTS_KEY&&(k.startsWith("cze-amigo")||/^cze[A-Z]/.test(k))&&!k.startsWith("sb-"))d[k]=localStorage.getItem(k);}return d;}
function isProgressKey(key){return typeof key==="string"&&key!==XP_EVENTS_KEY&&(key.startsWith("cze-amigo")||/^cze[A-Z]/.test(key))&&!key.startsWith("sb-");}
function parseProgressValue(value){if(typeof value!=="string")return {};try{const parsed=JSON.parse(value);return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:{};}catch(_){return {};}}
function normalizeXpEvents(value){return Array.isArray(value)?value.filter(item=>item&&typeof item.id==="string"&&item.id.length>0&&item.id.length<=300&&Number.isInteger(item.xp)&&item.xp>0&&item.xp<=10000).filter((item,index,array)=>array.findIndex(other=>other.id===item.id)===index):[];}
function collectRewardEvents(previousValue,nextValue,existingEvents=[]){
 const previous=parseProgressValue(previousValue),next=parseProgressValue(nextValue),events=normalizeXpEvents(existingEvents),known=new Set(events.map(item=>item.id)),before=new Set(Array.isArray(previous.rewardedActivities)?previous.rewardedActivities:[]);
 const history=Array.isArray(next.history)?next.history:[];
 for(const rewardId of (Array.isArray(next.rewardedActivities)?next.rewardedActivities:[])){
  if(typeof rewardId!=="string"||before.has(rewardId)||known.has(rewardId))continue;
  const entry=history.find(item=>item&&item.id==="reward:"+rewardId&&Number.isInteger(item.xp)&&item.xp>0);
  if(entry&&entry.xp<=10000){events.push({id:rewardId,xp:entry.xp});known.add(rewardId);}
 }
 return events;
}
function collectMissingRewardEvents(localBundle,remoteBundle,existingEvents=[]){
 const local=parseProgressValue(localBundle?.[PROGRESS_STORAGE_KEY]),remote=parseProgressValue(remoteBundle?.[PROGRESS_STORAGE_KEY]),events=normalizeXpEvents(existingEvents),known=new Set(events.map(item=>item.id)),remoteRewards=new Set(Array.isArray(remote.rewardedActivities)?remote.rewardedActivities:[]),history=Array.isArray(local.history)?local.history:[];
 for(const rewardId of (Array.isArray(local.rewardedActivities)?local.rewardedActivities:[])){
  if(typeof rewardId!=="string"||remoteRewards.has(rewardId)||known.has(rewardId))continue;
  const entry=history.find(item=>item&&item.id==="reward:"+rewardId&&Number.isInteger(item.xp)&&item.xp>0);
  if(entry&&entry.xp<=10000){events.push({id:rewardId,xp:entry.xp});known.add(rewardId);}
 }
 return events;
}
function readPendingXpEvents(){try{return normalizeXpEvents(JSON.parse(localStorage.getItem(XP_EVENTS_KEY)||"[]"));}catch(_){return [];}}
function writePendingXpEvents(events){try{originalSet.call(localStorage,XP_EVENTS_KEY,JSON.stringify(normalizeXpEvents(events)));}catch(error){console.warn("No se pudo guardar la cola local de XP:",error);}}
function queueRewardEvents(previousValue,nextValue){const next=collectRewardEvents(previousValue,nextValue,readPendingXpEvents());writePendingXpEvents(next);}
function queueMissingRewardEvents(localBundle,remoteBundle){const next=collectMissingRewardEvents(localBundle,remoteBundle,readPendingXpEvents());writePendingXpEvents(next);}
function mergeValues(localValue,remoteValue){
 if(localValue===undefined)return remoteValue;if(remoteValue===undefined)return localValue;
 if(Array.isArray(localValue)&&Array.isArray(remoteValue)){
  const result=remoteValue.slice(),identity=x=>x&&typeof x==="object"&&!Array.isArray(x)?(x.id??x.key??x.lessonId??x.activityId??x.stampId??null):null;
  for(const item of localValue){const id=identity(item),index=id===null?-1:result.findIndex(candidate=>identity(candidate)===id);if(index>=0)result[index]=mergeValues(item,result[index]);else if(!result.some(candidate=>JSON.stringify(candidate)===JSON.stringify(item)))result.push(item);}return result;
 }
 if(localValue&&remoteValue&&typeof localValue==="object"&&typeof remoteValue==="object"&&!Array.isArray(localValue)&&!Array.isArray(remoteValue)){const result={...remoteValue};for(const key of Object.keys(localValue))result[key]=key in remoteValue?mergeValues(localValue[key],remoteValue[key]):localValue[key];return result;}
 if(typeof localValue==="number"&&typeof remoteValue==="number")return Math.max(localValue,remoteValue);
 if(typeof localValue==="boolean"&&typeof remoteValue==="boolean")return localValue||remoteValue;
 if(typeof localValue==="string"&&typeof remoteValue==="string"){try{const a=JSON.parse(localValue),b=JSON.parse(remoteValue);if(a&&b&&typeof a==="object"&&typeof b==="object")return JSON.stringify(mergeValues(a,b));}catch(_){}const ta=Date.parse(localValue),tb=Date.parse(remoteValue);if(Number.isFinite(ta)&&Number.isFinite(tb))return ta>=tb?localValue:remoteValue;}
 return localValue;
}
function mergeProgress(localBundle,remoteBundle){const result={...(remoteBundle&&typeof remoteBundle==="object"?remoteBundle:{})};for(const [key,value] of Object.entries(localBundle||{}))result[key]=key in result?mergeValues(value,result[key]):value;return result;}
function apply(bundle){if(!bundle||typeof bundle!=="object")return;syncing=true;try{Object.entries(bundle).forEach(([key,value])=>{if(isProgressKey(key)&&typeof value==="string")originalSet.call(localStorage,key,value);});}finally{syncing=false;}}
let persistQueue=Promise.resolve();
function persist(){
 if(!client||!user||syncing)return Promise.resolve();
 const userId=user.id;
 const operation=async()=>{
  if(!client||!user||user.id!==userId)return;
  const localBundle=capture();
  const sentEvents=readPendingXpEvents();
  const sentIds=new Set(sentEvents.map(item=>item.id));
  const {data,error}=await client.rpc("sync_user_progress",{p_progress:localBundle,p_events:sentEvents});
  if(error)throw error;
  if(!user||user.id!==userId)return;
  const serverBundle=data&&typeof data==="object"&&!Array.isArray(data)?data:{};
  const latestLocal=capture();
  const merged=mergeProgress(latestLocal,serverBundle);
  apply(merged);
  const remaining=readPendingXpEvents().filter(item=>!sentIds.has(item.id));
  writePendingXpEvents(remaining);
  if(user?.id===userId)status("Progreso guardado y sincronizado.","success");
  if(remaining.length||JSON.stringify(latestLocal)!==JSON.stringify(localBundle))schedule();
 };
 persistQueue=persistQueue.then(operation,operation).catch(error=>{console.error(error);if(user?.id===userId)status("No se pudo sincronizar. Tu progreso y las recompensas pendientes siguen guardados en este dispositivo.","error");});
 return persistQueue;
}
function schedule(){if(!user||syncing)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>persist(),1200);}
function observe(){
 if(originalSet)return;
 originalSet=Storage.prototype.setItem;
 originalGet=Storage.prototype.getItem;
 const originalRemove=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(key,value){
  if(this===localStorage&&String(key)===PROGRESS_STORAGE_KEY){
   const previous=originalGet.call(this,key);
   queueRewardEvents(previous,String(value));
  }
  originalSet.call(this,key,value);
  if(this===localStorage&&isProgressKey(String(key)))schedule();
 };
 Storage.prototype.removeItem=function(key){originalRemove.call(this,key);if(this===localStorage&&isProgressKey(String(key)))schedule();};
}
async function restore(){
 const userId=user?.id;
 if(!userId)return;
 const {data,error}=await client.from("user_progress").select("progress").eq("user_id",userId).maybeSingle();
 if(error)throw error;
 queueMissingRewardEvents(capture(),data?.progress||{});
 await persist();
}
function stopProgressSubscription(){
 if(client&&progressChannel){client.removeChannel(progressChannel);progressChannel=null;}
}
function subscribeToProgress(){
 stopProgressSubscription();
 if(!client||!user)return;
 const userId=user.id;
 progressChannel=client.channel("cze-amigo-progress-"+userId)
  .on("postgres_changes",{event:"UPDATE",schema:"public",table:"user_progress",filter:"user_id=eq."+userId},()=>{
   if(user?.id===userId)persist();
  })
  .subscribe(state=>{
   if(state==="CHANNEL_ERROR"||state==="TIMED_OUT")console.warn("La sincronización en tiempo real no está disponible:",state);
  });
}
window.addEventListener("focus",()=>{if(user)schedule();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&user)schedule();});
function render(){const host=$("#account-panel");if(!host)return;if(!client){const ready=!!(CONFIG.url&&CONFIG.key);host.innerHTML=ready?'<div class="account-card"><span class="eyebrow">TU CUENTA CZEŚĆ AMIGO</span><h2>Estamos conectando tu cuenta</h2><p>El servicio de cuentas está configurado, pero el navegador no ha podido cargar su biblioteca de conexión.</p><p class="account-config-note">Comprueba tu conexión a internet y vuelve a cargar la página. Si el problema continúa, avísanos.</p></div>':'<div class="account-card"><span class="eyebrow">TU CUENTA CZEŚĆ AMIGO</span><h2>Guarda tu aventura</h2><p>La configuración del servicio de cuentas está incompleta.</p><p class="account-config-note">Falta la URL o la clave pública de Supabase.</p></div>';return;}if(recoveryMode){host.innerHTML='<div class="account-card"><span class="eyebrow">SEGURIDAD DE TU CUENTA</span><h2>Elige una nueva contraseña</h2><p>Introduce una contraseña nueva para volver a entrar en Cześć Amigo.</p><form id="account-recovery-form" class="account-form"><label for="account-new-password">Nueva contraseña</label><input id="account-new-password" type="password" minlength="8" autocomplete="new-password" required placeholder="Mínimo 8 caracteres"><label for="account-new-password-confirm">Repite la contraseña</label><input id="account-new-password-confirm" type="password" minlength="8" autocomplete="new-password" required placeholder="Confirma tu contraseña"><button class="account-button account-primary" type="submit">Guardar nueva contraseña</button></form><p id="account-status" class="account-status" aria-live="polite">El enlace de recuperación es válido para esta sesión.</p></div>';return;}if(user){const m=user.user_metadata||{};host.innerHTML='<div class="account-card"><span class="eyebrow">CUENTA ACTIVA</span><h2>¡Hola, '+safe(m.nickname||m.full_name||user.email.split("@")[0])+'!</h2><p>'+safe(user.email)+'</p><div class="account-actions"><button class="account-button account-primary" id="account-sync" type="button">Sincronizar ahora</button><button class="account-button account-secondary" id="account-logout" type="button">Cerrar sesión</button></div><p id="account-status" class="account-status" aria-live="polite">Tu progreso se guarda automáticamente.</p><div class="account-data-actions"><h3>Privacidad y tus datos</h3><p>Si quieres cerrar tu cuenta, puedes eliminarla desde aquí. Esta acción es permanente y elimina también el progreso sincronizado asociado. El progreso local de este dispositivo se borra al completar la operación.</p><button class="account-button account-secondary" id="account-delete-account" type="button">Eliminar mi cuenta y mis datos</button><p class="account-privacy">También puedes escribir a <a href="mailto:nexplo.contact@gmail.com">nexplo.contact@gmail.com</a> para ejercer tus derechos de privacidad.</p><div class="account-local-clear"><p>¿Quieres borrar los avances guardados en este dispositivo? Esto no elimina la copia sincronizada de tu cuenta.</p><button class="account-button account-secondary" id="account-clear-local" type="button">Borrar progreso de este dispositivo</button></div></div></div>';return;}
host.innerHTML='<div class="account-card"><div class="account-card-heading"><span class="eyebrow">TU CUENTA CZEŚĆ AMIGO</span><h2>Tu progreso, siempre contigo</h2><p>Aprende sin cuenta o regístrate gratis para conservar tus avances y continuar desde cualquier dispositivo.</p></div><div class="account-tabs"><button type="button" class="account-tab active" data-account-tab="login">Iniciar sesión</button><button type="button" class="account-tab" data-account-tab="signup">Crear cuenta</button></div><form id="account-form" class="account-form"><div id="account-name-field" hidden><label for="account-name">Nombre o apodo</label><input id="account-name" name="nickname" maxlength="40" autocomplete="nickname" placeholder="¿Cómo te llamamos?"></div><label for="account-email">Correo electrónico</label><input id="account-email" name="email" type="email" required autocomplete="email" placeholder="tu@correo.com"><label for="account-password">Contraseña</label><input id="account-password" name="password" type="password" required minlength="8" autocomplete="current-password" placeholder="Mínimo 8 caracteres"><div id="account-extra-fields" hidden><label for="account-country">País <span>(opcional)</span></label><input id="account-country" name="country" maxlength="60" placeholder="Tu país"><label for="account-goal">¿Para qué aprendes polaco? <span>(opcional)</span></label><select id="account-goal" name="goal"><option value="">Selecciona un objetivo</option><option value="vida-cotidiana">Vida cotidiana en Polonia</option><option value="trabajo">Trabajo</option><option value="estudios">Estudios</option><option value="familia">Familia y relaciones</option><option value="cultura">Cultura y viajes</option></select></div><div id="account-legal-consent" class="account-legal-consent" hidden><label class="account-consent-label"><input id="account-terms-accept" type="checkbox"><span>He leído y acepto los <a href="terminos.html" target="_blank" rel="noopener noreferrer">Términos de uso</a> y la <a href="privacidad.html" target="_blank" rel="noopener noreferrer">Política de privacidad</a>.</span></label><label class="account-consent-label"><input id="account-age-confirm" type="checkbox"><span>Confirmo que tengo al menos 16 años.</span></label><p>Los contenidos educativos básicos pueden consultarse sin cuenta. La confirmación de edad es una declaración personal, no una verificación documental.</p></div><button class="account-button account-primary" id="account-submit" type="submit">Iniciar sesión</button></form><button type="button" class="account-link" id="account-reset">He olvidado mi contraseña</button><p id="account-status" class="account-status" aria-live="polite">Tu progreso actual permanece guardado en este dispositivo.</p><p class="account-privacy">No pedimos dirección, teléfono ni documento de identidad. Supabase gestiona tu contraseña; Cześć Amigo no la almacena.</p><div class="account-local-clear"><p>También puedes borrar el progreso guardado en este dispositivo. Si tienes una cuenta, esta acción no elimina los datos sincronizados.</p><button class="account-button account-secondary" id="account-clear-local" type="button">Borrar progreso de este dispositivo</button></div></div>';}
function setMode(m){mode=m;$("#account-form")?.reset();$("#account-name-field").hidden=m!=="signup";$("#account-extra-fields").hidden=m!=="signup";$("#account-legal-consent").hidden=m!=="signup";$("#account-terms-accept").required=m==="signup";$("#account-age-confirm").required=m==="signup";$("#account-submit").textContent=m==="signup"?"Crear mi cuenta":"Iniciar sesión";$("#account-password").autocomplete=m==="signup"?"new-password":"current-password";document.querySelectorAll("[data-account-tab]").forEach(b=>b.classList.toggle("active",b.dataset.accountTab===m));status("Tu progreso actual permanece guardado en este dispositivo.");}
document.addEventListener("click",async e=>{if(e.target.closest("#account-delete-account")){const ok=window.confirm("¿Eliminar definitivamente tu cuenta de Cześć Amigo? Se borrarán tu usuario y el progreso sincronizado asociado. Esta acción no se puede deshacer.");if(!ok)return;const button=e.target.closest("#account-delete-account");button.disabled=true;status("Eliminando tu cuenta de forma segura…");try{const {data,error}=await client.functions.invoke("delete-account",{body:{}});if(error)throw error;if(!data?.success)throw new Error(data?.error||"No se pudo confirmar la eliminación.");clearTimeout(saveTimer);stopProgressSubscription();const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith("cze-amigo")||/^cze[A-Z]/.test(k))&&!k.startsWith("sb-"))keys.push(k);}syncing=true;try{keys.forEach(k=>localStorage.removeItem(k));}finally{syncing=false;}await client.auth.signOut({scope:"local"});window.alert("Tu cuenta y el progreso sincronizado asociado se han eliminado.");window.location.reload();}catch(err){subscribeToProgress();status(err.message||"No se pudo completar la eliminación. Puedes contactar con soporte.","error");button.disabled=false;}return;}if(e.target.closest("#account-clear-local")){const ok=window.confirm("¿Borrar ahora todo el progreso de Cześć Amigo guardado en este dispositivo? Esta acción no se puede deshacer y no elimina los datos sincronizados de tu cuenta.");if(!ok)return;try{clearTimeout(saveTimer);const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith("cze-amigo")||/^cze[A-Z]/.test(k))&&!k.startsWith("sb-"))keys.push(k);}syncing=true;try{keys.forEach(k=>localStorage.removeItem(k));}finally{syncing=false;}window.location.reload();}catch(err){status("No se pudo borrar el progreso local. Revisa los permisos de almacenamiento del navegador.","error");}return;}const tab=e.target.closest("[data-account-tab]");if(tab){setMode(tab.dataset.accountTab);return;}if(e.target.closest("#account-logout")){stopProgressSubscription();const {error}=await client.auth.signOut();if(error){subscribeToProgress();status(error.message,"error");return;}user=null;render();return;}if(e.target.closest("#account-sync")){status("Sincronizando…");await persist();return;}if(e.target.closest("#account-reset")){const email=$("#account-email")?.value.trim();if(!email){status("Escribe tu correo electrónico y vuelve a intentarlo.","error");return;}const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:AUTH_RETURN_URL});status(error?error.message:"Te hemos enviado un enlace para restablecer la contraseña.",error?"error":"success");}});
document.addEventListener("submit",async e=>{if(e.target.id==="account-recovery-form"){e.preventDefault();const password=$("#account-new-password")?.value||"",confirm=$("#account-new-password-confirm")?.value||"";if(password.length<8){status("La contraseña debe tener al menos 8 caracteres.","error");return;}if(password!==confirm){status("Las contraseñas no coinciden.","error");return;}const button=e.target.querySelector('button[type="submit"]');button.disabled=true;status("Actualizando contraseña…");try{const {data,error}=await client.auth.updateUser({password});if(error)throw error;user=data.user||user;recoveryMode=false;render();status("Contraseña actualizada. Ya puedes continuar con tu cuenta.","success");}catch(err){status(err.message||"No se pudo actualizar la contraseña.","error");button.disabled=false;}return;}if(e.target.id!=="account-form")return;e.preventDefault();const fd=new FormData(e.target),email=String(fd.get("email")||"").trim(),password=String(fd.get("password")||""),submit=$("#account-submit");submit.disabled=true;status(mode==="signup"?"Creando tu cuenta…":"Comprobando tus datos…");try{if(mode==="signup"){const nickname=String(fd.get("nickname")||"").trim();if(!nickname)throw new Error("Escribe un nombre o apodo.");if(!$("#account-age-confirm")?.checked)throw new Error("Confirma que tienes al menos 16 años para crear una cuenta.");if(!$("#account-terms-accept")?.checked)throw new Error("Debes aceptar los términos y la política de privacidad.");const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:AUTH_RETURN_URL,data:{nickname,country:String(fd.get("country")||"").trim(),goal:String(fd.get("goal")||"")}}});if(error)throw error;if(data.session){user=data.user;await restore();subscribeToProgress();render();}else status("Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión.","success");}else{const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;await restore();subscribeToProgress();render();}}catch(err){status(err.message||"No se pudo completar la operación.","error");}finally{if($("#account-submit"))$("#account-submit").disabled=false;}});
function mount(){const p=$('[data-screen="perfil"]');if(!p)return;let panel=$("#account-panel");if(!panel){panel=document.createElement("section");panel.id="account-panel";panel.className="section-block account-section";p.querySelector(".page-heading")?.after(panel);}render();}
async function loadSdk(){if(window.supabase?.createClient)return true;for(const src of ["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2","https://unpkg.com/@supabase/supabase-js@2"]){try{await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error("No se pudo cargar "+src));document.head.appendChild(s);});if(window.supabase?.createClient)return true;}catch(err){console.warn(err);}}return false;}
async function init(){mount();if(!CONFIG.url||!CONFIG.key){render();return;}if(!await loadSdk()){render();return;}try{client=window.supabase.createClient(CONFIG.url,CONFIG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});observe();const {data}=await client.auth.getSession();user=data.session?.user||null;if(user){await restore();subscribeToProgress();}client.auth.onAuthStateChange((eventType,session)=>{if(eventType==="PASSWORD_RECOVERY"){recoveryMode=true;user=session?.user||null;setTimeout(render,0);return;}const next=session?.user||null;if(next?.id!==user?.id){stopProgressSubscription();user=next;setTimeout(async()=>{if(user){try{await restore();subscribeToProgress();}catch(err){status("Error al recuperar el progreso: "+err.message,"error");}}render();},0);}else{user=next;render();}});render();}catch(err){console.error(err);status("No se pudo iniciar el sistema de cuentas.","error");}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();