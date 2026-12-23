"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, MapPin, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function initials(person){return (person.full_name||"S").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();}
function dateLabel(value){return new Date(value).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});}

export default function MemberProfileExperience({person,currentUserId,isSelf,isFollowing,followers,following,posts,pings,cards,followsAvailable}){
  const [active,setActive]=useState(isFollowing),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  async function toggleFollow(){
    if(!followsAvailable||busy||isSelf)return;
    setBusy(true);setNotice("");
    const supabase=createClient();
    const result=active
      ? await supabase.from("semaje_follows").delete().eq("follower_id",currentUserId).eq("following_id",person.id)
      : await supabase.from("semaje_follows").insert({follower_id:currentUserId,following_id:person.id});
    if(result.error)setNotice("We couldn't update your connection. Please try again.");
    else setActive(!active);
    setBusy(false);
  }
  const total=posts.length+pings.length+cards.length;
  return <main className="member-page">
    <header className="member-topbar"><Link href="/app" className="member-brand">s<span>.</span> semaje</Link><Link href="/app/connect" className="member-back"><ArrowLeft size={15}/> Back to people</Link></header>
    <div className="member-wrap">
      <section className="member-hero">
        <div className="member-cover"><span>MAKE ROOM FOR WHAT&apos;S NEXT.</span><i>✳</i></div>
        <div className="member-identity">
          <div className="member-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials(person)}</div>
          <div className="member-name"><h1>{person.full_name||person.username}</h1><span>@{person.username||"member"}</span></div>
          {isSelf?<Link className="member-action" href="/app/profile">Edit your profile <ArrowUpRight size={14}/></Link>:<button className={"member-action "+(active?"following":"")} onClick={toggleFollow} disabled={busy||!followsAvailable}>{active?<><Check size={15}/> Following</>:<><UserPlus size={15}/> Follow</>}</button>}
        </div>
        {person.headline?<p className="member-headline">{person.headline}</p>:null}
        {person.bio?<p className="member-bio">{person.bio}</p>:<p className="member-bio muted">A member of the SEMAJE community.</p>}
        <div className="member-meta">{person.location?<span><MapPin size={14}/>{person.location}</span>:null}{person.languages?.length?<span>{person.languages.join(" · ")}</span>:null}<span>On SEMAJE since {dateLabel(person.created_at)}</span></div>
        <div className="member-stats"><div><b>{followers}</b><span>Followers</span></div><div><b>{following}</b><span>Following</span></div><div><b>{total}</b><span>Recent shares</span></div></div>
        {notice?<p className="member-notice" role="status">{notice}</p>:null}
        {!followsAvailable?<p className="member-notice">Following is not available until the Connect database migration is applied.</p>:null}
      </section>
      <section className="member-activity">
        <div className="member-section-title"><span>THEIR SEMAJE JOURNEY</span><h2>What they&apos;ve shared<span>.</span></h2><p>Public contributions from this member.</p></div>
        {total===0?<div className="member-empty"><span>✳</span><h3>Their story is still unfolding.</h3><p>There are no public contributions to show here yet.</p></div>:null}
        {posts.length?<div className="member-posts">{posts.map(post=><article className="member-post" key={post.id}><span className="member-kind">{post.kind==="progress"?"SMALL WIN":post.kind.toUpperCase()}</span><p>{post.body}</p>{post.media_url?<img src={post.media_url} alt="Shared by member"/>:null}<small>{dateLabel(post.created_at)}</small></article>)}</div>:null}
        {pings.length?<div className="member-content-group"><h3>Pings <span>{pings.length}</span></h3><div className="member-ping-list">{pings.map(ping=><Link key={ping.id} href={"/app/pings/"+ping.id}><span>▶</span><b>{ping.caption||"A Ping"}</b><small>{dateLabel(ping.created_at)}</small></Link>)}</div></div>:null}
        {cards.length?<div className="member-content-group"><h3>Sema Cards <span>{cards.length}</span></h3><div className="member-card-list">{cards.map(card=><article key={card.id} className={"member-sema-card theme-"+(card.theme||"midnight")}><p>{card.body}</p><small>{dateLabel(card.created_at)}</small></article>)}</div></div>:null}
      </section>
    </div>
  </main>;
}
