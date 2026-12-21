/* Sin internet: guarda la app y las librerías para abrirla sin conexión. Los datos los guarda Firestore en el equipo. */
const V="napoles-v2",HOSTS=["www.gstatic.com","cdnjs.cloudflare.com"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.add(new Request("./",{cache:"reload"}))).catch(()=>{}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  const own=u.origin===location.origin&&(u.pathname.endsWith("/")||u.pathname.endsWith("/index.html"));
  if(own){ // página: primero la red (versión nueva), si no hay internet la guardada
    const red=fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put("./",c))}return x});
    /* con señal mala (más de 3,5 s) abre la versión guardada y la nueva queda lista para la próxima vez */
    e.respondWith(Promise.race([red,new Promise(res=>setTimeout(()=>caches.match("./").then(m=>m&&res(m)),3500))]).catch(()=>caches.match("./").then(m=>m||Response.error())));return}
  if(HOSTS.includes(u.host)){ // librerías: la guardada primero y se actualiza en segundo plano
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>m);return m||f})))}
});
