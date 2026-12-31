/* Bản cũ có lưu trang trên máy. File này gỡ phần đó để luôn hiện bản mới nhất. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('trang-rieng-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.registration.unregister()}))});
