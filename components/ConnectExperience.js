"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search, UserPlus, Users, X, House, Compass, UserRound, Settings, Clapperboard } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function initials(person) {
  return (person.full_name || person.username || "S").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
}
function PersonCard({ person, following, busy, onToggle }) {
  return <article className="connect-person-card">
    <div className="connect-person-top">
      <Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} className="connect-person-avatar-link"><div className="connect-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:<span>{initials(person)}</span>}</div></Link>
      <div className="connect-person-identity"><Link href={"/app/members/"+encodeURIComponent(person.username||person.id)}><h3>{person.full_name||person.username||"SEMAJE member"}</h3></Link><span>@{person.username||"member"}</span></div>
    </div>
    {person.headline?<p className="connect-person-headline">{person.headline}</p>:null}
    <p className="connect-person-bio">{person.bio||"A member of the SEMAJE community."}</p>
    <div className="connect-person-meta">{person.location||"On SEMAJE"}</div>
    <button type="button" className={following?"connect-follow-button following":"connect-follow-button"} disabled={busy} onClick={()=>onToggle(person)}>{following?<><Check size={14}/> Following</>:<><UserPlus size={14}/> Follow</>}</button>
  </article>;
}

export default function ConnectExperience({ userId, initialPeople=[], initialFollowingIds=[], connectionAvailable=true }) {
  const [supabase]=useState(()=>createClient());
  const [people,setPeople]=useState(initialPeople);
  const [followingIds,setFollowingIds]=useState(initialFollowingIds);
  const [query,setQuery]=useState("");
  const [loadingSearch,setLoadingSearch]=useState(false);
  const [searchError,setSearchError]=useState("");
  const [busyIds,setBusyIds]=useState([]);
  const [notice,setNotice]=useState("");
  const [peopleModalOpen,setPeopleModalOpen]=useState(false);

  useEffect(()=>{
    if(!peopleModalOpen)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const close=e=>{if(e.key==="Escape")setPeopleModalOpen(false)};
    window.addEventListener("keydown",close);
    return ()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",close)};
  },[peopleModalOpen]);

  useEffect(()=>{
    const term=query.trim();
    if(!term){setPeople(initialPeople);setSearchError("");setLoadingSearch(false);return}
    let active=true;
    const timer=setTimeout(async()=>{
      setLoadingSearch(true);setSearchError("");
      const pattern="%"+term+"%";
      const [names,usernames]=await Promise.all([
        supabase.from("profiles").select("id,full_name,username,headline,bio,avatar_url,location").neq("id",userId).ilike("full_name",pattern).order("created_at",{ascending:false}).limit(40),
        supabase.from("profiles").select("id,full_name,username,headline,bio,avatar_url,location").neq("id",userId).ilike("username",pattern).order("created_at",{ascending:false}).limit(40)
      ]);
      if(!active)return;
      if(names.error||usernames.error)setSearchError("Search could not be completed. Please try again.");
      else setPeople([...new Map([...(names.data||[]),...(usernames.data||[])].map(person=>[person.id,person])).values()]);
      setLoadingSearch(false);
    },220);
    return ()=>{active=false;clearTimeout(timer)};
  },[query,initialPeople,supabase,userId]);

  const visiblePeople=useMemo(()=>people,[people]);
  async function toggleFollow(person){
    if(!connectionAvailable||busyIds.includes(person.id))return;
    const following=followingIds.includes(person.id);
    setBusyIds(current=>[...current,person.id]);setNotice("");
    const result=following
      ? await supabase.from("semaje_follows").delete().eq("follower_id",userId).eq("following_id",person.id)
      : await supabase.from("semaje_follows").insert({follower_id:userId,following_id:person.id});
    if(result.error)setNotice("That didn't go through. Please try again.");
    else if(following){setFollowingIds(current=>current.filter(id=>id!==person.id));setNotice("Removed from your circle.");}
    else{setFollowingIds(current=>[...current,person.id]);setNotice("Added to your circle.");}
    setBusyIds(current=>current.filter(id=>id!==person.id));
  }

  return <main className="connect-page connect-page-rebuilt">
    <header className="sh-global-header"><div className="sh-global-header-inner">
      <Link href="/app" className="sh-global-brand"><span className="sh-logo-mark">s<span>.</span></span><b>semaje</b></Link>
      <nav className="sh-global-nav" aria-label="Main navigation">
        <Link href="/app"><House size={16}/>Home</Link><Link href="/app/discover"><Compass size={16}/>Discover</Link><Link href="/app/connect" className="active" aria-current="page"><Users size={16}/>Connect</Link><Link href="/app/circle"><UserRound size={16}/>My Circle</Link><Link href="/app/pings"><Clapperboard size={16}/>Pings</Link>
      </nav>
      <div className="sh-global-actions"><button type="button" className="sh-story-trigger" onClick={()=>{setQuery("");setPeopleModalOpen(true)}}><Search size={15}/> Find people</button><Link href="/app/settings" className="sh-global-settings" aria-label="Settings"><Settings size={17}/></Link></div>
    </div></header>

    <section className="connect-hero connect-hero-rebuilt">
      <div className="connect-hero-copy"><span className="connect-kicker"><i/> PEOPLE MAKE THE JOURNEY</span><h1>Find people.<br/><em>Find possibility.</em></h1><p>Discover people with ideas, skills and experiences worth learning from. Follow the journeys that interest you.</p><button type="button" className="connect-primary-action" onClick={()=>{setQuery("");setPeopleModalOpen(true)}}>Discover people <ArrowUpRight size={16}/></button></div>
      <div className="connect-hero-stat"><span>YOUR CIRCLE</span><strong>{followingIds.length.toLocaleString()}</strong><small>people you follow</small><button type="button" onClick={()=>window.location.href="/app/circle"}>View your circle <ArrowUpRight size={14}/></button></div>
    </section>

    <section className="connect-discovery connect-discovery-rebuilt">
      <div className="connect-section-heading"><div><span className="connect-overline">A GOOD PLACE TO START</span><h2>People to <em>discover.</em></h2><p>Browse members or search for someone by name or username.</p></div><button type="button" className="connect-open-finder" onClick={()=>setPeopleModalOpen(true)}><Search size={15}/> Open people finder</button></div>
      <label className="connect-search connect-search-rebuilt"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search people by name or username…" aria-label="Search people"/>{query?<button type="button" onClick={()=>setQuery("")} aria-label="Clear search"><X size={15}/></button>:null}</label>
      {!connectionAvailable?<div className="connect-setup-notice"><b>Following is not ready yet.</b><p>Run the Connect SQL migration in your Supabase project to enable following.</p></div>:null}
      {notice?<p className="connect-feedback" role="status">{notice}</p>:null}
      {searchError?<p className="connect-feedback connect-feedback-error" role="alert">{searchError}</p>:null}
      {loadingSearch?<div className="connect-loading">Searching members…</div>:null}
      {!loadingSearch&&visiblePeople.length?<div className="connect-people-grid">{visiblePeople.map(person=><PersonCard key={person.id} person={person} following={followingIds.includes(person.id)} busy={busyIds.includes(person.id)} onToggle={toggleFollow}/>)}</div>:null}
      {!loadingSearch&&!visiblePeople.length?<div className="connect-empty"><span>✳</span><h3>No people found</h3><p>Try a different name or username. You can also clear the search to browse members.</p><button type="button" onClick={()=>setQuery("")}>Clear search</button></div>:null}
    </section>

    {peopleModalOpen?<div className="connect-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setPeopleModalOpen(false)}}><section className="connect-people-modal" role="dialog" aria-modal="true" aria-labelledby="connect-modal-title">
      <header className="connect-modal-header"><div><span className="connect-overline">SEMAJE MEMBER DIRECTORY</span><h2 id="connect-modal-title">Who would you like to <em>meet?</em></h2><p>Search members, open their profiles or follow them to add them to your circle.</p></div><button type="button" className="connect-modal-close" onClick={()=>setPeopleModalOpen(false)} aria-label="Close people finder"><X size={19}/></button></header>
      <label className="connect-modal-search"><Search size={17}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Type a name or username…" aria-label="Search member directory"/>{query?<button type="button" onClick={()=>setQuery("")} aria-label="Clear search"><X size={15}/></button>:null}</label>
      <div className="connect-modal-results-head"><span>MEMBERS</span><span>{loadingSearch?"SEARCHING…":visiblePeople.length+" RESULTS"}</span></div>
      <div className="connect-modal-results">
        {loadingSearch?<div className="connect-modal-empty">Searching members…</div>:null}
        {!loadingSearch&&visiblePeople.map(person=><article className="connect-modal-person" key={person.id}><Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} className="connect-modal-person-main" onClick={()=>setPeopleModalOpen(false)}><span className="connect-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:<span>{initials(person)}</span>}</span><span className="connect-modal-person-copy"><b>{person.full_name||person.username||"SEMAJE member"}</b><small>@{person.username||"member"}{person.location?" · "+person.location:""}</small><span>{person.headline||person.bio||"A SEMAJE member"}</span></span></Link><button type="button" className={followingIds.includes(person.id)?"connect-follow-button following":"connect-follow-button"} disabled={!connectionAvailable||busyIds.includes(person.id)} onClick={()=>toggleFollow(person)}>{followingIds.includes(person.id)?<><Check size={13}/> Following</>:<><UserPlus size={13}/> Follow</>}</button></article>)}
        {!loadingSearch&&!visiblePeople.length?<div className="connect-modal-empty"><span>✳</span><b>No matches yet</b><p>Try another name or username.</p></div>:null}
      </div>
      <footer className="connect-modal-footer"><span>Connections grow one conversation at a time.</span><button type="button" onClick={()=>setPeopleModalOpen(false)}>Done</button></footer>
    </section></div>:null}
    <nav className="sh-home-mobile-nav" aria-label="Mobile navigation"><Link href="/app"><House size={18}/><span>Home</span></Link><Link href="/app/discover"><Compass size={18}/><span>Discover</span></Link><Link href="/app/connect"><Users size={18}/><span>Connect</span></Link><Link href="/app/circle"><UserRound size={18}/><span>Circle</span></Link><Link href="/app/settings"><Settings size={18}/><span>Settings</span></Link></nav>
  </main>;
}
