(function(){
"use strict";
const $=id=>document.getElementById(id);
const tasks=[
["Confirm your player profile is accurate","Check your class, school, positions, height and current team."],
["Add a clear player photo","Use a recent basketball photo that you have permission to share."],
["Add a highlight video","Choose a short, current video with clear game footage."],
["Keep your player bio current","Use factual basketball information and verified accomplishments."],
["Organize your basketball résumé","Keep your teams, seasons, stats and awards accurate."],
["Research college programs","Look at academic fit, basketball level, location and roster needs."],
["Understand eligibility requirements","Review the official NCAA or NAIA information with a parent or guardian."],
["Prepare questions for coaches","Discuss appropriate recruiting communication with a parent or coach."],
["Review your public profile","Make sure it contains only information you are comfortable sharing."]
];
const storageKey="dmv-recruiting-checklist-v1";
function safeParse(raw){try{return JSON.parse(raw)||{}}catch(e){return {};}}
function renderChecklist(){const saved=safeParse(localStorage.getItem(storageKey)||"{}"),root=$("rcChecklist");root.replaceChildren();tasks.forEach((task,i)=>{const label=document.createElement("label");label.className="rc-check";const input=document.createElement("input");input.type="checkbox";input.checked=!!saved[i];input.addEventListener("change",()=>{const next=safeParse(localStorage.getItem(storageKey)||"{}");next[i]=input.checked;localStorage.setItem(storageKey,JSON.stringify(next));updateCount();});const copy=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small");strong.textContent=task[0];small.textContent=task[1];copy.append(strong,small);label.append(input,copy);root.append(label);});updateCount();}
function updateCount(){const saved=safeParse(localStorage.getItem(storageKey)||"{}"),done=tasks.filter((_,i)=>saved[i]).length;$("rcChecklistCount").textContent=done+" of "+tasks.length+" steps completed.";}
function profileLink(p){const q=new URLSearchParams({name:p.name||"",classYear:p.class_year||"",school:p.school||""});return "player.html?"+q.toString();}
function completeness(p){const fields=["name","class_year","school","height","weight","position","secondary_position","aau_team","bio","photo_url","highlight_url","instagram_url","youtube_url"];const done=fields.filter(k=>String(p[k]||"").trim()).length;return Math.round(done/fields.length*100);}
async function start(){
if(!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY)return;
const client=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
const {data:{session},error}=await client.auth.getSession();if(error)throw error;
if(!session){$("rcAuth").classList.remove("rc-hidden");return;}
const {data:profiles,error:profileError}=await client.from("profiles").select("id,name,class_year,school,height,weight,position,secondary_position,aau_team,bio,photo_url,highlight_url,instagram_url,youtube_url,status").eq("owner_id",session.user.id).order("created_at",{ascending:false}).limit(1);
if(profileError)throw profileError;
$("rcAuth").classList.add("rc-hidden");$("rcDashboard").classList.remove("rc-hidden");
if(!profiles||!profiles.length){$("rcName").textContent="No linked player profile yet";$("rcMeta").textContent="Submit a player profile or claim an existing profile from the player directory."; $("rcPublicProfile").href="account.html";$("rcPublicProfile").textContent="Submit / claim profile";$("rcMentions").textContent="0";$("rcRequests").textContent="0";$("rcComplete").textContent="—";$("rcProgress").style.width="0%";renderChecklist();return;}
const p=profiles[0],pct=completeness(p);$("rcName").textContent=p.name;$("rcMeta").textContent=["Class of "+(p.class_year||"Not listed"),p.school||"School not listed",p.position||"Position not listed",p.status==="approved"?"Published profile":"Profile pending review"].join(" · ");$("rcComplete").textContent=pct+"%";$("rcProgress").style.width=pct+"%";$("rcPublicProfile").href=profileLink(p);
const {count:mentions,error:mentionsError}=await client.from("mentions").select("id",{count:"exact",head:true}).eq("profile_id",p.id);$("rcMentions").textContent=mentionsError?"—":String(mentions||0);
const {data:requests,error:requestError}=await client.from("submissions").select("id,submission_type").eq("user_id",session.user.id);$("rcRequests").textContent=requestError?"—":String((requests||[]).filter(x=>x.submission_type==="exposure_request"||x.submission_type==="highlight").length);
renderChecklist();
}
start().catch(e=>{$("rcAuth").classList.remove("rc-hidden");$("rcAuth").querySelector("p").textContent="Your dashboard could not load right now. Please try again later.";console.error(e);});
})();