import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
export const metadata = { title: "Member profile | SEMAJE" };
export default async function PublicPersonPage({params}) {
  const {username}=await params;
  const supabase=await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user) redirect("/login");
  const {data:person}=await supabase.from("profiles").select("id,full_name,username,headline,bio,location,languages,avatar_url").eq("username",decodeURIComponent(username)).maybeSingle();
  if(!person) notFound();
  const {data:growth}=await supabase.from("profile_private").select("interests").eq("user_id",person.id).maybeSingle();
  const name=person.full_name||person.username;
  const initials=name.trim().split(/\\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
  return <main className="public-person-page">
    <header className="app-home-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><nav className="app-header-actions"><Link className="app-profile-link" href="/app/connect">Connect</Link><Link className="app-profile-link" href="/app">Your space</Link></nav></header>
    <section className="public-person-card"><Link href="/app/connect" className="person-back">← Back to people</Link><div className="public-person-avatar">{person.avatar_url?<img src={person.avatar_url} alt=""/>:initials}</div><span className="public-person-kicker">SEMAJE MEMBER</span><h1>{name}</h1><p className="public-person-handle">@{person.username}</p>{person.headline&&<h2>{person.headline}</h2>}{person.bio&&<p className="public-person-bio">{person.bio}</p>}{person.location&&<p className="public-person-location">⌖ {person.location}</p>}
      {(growth?.interests||[]).length>0&&<div className="public-person-section"><span>INTERESTS</span><div className="public-person-tags">{growth.interests.map(item=><i key={item}>{item}</i>)}</div></div>}
      {(person.languages||[]).length>0&&<div className="public-person-section"><span>LANGUAGES</span><p>{person.languages.join(" · ")}</p></div>}
      <div className="public-person-footer"><p>Interested in connecting? Start by finding them in the SEMAJE community.</p><Link href="/app/connect">Explore more people ↗</Link></div>
    </section><footer className="home-footer"><Link href="/app" className="brand">semaje</Link><span>MAKE ROOM FOR GOOD CONNECTIONS.</span></footer>
  </main>;
}