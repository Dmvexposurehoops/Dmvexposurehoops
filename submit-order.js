(function(){
'use strict';
const $=id=>document.getElementById(id),status=$('orderStatus'),form=$('orderForm'),summary=$('orderSummary');
const catalog={
 'exposure-post':['Exposure Post',5],
 'player-writeup':['Player Writeup',5],
 'statline-post':['Statline Post',5],
 'player-graphic':['Player Graphic',5],
 'highlight-feature':['Highlight Feature',5],
 'writeup-highlights-post':['Writeup + Highlights Post',7],
 'graphic-highlights-post':['Graphic + Highlights Post',7],
 'graphic-writeup-highlights-post':['Graphic + Writeup + Highlights Post',10],
 'watchlist-month':['Monthly Watchlist',2],
 'recruiting-outreach':['Recruiting Outreach Package',15],
 'premium-exposure':['Premium Exposure Package',25]
};
function show(msg,type){status.hidden=false;status.className='order-status '+(type||'');status.textContent=msg;}
let items=[];try{items=JSON.parse(sessionStorage.getItem('dmvExposureCart')||'[]');}catch(e){}
const valid=items.filter(x=>catalog[x.id]&&Number.isInteger(x.qty)&&x.qty>0).map(x=>({id:x.id,name:catalog[x.id][0],price:catalog[x.id][1],qty:Math.min(x.qty,10)}));
if(!valid.length){summary.textContent='No services were selected. Return to Get Exposure and add services to your cart.';$('submitOrder').disabled=true;}
else{const total=valid.reduce((n,x)=>n+x.price*x.qty,0);summary.textContent='Selected: '+valid.map(x=>x.name+' × '+x.qty+' ($'+(x.price*x.qty).toFixed(2)+')').join(' · ')+' | Total $'+total.toFixed(2);}
if(!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY){show('Order service is temporarily unavailable. Please try again later.','error');return;}
const db=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
(async()=>{const {data:{session}}=await db.auth.getSession();if(!session){form.hidden=true;$('signInPrompt').hidden=false;return;}if(session.user.email)$('contactEmail').value=session.user.email;})();
form.addEventListener('submit',async e=>{
 e.preventDefault();if(!valid.length)return;
 const {data:{user}}=await db.auth.getUser();if(!user){show('Please sign in again, then resubmit your request.','error');return;}
 const year=$('classYear').value.trim();if(!/^20\d{2}$/.test(year)){show('Enter a four-digit graduating class, such as 2029.','error');return;}
 if($('secondaryPosition').value===$('position').value&&$('secondaryPosition').value){show('Choose a different secondary position or select None.','error');return;}
 const button=$('submitOrder');button.disabled=true;button.textContent='Submitting…';
 let attachmentUrl='',photoUrl='';
 const photoFile=$('photo').files[0],videoFiles=['video','video2','video3','video4','video5'].map(id=>$(id).files[0]).filter(Boolean);
 if(videoFiles.length>0&&videoFiles.length<3){show('Please upload at least 3 highlight clips, or leave all clip fields empty.','error');button.disabled=false;button.textContent='Submit order request';return;}
 async function uploadPrivateMedia(file,kind,maxBytes,allowedTypes){
  if(!file)return '';
  if(file.size>maxBytes)throw new Error(kind+' must be '+(maxBytes/1024/1024)+' MB or smaller.');
  if(!allowedTypes.includes(file.type))throw new Error('Upload a supported '+kind.toLowerCase()+' file type.');
  const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8)||'bin';
  const path=user.id+'/'+Date.now()+'-'+kind.toLowerCase()+'-'+crypto.randomUUID()+'.'+ext;
  const {error}=await db.storage.from('player-media').upload(path,file,{upsert:false,contentType:file.type});
  if(error)throw new Error(kind+' upload unavailable: '+error.message);
  return 'storage://player-media/'+path;
 }
 try{
  photoUrl=await uploadPrivateMedia(photoFile,'Photo',10*1024*1024,['image/jpeg','image/png','image/webp']);
  const uploadedClips=[];
  for(let i=0;i<videoFiles.length;i++){const clipUrl=await uploadPrivateMedia(videoFiles[i],'Clip-'+(i+1),100*1024*1024,['video/mp4','video/quicktime','video/webm']);uploadedClips.push(clipUrl);}
  attachmentUrl=uploadedClips[0]||'';
  const total=valid.reduce((n,x)=>n+x.price*x.qty,0);
  const lines=[
   'Package details: '+(valid.some(x=>x.id==='recruiting-outreach'||x.id==='premium-exposure')?'Recruiting outreach included. Create coach-matched individualized email drafts for review; do not send automatically.':'Standard exposure request.'),
   'AAU / club team: '+$('aau').value.trim(),
   'Order items: '+valid.map(x=>x.name+' x '+x.qty+' ($'+(x.price*x.qty).toFixed(2)+')').join('; '),
   'Order total: $'+total.toFixed(2),
   'Player name: '+$('playerName').value.trim(),
   'Graduating class: '+year,
   'School: '+$('school').value.trim(),
   'Primary Position: '+$('position').value,
   'Secondary Position: '+$('secondaryPosition').value,
   'State: '+$('state').value,
   'Height: '+$('height').value.trim(),
   'AAU team: '+$('aau').value.trim(),
   'Instagram: '+$('instagram').value.trim(),
   'Preferred payment method: '+$('paymentMethod').value,
   'Contact email: '+$('contactEmail').value.trim(),
   'Upcoming schedule: '+$('schedule').value.trim(),
   'Highlight link: '+$('highlightLink').value.trim(),
   'Player personal introduction / why college: '+$('personalMessage').value.trim(),
   'College preferences: '+$('collegePreferences').value.trim(),
   'Instructions: '+$('instructions').value.trim(),
   'Uploaded photo URL: '+(photoUrl||'None'),
   ...uploadedClips.map((url,i)=>'Video clip '+(i+1)+' URL: '+url),
   'Video attachment: '+(attachmentUrl||'None')
  ].join('\n');
  const {error}=await db.from('submissions').insert({user_id:user.id,submission_type:'exposure_request',title:'Exposure order — '+$('playerName').value.trim(),message:lines,attachment_url:attachmentUrl||null});
  if(error)throw error;
  sessionStorage.removeItem('dmvExposureCart');form.reset();
  show('Your order details were submitted. Send payment using your selected method. Your request will be reviewed before publishing.','good');
  summary.textContent='Order received. Your selected services have been cleared from the cart.';
 }catch(err){show('Could not submit your request: '+err.message,'error');}
 finally{button.disabled=false;button.textContent='Submit order request';}
});
})();