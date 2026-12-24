(function(){
 const $=id=>document.getElementById(id);
 const message=$('accountMessage'),authPanel=$('authPanel'),memberPanel=$('memberPanel');
 const show=(text,type)=>{message.textContent=text;message.className='account-message '+(type||'');message.hidden=false};
 const hide=()=>{message.hidden=true;message.textContent=''};
 if(!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY){show('Account services are temporarily unavailable. Please try again later.','error');return;}
 const client=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
 const email=$('email'),password=$('password'),nextParam=new URLSearchParams(location.search).get('next');


 let ownedProfile=null;
 function returnToNext(){if(nextParam&&nextParam.startsWith('/')&&!nextParam.startsWith('//')){location.href=nextParam;return true;}return false;}
 function setValue(id,value){$(id).value=value||'';}
 function fillEditForm(p){
  setValue('editName',p.name);setValue('editClassYear',p.class_year);setValue('editSchool',p.school);
  setValue('editPosition',p.position);setValue('editSecondaryPosition',p.secondary_position);setValue('editHeight',p.height);setValue('editWeight',p.weight);setValue('editAauTeam',p.aau_team);
  setValue('editBio',p.bio);setValue('editInstagramUrl',p.instagram_url);setValue('editTiktokUrl',p.tiktok_url);setValue('editYoutubeUrl',p.youtube_url);setValue('editXUrl',p.x_url);
 }
 async function loadOwnedProfile(userId){
  const box=$('linkedProfile'),form=$('editProfileForm'),newProfileSection=$('newProfileSection');
  box.textContent='Checking for a claimed profile…';form.hidden=true;form.style.setProperty('display','none','important');ownedProfile=null;
  if(newProfileSection){newProfileSection.hidden=false;newProfileSection.style.removeProperty('display');}
  const {data,error}=await client.from('profiles').select('id,name,class_year,school,height,weight,position,secondary_position,aau_team,bio,photo_url,highlight_url,highlight_urls,instagram_url,tiktok_url,youtube_url,x_url,status,created_at').eq('owner_id',userId).order('created_at',{ascending:false}).limit(1);
  if(error){box.textContent='Unable to load your player profile: '+error.message;return;}
  if(!data||!data.length){
   const {data:pending,error:pendingError}=await client.from('submissions').select('id,title,created_at').eq('user_id',userId).eq('submission_type','new_profile').eq('status','pending').order('created_at',{ascending:false}).limit(1);
   if(pendingError){box.textContent='No approved profile is linked yet. Your submission status could not be checked: '+pendingError.message;return;}
   if(pending&&pending.length){
    if(newProfileSection){newProfileSection.hidden=true;newProfileSection.style.setProperty('display','none','important');}
    box.textContent='Your player profile has been submitted and is awaiting review. Once it is approved, the profile editing form will appear here automatically. If it is rejected, you can submit it again.';
    return;
   }
   box.textContent='No player profile is connected to this account yet. Submit a new profile above or claim an existing profile from its player page.';
   return;
  }
  ownedProfile=data[0];
  form.hidden=false;form.style.removeProperty('display');
  if(newProfileSection){newProfileSection.hidden=true;newProfileSection.style.setProperty('display','none','important');}
  box.textContent=ownedProfile.name+' · Class of '+(ownedProfile.class_year||'Not listed')+' · '+(ownedProfile.school||'School not listed')+' · Profile connected';
  const viewActions=document.createElement('div');viewActions.className='account-actions';viewActions.style.marginTop='12px';
  const viewButton=document.createElement('button');viewButton.type='button';viewButton.className='secondary';viewButton.textContent='View Public Profile';
  viewButton.addEventListener('click',()=>{const params=new URLSearchParams({name:ownedProfile.name,classYear:ownedProfile.class_year||'',school:ownedProfile.school||''});location.href='player.html?'+params.toString();});
  viewActions.append(viewButton);box.append(viewActions);
  fillEditForm(ownedProfile);form.hidden=false;
 }

 async function refresh(){
  const {data:{session},error}=await client.auth.getSession();if(error)throw error;
  if(!session){authPanel.hidden=false;memberPanel.hidden=true;return;}
  authPanel.hidden=true;memberPanel.hidden=false;$('memberEmail').textContent=session.user.email||'Signed-in member';
  await loadOwnedProfile(session.user.id);
 }
 $('authForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();const {error}=await client.auth.signInWithPassword({email:email.value.trim(),password:password.value});
  if(error){show(error.message,'error');return;}if(returnToNext())return;await refresh();
 });
 $('signUpButton').addEventListener('click',async()=>{
  hide();if(!email.value.trim()||password.value.length<8){show('Enter a valid email and a password with at least 8 characters.','error');return;}
  const {data,error}=await client.auth.signUp({email:email.value.trim(),password:password.value,options:{emailRedirectTo:location.origin+location.pathname+(nextParam?'?next='+encodeURIComponent(nextParam):'')}});
  if(error){show(error.message,'error');return;}
  if(data.session){if(returnToNext())return;show('Account created. You are signed in.','success');await refresh();}
  else show('Registration started. Check your email for a confirmation link, then return here to sign in.','success');
 });
 $('signOutButton').addEventListener('click',async()=>{await client.auth.signOut();hide();ownedProfile=null;await refresh();});
 $('profileForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();const {data:{user}}=await client.auth.getUser();if(!user){show('Please sign in again.','error');await refresh();return;}
  const name=$('playerName').value.trim(),year=$('classYear').value.trim();
  const photoFile=$('playerPhoto').files[0];
  if(photoFile&&(!['image/jpeg','image/png','image/webp'].includes(photoFile.type)||photoFile.size>5*1024*1024)){show('Choose a JPG, PNG or WebP photo no larger than 5 MB.','error');return;}
  if(year&&!/^20\d{2}$/.test(year)){show('Enter a four-digit graduating class, such as 2029.','error');return;}
  const details=['Player name: '+name,'Graduating class: '+(year||'Not provided'),'School: '+$('school').value.trim(),'Position: '+$('position').value.trim(),'Secondary Position: '+$('secondaryPosition').value.trim(),'Height: '+$('height').value.trim(),'Weight: '+$('weight').value.trim(),'Instagram URL: '+$('instagramUrl').value.trim(),'TikTok URL: '+$('tiktokUrl').value.trim(),'YouTube URL: '+$('youtubeUrl').value.trim(),'X URL: '+$('xUrl').value.trim(),'Additional information: '+$('bio').value.trim()].join('\n');
  const button=$('submitProfileButton');button.disabled=true;
  let photoUrl='';
  if(photoFile){
   const ext=photoFile.type==='image/png'?'png':photoFile.type==='image/webp'?'webp':'jpg';
   const photoPath=user.id+'/'+crypto.randomUUID()+'.'+ext;
   const {error:uploadError}=await client.storage.from('player-profile-photos').upload(photoPath,photoFile,{contentType:photoFile.type,upsert:false});
   if(uploadError){button.disabled=false;show('Photo upload failed: '+uploadError.message,'error');return;}
   photoUrl=client.storage.from('player-profile-photos').getPublicUrl(photoPath).data.publicUrl;
  }
  const submissionMessage=photoUrl?details+'\\nPlayer photo URL: '+photoUrl:details;
  const {error}=await client.from('submissions').insert({user_id:user.id,submission_type:'new_profile',title:'New player profile: '+name,message:submissionMessage});
  button.disabled=false;if(error){show('Your request could not be submitted: '+error.message,'error');return;}
  e.target.reset();
  const section=$('newProfileSection');
  if(section){section.hidden=true;section.style.setProperty('display','none','important');}
  $('linkedProfile').textContent='Your player profile has been submitted and is awaiting review. Once it is approved, the profile editing form will appear here automatically.';
  show('Your player profile request has been submitted for review.','success');
 });
 $('editProfileForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();if(!ownedProfile){show('No claimed profile is connected to this account.','error');return;}
  const {data:{user}}=await client.auth.getUser();if(!user){show('Please sign in again.','error');return;}
  const name=$('editName').value.trim(),year=$('editClassYear').value.trim();
  const photoFile=$('editPhotoFile').files[0],videoFile=$('editVideoFile').files[0];
  if(!name){show('Player name is required.','error');return;}
  if(year&&!/^20\d{2}$/.test(year)){show('Enter a four-digit graduating class.','error');return;}
  if(photoFile&&(!['image/jpeg','image/png','image/webp'].includes(photoFile.type)||photoFile.size>5*1024*1024)){show('Choose a JPG, PNG or WebP photo no larger than 5 MB.','error');return;}
  if(videoFile&&(!['video/mp4','video/webm','video/quicktime'].includes(videoFile.type)||videoFile.size>50*1024*1024)){show('Choose an MP4, WebM or MOV video no larger than 50 MB. MP4 is recommended.','error');return;}
  const button=$('saveProfileChanges');button.disabled=true;
  let photoUrl='',videoUrl='';
  try{
   if(photoFile){
    const ext=photoFile.type==='image/png'?'png':photoFile.type==='image/webp'?'webp':'jpg';
    const path=user.id+'/'+ownedProfile.id+'/'+crypto.randomUUID()+'.'+ext;
    const {error}=await client.storage.from('player-profile-photos').upload(path,photoFile,{contentType:photoFile.type,upsert:false});
    if(error)throw new Error('Photo upload failed: '+error.message);
    photoUrl=client.storage.from('player-profile-photos').getPublicUrl(path).data.publicUrl;
   }
   if(videoFile){
    const ext=videoFile.type==='video/webm'?'webm':videoFile.type==='video/quicktime'?'mov':'mp4';
    const path=user.id+'/'+ownedProfile.id+'/'+crypto.randomUUID()+'.'+ext;
    if(!window.tus||!window.tus.Upload)throw new Error('Resumable video upload is unavailable. Reload the page and try again.');
    const {data:{session}}=await client.auth.getSession();
    if(!session)throw new Error('Your sign-in session expired. Please sign in again.');
    const storageBase=window.DMV_SUPABASE_URL.replace('.supabase.co','.storage.supabase.co');
    const status=$('editMediaStatus');
    videoUrl=await new Promise((resolve,reject)=>{
     const upload=new window.tus.Upload(videoFile,{
      endpoint:storageBase+'/storage/v1/upload/resumable',
      retryDelays:[0,3000,5000,10000,20000],
      headers:{authorization:'Bearer '+session.access_token,apikey:window.DMV_SUPABASE_PUBLISHABLE_KEY},
      uploadDataDuringCreation:true,
      removeFingerprintOnSuccess:true,
      chunkSize:6*1024*1024,
      metadata:{bucketName:'player-profile-videos',objectName:path,contentType:videoFile.type,cacheControl:'3600'},
      onError:error=>reject(error),
      onProgress:(uploaded,total)=>{status.textContent='Uploading highlight video: '+Math.round(uploaded/total*100)+'%';},
      onSuccess:()=>resolve(client.storage.from('player-profile-videos').getPublicUrl(path).data.publicUrl)
     });
     upload.findPreviousUploads().then(previous=>{if(previous.length)upload.resumeFromPreviousUpload(previous[0]);upload.start();}).catch(reject);
    });
   }
   const fields=[['Name',name],['Class',year],['School',$('editSchool').value.trim()],['Position',$('editPosition').value.trim()],['Secondary Position',$('editSecondaryPosition').value.trim()],['Height',$('editHeight').value.trim()],['Weight',$('editWeight').value.trim()],['AAU team',$('editAauTeam').value.trim()],['Bio',$('editBio').value.trim()],['Instagram URL',$('editInstagramUrl').value.trim()],['TikTok URL',$('editTiktokUrl').value.trim()],['YouTube URL',$('editYoutubeUrl').value.trim()],['X URL',$('editXUrl').value.trim()]];
   if(photoUrl)fields.push(['Uploaded photo URL',photoUrl]);
   if(videoUrl)fields.push(['Uploaded video URL',videoUrl]);
   const details=fields.map(([k,v])=>k+': '+v).join('\n');
   const {error}=await client.from('submissions').insert({user_id:user.id,profile_id:ownedProfile.id,submission_type:'profile_edit',title:'Profile update: '+name,message:details});
   if(error)throw new Error('Your profile update could not be submitted: '+error.message);
   $('editPhotoFile').value='';$('editVideoFile').value='';
   $('editMediaStatus').textContent='Media uploads complete. Your profile changes were sent for review.';show('Your profile changes and uploaded media were sent for review. Your public profile will update after approval.','success');
  }catch(error){show(error.message||'Unable to submit your profile changes. Please try again.','error');}
  finally{button.disabled=false;}
 });

 client.auth.onAuthStateChange(()=>{refresh().catch(()=>show('Unable to refresh your account. Please reload the page.','error'));});
 refresh().catch(()=>show('Unable to connect to the account service. Please reload the page.','error'));
})();