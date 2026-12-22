(function(){
 const $=id=>document.getElementById(id);
 const message=$('accountMessage'),authPanel=$('authPanel'),memberPanel=$('memberPanel');
 const show=(text,type)=>{message.textContent=text;message.className='account-message '+(type||'');message.hidden=false};
 const hide=()=>{message.hidden=true;message.textContent=''};
 if(!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY){show('Account services are temporarily unavailable. Please try again later.','error');return;}
 const client=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
 const email=$('email'),password=$('password'),nextParam=new URLSearchParams(location.search).get('next');
 const requestedService=new URLSearchParams(location.search).get('service');
 const serviceMap={
  'exposure-post':'Exposure Post — $5',
  'player-writeup':'Player Writeup — $5',
  'statline-post':'Statline Post — $5',
  'player-graphic':'Player Graphic — $5',
  'highlight-feature':'Highlight Feature — $5',
  'photo-feature':'Photo Feature — $5',
  'player-feature-bundle':'Player Feature Bundle — $7',
  'complete-exposure-bundle':'Complete Exposure Bundle — $10',
  'custom-order':'Custom Order — quote',
  'premium-athlete':'Premium Athlete — $19.99/month inquiry'
 };
 if(requestedService&&serviceMap[requestedService]) $('exposureService').value=serviceMap[requestedService];

 let ownedProfile=null;
 function returnToNext(){if(nextParam&&nextParam.startsWith('/')&&!nextParam.startsWith('//')){location.href=nextParam;return true;}return false;}
 function setValue(id,value){$(id).value=value||'';}
 function fillEditForm(p){
  setValue('editName',p.name);setValue('editClassYear',p.class_year);setValue('editSchool',p.school);
  setValue('editPosition',p.position);setValue('editSecondaryPosition',p.secondary_position);setValue('editHeight',p.height);setValue('editWeight',p.weight);setValue('editAauTeam',p.aau_team);
  setValue('editBio',p.bio);setValue('editHighlight',p.highlight_url);setValue('editPhoto',p.photo_url);
 }
 async function loadOwnedProfile(userId){
  const box=$('linkedProfile'),form=$('editProfileForm');
  box.textContent='Checking for a claimed profile…';form.hidden=true;ownedProfile=null;
  const {data,error}=await client.from('profiles').select('id,name,class_year,school,height,weight,position,secondary_position,aau_team,bio,photo_url,highlight_url,status').eq('owner_id',userId).eq('status','approved').order('created_at',{ascending:false}).limit(1);
  if(error){box.textContent='Unable to load your claimed profile: '+error.message;return;}
  if(!data||!data.length){box.textContent='No claimed player profile is connected to this account yet. You can submit a new profile above or claim an existing profile from its player page.';return;}
  ownedProfile=data[0];
  const newProfileSection=$('newProfileSection');if(newProfileSection)newProfileSection.hidden=true;
  box.textContent=ownedProfile.name+' · Class of '+(ownedProfile.class_year||'Not listed')+' · '+(ownedProfile.school||'School not listed')+' · Approved';
  fillEditForm(ownedProfile);form.hidden=false;
 }
 async function loadSubmissions(userId){
  const target=$('submissionList');target.textContent='Loading your submissions…';
  const {data,error}=await client.from('submissions').select('id,submission_type,title,status,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(30);
  if(error){target.textContent='Unable to load submissions: '+error.message;return;}
  if(!data.length){target.textContent='You have not submitted anything yet.';return;}
  target.innerHTML='';
  data.forEach(item=>{const row=document.createElement('div');row.className='account-status';const title=document.createElement('strong');title.textContent=item.title||item.submission_type.replaceAll('_',' ');const status=document.createElement('div');status.textContent='Status: '+item.status;const date=document.createElement('div');date.textContent=new Date(item.created_at).toLocaleDateString();row.append(title,status,date);target.append(row);});
 }
 async function refresh(){
  const {data:{session},error}=await client.auth.getSession();if(error)throw error;
  if(!session){authPanel.hidden=false;memberPanel.hidden=true;return;}
  authPanel.hidden=true;memberPanel.hidden=false;$('memberEmail').textContent=session.user.email||'Signed-in member';
  await Promise.all([loadOwnedProfile(session.user.id),loadSubmissions(session.user.id)]);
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
  if(year&&!/^20\d{2}$/.test(year)){show('Enter a four-digit graduating class, such as 2029.','error');return;}
  const details=['Player name: '+name,'Graduating class: '+(year||'Not provided'),'School: '+$('school').value.trim(),'Position: '+$('position').value.trim(),'Secondary Position: '+$('secondaryPosition').value.trim(),'Height: '+$('height').value.trim(),'Weight: '+$('weight').value.trim(),'Additional information: '+$('bio').value.trim()].join('\n');
  const button=$('submitProfileButton');button.disabled=true;
  const {error}=await client.from('submissions').insert({user_id:user.id,submission_type:'new_profile',title:'New player profile: '+name,message:details});
  button.disabled=false;if(error){show('Your request could not be submitted: '+error.message,'error');return;}
  e.target.reset();show('Your player profile request has been submitted for review.','success');await loadSubmissions(user.id);
 });
 $('editProfileForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();if(!ownedProfile){show('No claimed profile is connected to this account.','error');return;}
  const {data:{user}}=await client.auth.getUser();if(!user){show('Please sign in again.','error');return;}
  const name=$('editName').value.trim(),year=$('editClassYear').value.trim();
  if(!name){show('Player name is required.','error');return;}
  if(year&&!/^20\d{2}$/.test(year)){show('Enter a four-digit graduating class.','error');return;}
  const fields=[['Name',name],['Class',year],['School',$('editSchool').value.trim()],['Position',$('editPosition').value.trim()],['Secondary Position',$('editSecondaryPosition').value.trim()],['Height',$('editHeight').value.trim()],['Weight',$('editWeight').value.trim()],['AAU team',$('editAauTeam').value.trim()],['Bio',$('editBio').value.trim()],['Highlight URL',$('editHighlight').value.trim()],['Photo URL',$('editPhoto').value.trim()]];
  const details=fields.map(([k,v])=>k+': '+v).join('\n');
  const button=$('saveProfileChanges');button.disabled=true;
  const {error}=await client.from('submissions').insert({user_id:user.id,profile_id:ownedProfile.id,submission_type:'profile_edit',title:'Profile update: '+name,message:details});
  button.disabled=false;if(error){show('Your profile update could not be submitted: '+error.message,'error');return;}
  show('Your profile changes were sent for admin review. Your public profile will update after approval.','success');await loadSubmissions(user.id);
 });
 $('exposureForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();const {data:{user}}=await client.auth.getUser();if(!user){show('Please sign in again.','error');return;}
  const service=$('exposureService').value,details=$('exposureDetails').value.trim();
  if(!service||!details){show('Choose a service and add request details.','error');return;}
  const button=$('submitExposure');button.disabled=true;
  const {error}=await client.from('submissions').insert({user_id:user.id,profile_id:ownedProfile?ownedProfile.id:null,submission_type:'exposure_request',title:'Exposure request: '+service,message:'Service: '+service+'\nDetails: '+details});
  button.disabled=false;if(error){show('Your exposure request could not be submitted: '+error.message,'error');return;}
  e.target.reset();show('Your exposure request has been submitted. We will review it and confirm availability and pricing before payment.','success');await loadSubmissions(user.id);
 });
 client.auth.onAuthStateChange(()=>{refresh().catch(()=>show('Unable to refresh your account. Please reload the page.','error'));});
 refresh().catch(()=>show('Unable to connect to the account service. Please reload the page.','error'));
})();