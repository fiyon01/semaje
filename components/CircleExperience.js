"use client";
import {useMemo,useState} from "react";
import Link from "next/link";
import {House,Compass,Users,UserRound,Settings,Clapperboard,Search,Check,UserMinus,ArrowUpRight} from "lucide-react";
import {createClient} from "@/lib/supabase/client";

function initials(person){return (person.full_name||person.username||"S").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
export default function CircleExperience({userId,initialPeople=[],unavailable=false}){
 const [people,setPeople]=useState(initialPeople),[query,setQuery]=useState(""),[busy,setBusy]=useState(""),[notice,setNotice]=useState("");
 const visible=useMemo(()=>{const q=query.trim().toLowerCase();return people.filter(p=>!q||[p.full_name,p.username,p.headline,p.location].filter(Boolean).join(" ").toLowerCase().includes(q))},[people,query]);
 async function remove(person){
  if(busy)return;setBusy(person.id);setNotice("");
  const supabase=createClient();
  const {error}=await supabase.from("semaje_follows").delete().eq("follower_id",userId).eq("following_id",person.id);
  if(error)setNotice("Could not update your circle. Please try again.");
  else{setPeople(current=>current.filter(p=>p.id!==person.id));setNotice("Removed "+(person.full_name||"this member")+" from your circle.");}
  setBusy("");
 }
 return <main className="circle-page">
  <header className="sh-global-header"><div className="sh-global-header-inner">
   <Link href="/app" className="sh-global-brand"><span className="sh-logo-mark">s<span>.</span></span><b>semaje</b></Link>
   <nav className="sh-global-nav" aria-label="Main navigation"><Link href="/app"><House size={16}/>Home</Link><Link href="/app/discover"><Compass size={16}/>Discover</Link><Link href="/app/connect"><Users size={16}/>Connect</Link><Link href="/app/circle" className="active"><UserRound size={16}/>My Circle</Link><Link href="/app/pings"><Clapperboard size={16}/>Pings</Link></nav>
   <div className="sh-global-actions"><Link href="/app/settings" className="sh-global-settings" aria-label="Settings"><Settings size={17}/></Link></div>
  </div></header>
  <section className="circle-content">
   <div className="circle-heading"><span>YOUR PEOPLE</span><h1>My Circle<span>.</span></h1><p>The people whose ideas and journeys you’ve chosen to follow.</p></div>
   <div className="circle-toolbar"><div><b>{people.length}</b><span>{people.length===1?"person":"people"} in your circle</span></div><label><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find someone in your circle…" aria-label="Search your circle"/></label></div>
   {unavailable?<div className="circle-empty"><h2>Your circle is not available yet.</h2><p>Check that the Connect database migration has been applied.</p></div>:null}
   {notice?<p className="circle-notice" role="status">{notice}</p>:null}
   {!unavailable&&visible.length?<div className="circle-grid">{visible.map(person=><article className="circle-person" key={person.id}>
    <Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} className="circle-person-main"><span className="circle-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials(person)}</span><span className="circle-person-copy"><b>{person.full_name||person.username||"SEMAJE member"}</b><small>@{person.username||"member"}</small><span>{person.headline||person.bio||person.location||"Part of your SEMAJE circle"}</span></span><ArrowUpRight size={16}/></Link>
    <button type="button" onClick={()=>remove(person)} disabled={busy===person.id}><UserMinus size={14}/>{busy===person.id?"Updating…":"Remove"}</button>
   </article>)}</div>:null}
   {!unavailable&&!visible.length?<div className="circle-empty"><span>✳</span><h2>{people.length?"No matches in your circle.":"Your circle is waiting to grow."}</h2><p>{people.length?"Try another name or username.":"Discover people whose ideas, skills or experiences interest you, then follow them to find them here."}</p><Link href="/app/connect">Discover people <ArrowUpRight size={15}/></Link></div>:null}
  </section>
  <nav className="sh-home-mobile-nav"><Link href="/app"><House size={18}/><span>Home</span></Link><Link href="/app/discover"><Compass size={18}/><span>Discover</span></Link><Link href="/app/connect"><Users size={18}/><span>Connect</span></Link><Link href="/app/circle"><UserRound size={18}/><span>Circle</span></Link><Link href="/app/settings"><Settings size={18}/><span>Settings</span></Link></nav>
 </main>;
}
