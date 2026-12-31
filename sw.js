/* Giữ khung trang để mở được khi mất sóng. Kế hoạch và ảnh do app.js lưu riêng. */
var KHO='trang-rieng-khung-v5',CO=['./','app.css?v=5','app.js?v=5','khoa.json','manifest.webmanifest','icon-192.png'].concat(['400','600','700'].reduce(function(a,w){return a.concat(['vietnamese','latin','latin-ext'].map(function(s){return'font/'+s+'-'+w+'.woff2'}))},[]));
self.addEventListener('install',function(e){e.waitUntil(caches.open(KHO).then(function(c){return Promise.all(CO.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('trang-rieng-khung-')===0&&x!==KHO}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(KHO).then(function(c){function luu(){return fetch(r).then(function(x){if(x.ok)c.put(r,x.clone());return x})}
  if(u.pathname.indexOf('/font/')>0)return c.match(r).then(function(m){return m||luu()});
  return Promise.race([luu(),new Promise(function(_,ko){setTimeout(ko,4000)})]).catch(function(){return c.match(r,{ignoreSearch:r.mode==='navigate'}).then(function(m){return m||fetch(r)})})}))});
