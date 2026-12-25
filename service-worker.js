const CACHE="cze-amigo-shell-v235";
const ASSETS=["./course-mastery.js?v=20261225-cefr-mastery-02","./course-mastery.css?v=20261225-cefr-mastery-02","./adventure-theme.css?v=20261223-weekly-fix-visible-09","./adventure-final.css?v=20261223-circles-01","./adventure-interactions.css?v=20261223-01","./adventure-map.css?v=20261223-weekly-fix-visible-09","./daily-adventure.css?v=20261224-alex-mascot-30q-01","./daily-adventure.js?v=20261224-level-aware-01","./adventure-interactions.js?v=20261223-01","./adventure-map.js?v=20261223-weekly-fix-visible-09","./home-composition.css?v=20261223-gamification-compact-01","./adventure-theme.css?v=20261223-mobile-bottom-nav-02","./","./index.html","./style.css?v=20261221-passport-silhouette-olive-02","./theme-refresh.css","./experience.css","./script.js?v=20261224-placement-20q-03","./script.js?v=20261224-a0-audio-controls-01","./advanced-missions.js?v=20261224-missions-expansion-01","./script.js","./a2-course.js","./a2-course.js?v=20261218-01","./b1-b2-courses.js","./academic-levels.js","./experience.js","./learning-expansion.js","./learning-expansion.css","./poland-world.js","./poland-world.css","./integrate-poland.js?v=20261223-hero-contrast-03","./integrate-poland-regions.js?v=20261219-01","./integrate-poland.css?v=20261223-hero-contrast-03","./assets/cultura/polonia-portada.svg","./assets/cultura/wawel-ilustracion.svg","./assets/cultura/tradiciones-folk.svg","./assets/cultura/gastronomia.svg","./assets/cultura/polonia-regiones.svg","./assets/cultura/musica-folk.svg","./assets/cultura/aguila-ilustrada.svg","./assets/cultura/voivodships-interactive.svg","./assets/alex-full-body.webp?v=20261218-09","./assets/alex-icon.svg?v=20261219-03","./assets/verbos-icon.webp","./manifest.webmanifest","./experience.css?v=20261218-09","./learning-expansion.css?v=20261223-exercise-feedback-01","./poland-world.css?v=20261217-05","./theme-refresh.css?v=20261220-orange-back-01","","./a2-course.js?v=20261217-07","./b1-b2-courses.js?v=20261217-04","./experience.js?v=20261220-audio-01","./academic-levels.js?v=20261217-04","./learning-expansion.js?v=20261223-exercise-feedback-01","./poland-world.js?v=20261220-audio-shared-01","./assets/audio/manifest.json","./assets/audio/vocabulary-manifest.json","./vocabulary-practice.js?v=20261220-mic-svg-01","./vocabulary-practice.css?v=20261220-audio-unified-04","./vocabulary-practice.css?v=20261224-a0-audio-controls-01","./assets/characters/portraits.webp","./learning-communication.js?v=20261220-audio-02","./learning-communication.css?v=20261220-audio-layout-02","./story-library.js?v=20261218-05","./story-library.css?v=20261218-05","./account-system.css?v=20261219-privacy-02","./course-experience.css?v=20261220-02","./account-system.js?v=20261220-live-sync-03","./age-gate.css?v=20261219-01","./age-gate.js?v=20261219-02","./verbs-reference.js?v=20261221-audio-complete-02","./verbs-reference.css?v=20261218-01","./grammar-course.js?v=20261218-03","./grammar-course.css?v=20261218-02","./supabase-config.js?v=20261218-06","./mascot-life.js?v=20261223-alex-xp-01","./ads.css?v=20261219-ads-01","./ads.js?v=20261219-ads-02","./ads-config.js?v=20261219-ads-01","./poland-world.js?v=20261224-audio-routing-fix-01","./story-library.js?v=20261224-shared-polish-audio-01","./script.js?v=20261224-a0-exercise-scroll-top-01","./style.css?v=20261224-vivid-course-units-01","./style.css?v=20261224-vivid-course-units-02","./style.css?v=20261224-alex-celebration-01","./script.js?v=20261224-alex-celebration-01","./a2-course.js?v=20261224-alex-celebration-01","./b1-b2-courses.js?v=20261224-alex-celebration-01","./experience.js?v=20261224-alex-brand-01","./learning-expansion.js?v=20261224-alex-brand-01","./mascot-life.js?v=20261224-alex-celebration-01","./assets/alex-full-body.webp?v=20261224-alex-celebration-01","./assets/alex-icon.svg?v=20261224-alex-celebration-01","./script.js?v=20261225-character-voices-01","./a2-course.js?v=20261225-cefr-mastery-01","./b1-b2-courses.js?v=20261225-cefr-mastery-01","./mascot-life.js?v=20261224-mission-celebration-01","./poland-world.js?v=20261225-more-conversations-01","./adventure-map.js?v=20261224-weekday-label-01","./course-experience.css?v=20261225-session-layout-01","./colorful-adventure.css?v=20261224-colorful-redesign-01","./adventure-world.css?v=20261225-all-level-compact-options-02","./home-reference.css?v=20261224-course-progress-02"];
const OFFLINE_IMAGES=[
 "https://commons.wikimedia.org/wiki/Special:FilePath/View_of_Gda%C5%84sk%2C_towards_Old_Town.jpg?width=1600",
 "https://commons.wikimedia.org/wiki/Special:FilePath/Wawel_Castle_Krakow.jpg?width=1600",
 "https://commons.wikimedia.org/wiki/Special:FilePath/J%C3%B3zef_Pi%C5%82sudski_in_Warsaw_%281918-11-11%29.jpg?width=1400",
 "https://upload.wikimedia.org/wikipedia/commons/6/65/Poland.gov.pl_edit.png?v=20261219-04",
 "https://commons.wikimedia.org/wiki/Special:FilePath/Polish_Folk_Dancer.jpg?width=1200",
 "https://commons.wikimedia.org/wiki/Special:FilePath/Polish_pierogi_-_meat_and_potato.jpg?width=1400",
 "https://commons.wikimedia.org/wiki/Special:FilePath/The_Chopin_Monument_in_Warsaw.jpg?width=1200",
 "https://commons.wikimedia.org/wiki/Special:FilePath/Wojewodztwa.svg",
 "https://commons.wikimedia.org/wiki/Special:FilePath/Tatra_Mountains%2C_Poland.jpg?width=1400",
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Wawel_Castle_Krakow.jpg/1280px-Wawel_Castle_Krakow.jpg"
];
const AUDIO_MANIFESTS=["./assets/audio/manifest.json","./assets/audio/vocabulary-manifest.json"];

async function cacheLocalAudio(cache){
 const paths=new Set();
 for(const manifestPath of AUDIO_MANIFESTS){
  try{
   const response=await fetch(manifestPath,{cache:"no-store"});
   if(!response.ok)continue;
   const manifest=await response.json();
   Object.values(manifest).forEach(path=>{if(typeof path==="string"&&path.startsWith("./assets/audio/"))paths.add(path);});
   await cache.put(manifestPath,response.clone());
  }catch(error){console.warn("No se pudo leer el manifiesto offline",manifestPath,error);}
 }
 const queue=[...paths];let cursor=0;
 const workers=Array.from({length:6},async()=>{
  while(cursor<queue.length){
   const path=queue[cursor++];
   try{
    const url=new URL(path,self.registration.scope).href;
    if(await cache.match(url))continue;
    const response=await fetch(url);
    if(response.ok)await cache.put(url,response);
   }catch(error){console.warn("Audio pendiente de caché offline:",path);}
  }
 });
 await Promise.all(workers);
}

async function cacheRemoteImages(cache){
 await Promise.allSettled(OFFLINE_IMAGES.map(async url=>{
  if(await cache.match(url))return;
  const response=await fetch(url,{mode:"no-cors",cache:"force-cache"});
  if(response&&(response.ok||response.type==="opaque"))await cache.put(url,response);
 }));
}

self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS);
 await cacheRemoteImages(cache);
 await self.skipWaiting();
})()));

self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith("cze-amigo-")&&key!==CACHE).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));

self.addEventListener("message",event=>{
 if(event.data?.type==="CACHE_OFFLINE_MEDIA"){
  event.waitUntil((async()=>{
   const cache=await caches.open(CACHE);
   await Promise.allSettled([cacheLocalAudio(cache),cacheRemoteImages(cache)]);
   event.source?.postMessage({type:"OFFLINE_MEDIA_READY"});
  })());
 }
});

self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET")return;
 // Audio: priorizar siempre el origen para no reproducir una copia antigua o incompleta.
 // Si no hay conexión, utilizar únicamente una copia local guardada correctamente.
 if(url.origin===self.location.origin && url.pathname.includes("/assets/audio/") && /\.wav$/i.test(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(request,{cache:"no-store"});
    if(response.ok && response.status===200 && !request.headers.has("range")){
     const type=(response.headers.get("content-type")||"").toLowerCase();
     if(type.includes("audio")||type.includes("octet-stream")||type.includes("application/")){
      await cache.put(request,response.clone());
     }
    }
    return response;
   }catch(error){
    const cached=await cache.match(request,{ignoreSearch:true});
    if(cached)return cached;
    return new Response("Audio no disponible. Comprueba tu conexión e inténtalo de nuevo.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
   }
  })());
  return;
 }
 if(url.origin!==self.location.origin){
  if(request.destination==="image"||/Special:FilePath|upload\.wikimedia\.org|thumb\.wikimedia\.org/.test(url.href)){
   event.respondWith((async()=>{
    const cached=await caches.match(request);
    if(cached)return cached;
    try{
     const response=await fetch(request);
     if(response&&(response.ok||response.type==="opaque")){
      const cache=await caches.open(CACHE);await cache.put(request,response.clone());
     }
     return response;
    }catch{return(await caches.match(request))||Response.error();}
   })());
  }
  return;
 }
 if(url.pathname.endsWith("/assets/audio/vocabulary-manifest.json")||url.pathname.endsWith("/assets/audio/manifest.json")){
  event.respondWith((async()=>{
   try{const response=await fetch(request,{cache:"no-store"});if(response.ok){const cache=await caches.open(CACHE);await cache.put(request,response.clone());}return response;}
   catch{return(await caches.match(request))||Response.error();}
  })());return;
 }
 if(request.mode==="navigate"){
  event.respondWith((async()=>{
   try{const response=await fetch(request);const cache=await caches.open(CACHE);await cache.put("./index.html",response.clone());return response;}
   catch{return(await caches.match("./index.html"))||Response.error();}
  })());return;
 }
 event.respondWith((async()=>{
  const cached=await caches.match(request);if(cached)return cached;
  try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE);await cache.put(request,response.clone());}return response;}
  catch{return Response.error();}
 })());
});
