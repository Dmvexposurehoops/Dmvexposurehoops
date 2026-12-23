self.addEventListener('install',event=>{event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim());});
self.addEventListener('push',event=>{
 let payload={};
 try{payload=event.data?event.data.json():{};}catch(_){payload={body:event.data?event.data.text():'A new request is waiting for review.'};}
 const title=payload.title||'DMVExposureHoops · New request';
 const options={
  body:payload.body||'A new request is waiting for review.',
  tag:payload.tag||'dmv-admin-request',
  renotify:false,
  data:{url:payload.url||'https://dmvexposurehoops.github.io/Dmvexposurehoops/admin-review.html'}
 };
 event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=(event.notification.data&&event.notification.data.url)||'https://dmvexposurehoops.github.io/Dmvexposurehoops/admin-review.html';
 event.waitUntil((async()=>{
  const clientsList=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clientsList){if('focus' in client){await client.focus();client.navigate(target);return;}}
  if(self.clients.openWindow)await self.clients.openWindow(target);
 })());
});
