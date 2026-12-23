"use client";
import {useState} from "react";
import Link from "next/link";
import {House,Compass,Users,UserRound,Settings,Clapperboard,ShieldCheck,LockKeyhole,UserCircle,Mail,ArrowUpRight,CheckCircle2} from "lucide-react";
import {createClient} from "@/lib/supabase/client";
export default function SettingsExperience({email,profile}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function sendReset(){
  setBusy(true);setMessage("");setError("");
  const {error}=await createClient().auth.resetPasswordForEmail(email);
  if(error)setError(error.message);else setMessage("Password reset instructions have been sent to "+email+".");
  setBusy(false);
 }
 return <main className="settings-page">
  <header className="sh-global-header"><div className="sh-global-header-inner">
   <Link href="/app" className="sh-global-brand"><span className="sh-logo-mark">s<span>.</span></span><b>semaje</b></Link>
   <nav className="sh-global-nav" aria-label="Main navigation"><Link href="/app"><House size={16}/>Home</Link><Link href="/app/discover"><Compass size={16}/>Discover</Link><Link href="/app/connect"><Users size={16}/>Connect</Link><Link href="/app/circle"><UserRound size={16}/>My Circle</Link><Link href="/app/pings"><Clapperboard size={16}/>Pings</Link></nav>
   <div className="sh-global-actions"><span className="settings-current"><Settings size={17}/></span></div>
  </div></header>
  <section className="settings-content">
   <div className="settings-intro"><span>YOUR ACCOUNT</span><h1>Settings<span>.</span></h1><p>Keep your account details up to date and your access secure.</p></div>
   <div className="settings-layout">
    <aside className="settings-nav"><a className="active" href="#account"><UserCircle size={16}/>Account</a><a href="#profile"><UserCircle size={16}/>Profile</a><a href="#security"><LockKeyhole size={16}/>Security</a><a href="#privacy"><ShieldCheck size={16}/>Privacy</a></aside>
    <div className="settings-sections">
     <section className="settings-card" id="account"><div className="settings-card-icon"><Mail size={18}/></div><div className="settings-card-copy"><span>ACCOUNT DETAILS</span><h2>Your sign-in email</h2><p>{email}</p><small>This address is used for account access and important account messages.</small></div></section>
     <section className="settings-card" id="profile"><div className="settings-card-icon"><UserCircle size={18}/></div><div className="settings-card-copy"><span>PUBLIC IDENTITY</span><h2>{profile.full_name||"Your profile"}</h2><p>{profile.username?"@"+profile.username:"Choose a username to make your profile easier to find."}</p><small>Your public profile helps people recognise you across SEMAJE.</small><Link href="/app/profile">Edit your profile <ArrowUpRight size={14}/></Link></div></section>
     <section className="settings-card" id="security"><div className="settings-card-icon"><LockKeyhole size={18}/></div><div className="settings-card-copy"><span>ACCOUNT SECURITY</span><h2>Change your password</h2><p>We’ll send a secure password-reset link to your sign-in email.</p><button type="button" onClick={sendReset} disabled={busy}>{busy?"Sending…":"Send password reset link"} <ArrowUpRight size={14}/></button>{message?<small className="settings-success"><CheckCircle2 size={14}/>{message}</small>:null}{error?<small className="settings-error">{error}</small>:null}</div></section>
     <section className="settings-card" id="privacy"><div className="settings-card-icon"><ShieldCheck size={18}/></div><div className="settings-card-copy"><span>YOUR PRIVACY</span><h2>You choose what you share.</h2><p>Your growth details are private. Your public profile contains the identity information you choose to publish.</p><small>Review your profile before sharing it with the wider community.</small><Link href="/app/profile">Review profile details <ArrowUpRight size={14}/></Link></div></section>
    </div>
   </div>
  </section>
  <nav className="sh-home-mobile-nav"><Link href="/app"><House size={18}/><span>Home</span></Link><Link href="/app/discover"><Compass size={18}/><span>Discover</span></Link><Link href="/app/connect"><Users size={18}/><span>Connect</span></Link><Link href="/app/circle"><UserRound size={18}/><span>Circle</span></Link><Link href="/app/settings"><Settings size={18}/><span>Settings</span></Link></nav>
 </main>;
}
