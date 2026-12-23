"use client";

import Link from "next/link";
import { House, Compass, Users, Clapperboard, UserRound, ArrowUpRight, Search, Sparkles, Plus, MessageCircle, Bookmark, GraduationCap } from "lucide-react";
import SignOutButton from "@/components/SignOutButton";
import SemaFeed from "@/components/SemaFeed";
import PingsRail from "@/components/PingsRail";

const navigation = [
  { href: "/app", label: "Home", icon: House },
  { href: "/app/discover", label: "Discover", icon: Compass },
  { href: "/app/connect", label: "Connect", icon: Users },
  { href: "/app/pings", label: "Pings", icon: Clapperboard },
];

export default function HomeExperience({
  profile, firstName, interests = [], initialPosts, feedUnavailable,
  initialPings, pingsUnavailable, initialSemaCards, cardsUnavailable,
  currentUserId, suggestedPeople = [], connectionAvailable = true,
}) {
  const avatar = profile?.avatar_url;
  const initials = firstName?.slice(0, 1)?.toUpperCase() || "S";
  const username = profile?.username;

  return (
    <main className="semaje-home sh-redesign">
      <aside className="sh-sidebar sh-redesign-sidebar">
        <Link href="/" className="sh-wordmark"><span className="sh-logo-mark">s<span>.</span></span><span>semaje</span></Link>
        <div className="sh-redesign-nav-label">YOUR SPACE</div>
        <nav className="sh-nav sh-redesign-nav" aria-label="Main navigation">
          {navigation.map(({href,label,icon:Icon}) => <Link key={href} href={href} className={href === "/app" ? "is-current" : ""}><Icon size={18} strokeWidth={href === "/app" ? 2.2 : 1.8}/><span>{label}</span>{href === "/app" ? <i/> : null}</Link>)}
        </nav>
        <div className="sh-redesign-nav-label sh-redesign-nav-label-lower">YOUR IDENTITY</div>
        <nav className="sh-nav sh-redesign-nav">
          <Link href="/app/profile"><UserRound size={18}/><span>Your profile</span><ArrowUpRight size={13} className="sh-redesign-external"/></Link>
        </nav>
        <div className="sh-redesign-sidebar-bottom">
          <div className="sh-redesign-sidebar-note"><span>✳</span><p>Make room for what’s next.</p></div>
          <div className="sh-account-row">
            <Link href="/app/profile" className="sh-account-avatar">{avatar ? <img src={avatar} alt=""/> : initials}</Link>
            <div className="sh-account-copy"><b>{firstName}</b><span>{username ? "@"+username : "SEMAJE member"}</span></div>
            <SignOutButton/>
          </div>
        </div>
      </aside>

      <section className="sh-main sh-redesign-main">
        <header className="sh-topbar sh-redesign-topbar">
          <div className="sh-mobile-brand"><span className="sh-logo-mark">s<span>.</span></span> semaje</div>
          <div className="sh-redesign-location"><span>SEMAJE</span><i>/</i> HOME</div>
          <div className="sh-top-actions">
            <Link href="/app/discover" className="sh-search-link"><Search size={15}/><span>Explore</span><kbd>↗</kbd></Link>
            <Link href="/app/profile" className="sh-top-avatar">{avatar ? <img src={avatar} alt=""/> : initials}</Link>
          </div>
        </header>

        <div className="sh-content sh-redesign-content">
          <section className="sh-redesign-masthead">
            <div className="sh-redesign-masthead-copy">
              <span className="sh-redesign-kicker"><i/> THE CONVERSATION STARTS HERE</span>
              <h1>What’s happening<span>?</span></h1>
              <p>A place to share what you’re thinking, discover what others are saying and find people worth knowing.</p>
            </div>
            <Link href="/app/profile" className="sh-redesign-profile-link"><span className="sh-redesign-profile-avatar">{avatar ? <img src={avatar} alt=""/> : initials}</span><span><b>{firstName}</b><small>View your profile</small></span><ArrowUpRight size={15}/></Link>
          </section>

          <div className="sh-redesign-section-rule"><span>01</span><b>WATCH · READ · SHARE</b><i/></div>
          <PingsRail initialPings={initialPings || []} initialSemaCards={initialSemaCards || []} unavailable={pingsUnavailable} cardsUnavailable={cardsUnavailable} currentAuthor={profile}/>

          <div className="sh-redesign-section-rule sh-redesign-stream-rule"><span>02</span><b>THE COMMUNITY</b><i/></div>
          <SemaFeed initialPosts={initialPosts} currentUserId={currentUserId} currentAuthor={profile} feedUnavailable={feedUnavailable} suggestedPeople={suggestedPeople} connectionAvailable={connectionAvailable}/>

          <footer className="sh-redesign-footer"><span className="sh-footer-logo">semaje<span>.</span></span><span>SEMAJE — WHAT DO YOU SAY?</span><Link href="/app/connect">Meet someone new <ArrowUpRight size={13}/></Link></footer>
        </div>
      </section>

      <aside className="sh-right-rail sh-redesign-context">
        <div className="sh-redesign-context-head"><span>YOUR CONTEXT</span><span>✳</span></div>
        <section className="sh-redesign-context-block">
          <div className="sh-redesign-context-title"><span>01 / YOUR INTERESTS</span><Sparkles size={15}/></div>
          <h2>What moves<br/><em>your curiosity?</em></h2>
          {interests.length ? <div className="sh-interest-tags">{interests.slice(0,8).map(item=><span key={item}>{item}</span>)}</div> : <p className="sh-redesign-muted">Your interests help shape the conversations and people you discover.</p>}
          <Link href="/app/profile">Edit your interests <ArrowUpRight size={14}/></Link>
        </section>
        <section className="sh-redesign-context-block sh-redesign-create-block">
          <div className="sh-redesign-context-title"><span>02 / MAKE SOMETHING</span><Plus size={15}/></div>
          <h2>Your voice<br/>belongs here.</h2>
          <p>Start a conversation, share a quick moment or turn an idea into a Sema Card.</p>
          <Link href="/app/pings?create=1"><span><Clapperboard size={14}/> Create a Ping</span><ArrowUpRight size={14}/></Link>
          <Link href="/app/pings?create=card"><span><Sparkles size={14}/> Make a Sema Card</span><ArrowUpRight size={14}/></Link>
        </section>
        <section className="sh-redesign-context-links">
          <span>KEEP EXPLORING</span>
          <Link href="/app/connect"><Users size={14}/> Find people <ArrowUpRight size={12}/></Link>
          <Link href="/app/discover"><Compass size={14}/> Explore ideas <ArrowUpRight size={12}/></Link>
          <Link href="/app/profile"><GraduationCap size={14}/> Your growth <ArrowUpRight size={12}/></Link>
        </section>
        <div className="sh-redesign-context-foot"><span>MAKE ROOM FOR ALL YOUR SIDES.</span><b>SEMAJE<span>.</span></b></div>
      </aside>

      <nav className="sh-mobile-nav sh-redesign-mobile-nav" aria-label="Mobile navigation">
        <Link href="/app" className="active"><House size={19}/><span>Home</span></Link>
        <Link href="/app/discover"><Compass size={19}/><span>Discover</span></Link>
        <Link href="/app/connect"><Users size={19}/><span>Connect</span></Link>
        <Link href="/app/pings"><Clapperboard size={19}/><span>Pings</span></Link>
        <Link href="/app/profile"><UserRound size={19}/><span>Profile</span></Link>
      </nav>
    </main>
  );
}
