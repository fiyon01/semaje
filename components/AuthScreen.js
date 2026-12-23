"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AuthScreen({ mode }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(""); setError(""); setBusy(true);
    try {
      const values = new FormData(event.currentTarget);
      const email = String(values.get("email") || "").trim();
      const password = String(values.get("password") || "");
      const supabase = createClient();
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email, password,
          options: {
            data: { full_name: String(values.get("name") || "").trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/app/onboarding`,
          },
        });
        if (authError) throw authError;
        if (data.session) { router.push("/app/onboarding"); router.refresh(); }
        else setNotice("Account created. Check your email for the confirmation link, then return to log in.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        router.push("/app"); router.refresh();
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="auth-page">
    <div className="auth-decoration auth-decoration-one" /><div className="auth-decoration auth-decoration-two" />
    <Link href="/" className="auth-back"><ArrowLeft size={16} /> Back to Semaje</Link>
    <section className="auth-card">
      <Link href="/" className="brand auth-brand"><span className="brand-mark">s<span>.</span></span><span>semaje</span></Link>
      <div className="auth-symbol"><Sparkles size={22} /></div>
      <span className="eyebrow"><span className="eyebrow-dot" /> {isSignup ? "YOUR NEXT CHAPTER" : "GOOD TO SEE YOU AGAIN"}</span>
      <h1>{isSignup ? <>Make room<br /><em>for more.</em></> : <>Welcome<br /><em>back.</em></>}</h1>
      <p className="auth-intro">{isSignup ? "One account. A whole world of people, ideas and possibilities." : "Pick up where you left off. Your Semaje world is waiting."}</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        {isSignup && <label>Your name<input name="name" type="text" autoComplete="name" placeholder="What should we call you?" required /></label>}
        <label>Email address<span className="auth-input-wrap"><Mail size={16} /><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></span></label>
        <label>Password<span className="auth-input-wrap"><LockKeyhole size={16} /><input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} placeholder="At least 8 characters" minLength={8} required /></span></label>
        {isSignup && <p className="auth-terms">By continuing, you agree to use Semaje respectfully and help keep the community welcoming.</p>}
        <button className="button button-dark auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : isSignup ? "Create account" : "Log in"} <ArrowRight size={17} /></button>
        {error && <p className="auth-notice auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-notice" role="status">{notice}</p>}
      </form>
      <p className="auth-switch">{isSignup ? "Already have an account?" : "New around here?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
      <div className="auth-footnote"><span>✳</span> CONNECT. GROW. MAKE IT HAPPEN.</div>
    </section>
  </main>;
}
