"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, UserPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function initials(person) {
  return (person.full_name || person.username || "S").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
}

export default function PeopleSuggestions({ people = [], currentUserId, connectionAvailable = true }) {
  const [following,setFollowing] = useState([]);
  const [busy,setBusy] = useState([]);
  const [notice,setNotice] = useState("");
  const [open,setOpen] = useState(false);
  useEffect(()=>{ if(!open)return; const close=e=>{if(e.key==="Escape")setOpen(false)}; window.addEventListener("keydown",close); return ()=>window.removeEventListener("keydown",close); },[open]);

  async function toggleFollow(person) {
    if (!connectionAvailable || busy.includes(person.id)) return;
    const active = following.includes(person.id);
    setBusy(old=>[...old,person.id]);
    const supabase=createClient();
    const result=active
      ? await supabase.from("semaje_follows").delete().eq("follower_id",currentUserId).eq("following_id",person.id)
      : await supabase.from("semaje_follows").insert({follower_id:currentUserId,following_id:person.id});
    if(result.error) setNotice("That didn't go through. Please try again.");
    else setFollowing(old=>active?old.filter(id=>id!==person.id):[...old,person.id]);
    setBusy(old=>old.filter(id=>id!==person.id));
  }

  if (!people.length) return null;
  return <section className="sf-people-suggestions" aria-label="People to meet">
    <div className="sf-people-heading">
      <div><span>YOUR NEXT GOOD CONVERSATION</span><h3>A few people to meet<span>.</span></h3><p>Take a look around. Follow someone whose journey interests you.</p></div>
      <button type="button" className="sf-people-quick" onClick={()=>setOpen(true)}>Quick look <ArrowUpRight size={14}/></button>
    </div>
    <div className="sf-people-row">
      {people.slice(0,4).map(person=><article className="sf-person-mini" key={person.id}>
        <Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} className="sf-person-main">
          <span className="sf-person-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials(person)}</span>
          <span className="sf-person-copy"><b>{person.full_name||"SEMAJE member"}</b><small>@{person.username||"member"}</small>{person.suggestion_reason?<em>{person.suggestion_reason}</em>:person.headline?<em>{person.headline}</em>:null}</span>
        </Link>
        <button type="button" onClick={()=>toggleFollow(person)} disabled={!connectionAvailable||busy.includes(person.id)} className={following.includes(person.id)?"is-following":""}>
          {following.includes(person.id)?<><Check size={13}/> Following</>:<><UserPlus size={13}/> Follow</>}
        </button>
      </article>)}
    </div>
    {!connectionAvailable?<p className="sf-people-notice" role="status">Following will be available after the Connect database setup is complete.</p>:null}{notice?<p className="sf-people-notice" role="status">{notice}</p>:null}
    {open?<div className="sf-people-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}><section className="sf-people-modal" role="dialog" aria-modal="true" aria-labelledby="sf-people-modal-title"><header><div><span>GOOD THINGS HAPPEN TOGETHER</span><h3 id="sf-people-modal-title">People worth meeting<span>.</span></h3><p>Take a moment to explore these members before following.</p></div><button type="button" onClick={()=>setOpen(false)} aria-label="Close people suggestions"><X size={18}/></button></header><div className="sf-modal-people">{people.slice(0,4).map(person=><article className="sf-modal-person" key={person.id}><Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} onClick={()=>setOpen(false)} className="sf-person-main"><span className="sf-person-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials(person)}</span><span className="sf-person-copy"><b>{person.full_name||"SEMAJE member"}</b><small>@{person.username||"member"}</small>{person.suggestion_reason?<em>{person.suggestion_reason}</em>:null}{person.headline?<em>{person.headline}</em>:null}{person.bio?<em>{person.bio}</em>:null}</span></Link><button type="button" onClick={()=>toggleFollow(person)} disabled={!connectionAvailable||busy.includes(person.id)} className={following.includes(person.id)?"is-following":""}>{following.includes(person.id)?<><Check size={13}/> Following</>:<><UserPlus size={13}/> Follow</>}</button></article>)}</div><footer><span>Profiles let you learn more before deciding to follow.</span><Link href="/app/connect" onClick={()=>setOpen(false)}>Explore everyone <ArrowUpRight size={14}/></Link></footer></section></div>:null}
  </section>;
}
