import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
export const metadata = { title: "Your space | SEMAJE" };
export default async function AppHomePage() {
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user) redirect("/login");
 const [{data:profile},{data:growth}]=await Promise.all([
  supabase.from("profiles").select("full_name,username,avatar_url").eq("id",user.id).maybeSingle(),
  supabase.from("profile_private").select("interests,goals,skills,aspirations,onboarding_completed").eq("user_id",user.id).maybeSingle()
 ]);
 if(!growth||!growth.onboarding_completed) redirect("/app/onboarding");
 const name=profile?.full_name||user.user_metadata?.full_name||user.email?.split("@")[0]||"there";
 const firstName=name.trim().split(" ")[0], interests=growth.interests||[], skills=growth.skills||[];
 return <main className="app-home">
  <header className="app-home-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><nav className="app-header-actions"><Link className="app-profile-link" href="/app/discover">Discover ↗</Link><Link className="app-profile-link" href="/app/connect">Connect ↗</Link><Link className="app-profile-link" href="/app/profile">Your profile ↗</Link><SignOutButton /></nav></header>
  <section className="home-welcome"><div className="home-welcome-copy"><span className="eyebrow"><span className="eyebrow-dot"/> YOUR SEMAJE SPACE</span><h1>Good to have<br/><em>you here, {firstName}.</em></h1><p>There is room here for every side of you — the things you love, the things you are learning, and the people you have yet to meet.</p><Link href="/app/profile" className="home-primary-action">Shape your profile <span>↗</span></Link></div>
   <div className="home-identity-art" aria-hidden="true"><div className="home-art-ring"/><div className="home-art-ring ring-two"/><div className="home-art-core">{profile?.avatar_url?<img src={profile.avatar_url} alt=""/>:name.slice(0,1).toUpperCase()}</div><i>✳</i><b>✦</b><small>THIS IS YOUR SPACE</small></div></section>
  <section className="home-personal"><div className="home-section-heading"><div><span>YOUR WORLD, IN A FEW WORDS</span><h2>What makes you <em>you.</em></h2></div><Link href="/app/profile">Edit your story ↗</Link></div>
   <div className="home-personal-grid"><article className="home-personal-card"><span>WHAT YOU ARE INTO</span><div className="home-tag-list">{interests.length?interests.slice(0,8).map(x=><i key={x}>{x}</i>):<p>Add interests to shape what you discover here.</p>}</div></article>
    <article className="home-personal-card"><span>SKILLS AND CURIOSITIES</span><div className="home-tag-list">{skills.length?skills.slice(0,8).map(x=><i key={x}>{x}</i>):<p>Add the things you can do — and want to learn.</p>}</div></article>
    <article className="home-personal-card home-goal-card"><span>WHAT IS NEXT FOR YOU</span><p>{growth.goals||growth.aspirations||"Every journey starts with a direction. Add a goal whenever you are ready."}</p></article></div></section>
  <section className="home-next"><div className="home-section-heading"><div><span>SMALL STEPS. OPEN POSSIBILITIES.</span><h2>Your next <em>chapter.</em></h2></div></div><div className="home-start-grid">
   <article className="home-start-card lavender"><span>01</span><h3>Shape your identity</h3><p>Keep your profile current as your interests and ambitions evolve.</p><Link href="/app/profile">Open your profile ↗</Link></article>
   <article className="home-start-card lime"><span>02</span><h3>Bring your curiosity</h3><p>Your interests will help shape the conversations, learning and communities you discover.</p><Link href="/app/profile">Explore your interests ↗</Link></article>
   <article className="home-start-card peach"><span>03</span><h3>Make your next move</h3><p>Turn a goal into a small, practical next step. Your journey can grow one decision at a time.</p><Link href="/app/profile">Set a direction ↗</Link></article>
  </div></section><footer className="home-footer"><Link href="/" className="brand">semaje</Link><span>MAKE ROOM FOR WHAT IS NEXT.</span></footer>
 </main>;
}
