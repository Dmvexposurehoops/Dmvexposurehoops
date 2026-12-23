(function(){
'use strict';
const $=id=>document.getElementById(id),status=$('orderStatus'),form=$('orderForm'),summary=$('orderSummary');
const catalog={'exposure-post':['Exposure Post',5],'player-writeup':['Player Writeup',5],'statline-post':['Statline Post',5],'player-graphic':['Player Graphic',5],'highlight-feature':['Highlight Feature',5],'writeup-highlights':['Writeup + Highlights',7],'graphic-highlights':['Graphic + Highlights',7],'graphic-writeup-highlights':['Graphic + Writeup + Highlights',10]};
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
let attachmentUrl='';
const file=$('video').files[0];
try{
 if(file){
  if(file.size>100*1024*1024)throw new Error('The video must be 100 MB or smaller.');
  if(!['video/mp4','video/quicktime','video/webm'].includes(file.type))throw new Error('Upload an MP4, MOV, or WebM video.');
  const ext=(file.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8)||'mp4';
  const path=user.id+'/'+Date.now()+'-'+crypto.randomUUID()+'.'+ext;
  const {error:uploadError}=await db.storage.from('player-media').upload(path,file,{upsert:false,contentType:file.type});
  if(uploadError)throw new Error('Video upload unavailable: '+uploadError.message+'. The project owner may need to apply the player-media storage setup in supabase/player-media-setup.sql.');
  attachmentUrl='storage://player-media/'+path;
 }
 const total=valid.reduce((n,x)=>n+x.price*x.qty,0);
 const lines=['Order items: '+valid.map(x=>x.name+' x '+x.qty+' ($'+(x.price*x.qty).toFixed(2)+')').join('; '),'Order total: $'+total.toFixed(2),'Player name: '+$('playerName').value.trim(),'Graduating class: '+year,'School: '+$('school').value.trim(),'Primary Position: '+$('position').value,'Secondary Position: '+$('secondaryPosition').value,'State: '+$('state').value,'Height: '+$('height').value.trim(),'AAU team: '+$('aau').value.trim(),'Instagram: '+$('instagram').value.trim(),'TikTok: '+$('tiktok').value.trim(),'YouTube: '+$('youtube').value.trim(),'X: '+$('xlink').value.trim(),'Preferred payment method: '+$('paymentMethod').value,'Contact email: '+$('contactEmail').value.trim(),'Instructions: '+$('instructions').value.trim(),'Video attachment: '+(attachmentUrl||'None')].join('\n');
 const {error}=await db.from('submissions').insert({user_id:user.id,submission_type:'exposure_request',title:'Exposure order — '+$('playerName').value.trim(),message:lines,attachment_url:attachmentUrl||null});
 if(error)throw error;
 sessionStorage.removeItem('dmvExposureCart');form.reset();show('Your order request was submitted for review. No payment has been collected. DMVExposureHoops will contact you with next steps after reviewing the request.','good');summary.textContent='Order request received. Your selected services have been cleared from the cart.';
}catch(err){show('Could not submit your request: '+err.message,'error');}
finally{button.disabled=false;button.textContent='Submit order request';}
});
})();