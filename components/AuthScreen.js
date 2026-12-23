"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, Sparkles } from "lucide-react";

export default function AuthScreen({ mode }) {
  const isSignup = mode === "signup";
  const [notice, setNotice] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setNotice("Your form is ready. Account access will be enabled when we connect the backend in the next build stage.");
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />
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
          {!isSignup && <div className="auth-forgot"><label className="remember"><input type="checkbox" /> Remember me</label><span>Password recovery will be available soon.</span></div>}
          <button className="button button-dark auth-submit" type="submit">{isSignup ? "Create account" : "Log in"} <ArrowRight size={17} /></button>
          {notice && <p className="auth-notice" role="status">{notice}</p>}
        </form>
        <p className="auth-switch">{isSignup ? "Already have an account?" : "New around here?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
        <div className="auth-footnote"><span>✳</span> CONNECT. GROW. MAKE IT HAPPEN.</div>
      </section>
    </main>
  );
}
