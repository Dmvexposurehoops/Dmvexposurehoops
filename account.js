(function(){
 const message=document.getElementById('accountMessage');
 const authPanel=document.getElementById('authPanel'),memberPanel=document.getElementById('memberPanel');
 const show=(text,type)=>{message.textContent=text;message.className='account-message '+(type||'');message.hidden=false};
 const hide=()=>{message.hidden=true;message.textContent=''};
 if(!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY){show('Account services are temporarily unavailable. Please try again later.','error');return;}
 const client=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
 const email=document.getElementById('email'),password=document.getElementById('password');
 const nextParam=new URLSearchParams(location.search).get('next');
 function returnToNext(){if(nextParam&&nextParam.startsWith('/')&&!nextParam.startsWith('//')){location.href=nextParam;return true;}return false;}
 async function refresh(){
  const {data:{session}}=await client.auth.getSession();
  if(!session){authPanel.hidden=false;memberPanel.hidden=true;return;}
  authPanel.hidden=true;memberPanel.hidden=false;document.getElementById('memberEmail').textContent=session.user.email||'Signed-in member';
  await loadSubmissions(session.user.id);
 }
 async function loadSubmissions(userId){
  const target=document.getElementById('submissionList');target.textContent='Loading your submissions…';
  const {data,error}=await client.from('submissions').select('id,submission_type,title,status,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(30);
  if(error){target.textContent='Unable to load submissions right now.';return;}
  if(!data.length){target.textContent='You have not submitted anything yet.';return;}
  target.innerHTML='';
  data.forEach(item=>{const row=document.createElement('div');row.className='account-status';const title=document.createElement('strong');title.textContent=item.title||item.submission_type.replaceAll('_',' ');const status=document.createElement('div');status.textContent='Status: '+item.status;const date=document.createElement('div');date.textContent=new Date(item.created_at).toLocaleDateString();row.append(title,status,date);target.append(row);});
 }
 document.getElementById('authForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();const {error}=await client.auth.signInWithPassword({email:email.value.trim(),password:password.value});
  if(error){show(error.message,'error');return;}if(returnToNext())return;await refresh();
 });
 document.getElementById('signUpButton').addEventListener('click',async()=>{
  hide();if(!email.value.trim()||password.value.length<8){show('Enter a valid email and a password with at least 8 characters.','error');return;}
  const {data,error}=await client.auth.signUp({email:email.value.trim(),password:password.value,options:{emailRedirectTo:location.origin+location.pathname+(nextParam?'?next='+encodeURIComponent(nextParam):'')}});
  if(error){show(error.message,'error');return;}
  if(data.session){if(returnToNext())return;show('Account created. You are signed in.','success');await refresh();}
  else show('Registration started. Check your email for a confirmation link, then return here to sign in.','success');
 });
 document.getElementById('signOutButton').addEventListener('click',async()=>{await client.auth.signOut();hide();await refresh();});
 document.getElementById('profileForm').addEventListener('submit',async e=>{
  e.preventDefault();hide();const {data:{user}}=await client.auth.getUser();if(!user){show('Please sign in again.','error');await refresh();return;}
  const name=document.getElementById('playerName').value.trim();
  const year=document.getElementById('classYear').value.trim();
  if(year&&!/^20\d{2}$/.test(year)){show('Enter a four-digit graduating class, such as 2029.','error');return;}
  const details=[
   'Player name: '+name,
   'Graduating class: '+(year||'Not provided'),
   'School: '+document.getElementById('school').value.trim(),
   'Position: '+document.getElementById('position').value.trim(),
   'Height: '+document.getElementById('height').value.trim(),
   'Additional information: '+document.getElementById('bio').value.trim()
  ].join('\n');
  const button=document.getElementById('submitProfileButton');button.disabled=true;
  const {error}=await client.from('submissions').insert({user_id:user.id,submission_type:'new_profile',title:'New player profile: '+name,message:details});
  button.disabled=false;
  if(error){show('Your request could not be submitted: '+error.message,'error');return;}
  e.target.reset();show('Your player profile request has been submitted for review.','success');await loadSubmissions(user.id);
 });
 client.auth.onAuthStateChange(()=>{refresh().catch(()=>show('Unable to refresh your account. Please reload the page.','error'));});
 refresh().catch(()=>show('Unable to connect to the account service. Please reload the page.','error'));
})();