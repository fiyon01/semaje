import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";

export const metadata = { title: "Home | SEMAJE" };

export default async function AppHomePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: profile }, { data: growth }] = await Promise.all([
    supabase.from("profiles").select("full_name,username,avatar_url,public_interests").eq("id", user.id).maybeSingle(),
    supabase.from("profile_private").select("interests,goals,skills,aspirations,onboarding_completed").eq("user_id", user.id).maybeSingle()
  ]);
  if (!growth || !growth.onboarding_completed) redirect("/app/onboarding");

  const name = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "there";
  const firstName = name.trim().split(/\s+/)[0];
  const interests = growth.interests || [];
  const skills = growth.skills || [];
  const goal = growth.goals || growth.aspirations || "";

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand dashboard-brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link>
        <span className="dashboard-nav-label">YOUR SPACE</span>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <Link href="/app" className="active"><span>⌂</span> Home</Link>
          <Link href="/app/discover"><span>✳</span> Discover</Link>
          <Link href="/app/connect"><span>◎</span> Connect</Link>
          <Link href="/app/profile"><span>◉</span> My profile</Link>
        </nav>
        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-sidebar-note"><span>✦</span><b>There’s more to you.</b><p>Make room for every interest, idea and connection.</p></div>
          <SignOutButton />
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div><span className="dashboard-breadcrumb">YOUR SPACE <i>/</i> HOME</span><span className="dashboard-mobile-brand">semaje<span>.</span></span></div>
          <div className="dashboard-top-actions"><Link href="/app/profile" className="dashboard-avatar" aria-label="Open your profile">{profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : firstName.slice(0,1).toUpperCase()}</Link></div>
        </header>

        <section className="dashboard-hero">
          <div className="dashboard-hero-copy">
            <span className="dashboard-kicker"><i /> A SPACE THAT GROWS WITH YOU</span>
            <h1>Good morning,<br/><em>{firstName}.</em></h1>
            <p>Your interests can lead somewhere. A new idea, a useful skill, a good conversation. What would you like to explore today?</p>
            <div className="dashboard-hero-actions">
              <Link href="/app/discover" className="dashboard-primary">Explore SEMAJE <span>↗</span></Link>
              <Link href="/app/connect" className="dashboard-secondary">Meet people <span>→</span></Link>
            </div>
          </div>
          <div className="dashboard-hero-art" aria-hidden="true">
            <div className="dashboard-art-orbit orbit-a" /><div className="dashboard-art-orbit orbit-b" />
            <div className="dashboard-art-sun">✳</div>
            <div className="dashboard-art-word">YOUR<br/><em>world.</em></div>
            <span className="dashboard-art-tag tag-one">IDEAS ↗</span><span className="dashboard-art-tag tag-two">PEOPLE ✦</span><span className="dashboard-art-tag tag-three">POSSIBILITY</span>
          </div>
          <div className="dashboard-hero-index"><span>01</span><i /> A PLACE TO BEGIN</div>
        </section>

        <section className="dashboard-section dashboard-start">
          <div className="dashboard-section-head"><div><span className="dashboard-overline">FIND YOUR WAY IN</span><h2>What would you like to do?</h2></div><span className="dashboard-section-aside">YOUR NEXT STEP</span></div>
          <div className="dashboard-action-grid">
            <Link href="/app/discover" className="dashboard-action-card action-discover"><span className="dashboard-action-icon">✳</span><span className="dashboard-card-index">01 / EXPLORE</span><h3>Find something<br/><em>interesting.</em></h3><p>Follow your curiosity into ideas, interests and new skills.</p><b>Discover <span>↗</span></b><i className="action-decoration">✳</i></Link>
            <Link href="/app/connect" className="dashboard-action-card action-connect"><span className="dashboard-action-icon">◎</span><span className="dashboard-card-index">02 / CONNECT</span><h3>Find your<br/><em>people.</em></h3><p>Meet members with interests, ambitions and experiences to share.</p><b>Explore people <span>↗</span></b><i className="action-decoration">◎</i></Link>
            <Link href="/app/profile" className="dashboard-action-card action-grow"><span className="dashboard-action-icon">↗</span><span className="dashboard-card-index">03 / GROW</span><h3>Keep becoming<br/><em>yourself.</em></h3><p>Shape your identity and let your story grow as you do.</p><b>Update your profile <span>↗</span></b><i className="action-decoration">✦</i></Link>
          </div>
        </section>

        <section className="dashboard-lower-grid">
          <div className="dashboard-interest-panel">
            <div className="dashboard-section-head"><div><span className="dashboard-overline">A LITTLE BIT OF YOU</span><h2>Your interests</h2></div><Link href="/app/profile">Edit <span>↗</span></Link></div>
            {interests.length ? <><p>These are some of the things that make you curious. Let them guide what you explore.</p><div className="dashboard-interest-list">{interests.slice(0,10).map(item => <Link key={item} href={"/app/discover"}>{item}<span>↗</span></Link>)}</div></> : <div className="dashboard-empty"><p>Your interests are waiting to be added to your story.</p><Link href="/app/profile">Add your interests ↗</Link></div>}
          </div>
          <div className="dashboard-direction-panel">
            <span className="dashboard-overline">KEEP AN EYE ON WHAT MATTERS</span><div className="dashboard-direction-mark">✦</div><h2>Your direction.</h2>
            {goal ? <p className="dashboard-goal-text">{goal}</p> : <p>You don’t need to have everything figured out. Start with one thing you would like to work towards.</p>}
            <Link href="/app/profile">Shape your goals <span>↗</span></Link>
            {skills.length > 0 && <div className="dashboard-skills"><span>SKILLS & CURIOSITIES</span><div>{skills.slice(0,4).map(skill=><i key={skill}>{skill}</i>)}</div></div>}
          </div>
        </section>

        <footer className="dashboard-footer"><Link href="/" className="brand">semaje<span>.</span></Link><span>MAKE ROOM FOR WHAT’S NEXT.</span><Link href="/app/profile">Your story, your pace ↗</Link></footer>
      </div>
    </main>
  );
}
