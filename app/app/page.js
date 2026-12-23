import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
export const metadata = { title: "Your space | SEMAJE" };
export default async function AppHomePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name, username, bio, avatar_url").eq("id", user.id).maybeSingle();
  const name = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "there";
  return <main className="app-home">
    <header className="app-home-header"><Link href="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link><SignOutButton /></header>
    <section className="app-home-content">
      <span className="eyebrow"><span className="eyebrow-dot" /> YOUR SEMAJE SPACE</span>
      <h1>Good to have<br /><em>you here, {name}.</em></h1>
      <p>Your account is connected. This is the starting point for your Semaje world.</p>
      <div className="app-account-card"><div className="app-account-avatar">{name.slice(0,1).toUpperCase()}</div><div><strong>{name}</strong><span>{user.email}</span><small>{profile?.username ? `@${profile.username}` : "Profile setup is our next step"}</small></div><span className="app-account-status">ACCOUNT ACTIVE</span></div>
      <div className="app-next-card"><span>UP NEXT</span><h2>Make your profile yours.</h2><p>We'll build your profile editor, interests and account settings next.</p></div>
    </section>
  </main>;
}
