"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

function initials(name="S") { return name.trim().split(/\\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase(); }
export default function ConnectDirectory({ members=[], myInterests=[] }) {
  const [query,setQuery]=useState("");
  const [interest,setInterest]=useState("All");
  const interests=[...new Set(members.flatMap(person=>person.interests||[]))].sort((a,b)=>a.localeCompare(b));
  const visible=useMemo(()=>members.filter(person=>{
    const text=[person.full_name,person.username,person.headline,person.bio,person.location,...(person.interests||[])].join(" ").toLowerCase();
    return (!query.trim()||text.includes(query.trim().toLowerCase()))&&(interest==="All"||(person.interests||[]).some(item=>item.toLowerCase()===interest.toLowerCase()));
  }),[members,query,interest]);
  return <main className="connect-page">
    <header className="app-home-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><nav className="app-header-actions"><Link className="app-profile-link" href="/app">Your space</Link><Link className="app-profile-link" href="/app/discover">Discover ↗</Link><Link className="app-profile-link" href="/app/profile">Your profile ↗</Link></nav></header>
    <section className="connect-hero"><div><span className="eyebrow"><span className="eyebrow-dot"/> PEOPLE MAKE THE PLACE</span><h1>Find your<br/><em>kind of people.</em></h1><p>Discover people with interests, ideas and ambitions that cross paths with yours. Start with a profile; let the conversation follow.</p></div><div className="connect-art" aria-hidden="true"><span>✳</span><i>YOU</i><b>OTHERS</b><small>BETTER TOGETHER</small></div></section>
    <section className="connect-content">
      {myInterests.length>0&&<div className="connect-personal-note"><span>YOUR INTERESTS</span><p>{myInterests.slice(0,5).join(" · ")}</p></div>}
      <div className="connect-heading"><div><span>THE SEMAJE COMMUNITY</span><h2>People to <em>get to know.</em></h2><p>Search by name, username, interests or what someone is working towards.</p></div><label className="connect-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search people…" aria-label="Search members"/>{query&&<button onClick={()=>setQuery("")} aria-label="Clear search">×</button>}</label></div>
      {interests.length>0&&<div className="connect-filters" aria-label="Filter by interest"><button className={interest==="All"?"active":""} onClick={()=>setInterest("All")}>Everyone</button>{interests.slice(0,12).map(item=><button key={item} className={interest===item?"active":""} onClick={()=>setInterest(interest===item?"All":item)}>{item}</button>)}</div>}
      {visible.length>0?<div className="connect-grid">{visible.map(person=>{
        const shared=(person.interests||[]).filter(item=>myInterests.some(mine=>mine.toLowerCase()===item.toLowerCase()));
        return <article className="connect-card" key={person.id}>
          <div className="connect-card-top"><div className="connect-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials(person.full_name||person.username)}</div><span>SEMAJE MEMBER</span></div>
          <h3>{person.full_name||person.username}</h3><p className="connect-handle">@{person.username}</p>
          {person.headline&&<p className="connect-headline">{person.headline}</p>}
          {person.bio&&<p className="connect-bio">{person.bio}</p>}
          {person.location&&<p className="connect-location">⌖ {person.location}</p>}
          <div className="connect-tags">{(person.interests||[]).slice(0,3).map(item=><span key={item}>{item}</span>)}</div>
          {shared.length>0&&<p className="connect-shared">You both like {shared.slice(0,2).join(" and ")}</p>}
          <Link className="connect-view-link" href={"/app/people/"+encodeURIComponent(person.username)}>View profile <span>↗</span></Link>
        </article>;
      })}</div>:<div className="connect-empty"><span>✳</span><h3>{members.length?"No matches just yet.":"Your community is taking shape."}</h3><p>{members.length?"Try another name or interest.":"When other people join SEMAJE and create a public profile, you’ll find them here. Invite someone you know to be among the first."}</p>{(query||interest!=="All")&&<button onClick={()=>{setQuery("");setInterest("All")}}>Clear search</button>}</div>}
      <div className="connect-note"><span>✳</span><p><b>Good connections start with a little curiosity.</b> Only public profile information appears here. Personal goals and private growth details stay yours.</p></div>
    </section><footer className="home-footer"><Link href="/app" className="brand">semaje</Link><span>GOOD THINGS HAPPEN WHEN PEOPLE CONNECT.</span></footer>
  </main>;
}