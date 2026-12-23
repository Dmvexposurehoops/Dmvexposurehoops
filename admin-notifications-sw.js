self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=(event.notification.data&&event.notification.data.url)||'admin-review.html';
 event.waitUntil((async()=>{
  const clientsList=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clientsList){if('focus' in client){await client.focus();client.navigate(target);return;}}
  if(self.clients.openWindow)await self.clients.openWindow(target);
 })());
});