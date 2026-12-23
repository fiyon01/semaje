"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const AVATARS = [
  { id:"sol", name:"Sol", skin:"#8d543d", hair:"#211b25", shirt:"#7457e8", bg:"#eee9ff", style:0 },
  { id:"nia", name:"Nia", skin:"#b97755", hair:"#211a20", shirt:"#d7f36b", bg:"#f1f4dd", style:1 },
  { id:"zuri", name:"Zuri", skin:"#623c30", hair:"#17151d", shirt:"#e9a78d", bg:"#ffebe3", style:2 },
  { id:"imani", name:"Imani", skin:"#d49a73", hair:"#4b2d27", shirt:"#91a9db", bg:"#e8efff", style:3 },
  { id:"kito", name:"Kito", skin:"#754630", hair:"#211a19", shirt:"#e4b95d", bg:"#f7f0d9", style:4 },
  { id:"amara", name:"Amara", skin:"#9b6049", hair:"#241820", shirt:"#6ca58b", bg:"#e5f2eb", style:5 },
  { id:"taji", name:"Taji", skin:"#bd805e", hair:"#29212a", shirt:"#cf8ba9", bg:"#f7e9f0", style:6 },
  { id:"ayo", name:"Ayo", skin:"#58382e", hair:"#17171d", shirt:"#6b83c8", bg:"#e9edff", style:7 },
];
const TOPICS = ["Technology","Business","Art & design","Music","Sports","Science","Travel","Reading","Wellness","Entrepreneurship","Gaming","Food","Photography","Fashion","Community"];
function AvatarArt({ avatar, size=78 }) {
  const a = AVATARS.find(item=>item.id===avatar) || AVATARS[0];
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={a.name+" avatar"}>
    <rect width="100" height="100" rx="25" fill={a.bg}/>
    <circle cx="50" cy="48" r="31" fill={a.hair}/>
    {a.style%2===0 ? <path d="M20 48 Q17 7 51 12 Q86 10 81 52 L75 34 Q50 22 27 39Z" fill={a.hair}/> : <path d="M17 52 Q12 12 50 10 Q89 11 83 56 L75 28 Q53 20 27 33Z" fill={a.hair}/>}
    <path d="M24 100 Q26 72 50 72 Q76 72 78 100" fill={a.shirt}/>
    <rect x="43" y="65" width="14" height="17" rx="7" fill={a.skin}/>
    <ellipse cx="50" cy="48" rx="23" ry="27" fill={a.skin}/>
    <path d={a.style%3===0 ? "M27 42 Q30 17 54 22 Q73 23 75 41 Q60 30 48 33 Q38 35 27 42Z" : "M28 38 Q32 19 52 20 Q72 20 74 39 Q60 29 50 31 Q39 29 28 38Z"} fill={a.hair}/>
    <circle cx="42" cy="49" r="2" fill="#27202a"/><circle cx="59" cy="49" r="2" fill="#27202a"/>
    <path d="M44 60 Q50 64 57 60" fill="none" stroke="#713f39" strokeWidth="2" strokeLinecap="round"/>
    {a.style===1||a.style===5 ? <><circle cx="20" cy="43" r="6" fill="#e8bd68"/><circle cx="80" cy="43" r="6" fill="#e8bd68"/></> : null}
    {a.style===2||a.style===6 ? <path d="M26 33 Q16 49 25 69 M74 33 Q84 49 75 69" stroke={a.hair} strokeWidth="8" fill="none" strokeLinecap="round"/> : null}
  </svg>;
}
function Tags({ label, value, onChange, suggestions=[] }) {
  const [draft,setDraft]=useState("");
  function add(raw) { const next=raw.trim().replace(/^#/,""); if(next && !value.some(v=>v.toLowerCase()===next.toLowerCase())) onChange([...value,next]); setDraft(""); }
  return <div className="growth-field"><label>{label}</label><div className="growth-tags">{value.map(item=><button type="button" key={item} onClick={()=>onChange(value.filter(v=>v!==item))} className="growth-tag">{item}<span>×</span></button>)}<input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"||e.key===","){e.preventDefault();add(draft)}}} placeholder={value.length?"Add another…":"Type and press Enter"}/></div>{suggestions.length>0&&<div className="growth-suggestions">{suggestions.filter(s=>!value.includes(s)).slice(0,8).map(s=><button type="button" key={s} onClick={()=>onChange([...value,s])}>+ {s}</button>)}</div>}</div>;
}
export default function ProfileEditor({ user, profile, privateProfile }) {
  const router=useRouter(), fileRef=useRef(null);
  const [form,setForm]=useState({
    full_name:profile?.full_name||user.user_metadata?.full_name||"",
    username:profile?.username||"", headline:profile?.headline||"", bio:profile?.bio||"",
    location:profile?.location||"", languages:profile?.languages||[],
    interests:privateProfile?.interests||[], passions:privateProfile?.passions||[],
    goals:privateProfile?.goals||"", skills:privateProfile?.skills||[],
    learning_preferences:privateProfile?.learning_preferences||"", aspirations:privateProfile?.aspirations||"",
    avatar_preset:profile?.avatar_preset||"sol", avatar_url:profile?.avatar_url||""
  });
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
  const [avatarMode,setAvatarMode]=useState(form.avatar_url?"upload":"library");
  const completion=useMemo(()=>{const checks=[form.full_name,form.username,form.bio,form.interests.length,form.goals,form.skills.length,form.aspirations,form.avatar_url||form.avatar_preset];return Math.round(checks.filter(Boolean).length/checks.length*100)},[form]);
  function update(key,value){setForm(old=>({...old,[key]:value}));setNotice("");setError("")}
  async function uploadAvatar(file){
    if(!file)return;
    if(!file.type.startsWith("image/")){setError("Choose an image file.");return}
    if(file.size>5*1024*1024){setError("Your image must be smaller than 5 MB.");return}
    setBusy(true);setError("");setNotice("");
    const supabase=createClient(), ext=file.name.split(".").pop()?.toLowerCase()||"jpg", path=user.id+"/avatar-"+Date.now()+"."+ext;
    const {error:uploadError}=await supabase.storage.from("profile-avatars").upload(path,file,{upsert:true,contentType:file.type});
    if(uploadError){setError(uploadError.message.includes("Bucket not found")?"Avatar storage is not configured yet. Run the profile-growth SQL migration in your Supabase project.":uploadError.message);setBusy(false);return}
    const {data}=supabase.storage.from("profile-avatars").getPublicUrl(path);
    setForm(old=>({...old,avatar_url:data.publicUrl,avatar_preset:""}));setAvatarMode("upload");setBusy(false);setNotice("Photo uploaded. Save your profile to keep the change.");
  }
  async function save(e){
    e.preventDefault();setBusy(true);setError("");setNotice("");
    const supabase=createClient();
    const username=form.username.trim().toLowerCase();
    if(username&&!/^[a-z0-9_]{3,24}$/.test(username)){setError("Username must be 3–24 characters using letters, numbers or underscores.");setBusy(false);return}
    const {error:profileError}=await supabase.from("profiles").update({
      full_name:form.full_name.trim(),username:username||null,headline:form.headline.trim(),bio:form.bio.trim(),
      location:form.location.trim(),languages:form.languages,public_interests:form.interests,avatar_url:form.avatar_url||null,avatar_preset:form.avatar_url?null:form.avatar_preset
    }).eq("id",user.id);
    if(profileError){setError(profileError.code==="23505"?"That username is already taken. Try another one.":profileError.message);setBusy(false);return}
    const {error:privateError}=await supabase.from("profile_private").upsert({
      user_id:user.id,interests:form.interests,passions:form.passions,goals:form.goals.trim(),
      skills:form.skills,learning_preferences:form.learning_preferences.trim(),aspirations:form.aspirations.trim()
    },{onConflict:"user_id"});
    if(privateError){setError(privateError.message);setBusy(false);return}
    setNotice("Your profile has been saved. Keep growing — this is just the beginning.");
    setBusy(false);router.refresh();
  }
  return <main className="profile-page">
    <header className="profile-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><div><Link href="/app" className="profile-back">← Your space</Link></div></header>
    <div className="profile-layout">
      <aside className="profile-aside"><span className="eyebrow"><span className="eyebrow-dot"/> YOUR GROWTH IDENTITY</span><h1>There&apos;s more<br/>to <em>you.</em></h1><p>SEMAJE is a place to become. Start by telling us a little about the person behind the profile.</p><div className="profile-progress"><div className="profile-progress-top"><span>PROFILE COMPLETENESS</span><b>{completion}%</b></div><div className="profile-progress-track"><i style={{width:completion+"%"}}/></div><small>You can always add more as your journey unfolds.</small></div><div className="profile-aside-note"><span>✳</span><p>Your growth details are private. You decide what appears on your public profile.</p></div></aside>
      <form className="profile-form" onSubmit={save}>
        <section className="profile-section avatar-section"><div className="profile-section-heading"><span>01 / YOUR LOOK</span><h2>Make it feel like you.</h2><p>Use your own photo or choose an illustrated SEMAJE avatar.</p></div>
          <div className="avatar-picker"><div className="avatar-preview">{form.avatar_url?<img src={form.avatar_url} alt="Your profile"/>:<AvatarArt avatar={form.avatar_preset}/>}</div><div className="avatar-options"><div className="avatar-tabs"><button type="button" className={avatarMode==="library"?"active":""} onClick={()=>setAvatarMode("library")}>SEMAJE avatars</button><button type="button" className={avatarMode==="upload"?"active":""} onClick={()=>{setAvatarMode("upload");fileRef.current?.click()}}>Upload photo</button></div>{avatarMode==="library"?<div className="avatar-grid">{AVATARS.map(a=><button type="button" key={a.id} className={"avatar-choice "+(!form.avatar_url&&form.avatar_preset===a.id?"selected":"")} onClick={()=>{update("avatar_preset",a.id);update("avatar_url","")}} aria-label={"Choose "+a.name}><AvatarArt avatar={a.id} size={58}/><small>{a.name}</small></button>)}</div>:<div className="avatar-upload"><button type="button" onClick={()=>fileRef.current?.click()}>↑ Choose an image</button><span>JPG, PNG or WebP · up to 5 MB</span><small>Your photo is stored securely in your SEMAJE profile storage.</small></div>}<input ref={fileRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>uploadAvatar(e.target.files?.[0])}/></div></div>
        </section>
        <section className="profile-section"><div className="profile-section-heading"><span>02 / THE BASICS</span><h2>Who are you?</h2><p>Give people a sense of the person they are meeting.</p></div><div className="growth-fields two-col"><div className="growth-field"><label htmlFor="full_name">Your name</label><input id="full_name" value={form.full_name} onChange={e=>update("full_name",e.target.value)} required maxLength={80} placeholder="What should we call you?"/></div><div className="growth-field"><label htmlFor="username">Username</label><div className="username-input"><span>@</span><input id="username" value={form.username} onChange={e=>update("username",e.target.value.replace(/[^a-zA-Z0-9_]/g,"").slice(0,24))} placeholder="yourname" maxLength={24}/></div><small>3–24 letters, numbers or underscores.</small></div><div className="growth-field full-field"><label htmlFor="headline">A line about you</label><input id="headline" value={form.headline} onChange={e=>update("headline",e.target.value)} maxLength={100} placeholder="e.g. Curious mind. Building things. Always learning."/></div><div className="growth-field full-field"><label htmlFor="bio">Your story</label><textarea id="bio" value={form.bio} onChange={e=>update("bio",e.target.value)} maxLength={500} rows={4} placeholder="What would you like people to know about you?"/></div><div className="growth-field"><label htmlFor="location">Location <span>OPTIONAL</span></label><input id="location" value={form.location} onChange={e=>update("location",e.target.value)} maxLength={80} placeholder="City or region"/></div><div className="growth-field"><label>Languages</label><Tags label="" value={form.languages} onChange={v=>update("languages",v)}/></div></div></section>
        <section className="profile-section"><div className="profile-section-heading"><span>03 / WHAT MOVES YOU</span><h2>What are you into?</h2><p>These interests appear on your public profile and help people with shared interests find you. Your goals and personal growth answers stay private.</p></div><Tags label="Your interests" value={form.interests} onChange={v=>update("interests",v)} suggestions={TOPICS}/><div className="profile-spacer"/><Tags label="What are you passionate about?" value={form.passions} onChange={v=>update("passions",v)} suggestions={["Helping others","Creating","Solving problems","Teaching","Building businesses","Exploring ideas"]}/></section>
        <section className="profile-section"><div className="profile-section-heading"><span>04 / YOUR NEXT CHAPTER</span><h2>Where do you want to go?</h2><p>There is no perfect answer. Tell us what you are working towards.</p></div><div className="growth-fields"><div className="growth-field"><label htmlFor="goals">Your current goals</label><textarea id="goals" rows={3} maxLength={1200} value={form.goals} onChange={e=>update("goals",e.target.value)} placeholder="What would you love to accomplish in the coming months?"/></div><div className="growth-field"><label htmlFor="aspirations">Your bigger aspirations</label><textarea id="aspirations" rows={3} maxLength={1200} value={form.aspirations} onChange={e=>update("aspirations",e.target.value)} placeholder="Imagine the person you want to become. What does that look like?"/></div></div></section>
        <section className="profile-section"><div className="profile-section-heading"><span>05 / WHAT YOU BRING</span><h2>Skills you have — and skills you want.</h2><p>Every journey starts somewhere. Add skills you already have or are developing.</p></div><Tags label="Your skills" value={form.skills} onChange={v=>update("skills",v)} suggestions={["Communication","Leadership","Coding","Design","Writing","Public speaking","Problem solving","Research","Marketing","Teaching"]}/><div className="profile-spacer"/><div className="growth-field"><label htmlFor="learning_preferences">How do you like to learn?</label><textarea id="learning_preferences" rows={3} maxLength={700} value={form.learning_preferences} onChange={e=>update("learning_preferences",e.target.value)} placeholder="Videos, reading, hands-on projects, group learning, mentorship…"/></div></section>
        {error&&<div className="profile-feedback error" role="alert">{error}</div>}{notice&&<div className="profile-feedback success" role="status">{notice}</div>}
        <div className="profile-save-row"><p>You control what you share. Your growth answers stay private.</p><button type="submit" disabled={busy}>{busy?"Saving your profile…":"Save my profile"} <span>↗</span></button></div>
      </form>
    </div>
  </main>;
}
