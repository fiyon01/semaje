"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, UserPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function initials(person) {
  return (person.full_name || person.username || "S").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
}

export default function PeopleSuggestions({ people = [], currentUserId }) {
  const [following,setFollowing] = useState([]);
  const [busy,setBusy] = useState([]);
  const [notice,setNotice] = useState("");

  async function toggleFollow(person) {
    if (busy.includes(person.id)) return;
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
      <Link href="/app/connect">Discover all <ArrowUpRight size={14}/></Link>
    </div>
    <div className="sf-people-row">
      {people.slice(0,4).map(person=><article className="sf-person-mini" key={person.id}>
        <Link href={person.username?"/app/members/"+encodeURIComponent(person.username):"/app/connect"} className="sf-person-main">
          <span className="sf-person-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials(person)}</span>
          <span className="sf-person-copy"><b>{person.full_name||"SEMAJE member"}</b><small>@{person.username||"member"}</small>{person.headline?<em>{person.headline}</em>:null}</span>
        </Link>
        <button type="button" onClick={()=>toggleFollow(person)} disabled={busy.includes(person.id)} className={following.includes(person.id)?"is-following":""}>
          {following.includes(person.id)?<><Check size={13}/> Following</>:<><UserPlus size={13}/> Follow</>}
        </button>
      </article>)}
    </div>
    {notice?<p className="sf-people-notice" role="status">{notice}</p>:null}
  </section>;
}
