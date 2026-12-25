(function(){
 const $=id=>document.getElementById(id);
 const authPanel=$('authPanel'),adminPanel=$('adminPanel'),global=$('globalStatus'),list=$('requests');
 const say=(el,msg,kind='')=>{el.textContent=msg;el.className='status '+kind;el.classList.remove('hidden')};
 if(!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY){say(global,'Admin review is not configured.','error');return;}
 const db=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
 let notificationTimer=null,knownPendingIds=null,notificationRegistration=null,submissionChannel=null,backgroundPushEnabled=false,pushApplicationServerKey=null,existingPushSubscription=null,currentAdminUserId=null;
 const notificationStatus=$('notificationStatus'),enableNotificationsBtn=$('enableNotificationsBtn');
 const notificationTypes=new Set(['new_profile','profile_edit','exposure_request','article','highlight']);
 async function enableNotifications(){
  if(!currentAdminUserId){say(notificationStatus,'Sign in as the administrator before enabling background push.','error');return;}
  if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window)){
   say(notificationStatus,'This browser does not support background push notifications. Open this page from the iPhone Home Screen web app in Safari.','error');return;
  }
  try{
   if(Notification.permission!=='granted'){
    const permission=await Notification.requestPermission();
    if(permission!=='granted'){say(notificationStatus,'Notifications were not allowed. Enable them in iPhone Settings and try again.','error');return;}
   }
   if(!notificationRegistration)throw new Error('The notification service worker is not ready. Refresh Admin Review and try again.');
   if(!pushApplicationServerKey)throw new Error('First generate and save the VAPID_KEY_PAIR secret using the push key setup page, then refresh this page.');
   let subscription=existingPushSubscription;
   if(!subscription){
    subscription=await notificationRegistration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushApplicationServerKey});
    existingPushSubscription=subscription;
   }
   const {data:{session:pushSession}}=await db.auth.getSession();
   if(!pushSession?.access_token)throw new Error('Your admin session expired. Sign in again, then enable notifications.');
   const {data:saveData,error:saveError}=await db.functions.invoke('admin-push',{body:{action:'subscribe',subscription:subscription.toJSON()},headers:{Authorization:'Bearer '+pushSession.access_token}});
   if(saveError)throw saveError;
   if(saveData&&saveData.error)throw new Error(saveData.error);
   backgroundPushEnabled=true;
   if(submissionChannel){await db.removeChannel(submissionChannel);submissionChannel=null;}
   if(notificationTimer){clearInterval(notificationTimer);notificationTimer=null;}
   say(notificationStatus,'Background push is enabled on this iPhone. New submissions can notify you even when this website is closed.','good');
   enableNotificationsBtn.textContent='Background push enabled';enableNotificationsBtn.disabled=true;
  }catch(err){
   say(notificationStatus,'Could not enable background push: '+(err.message||String(err)),'error');
  }
 }
 async function seedPendingBaseline(){
  const {data,error}=await db.from('submissions').select('id').eq('status','pending').limit(500);
  if(error)throw error;knownPendingIds=new Set((data||[]).map(x=>x.id));
 }
 function sendRequestNotification(item){
  if(backgroundPushEnabled||!notificationRegistration||Notification.permission!=='granted'||!item||!item.id||!notificationTypes.has(item.submission_type)||item.status!=='pending')return;
  if(knownPendingIds===null)knownPendingIds=new Set();
  if(knownPendingIds.has(item.id))return;
  knownPendingIds.add(item.id);
  const kind=item.submission_type==='new_profile'?'New player profile':item.submission_type==='profile_edit'?'Profile change request':item.submission_type==='exposure_request'?'New exposure/post request':item.submission_type==='article'?'New article submission':'New highlight submission';
  notificationRegistration.showNotification('DMVExposureHoops · '+kind,{body:item.title||'A new request is waiting for review.',tag:'dmv-request-'+item.id,data:{url:new URL('admin-review.html',location.href).href},renotify:false}).catch(e=>console.warn('Notification could not be displayed',e));
 }
 function startSubmissionRealtime(){
  if(submissionChannel)db.removeChannel(submissionChannel);
  submissionChannel=db.channel('admin-review-live-submissions')
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'submissions'},payload=>sendRequestNotification(payload.new))
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'submissions'},payload=>{
    if(payload.new&&payload.new.status==='pending'&&payload.old&&payload.old.status!=='pending')sendRequestNotification(payload.new);
   })
   .subscribe(status=>{if(status==='SUBSCRIBED')checkForNewRequests();});
 }
 async function checkForNewRequests(){
  if(backgroundPushEnabled||!notificationRegistration||Notification.permission!=='granted')return;
  const {data,error}=await db.from('submissions').select('id,title,submission_type,created_at').eq('status','pending').in('submission_type',Array.from(notificationTypes)).order('created_at',{ascending:false}).limit(100);
  if(error)return;
  if(knownPendingIds===null){knownPendingIds=new Set((data||[]).map(x=>x.id));return;}
  for(const item of (data||[]).slice().reverse())sendRequestNotification(item);
 }
 enableNotificationsBtn.addEventListener('click',enableNotifications);
 function isClaim(s){return s.submission_type==='other'&&(s.title||'').startsWith('Profile claim: ');}
 function field(message,label){const line=(message||'').split(/\\n|\r?\n/).find(x=>x.startsWith(label+':'));return line?line.slice(label.length+1).trim():'';}
 async function addPrivateMedia(card,s){
  const entries=[];
  const photo=field(s.message,'Uploaded photo URL');
  const video=s.attachment_url||field(s.message,'Video attachment');
  if(photo&&photo.startsWith('storage://player-media/'))entries.push({label:'Player photo',path:photo.slice('storage://player-media/'.length),kind:'image'});
  if(video&&video.startsWith('storage://player-media/'))entries.push({label:'Highlight clip 1',path:video.slice('storage://player-media/'.length),kind:'video'});
  const submittedHighlight=field(s.message,'Uploaded video URL');if(submittedHighlight&&submittedHighlight.startsWith('https://'))entries.push({label:'New profile highlight',url:submittedHighlight,kind:'video'});
  for(let i=1;i<=5;i++){const clip=field(s.message,'Video clip '+i+' URL');if(clip&&clip.startsWith('storage://player-media/')){const path=clip.slice('storage://player-media/'.length);if(!entries.some(x=>x.path===path))entries.push({label:'Highlight clip '+i,path,kind:'video'});}}
  for(const entry of entries){
   const wrap=document.createElement('div');wrap.style.cssText='margin:14px 0;padding:12px;border:1px solid #343940;border-radius:10px';
   const label=document.createElement('strong');label.textContent=entry.label;wrap.append(label);
   const loading=document.createElement('p');loading.className='meta';loading.textContent='Loading secure file…';wrap.append(loading);card.append(wrap);
   try{
    const extension=(entry.path||entry.url||'').split('?')[0].split('.').pop().toLowerCase();
    const safeExtension=/^[a-z0-9]{2,6}$/.test(extension)?extension:(entry.kind==='video'?'mp4':'jpg');
    const fileName='dmvexposurehoops-'+entry.label.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.'+safeExtension;
    const data=entry.url?{signedUrl:entry.url}:(await db.storage.from('player-media').createSignedUrl(entry.path,3600,{download:fileName})).data;
    if(!data?.signedUrl)throw new Error('Secure file URL unavailable. Check the private player-media bucket and administrator storage permissions.');
    if(entry.kind==='image'){const img=document.createElement('img');img.src=data.signedUrl;img.alt='Submitted player photo';img.loading='lazy';img.style.cssText='display:block;max-width:260px;max-height:300px;object-fit:contain;border-radius:8px;margin-top:10px';wrap.append(img);}
    else{const videoEl=document.createElement('video');videoEl.src=data.signedUrl;videoEl.controls=true;videoEl.preload='metadata';videoEl.playsInline=true;videoEl.style.cssText='display:block;width:100%;max-width:520px;max-height:340px;background:#000;border-radius:8px;margin-top:10px';wrap.append(videoEl);}
    const save=document.createElement('button');save.type='button';save.textContent=entry.kind==='video'?'Save to Camera Roll':'Save to Photos';save.style.cssText='display:inline-block;margin:10px 12px 0 0;padding:10px 14px;background:#ff7417;color:#17110c;border:0;border-radius:7px;font-weight:800;cursor:pointer';
    save.addEventListener('click',async()=>{
     const original=save.textContent;save.disabled=true;save.textContent='Preparing file…';
     try{
      const response=await fetch(data.signedUrl);if(!response.ok)throw new Error('Could not retrieve the original file.');
      const blob=await response.blob();const mime=blob.type||(entry.kind==='video'?'video/mp4':'image/jpeg');
      const file=new File([blob],fileName,{type:mime});
      if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
       await navigator.share({files:[file],title:entry.label,text:entry.kind==='video'?'Save this video to Photos.':'Save this photo to Photos.'});
       save.textContent='Share sheet opened';
      }else{
       const objectUrl=URL.createObjectURL(blob);const link=document.createElement('a');link.href=objectUrl;link.download=fileName;link.style.display='none';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),60000);
       save.textContent='File downloaded';
       const note=document.createElement('p');note.className='meta';note.textContent='If you are on iPhone, open the downloaded file and use Share → Save Video to add it to Photos.';wrap.append(note);
      }
     }catch(error){if(error.name==='AbortError'){save.textContent='Save cancelled';}else{save.textContent='Try saving again';const note=document.createElement('p');note.className='meta';note.textContent='Could not prepare file: '+error.message;wrap.append(note);}}
     finally{save.disabled=false;if(save.textContent==='Preparing file…')save.textContent=original;}
    });
    wrap.append(save);
    loading.remove();
   }catch(err){loading.textContent='File unavailable: '+err.message;}
  }
 }
 function render(rows,target=list,readOnly=false){
  target.innerHTML='';
  if(!rows.length){const empty=document.createElement('div');empty.className='panel';empty.textContent='No pending submissions. You are all caught up.';target.append(empty);return;}
  rows.forEach(s=>{
   const card=document.createElement('article');card.className='request';
   const heading=document.createElement('h2');heading.textContent=s.title||s.submission_type.replaceAll('_',' ');
   const meta=document.createElement('div');meta.className='meta';meta.textContent=(isClaim(s)?'PROFILE CLAIM':'SUBMISSION')+' · '+new Date(s.created_at).toLocaleString()+' · Account '+s.user_id;
   const body=document.createElement('pre');body.textContent=s.message||'No details provided.';
   addPrivateMedia(card,s);
   card.append(heading,meta,body);
   if(!readOnly){
    const actions=document.createElement('div');actions.className='actions';
    const approve=document.createElement('button');approve.textContent=isClaim(s)?'Approve claim':'Approve request';
    const reject=document.createElement('button');reject.className='reject';reject.textContent='Reject';
    let paymentButton=null;if(s.submission_type==='exposure_request'){paymentButton=document.createElement('button');paymentButton.className='secondary';paymentButton.textContent=(s.message||'').includes('Payment status: confirmed by admin')?'Payment confirmed':'Mark payment confirmed';paymentButton.disabled=paymentButton.textContent==='Payment confirmed';paymentButton.addEventListener('click',async()=>{if(!window.confirm('Confirm that the payment was independently verified by the account owner/guardian?'))return;paymentButton.disabled=true;try{const updated=(s.message||'')+'\\nPayment status: confirmed by admin on '+new Date().toISOString();const {error}=await db.from('submissions').update({message:updated}).eq('id',s.id);if(error)throw error;s.message=updated;paymentButton.textContent='Payment confirmed';say($('reviewStatus'),'Payment confirmation recorded. You can now approve the order request.','good');}catch(err){paymentButton.disabled=false;say($('reviewStatus'),'Could not record payment confirmation: '+err.message,'error');}});}
    approve.addEventListener('click',()=>review(s,'approved',approve,reject));
    reject.addEventListener('click',()=>review(s,'rejected',approve,reject));
    if(paymentButton)actions.append(paymentButton);actions.append(approve,reject);card.append(actions);
   }
   target.append(card);
  });
 }
 async function approveClaim(s){
  const name=field(s.message,'Player'),classYear=field(s.message,'Class'),school=field(s.message,'School');
  if(!name)throw new Error('The claim does not contain a player name. Please reject it or investigate manually.');
  let query=db.from('profiles').select('id,owner_id').ilike('name',name).limit(10);
  if(classYear)query=query.eq('class_year',classYear);
  if(school)query=query.ilike('school',school);
  const {data:matches,error:lookupError}=await query;
  if(lookupError)throw lookupError;
  if(matches.length>1)throw new Error('More than one database profile matches this player. Resolve the duplicate manually before approving.');
  let profileId;
  if(matches.length===1){
   const match=matches[0];
   if(match.owner_id&&match.owner_id!==s.user_id)throw new Error('This profile is already connected to another account. Do not approve this claim without verifying ownership.');
   const {error}=await db.from('profiles').update({owner_id:s.user_id,status:'approved',class_year:classYear||null,school:school||null,updated_at:new Date().toISOString()}).eq('id',match.id);
   if(error)throw error;profileId=match.id;
  }else{
   const {data,error}=await db.from('profiles').insert({owner_id:s.user_id,name,class_year:classYear||null,school:school||null,status:'approved'}).select('id').single();
   if(error)throw error;profileId=data.id;
  }
  const {error:submissionError}=await db.from('submissions').update({status:'approved',profile_id:profileId,reviewed_at:new Date().toISOString()}).eq('id',s.id);
  if(submissionError)throw submissionError;
 }
 async function approveNewProfile(s){
  const name=field(s.message,'Player name');
  if(!name)throw new Error('The new profile request is missing a player name.');
  const year=field(s.message,'Graduating class');
  const school=field(s.message,'School');
  const position=field(s.message,'Position');
  const secondaryPosition=field(s.message,'Secondary Position');
  const height=field(s.message,'Height');
  const weight=field(s.message,'Weight');
  const bio=field(s.message,'Additional information');
  const photo=field(s.message,'Player photo URL');
  const instagram=field(s.message,'Instagram URL'),tiktok=field(s.message,'TikTok URL'),youtube=field(s.message,'YouTube URL'),xUrl=field(s.message,'X URL');
  const {data:existing,error:lookupError}=await db.from('profiles').select('id').eq('owner_id',s.user_id).ilike('name',name).limit(1);
  if(lookupError)throw lookupError;
  if(existing&&existing.length)throw new Error('This account already has a profile with that name. Submit a profile update instead.');
  const {data:profile,error}=await db.from('profiles').insert({
   owner_id:s.user_id,name,class_year:year||null,school:school||null,position:position||null,secondary_position:secondaryPosition||null,height:height||null,weight:weight||null,bio:bio||null,photo_url:photo||null,instagram_url:instagram||null,tiktok_url:tiktok||null,youtube_url:youtube||null,x_url:xUrl||null,status:'approved'
  }).select('id').single();
  if(error)throw error;
  const {error:submissionError}=await db.from('submissions').update({status:'approved',profile_id:profile.id,reviewed_at:new Date().toISOString()}).eq('id',s.id);
  if(submissionError)throw submissionError;
 }
 async function approveProfileEdit(s){
  if(!s.profile_id)throw new Error('This profile update is missing its linked profile. Please investigate before approving.');
  const {data:current,error:currentError}=await db.from('profiles').select('photo_url,highlight_url,highlight_urls').eq('id',s.profile_id).eq('owner_id',s.user_id).single();
  if(currentError)throw currentError;
  const submittedHighlight=field(s.message,'Uploaded video URL')||field(s.message,'Highlight URL');
  const previousHighlights=Array.isArray(current.highlight_urls)?current.highlight_urls.filter(x=>typeof x==='string'&&x.trim()):[];
  if(!previousHighlights.length&&current.highlight_url)previousHighlights.push(current.highlight_url);
  const allHighlights=submittedHighlight&&!previousHighlights.includes(submittedHighlight)?[...previousHighlights,submittedHighlight]:previousHighlights;
  const patch={
   name:field(s.message,'Name'),
   class_year:field(s.message,'Class')||null,
   school:field(s.message,'School')||null,
   position:field(s.message,'Position')||null,
   secondary_position:field(s.message,'Secondary Position')||null,
   height:field(s.message,'Height')||null,
   weight:field(s.message,'Weight')||null,
   aau_team:field(s.message,'AAU team')||null,
   bio:field(s.message,'Bio')||null,
   highlight_urls:allHighlights,
   highlight_url:current.highlight_url||allHighlights[0]||null,
   photo_url:field(s.message,'Uploaded photo URL')||field(s.message,'Photo URL')||current.photo_url,
   instagram_url:field(s.message,'Instagram URL')||null,
   tiktok_url:field(s.message,'TikTok URL')||null,
   youtube_url:field(s.message,'YouTube URL')||null,
   x_url:field(s.message,'X URL')||null,
   updated_at:new Date().toISOString()
  };
  if(!patch.name)throw new Error('The requested player name is missing.');
  const {error}=await db.from('profiles').update(patch).eq('id',s.profile_id).eq('owner_id',s.user_id);
  if(error)throw error;
  const {error:submissionError}=await db.from('submissions').update({status:'approved',reviewed_at:new Date().toISOString()}).eq('id',s.id);
  if(submissionError)throw submissionError;
 }
 async function approveExposureRequest(s){
  const orderItems=field(s.message,'Order items');
  if(orderItems.includes('Monthly Watchlist')){
   const playerName=field(s.message,'Player name'),classYear=field(s.message,'Graduating class'),height=field(s.message,'Height'),school=field(s.message,'School'),position=field(s.message,'Primary Position'),secondaryPosition=field(s.message,'Secondary Position');
   if(!playerName||!/^20\\d{2}$/.test(classYear))throw new Error('The watchlist order is missing the player name or graduating class.');
   const now=new Date(),monthKey=now.toLocaleString('en-US',{month:'long'}).toLowerCase()+'-'+now.getFullYear(),monthLabel=now.toLocaleString('en-US',{month:'long',year:'numeric'});
   const {data:matches,error:lookupError}=await db.from('profiles').select('id').ilike('name',playerName).eq('class_year',classYear).limit(10);
   if(lookupError)throw lookupError;
   if(matches.length>1)throw new Error('More than one player profile matches this name and class. Resolve the duplicate before approving the watchlist placement.');
   let profileId=matches[0]?.id||null;
   if(!profileId){
    const {data:newProfile,error:profileError}=await db.from('profiles').insert({name:playerName,class_year:classYear,school:school||null,height:height||null,position:position||null,secondary_position:secondaryPosition||null,status:'approved'}).select('id').single();
    if(profileError)throw profileError;profileId=newProfile.id;
   }
   const {data:existingEntry,error:entryLookupError}=await db.from('watchlist_entries').select('id').eq('submission_id',s.id).limit(1);
   if(entryLookupError)throw entryLookupError;
   if(!existingEntry?.length){const {error:entryError}=await db.from('watchlist_entries').insert({submission_id:s.id,profile_id:profileId,class_year:classYear,month_key:monthKey,month_label:monthLabel,player_name:playerName,height:height||null});if(entryError)throw entryError;}
   const mentionTitle=monthLabel+' · Class of '+classYear+' Watchlist';
   const {data:existingMention,error:mentionLookupError}=await db.from('mentions').select('id').eq('profile_id',profileId).eq('mention_type','watchlist').eq('title',mentionTitle).limit(1);
   if(mentionLookupError)throw mentionLookupError;
   if(!existingMention?.length){const {error:mentionError}=await db.from('mentions').insert({profile_id:profileId,mention_type:'watchlist',title:mentionTitle,url:classYear+'-watchlist.html'});if(mentionError)throw mentionError;}
  }
  const {error}=await db.from('submissions').update({status:'approved',reviewed_at:new Date().toISOString()}).eq('id',s.id);
  if(error)throw error;
 }
 async function review(s,decision,approve,reject){
  if(!window.confirm((decision==='approved'?'Approve':'Reject')+' this request?'))return;
  approve.disabled=true;reject.disabled=true;
  try{
   if(decision==='approved'&&isClaim(s))await approveClaim(s);
   else if(decision==='approved'&&s.submission_type==='profile_edit')await approveProfileEdit(s);
   else if(decision==='approved'&&s.submission_type==='new_profile')await approveNewProfile(s);
   else if(decision==='approved'&&s.submission_type==='exposure_request')await approveExposureRequest(s);
   else {const {error}=await db.from('submissions').update({status:decision,reviewed_at:new Date().toISOString()}).eq('id',s.id);if(error)throw error;}
   say($('reviewStatus'),'Request '+decision+'.','good');await load();
  }catch(err){say($('reviewStatus'),'Could not '+decision+' this request: '+err.message,'error');approve.disabled=false;reject.disabled=false;}
 }
 async function loadApprovedOrders(){
  const target=$('approvedOrders');target.classList.remove('hidden');target.textContent='Loading approved exposure orders…';
  const {data,error}=await db.from('submissions').select('id,user_id,profile_id,submission_type,title,message,status,attachment_url,created_at,reviewed_at').eq('status','approved').eq('submission_type','exposure_request').order('reviewed_at',{ascending:false}).limit(200);
  if(error){target.textContent='Unable to load approved orders: '+error.message;return;}
  render(data||[],target,true);
  const note=document.createElement('p');note.className='meta';note.textContent=(data||[]).length+' approved exposure order(s) · files remain in private storage until removed by an administrator.';target.prepend(note);
 }
 $('loadApprovedOrdersBtn')?.addEventListener('click',loadApprovedOrders);
 async function load(){
  say($('reviewStatus'),'Loading pending submissions…');
  const {data,error}=await db.from('submissions').select('id,user_id,profile_id,submission_type,title,message,status,attachment_url,created_at').eq('status','pending').order('created_at',{ascending:true}).limit(100);
  if(error){say($('reviewStatus'),'Unable to load submissions: '+error.message,'error');return;}
  render(data||[]);say($('reviewStatus'),(data||[]).length+' pending submission(s).','good');
  if(notificationRegistration&&knownPendingIds===null)await seedPendingBaseline();
 }
 async function enter(){
  const {data:{session},error}=await db.auth.getSession();if(error)throw error;
  if(!session){currentAdminUserId=null;authPanel.classList.remove('hidden');adminPanel.classList.add('hidden');return;}
  const {data:isAdmin,error:adminError}=await db.rpc('is_dmv_admin');
  if(adminError)throw adminError;
  if(!isAdmin){currentAdminUserId=null;await db.auth.signOut();authPanel.classList.remove('hidden');adminPanel.classList.add('hidden');throw new Error('This account is not authorized as an administrator yet. Add its user ID to public.admin_users in Supabase SQL Editor.');}
  currentAdminUserId=session.user.id;
  authPanel.classList.add('hidden');adminPanel.classList.remove('hidden');$('adminIdentity').textContent=session.user.email||'Administrator';
  if('Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window){
   try{
    notificationRegistration=await navigator.serviceWorker.register('./admin-notifications-sw.js');
    await navigator.serviceWorker.ready;
    existingPushSubscription=await notificationRegistration.pushManager.getSubscription();
    backgroundPushEnabled=false;
    const {data:{session:keySession}}=await db.auth.getSession();
    const {data:keyData,error:keyError}=keySession?.access_token?await db.functions.invoke('admin-push',{body:{action:'public-key'},headers:{Authorization:'Bearer '+keySession.access_token}}):{data:null,error:new Error('Admin session expired. Please sign in again.')};
    if(!keyError&&keyData&&keyData.publicKey){
     const base64=keyData.publicKey.replace(/-/g,'+').replace(/_/g,'/');
     const padded=base64+'='.repeat((4-base64.length%4)%4);
     pushApplicationServerKey=Uint8Array.from(atob(padded),c=>c.charCodeAt(0));
     if(existingPushSubscription){
      const {error:saveError}=await db.functions.invoke('admin-push',{body:{action:'subscribe',subscription:existingPushSubscription.toJSON()}});
      if(saveError)console.warn('Could not sync existing push subscription',saveError);else backgroundPushEnabled=true;
     }
    }else{
     pushApplicationServerKey=null;
     const detail=keyError?.message||(keyData&&keyData.error)||'The push server did not return a public key.';
     console.error('Admin push public-key request failed:',keyError||keyData);
     if(!backgroundPushEnabled)say(notificationStatus,'Could not load push keys from Supabase: '+detail+'. Check that VAPID_KEY_PAIR is saved in Function Secrets, then try again.','error');
    }
   }catch(e){console.warn('Background push preparation failed',e);}
  }
  await load();
  if(notificationRegistration&&!backgroundPushEnabled){startSubmissionRealtime();checkForNewRequests();}
  if(notificationTimer)clearInterval(notificationTimer);
  if(!backgroundPushEnabled)notificationTimer=setInterval(checkForNewRequests,5000);
  if(backgroundPushEnabled){say(notificationStatus,'Background push is enabled on this iPhone. New submissions can notify you even when this website is closed.','good');enableNotificationsBtn.textContent='Background push enabled';enableNotificationsBtn.disabled=true;}
 }
 $('loginForm').addEventListener('submit',async e=>{e.preventDefault();say(global,'Signing in…');const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error){say(global,error.message,'error');return;}try{await enter();global.classList.add('hidden');}catch(err){say(global,err.message,'error');}});
 $('refreshBtn').addEventListener('click',()=>load());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&notificationRegistration)checkForNewRequests();});
 $('signOutBtn').addEventListener('click',async()=>{if(notificationTimer)clearInterval(notificationTimer);notificationTimer=null;await db.auth.signOut();currentAdminUserId=null;backgroundPushEnabled=false;existingPushSubscription=null;pushApplicationServerKey=null;await enter();});
 enter().catch(err=>say(global,err.message,'error'));
})();