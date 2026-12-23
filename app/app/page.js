import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
export const metadata = { title: "Your space | SEMAJE" };
export default async function AppHomePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name, username, bio, avatar_url, avatar_preset, headline").eq("id", user.id).maybeSingle();
  const { data: growthProfile } = await supabase.from("profile_private").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!growthProfile) redirect("/app/onboarding");
  const name = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "there";
  return <main className="app-home">
    <header className="app-home-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><nav className="app-header-actions"><Link className="app-profile-link" href="/app/profile">Edit your profile ↗</Link><SignOutButton /></nav></header>
    <section className="app-home-content">
      <span className="eyebrow"><span className="eyebrow-dot" /> YOUR SEMAJE SPACE</span>
      <h1>Good to have<br /><em>you here, {name}.</em></h1>
      <p>Your world starts with you. Tell SEMAJE what matters to you, what you want to learn and where you hope to go.</p>
      <div className="app-account-card"><div className="app-account-avatar">{profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : name.slice(0,1).toUpperCase()}</div><div><strong>{name}</strong><span>{user.email}</span><small>{profile?.username ? `@${profile.username}` : "Your identity is waiting to take shape"}</small></div><span className="app-account-status">ACCOUNT ACTIVE</span></div>
      <Link href="/app/profile" className="app-growth-card"><div><span>YOUR IDENTITY, YOUR JOURNEY</span><h2>Build a profile that grows with you.</h2><p>Share what you're interested in, set goals and keep track of what you're becoming.</p><b>Continue your profile <span>↗</span></b></div><div className="growth-orbit"><i>✳</i><span>YOU</span><b>✦</b></div></Link>
    </section>
  </main>;
}
