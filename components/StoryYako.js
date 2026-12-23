"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const steps=[
 {eyebrow:"KARIBU SEMAJE",title:"Every great story starts somewhere.",copy:"This is Story Yako — your space to introduce yourself, discover what excites you and imagine what comes next.",kind:"welcome"},
 {eyebrow:"CHAPTER 01 · YOUR IDENTITY",title:"First, let's put a face to your story.",copy:"Choose a SEMAJE avatar or bring your own photo. You can change it whenever you like.",kind:"avatar"},
 {eyebrow:"CHAPTER 02 · YOUR WORLD",title:"What should we call you?",copy:"Give your story a name. Add a little about yourself — just enough for people to get a feel for you.",kind:"identity"},
 {eyebrow:"CHAPTER 03 · THE THINGS YOU LOVE",title:"What makes you, you?",copy:"Pick the things that catch your curiosity. This helps us bring the right ideas, people and communities your way.",kind:"interests"},
 {eyebrow:"CHAPTER 04 · WHAT'S NEXT",title:"What are you hoping to become?",copy:"Big dreams, small steps, a new skill — every direction is a good place to begin.",kind:"goals"},
 {eyebrow:"CHAPTER 05 · YOUR NEXT CHAPTER",title:"Your story is only getting started.",copy:"Add a few skills or things you'd love to learn. You can always come back and add more.",kind:"skills"}
];
const avatars=[["sol","Sol","#7457e8","#eee9ff"],["nia","Nia","#d7f36b","#f1f4dd"],["zuri","Zuri","#e9a78d","#ffebe3"],["imani","Imani","#91a9db","#e8efff"],["kito","Kito","#e4b95d","#f7f0d9"],["amara","Amara","#6ca58b","#e5f2eb"],["taji","Taji","#cf8ba9","#f7e9f0"],["ayo","Ayo","#6b83c8","#e9edff"]];
const topics=["Technology","Business","Art & design","Music","Sports","Science","Travel","Reading","Wellness","Entrepreneurship","Gaming","Food","Photography","Fashion","Community","Education","Nature","Film"];
const skills=["Communication","Leadership","Coding","Design","Writing","Public speaking","Problem solving","Research","Marketing","Teaching","Photography","Project management"];
function Face({id}){const a=avatars.find(x=>x[0]===id)||avatars[0];return <svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" rx="22" fill={a[3]}/><path d="M10 80Q13 55 40 55T70 80" fill={a[2]}/><ellipse cx="40" cy="38" rx="20" ry="24" fill={["#8d543d","#b97755","#623c30","#d49a73","#754630","#9b6049","#bd805e","#58382e"][avatars.indexOf(a)]}/><path d="M19 36Q15 8 42 10Q68 10 61 39Q55 22 39 24Q29 25 19 36" fill="#211b25"/><circle cx="33" cy="39" r="2" fill="#27202a"/><circle cx="47" cy="39" r="2" fill="#27202a"/><path d="M34 49Q40 53 46 49" stroke="#713f39" fill="none" strokeWidth="2" strokeLinecap="round"/></svg>}
export default function StoryYako({user,profile,privateProfile}){
 const router=useRouter();
 const [step,setStep]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [data,setData]=useState({full_name:profile?.full_name||user.user_metadata?.full_name||"",username:profile?.username||"",bio:profile?.bio||"",avatar_preset:profile?.avatar_preset||"sol",avatar_url:profile?.avatar_url||"",interests:privateProfile?.interests||[],goals:privateProfile?.goals||"",skills:privateProfile?.skills||[],aspirations:privateProfile?.aspirations||""});
 const [draft,setDraft]=useState("");
 const current=steps[step];
 function set(key,value){setData(old=>({...old,[key]:value}));setError("")}
 function toggle(key,value){set(key,data[key].includes(value)?data[key].filter(x=>x!==value):[...data[key],value])}
 function add(key){const value=draft.trim();if(value&&!data[key].some(x=>x.toLowerCase()===value.toLowerCase()))set(key,[...data[key],value]);setDraft("")}
 async function finish(){
  setBusy(true);setError("");
  const supabase=createClient(),username=data.username.trim().toLowerCase();
  if(username&&!/^[a-z0-9_]{3,24}$/.test(username)){setError("Use 3–24 letters, numbers or underscores for your username.");setBusy(false);setStep(2);return}
  const {error:pError}=await supabase.from("profiles").update({full_name:data.full_name.trim(),username:username||null,bio:data.bio.trim(),avatar_url:data.avatar_url||null,avatar_preset:data.avatar_url?null:data.avatar_preset}).eq("id",user.id);
  if(pError){setError(pError.code==="23505"?"That username is already taken. Try another.":pError.message);setBusy(false);setStep(2);return}
  const {error:gError}=await supabase.from("profile_private").upsert({user_id:user.id,interests:data.interests,goals:data.goals.trim(),skills:data.skills,aspirations:data.aspirations.trim()},{onConflict:"user_id"});
  if(gError){setError(gError.message);setBusy(false);return}
  router.push("/app");router.refresh();
 }
 const progress=Math.round((step/(steps.length-1))*100);
 return <main className="story-yako"><header className="story-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><span>STORY YAKO <i>✳</i></span><button onClick={()=>router.push("/app")} type="button">I'll do this later</button></header>
 <div className="story-progress"><i style={{width:progress+"%"}}/></div>
 <div className="story-shell"><aside className="story-side"><span className="eyebrow"><span className="eyebrow-dot"/> YOUR STORY BEGINS HERE</span><h1>Hakuna story<br/>kama <em>yako.</em></h1><p>There is no right way to be you. This is simply a place to start.</p><div className="story-chapters">{steps.slice(1).map((s,i)=><div key={s.kind} className={step===i+1?"active":step>i+1?"done":""}><span>{step>i+1?"✓":String(i+1).padStart(2,"0")}</span>{s.eyebrow.split(" · ")[1]}</div>)}</div><small>TAKE YOUR TIME. YOU CAN ALWAYS COME BACK.</small></aside>
 <section className="story-card"><div className="story-card-top"><span>{current.eyebrow}</span><b>{step===0?"A NEW BEGINNING":`0${step} / 05`}</b></div><h2>{current.title}</h2><p className="story-copy">{current.copy}</p>
 {current.kind==="welcome"&&<div className="story-welcome-art"><div className="story-spark">✳</div><div className="story-circle">YOU<span>✦</span></div><div className="story-orbit-label">YOUR WORLD · YOUR PEOPLE · YOUR POSSIBILITIES</div></div>}
 {current.kind==="avatar"&&<div className="story-avatar-area"><div className="story-avatar-grid">{avatars.map(a=><button type="button" key={a[0]} className={!data.avatar_url&&data.avatar_preset===a[0]?"selected":""} onClick={()=>{set("avatar_preset",a[0]);set("avatar_url","")}}><Face id={a[0]}/><small>{a[1]}</small></button>)}</div><label className="story-upload">↑ Upload your own photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>5*1024*1024){setError("Choose an image smaller than 5 MB.");return}const supabase=createClient(),path=user.id+"/avatar-"+Date.now()+"."+file.name.split(".").pop();setBusy(true);const {error:uploadError}=await supabase.storage.from("profile-avatars").upload(path,file,{upsert:true,contentType:file.type});if(uploadError)setError(uploadError.message);else{const {data:publicData}=supabase.storage.from("profile-avatars").getPublicUrl(path);set("avatar_url",publicData.publicUrl)}setBusy(false)}}/></label>{data.avatar_url&&<p className="story-selected">Your photo is ready ✓</p>}</div>}
 {current.kind==="identity"&&<div className="story-inputs"><label>Your name<input value={data.full_name} onChange={e=>set("full_name",e.target.value)} placeholder="What should we call you?"/></label><label>Choose a username<div className="story-username"><span>@</span><input value={data.username} onChange={e=>set("username",e.target.value.replace(/[^a-zA-Z0-9_]/g,"").slice(0,24))} placeholder="yourname"/></div><small>Optional for now · 3–24 letters, numbers or underscores.</small></label><label>A little about you <span>OPTIONAL</span><textarea rows="3" maxLength="500" value={data.bio} onChange={e=>set("bio",e.target.value)} placeholder="A few words about the person behind the profile…"/></label></div>}
 {current.kind==="interests"&&<div className="story-picks"><div className="story-chips">{topics.map(t=><button type="button" key={t} className={data.interests.includes(t)?"picked":""} onClick={()=>toggle("interests",t)}>{data.interests.includes(t)?"✓ ":"＋ "}{t}</button>)}</div><label className="story-custom">Something else? <div><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(e.preventDefault(),add("interests"))} placeholder="Add your own interest"/><button type="button" onClick={()=>add("interests")}>Add</button></div></label></div>}
 {current.kind==="goals"&&<div className="story-inputs"><label>What's one thing you'd love to work towards?<textarea rows="4" maxLength="1200" value={data.goals} onChange={e=>set("goals",e.target.value)} placeholder="It could be learning something new, starting a business, meeting people who inspire you…"/></label><label>And the bigger picture? <span>OPTIONAL</span><textarea rows="3" maxLength="1200" value={data.aspirations} onChange={e=>set("aspirations",e.target.value)} placeholder="What kind of future are you imagining?"/></label></div>}
 {current.kind==="skills"&&<div className="story-picks"><p className="story-hint">What can you do already, or what would you love to learn?</p><div className="story-chips">{skills.map(t=><button type="button" key={t} className={data.skills.includes(t)?"picked":""} onClick={()=>toggle("skills",t)}>{data.skills.includes(t)?"✓ ":"＋ "}{t}</button>)}</div><label className="story-custom">Add another skill <div><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(e.preventDefault(),add("skills"))} placeholder="Your skill"/><button type="button" onClick={()=>add("skills")}>Add</button></div></label><div className="story-finish-note">✳ Your story is yours to keep shaping. You can update every part of it whenever you like.</div></div>}
 {error&&<p className="story-error" role="alert">{error}</p>}
 <div className="story-actions">{step>0&&<button className="story-prev" type="button" disabled={busy} onClick={()=>setStep(step-1)}>← Back</button>}<button className="story-next" type="button" disabled={busy} onClick={()=>step===5?finish():setStep(step+1)}>{busy?"One moment…":step===5?"Start my SEMAJE journey":"Continue"} <span>→</span></button></div>
 <div className="story-footer">{step===0?"A few little steps. A world of possibilities.": "No pressure. Skip anything you don't feel like sharing."}</div>
 </section></div></main>
}
